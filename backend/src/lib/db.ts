import { PrismaClient } from '@prisma/client';

const DEFAULT_CONNECT_TIMEOUT_SEC = 30;
const DEFAULT_POOL_TIMEOUT_SEC = 30;

/**
 * Normalizes Neon PostgreSQL connection strings so Prisma uses a 30s connect/pool
 * timeout (instead of Prisma's 5s default, which frequently fails during Neon
 * scale-to-zero wake-ups or cross-region handshakes) and enables PgBouncer mode
 * on `-pooler` endpoints.
 */
export function buildNeonSafeDatabaseUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  if (parsed.hostname.includes('-pooler.') && !parsed.searchParams.has('pgbouncer')) {
    parsed.searchParams.set('pgbouncer', 'true');
  }

  const currentConnectTimeout = Number(parsed.searchParams.get('connect_timeout'));
  if (!Number.isFinite(currentConnectTimeout) || currentConnectTimeout < DEFAULT_CONNECT_TIMEOUT_SEC) {
    parsed.searchParams.set('connect_timeout', String(DEFAULT_CONNECT_TIMEOUT_SEC));
  }

  const currentPoolTimeout = Number(parsed.searchParams.get('pool_timeout'));
  if (!Number.isFinite(currentPoolTimeout) || currentPoolTimeout < DEFAULT_POOL_TIMEOUT_SEC) {
    parsed.searchParams.set('pool_timeout', String(DEFAULT_POOL_TIMEOUT_SEC));
  }

  return parsed.toString();
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const resolvedDatabaseUrl = buildNeonSafeDatabaseUrl(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: resolvedDatabaseUrl ? { db: { url: resolvedDatabaseUrl } } : undefined,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
