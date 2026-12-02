import { describe, expect, it } from 'vitest';
import { buildPublicStationWhere, buildStationOrderBy } from './stations';

describe('buildPublicStationWhere', () => {
  it('always enforces APPROVED status so unapproved, suspended, or archived stations are never exposed publicly', () => {
    const where = buildPublicStationWhere({});
    expect(where.status).toBe('APPROVED');
  });

  it('builds search and facet filters correctly', () => {
    const where = buildPublicStationWhere({
      q: 'Mumbai',
      country: 'india',
      state: 'maharashtra',
      city: 'mumbai',
      language: 'hindi',
      category: 'bollywood',
      streamStatus: 'ONLINE',
    });

    expect(where.status).toBe('APPROVED');
    expect(where.country).toEqual({ slug: 'india' });
    expect(where.state).toEqual({ slug: 'maharashtra' });
    expect(where.city).toEqual({ slug: 'mumbai' });
    expect(where.language).toEqual({ slug: 'hindi' });
    expect(where.streamStatus).toBe('ONLINE');
    expect(where.categories).toEqual({ some: { category: { slug: 'bollywood' } } });
    expect(Array.isArray(where.OR)).toBe(true);
  });
});

describe('buildStationOrderBy', () => {
  it('orders alphabetical, recent, and popular queries appropriately', () => {
    expect(buildStationOrderBy('alphabetical')).toEqual([{ name: 'asc' }]);
    expect(buildStationOrderBy('recent')).toEqual([{ publishedAt: 'desc' }, { createdAt: 'desc' }]);
    expect(buildStationOrderBy('popular')).toEqual([
      { playCount: 'desc' },
      { isFeatured: 'desc' },
      { createdAt: 'desc' },
    ]);
  });
});
