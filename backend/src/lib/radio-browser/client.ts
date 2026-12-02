import { normalizeRadioBrowserStation } from './normalizer';
import {
  DiscoverySearchParams,
  NormalizedDiscoveryStation,
  RadioBrowserStationRaw,
} from './types';

export interface MirrorFetchResult {
  stations: NormalizedDiscoveryStation[];
  mirrorUsed: string;
  cached: boolean;
  isDemoFixture: boolean;
}

interface CacheEntry {
  expiresAt: number;
  result: MirrorFetchResult;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;

const responseCache = new Map<string, CacheEntry>();
let rateWindowStart = Date.now();
let rateWindowCount = 0;

export function clearDiscoveryCache() {
  responseCache.clear();
  rateWindowStart = Date.now();
  rateWindowCount = 0;
}

export function getConfiguredMirrors(): string[] {
  const raw =
    process.env.RADIO_BROWSER_MIRRORS ||
    'https://de1.api.radio-browser.info,https://fi1.api.radio-browser.info,https://nl1.api.radio-browser.info';

  return raw
    .split(',')
    .map((m) => m.trim().replace(/\/+$/, ''))
    .filter((m) => m.startsWith('https://') || m.startsWith('http://'));
}

export function checkDiscoveryRateLimit(): boolean {
  const now = Date.now();
  if (now - rateWindowStart > RATE_LIMIT_WINDOW_MS) {
    rateWindowStart = now;
    rateWindowCount = 0;
  }
  if (rateWindowCount >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  rateWindowCount += 1;
  return true;
}

export function buildRadioBrowserEndpoint(params: DiscoverySearchParams): {
  path: string;
  query: URLSearchParams;
} {
  const limit = Math.min(50, Math.max(1, params.limit || 20));
  const query = new URLSearchParams();
  query.set('limit', String(limit));
  query.set('hidebroken', params.hideBroken === false ? 'false' : 'true');

  switch (params.mode) {
    case 'topclick':
      return { path: `/json/stations/topclick/${limit}`, query: new URLSearchParams({ hidebroken: 'true' }) };
    case 'topvote':
      return { path: `/json/stations/topvote/${limit}`, query: new URLSearchParams({ hidebroken: 'true' }) };
    case 'lastchange':
      return { path: `/json/stations/lastchange/${limit}`, query: new URLSearchParams() };
    case 'bycountrycode': {
      const code = encodeURIComponent((params.countryCode || 'IN').toUpperCase());
      return { path: `/json/stations/bycountrycodeexact/${code}`, query };
    }
    case 'bylanguage': {
      const lang = encodeURIComponent((params.language || 'hindi').toLowerCase());
      return { path: `/json/stations/bylanguage/${lang}`, query };
    }
    case 'bytag': {
      const tag = encodeURIComponent((params.tag || 'bollywood').toLowerCase());
      return { path: `/json/stations/bytag/${tag}`, query };
    }
    case 'search':
    default: {
      if (params.q) query.set('name', params.q);
      if (params.countryCode) query.set('countrycode', params.countryCode.toUpperCase());
      if (params.country) query.set('country', params.country);
      if (params.language) query.set('language', params.language.toLowerCase());
      if (params.tag) query.set('tag', params.tag.toLowerCase());
      query.set('order', 'clickcount');
      query.set('reverse', 'true');
      return { path: '/json/stations/search', query };
    }
  }
}

export const OFFLINE_DISCOVERY_FIXTURES: RadioBrowserStationRaw[] = [
  {
    stationuuid: 'rb-fixture-0001-in-hindi',
    name: 'Radio Mirchi Retro Fixture',
    url: 'https://stream.example.org/rb-mirchi-retro.mp3',
    url_resolved: 'https://stream.example.org/rb-mirchi-retro.mp3',
    homepage: 'https://example.org/mirchi-retro',
    favicon: '',
    tags: 'bollywood,hindi,retro',
    country: 'India',
    countrycode: 'IN',
    state: 'Maharashtra',
    language: 'hindi',
    languagecodes: 'hi',
    codec: 'MP3',
    bitrate: 128,
    hls: 0,
    lastcheckok: 1,
    clickcount: 4200,
    votes: 310,
  },
  {
    stationuuid: 'rb-fixture-0002-gb-news',
    name: 'BBC World News Fixture',
    url: 'https://stream.example.org/rb-world-news.m3u8',
    url_resolved: 'https://stream.example.org/rb-world-news.m3u8',
    homepage: 'https://example.org/world-news',
    favicon: '',
    tags: 'news,talk,english',
    country: 'United Kingdom',
    countrycode: 'GB',
    state: 'England',
    language: 'english',
    languagecodes: 'en',
    codec: 'AAC',
    bitrate: 96,
    hls: 1,
    lastcheckok: 1,
    clickcount: 8900,
    votes: 740,
  },
  {
    stationuuid: 'rb-fixture-0003-in-punjabi',
    name: 'Amritsar Folk Radio Fixture',
    url: 'https://stream.example.org/rb-amritsar-folk.aac',
    url_resolved: 'https://stream.example.org/rb-amritsar-folk.aac',
    homepage: 'https://example.org/amritsar-folk',
    favicon: '',
    tags: 'punjabi,folk,bhangra',
    country: 'India',
    countrycode: 'IN',
    state: 'Punjab',
    language: 'punjabi',
    languagecodes: 'pa',
    codec: 'AAC',
    bitrate: 64,
    hls: 0,
    lastcheckok: 1,
    clickcount: 2150,
    votes: 185,
  },
];

export async function fetchRadioBrowserStations(
  params: DiscoverySearchParams,
  fetchImpl: typeof fetch = fetch
): Promise<MirrorFetchResult> {
  if (params.useFixtures) {
    const stations = OFFLINE_DISCOVERY_FIXTURES.map((r) =>
      normalizeRadioBrowserStation(r, true)
    ).filter((s): s is NormalizedDiscoveryStation => s !== null);
    return {
      stations,
      mirrorUsed: 'offline-dev-fixtures',
      cached: false,
      isDemoFixture: true,
    };
  }

  const { path, query } = buildRadioBrowserEndpoint(params);
  const qs = query.toString();
  const fullPath = qs ? `${path}?${qs}` : path;
  const cacheKey = fullPath;

  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.result, cached: true };
  }

