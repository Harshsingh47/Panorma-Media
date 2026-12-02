import { describe, expect, it } from 'vitest';
import { getAdPriorityScore } from './ads';

describe('advertising priority engine', () => {
  it('ranks platform sponsored > platform paid > station owned > platform house', () => {
    const base = {
      id: '1',
      stationId: null,
      campaignId: null,
      placementId: 'p1',
      title: 'Test',
      description: null,
      badgeText: null,
      mediaType: 'BANNER' as const,
      imageUrl: null,
      imageKey: null,
      destinationUrl: 'https://example.org',
      ctaLabel: 'Go',
      accentColor: 'indigo',
      status: 'ACTIVE' as const,
      startDate: new Date(),
      endDate: new Date(),
      impressionsCount: 0,
      clicksCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      placement: { code: 'TOP_BANNER' as const, name: 'Top' },
      station: null,
    };

    const sponsored = getAdPriorityScore({
      ...base,
      ownershipScope: 'PLATFORM_CAMPAIGN',
      campaign: { id: 'c1', name: 'S', ownershipType: 'PLATFORM_SPONSORED', priority: 10 },
    });
    const paid = getAdPriorityScore({
      ...base,
      ownershipScope: 'PLATFORM_CAMPAIGN',
      campaign: { id: 'c2', name: 'P', ownershipType: 'PLATFORM_PAID', priority: 10 },
    });
    const stationOwned = getAdPriorityScore({
      ...base,
      ownershipScope: 'STATION_OWNED',
      campaign: null,
    });
    const house = getAdPriorityScore({
      ...base,
      ownershipScope: 'PLATFORM_CAMPAIGN',
      campaign: { id: 'c3', name: 'H', ownershipType: 'PLATFORM_HOUSE', priority: 10 },
    });

    expect(sponsored).toBeGreaterThan(paid);
    expect(paid).toBeGreaterThan(stationOwned);
    expect(stationOwned).toBeGreaterThan(house);
  });
});
