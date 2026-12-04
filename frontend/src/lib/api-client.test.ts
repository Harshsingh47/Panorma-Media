import { describe, expect, it, vi } from 'vitest';
import { fetchAdminStations, fetchStationsDirectory } from './api-client';

describe('frontend api-client', () => {
  it('fetches paginated public stations with Next.js Data Cache revalidation', async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        data: [],
        meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const res = await fetchStationsDirectory({ country: 'india', page: '1' });
    expect(res.items).toEqual([]);
    expect(res.meta.totalPages).toBe(1);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:4000/api/stations?country=india&page=1',
      { next: { revalidate: 60 } }
    );

    vi.unstubAllGlobals();
  });

  it('keeps admin fetches uncached with no-store', async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        data: [],
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const stations = await fetchAdminStations();
    expect(stations).toEqual([]);
    expect(mockFetch).toHaveBeenCalledWith('http://localhost:4000/api/stations/admin', {
      cache: 'no-store',
    });

    vi.unstubAllGlobals();
  });
});