  if (!checkDiscoveryRateLimit()) {
    throw new Error('RATE_LIMIT_EXCEEDED: Radio Browser discovery rate limit reached. Wait 1 minute.');
  }

  const mirrors = getConfiguredMirrors();
  const timeoutMs = Number(process.env.RADIO_BROWSER_TIMEOUT_MS || 6000);
  const userAgent = process.env.RADIO_BROWSER_USER_AGENT || 'AirWaveAtlas/1.0';
  const errors: string[] = [];

  for (const mirror of mirrors) {
    const targetUrl = `${mirror}${fullPath}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(targetUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': userAgent,
        },
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        errors.push(`${mirror} returned HTTP ${response.status}`);
        continue;
      }

      const rawList = (await response.json()) as unknown;
      if (!Array.isArray(rawList)) {
        errors.push(`${mirror} returned non-array payload`);
        continue;
      }

      const normalized = rawList
        .map((item) => normalizeRadioBrowserStation(item as RadioBrowserStationRaw, false))
        .filter((item): item is NormalizedDiscoveryStation => item !== null);

      const result: MirrorFetchResult = {
        stations: normalized,
        mirrorUsed: mirror,
        cached: false,
        isDemoFixture: false,
      };

      if (responseCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
      }
      responseCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        result,
      });

      return result;
    } catch (err) {
      clearTimeout(timer);
      const msg = err instanceof Error ? err.message : 'Unknown network error';
      errors.push(`${mirror}: ${msg}`);
      console.warn(`[RadioBrowser] Mirror failed (${mirror}):`, msg);
    }
  }

  throw new Error(`ALL_MIRRORS_FAILED: ${errors.join(' | ')}`);
}

export async function fetchRadioBrowserByUuid(
  stationUuid: string,
  fetchImpl: typeof fetch = fetch
): Promise<NormalizedDiscoveryStation | null> {
  const mirrors = getConfiguredMirrors();
  const timeoutMs = Number(process.env.RADIO_BROWSER_TIMEOUT_MS || 6000);
  const userAgent = process.env.RADIO_BROWSER_USER_AGENT || 'AirWaveAtlas/1.0';

  for (const mirror of mirrors) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(
        `${mirror}/json/stations/byuuid/${encodeURIComponent(stationUuid)}`,
        {
          headers: { Accept: 'application/json', 'User-Agent': userAgent },
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (!response.ok) continue;
      const arr = (await response.json()) as RadioBrowserStationRaw[];
      if (Array.isArray(arr) && arr[0]) {
        return normalizeRadioBrowserStation(arr[0], false);
      }
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}
