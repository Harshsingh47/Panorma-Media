import Redis from 'ioredis';

export type CacheBackendMode = 'upstash-rest' | 'ioredis' | 'memory';
export type CacheHitSource = 'memory' | 'redis' | 'origin';

interface MemoryEntry {
  serialized: string;
  expiresAt: number;
}

const MAX_MEMORY_ENTRIES = 500;
const VERSION_KEY = 'panorama:catalog:version';
const REDIS_OP_TIMEOUT_MS = 1500;
const LOCAL_VERSION_MEMO_MS = 2000;

const memoryCache = new Map<string, MemoryEntry>();
const inFlightLoads = new Map<string, Promise<unknown>>();

let localCatalogVersion = 1;
let localVersionCheckedAt = 0;
let ioredisClient: Redis | null = null;
let ioredisInitAttempted = false;

function getUpstashRestConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, '');
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) {
    return { url, token };
  }
  return null;
}

function getRedisTcpUrl(): string | null {
  return process.env.REDIS_URL?.trim() || process.env.REDIS_TLS_URL?.trim() || null;
}

export function getCacheMode(): CacheBackendMode {
  if (getUpstashRestConfig()) return 'upstash-rest';
  if (getRedisTcpUrl()) return 'ioredis';
  return 'memory';
}

function getIoRedisClient(): Redis | null {
  const redisUrl = getRedisTcpUrl();
  if (!redisUrl) return null;
  if (ioredisInitAttempted) return ioredisClient;

  ioredisInitAttempted = true;
  try {
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      connectTimeout: REDIS_OP_TIMEOUT_MS,
      commandTimeout: REDIS_OP_TIMEOUT_MS,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    client.on('error', () => {
      // Fail open to L1 memory / origin Postgres when Redis is temporarily unreachable.
    });
    ioredisClient = client;
  } catch {
    ioredisClient = null;
  }
  return ioredisClient;
}

async function runUpstashCommand<T = unknown>(parts: (string | number)[]): Promise<T | null> {
  const cfg = getUpstashRestConfig();
  if (!cfg) return null;

  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(parts),
      signal: AbortSignal.timeout(REDIS_OP_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: T; error?: string };
    if (json.error) return null;
    return (json.result ?? null) as T | null;
  } catch {
    return null;
  }
}

async function redisGet(key: string): Promise<string | null> {
  if (getUpstashRestConfig()) {
    return runUpstashCommand<string>(['GET', key]);
  }
  const client = getIoRedisClient();
  if (!client) return null;
  try {
    if (client.status === 'wait') {
      await client.connect();
    }
    return await client.get(key);
  } catch {
    return null;
  }
}

async function redisSetEx(key: string, ttlSeconds: number, value: string): Promise<void> {
  const safeTtl = Math.max(1, Math.floor(ttlSeconds));
  if (getUpstashRestConfig()) {
    await runUpstashCommand(['SET', key, value, 'EX', safeTtl]);
    return;
  }
  const client = getIoRedisClient();
  if (!client) return;
  try {
    if (client.status === 'wait') {
      await client.connect();
    }
    await client.set(key, value, 'EX', safeTtl);
  } catch {
    // Ignore write failures; request still serves from origin + L1 cache.
  }
}

async function redisIncr(key: string): Promise<number | null> {
  if (getUpstashRestConfig()) {
    const val = await runUpstashCommand<number>(['INCR', key]);
    return typeof val === 'number' ? val : null;
  }
  const client = getIoRedisClient();
  if (!client) return null;
  try {
    if (client.status === 'wait') {
      await client.connect();
    }
    const val = await client.incr(key);
    return typeof val === 'number' ? val : null;
  } catch {
    return null;
  }
}

function setMemoryEntry(key: string, serialized: string, ttlSeconds: number): void {
  if (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey !== undefined) {
      memoryCache.delete(oldestKey);
    }
  }
  memoryCache.set(key, {
    serialized,
    expiresAt: Date.now() + Math.max(1, ttlSeconds) * 1000,
  });
}

function getMemoryEntry<T>(key: string): T | undefined {
  const entry = memoryCache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return undefined;
  }
  return JSON.parse(entry.serialized) as T;
}

export async function getCatalogCacheVersion(): Promise<number> {
  const mode = getCacheMode();
  if (mode === 'memory') {
    return localCatalogVersion;
  }

  const now = Date.now();
  if (now - localVersionCheckedAt < LOCAL_VERSION_MEMO_MS) {
    return localCatalogVersion;
  }

  const remoteRaw = await redisGet(VERSION_KEY);
  localVersionCheckedAt = now;
  const parsed = remoteRaw ? Number(remoteRaw) : NaN;
  if (Number.isFinite(parsed) && parsed > 0) {
    localCatalogVersion = parsed;
  }
  return localCatalogVersion;
}

export async function invalidatePublicCatalogCache(): Promise<void> {
  memoryCache.clear();
  localCatalogVersion += 1;
  localVersionCheckedAt = Date.now();

  if (getCacheMode() !== 'memory') {
    const nextVersion = await redisIncr(VERSION_KEY);
    if (nextVersion && nextVersion > 0) {
      localCatalogVersion = nextVersion;
    }
  }
}

export function buildStableQueryKey(
  prefix: string,
  params: Record<string, unknown>
): string {
  const pairs = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return pairs.length > 0 ? `${prefix}:${pairs.join('&')}` : `${prefix}:default`;
}

/**
 * Multi-tier read-through cache:
 * 1. L1 process memory (sub-millisecond)
 * 2. L2 Redis (Upstash REST or ioredis, shared across nodes/lambdas)
 * 3. Singleflight origin loader (prevents thundering herd on cold miss)
 */
export async function getOrSetCached<T>(
  namespaceKey: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<{ value: T; source: CacheHitSource }> {
  const version = await getCatalogCacheVersion();
  const key = `panorama:v${version}:${namespaceKey}`;

  const memHit = getMemoryEntry<T>(key);
  if (memHit !== undefined) {
    return { value: memHit, source: 'memory' };
  }

  if (getCacheMode() !== 'memory') {
    const redisRaw = await redisGet(key);
    if (redisRaw !== null) {
      try {
        const parsed = JSON.parse(redisRaw) as T;
        setMemoryEntry(key, redisRaw, Math.min(ttlSeconds, 30));
        return { value: parsed, source: 'redis' };
      } catch {
        // Malformed payload: fall through to origin loader.
      }
    }
  }

  const existingLoad = inFlightLoads.get(key) as Promise<T> | undefined;
  if (existingLoad) {
    const value = await existingLoad;
    return { value, source: 'memory' };
  }

  const loadPromise = (async () => {
    const fresh = await loader();
    if (fresh !== undefined) {
      const serialized = JSON.stringify(fresh);
      setMemoryEntry(key, serialized, ttlSeconds);
      if (getCacheMode() !== 'memory') {
        void redisSetEx(key, ttlSeconds, serialized);
      }
    }
    return fresh;
  })();

  inFlightLoads.set(key, loadPromise);
  try {
    const value = await loadPromise;
    return { value, source: 'origin' };
  } finally {
    inFlightLoads.delete(key);
  }
}

export async function _resetCacheForTests(): Promise<void> {
  memoryCache.clear();
  inFlightLoads.clear();
  localCatalogVersion = 1;
  localVersionCheckedAt = 0;
  if (ioredisClient) {
    ioredisClient.disconnect();
    ioredisClient = null;
  }
  ioredisInitAttempted = false;
}
