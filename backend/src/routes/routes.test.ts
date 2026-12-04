import type { Request, Response, Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockFindMany = vi.fn();
const mockCount = vi.fn();
const mockFindUnique = vi.fn();
const mockStreamFindMany = vi.fn();

vi.mock('../lib/db', () => ({
  prisma: {
    radioStation: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      count: (...args: unknown[]) => mockCount(...args),
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
    stationStream: {
      findMany: (...args: unknown[]) => mockStreamFindMany(...args),
    },
  },
}));

import { stationsRouter } from './stations';
import { radioDiscoveryRouter } from './radio-discovery';
import { _resetCacheForTests } from '../lib/cache/redis-cache';

function invokeRouter(
  router: Router,
  method: string,
  url: string,
  body?: unknown,
  query?: Record<string, string>
) {
  return new Promise<{ status: number; json: Record<string, unknown>; headers: Record<string, string> }>((resolve) => {
    let statusCode = 200;
    const headers: Record<string, string> = {};
    const req = {
      method,
      url,
      path: url.split('?')[0],
      query: query ?? {},
      body: body ?? {},
      headers: {},
    } as unknown as Request;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      setHeader(name: string, value: string | string[]) {
        headers[name.toLowerCase()] = Array.isArray(value) ? value.join(', ') : String(value);
        return this;
      },
      json(payload: Record<string, unknown>) {
        resolve({ status: statusCode, json: payload, headers });
        return this;
      },
    } as unknown as Response;

    router(req, res, () => resolve({ status: 404, json: { success: false }, headers }));
  });
}

describe('Express backend routes', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await _resetCacheForTests();
  });

  it('GET /api/stations validates invalid limit', async () => {
    const out = await invokeRouter(stationsRouter, 'GET', '/', undefined, { limit: '999' });
    expect(out.status).toBe(400);
    expect(out.json.success).toBe(false);
  });

  it('GET /api/stations returns paginated approved stations', async () => {
    mockFindMany.mockResolvedValueOnce([
      {
        id: 'st-1',
        name: 'Mumbai Beats FM (Demo)',
        slug: 'mumbai-beats-fm-demo',
        tagline: 'Bollywood',
        description: 'Demo fixture',
        logoUrl: null,
        coverImageUrl: null,
        websiteUrl: null,
        contactEmail: null,
        contactPhone: null,
        socialLinks: null,
        status: 'APPROVED',
        streamStatus: 'ONLINE',
        isDemoFixture: true,
        isVerified: false,
        isFeatured: true,
        isTrending: true,
        isRecommended: true,
        playCount: 100,
        favouriteCount: 2,
        country: { id: 'c1', name: 'India', code: 'IN', slug: 'india' },
        state: null,
        city: null,
        language: { id: 'l1', name: 'Hindi', code: 'hi', slug: 'hindi' },
        categories: [{ category: { id: 'cat1', name: 'Bollywood', slug: 'bollywood' } }],
        streams: [],
        createdAt: new Date('2026-11-28T00:00:00Z'),
      },
    ]);
    mockCount.mockResolvedValueOnce(1);

    const out = await invokeRouter(stationsRouter, 'GET', '/', undefined, { country: 'india' });
    expect(out.status).toBe(200);
    expect(out.json.success).toBe(true);
    expect((out.json.data as unknown[]).length).toBe(1);
    expect(out.headers['cache-control']).toContain('public');
    expect(out.headers['cache-control']).toContain('s-maxage=60');
    expect(out.headers['x-cache']).toBe('MISS');

    const cachedOut = await invokeRouter(stationsRouter, 'GET', '/', undefined, { country: 'india' });
    expect(cachedOut.status).toBe(200);
    expect(cachedOut.headers['x-cache']).toBe('HIT-MEMORY');
    expect(mockFindMany).toHaveBeenCalledTimes(1);
  });

  it('GET /api/radio-discovery/search serves fixtures when requested', async () => {
    mockFindMany.mockResolvedValueOnce([]);
    const out = await invokeRouter(radioDiscoveryRouter, 'GET', '/search', undefined, {
      useFixtures: 'true',
    });
    expect(out.status).toBe(200);
    expect(out.json.success).toBe(true);
  });

  it('POST /api/radio-discovery/import returns 409 for duplicate externalUuid', async () => {
    mockFindUnique.mockResolvedValueOnce({ id: 'existing-1', name: 'Existing' });
    const out = await invokeRouter(radioDiscoveryRouter, 'POST', '/import', {
      externalUuid: 'rb-dup',
      name: 'Dup Station',
      country: 'India',
      countryCode: 'IN',
      language: 'Hindi',
      languageCode: 'hi',
      tags: ['hindi'],
      streamUrl: 'https://stream.example.org/dup.mp3',
      format: 'MP3',
    });
    expect(out.status).toBe(409);
    expect((out.json.error as { code: string }).code).toBe('DUPLICATE_STATION');
  });

  it('PATCH /api/radio-discovery/review blocks APPROVE without rightsConfirmed', async () => {
    mockFindUnique.mockResolvedValueOnce({
      id: '11111111-1111-4111-8111-111111111111',
      rightsConfirmedAt: null,
      verificationNotes: null,
      publishedAt: null,
    });
    const out = await invokeRouter(radioDiscoveryRouter, 'PATCH', '/review', {
      stationId: '11111111-1111-4111-8111-111111111111',
      decision: 'APPROVE',
      rightsConfirmed: false,
    });
    expect(out.status).toBe(400);
    expect((out.json.error as { code: string }).code).toBe('RIGHTS_CONFIRMATION_REQUIRED');
  });
});
