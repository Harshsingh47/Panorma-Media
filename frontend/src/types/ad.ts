export type AdPlacementCode =
  | 'TOP_BANNER'
  | 'BELOW_PLAYER'
  | 'SIDEBAR'
  | 'BOTTOM_BANNER'
  | 'MOBILE_BANNER'
  | 'FEATURED_PROMO';

export type AdMediaType = 'BANNER' | 'IMAGE' | 'VIDEO';

export interface AdvertisementDTO {
  id: string;
  ownershipScope: 'STATION_OWNED' | 'PLATFORM_CAMPAIGN';
  stationId: string | null;
  stationName: string | null;
  campaignId: string | null;
  campaignName: string | null;
  placementCode: AdPlacementCode;
  placementName: string;
  mediaType: AdMediaType;
  title: string;
  description: string | null;
  badgeText: string | null;
  imageUrl: string | null;
  imageKey: string | null;
  destinationUrl: string;
  ctaLabel: string;
  accentColor: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'ACTIVE' | 'PAUSED' | 'REJECTED' | 'EXPIRED';
  impressionsCount: number;
  clicksCount: number;
  ctrPct: number;
  startDate: string;
  endDate: string;
}
