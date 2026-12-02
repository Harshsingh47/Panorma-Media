import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildRadioBrowserEndpoint,
  clearDiscoveryCache,
  fetchRadioBrowserStations,
} from './client';

describe('buildRadioBrowserEndpoint', () => {
  it('builds official Radio Browser endpoint paths for each mode', () => {
    expect(buildRadioBrowserEndpoint({ mode: 'topclick', limit: 25 }).path).toBe(
      '/json/stations/topclick/25'
    );
    expect(
      buildRadioBrowserEndpoint({ mode: 'bycountrycode', countryCode: 'in', limit: 15 }).path
    ).toBe('/json/stations/bycountrycodeexact/IN');
    expect(
      buildRadioBrowserEndpoint({ mode: 'bylanguage', language: 'Hindi', limit: 10 }).path
    ).toBe('/json/stations/bylanguage/hindi');
  });
});

describe('fetchRadioBrowserStations', () => {
  beforeEach(() => {
    clearDiscoveryCache();
    process.env.RADIO_BROWSER_MIRRORS = 'https://mirror1.test,https://mirror2.test';
  });

  it('falls back to secondary mirror when primary mirror fails and caches result', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network timeout'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            stationuuid: 'uuid-abc',
            name: 'Mirror 2 Station',
            url: 'https://stream.example.org/m2.mp3',
            country: 'India',
            countrycode: 'IN',
            language: 'hindi',
            codec: 'MP3',
            bitrate: 128,
            lastcheckok: 1,
          },
        ],
      });

    const first = await fetchRadioBrowserStations(
      { mode: 'search', q: 'Mirror', limit: 10 },
      fetchMock as unknown as typeof fetch
    );

    expect(first.mirrorUsed).toBe('https://mirror2.test');
    expect(first.cached).toBe(false);
    expect(first.stations).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const second = await fetchRadioBrowserStations(
      { mode: 'search', q: 'Mirror', limit: 10 },
      fetchMock as unknown as typeof fetch
    );
    expect(second.cached).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws ALL_MIRRORS_FAILED when every mirror errors', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });

    await expect(
      fetchRadioBrowserStations(
        { mode: 'topclick', limit: 5 },
        fetchMock as unknown as typeof fetch
      )
    ).rejects.toThrow(/ALL_MIRRORS_FAILED/);
  });
});
