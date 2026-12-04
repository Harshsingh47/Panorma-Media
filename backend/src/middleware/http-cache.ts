import type { Response } from 'express';
import type { CacheHitSource } from '../lib/cache/redis-cache';

export interface PublicHttpCacheOptions {
  maxAge: number;
  sMaxAge: number;
  staleWhileRevalidate: number;
  cacheSource?: CacheHitSource | 'bypass';
}

function toXCacheHeader(source: CacheHitSource | 'bypass'): string {
  switch (source) {
    case 'memory':
      return 'HIT-MEMORY';
    case 'redis':
      return 'HIT-REDIS';
    case 'bypass':
      return 'BYPASS';
    case 'origin':
    default:
      return 'MISS';
  }
}

export function applyPublicCacheHeaders(res: Response, opts: PublicHttpCacheOptions): void {
  if (typeof res.setHeader !== 'function') return;
  res.setHeader(
    'Cache-Control',
    `public, max-age=${opts.maxAge}, s-maxage=${opts.sMaxAge}, stale-while-revalidate=${opts.staleWhileRevalidate}`
  );
  if (opts.cacheSource) {
    res.setHeader('X-Cache', toXCacheHeader(opts.cacheSource));
  }
}

export function applyNoStoreHeaders(res: Response): void {
  if (typeof res.setHeader !== 'function') return;
  res.setHeader('Cache-Control', 'private, no-store');
}
