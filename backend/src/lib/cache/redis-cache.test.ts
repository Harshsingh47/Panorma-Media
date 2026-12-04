import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  _resetCacheForTests,
  buildStableQueryKey,
  getCacheMode,
  getOrSetCached,
  invalidatePublicCatalogCache,
} from './redis-cache';

describe('redis-cache', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    process.env = { ...originalEnv };
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.REDIS_URL;
    delete process.env.REDIS_TLS_URL;
    await _resetCacheForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  it('defaults to memory mode and deduplicates concurrent misses (singleflight)', async () => {
    expect(getCacheMode()).toBe('memory');
    const loader = vi.fn(async () => {
      await new Promise((r) => setTimeout(r, 15));
      return { stations: ['BIG 92.7 FM'] };
    });

    const results = await Promise.all([
      getOrSetCached('homepage', 60, loader),
      getOrSetCached('homepage', 60, loader),
      getOrSetCached('homepage', 60, loader),
    ]);

    expect(loader).toHaveBeenCalledTimes(1);
    expect(results.every((r) => r.value.stations[0] === 'BIG 92.7 FM')).toBe(true);

    const hit = await getOrSetCached('homepage', 60, loader);
    expect(hit.source).toBe('memory');
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('invalidates cached entries globally via O(1) version bump', async () => {
    let counter = 0;
    const loader = vi.fn(async () => {
      counter += 1;
      return { version: counter };
    });

    const first = await getOrSetCached('categories', 300, loader);
    expect(first).toEqual({ value: { version: 1 }, source: 'origin' });

    await invalidatePublicCatalogCache();

    const second = await getOrSetCached('categories', 300, loader);
    expect(second).toEqual({ value: { version: 2 }, source: 'origin' });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('uses Upstash REST Redis when configured and fails open if Redis errors', async () => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    expect(getCacheMode()).toBe('upstash-rest');

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_input, init) => {
      const cmd = JSON.parse(String(init?.body ?? '[]')) as string[];
      if (cmd[0] === 'GET' && cmd[1] === 'panorama:catalog:version') {
        return new Response(JSON.stringify({ result: '4' }), { status: 200 });
      }
      if (cmd[0] === 'GET' && cmd[1] === 'panorama:v4:homepage') {
        return new Response(JSON.stringify({ result: JSON.stringify({ ok: 'from-redis' }) }), {
          status: 200,
        });
      }
      return new Response(JSON.stringify({ result: 'OK' }), { status: 200 });
    });

    const loader = vi.fn(async () => ({ ok: 'from-origin' }));
    const hit = await getOrSetCached('homepage', 60, loader);
    expect(hit).toEqual({ value: { ok: 'from-redis' }, source: 'redis' });
    expect(loader).not.toHaveBeenCalled();

    await _resetCacheForTests();
    fetchSpy.mockRejectedValue(new Error('Redis network timeout'));

    const fallback = await getOrSetCached('homepage', 60, loader);
    expect(fallback).toEqual({ value: { ok: 'from-origin' }, source: 'origin' });
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('builds deterministic cache keys regardless of query param order', () => {
    const a = buildStableQueryKey('stations', {
      sort: 'popular',
      country: 'india',
      page: 1,
      q: '',
    });
    const b = buildStableQueryKey('stations', {
      page: 1,
      country: 'india',
      sort: 'popular',
      state: undefined,
    });
    expect(a).toBe(b);
    expect(a).toBe('stations:country=india&page=1&sort=popular');
  });
});
