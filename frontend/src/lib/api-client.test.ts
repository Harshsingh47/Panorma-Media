import { describe, expect, it, vi } from 'vitest';
import { fetchStationsDirectory } from './api-client';

describe('frontend api-client', () => {
  it('fetches paginated stations from backend API URL', async () => {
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
      { cache: 'no-store' }
    );

    vi.unstubAllGlobals();
  });
});
