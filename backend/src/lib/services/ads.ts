import { AdMediaType, AdOwnershipScope, AdPlacementCode, AdStatus, Prisma } from '@prisma/client';
import { prisma } from '../db';
import { CacheHitSource, getOrSetCached } from '../cache/redis-cache';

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
  status: AdStatus;
  impressionsCount: number;
  clicksCount: number;
  ctrPct: number;
  startDate: string;
  endDate: string;
}

const adInclude = {
  placement: { select: { code: true, name: true } },
  station: { select: { id: true, name: true } },
  campaign: { select: { id: true, name: true, ownershipType: true, priority: true } },
} satisfies Prisma.AdvertisementInclude;

type AdWithRelations = Prisma.AdvertisementGetPayload<{ include: typeof adInclude }>;

export function serializeAd(ad: AdWithRelations): AdvertisementDTO {
  const ctr =
    ad.impressionsCount > 0
      ? Number(((ad.clicksCount / ad.impressionsCount) * 100).toFixed(2))
      : 0;
  return {
    id: ad.id,
    ownershipScope: ad.ownershipScope,
    stationId: ad.stationId,
    stationName: ad.station?.name ?? null,
    campaignId: ad.campaignId,
    campaignName: ad.campaign?.name ?? null,
    placementCode: ad.placement.code,
    placementName: ad.placement.name,
    mediaType: ad.mediaType,
    title: ad.title,
    description: ad.description,
    badgeText: ad.badgeText,
    imageUrl: ad.imageUrl,
    imageKey: ad.imageKey,
    destinationUrl: ad.destinationUrl,
    ctaLabel: ad.ctaLabel,
    accentColor: ad.accentColor,
    status: ad.status,
    impressionsCount: ad.impressionsCount,
    clicksCount: ad.clicksCount,
    ctrPct: ctr,
    startDate: ad.startDate.toISOString(),
    endDate: ad.endDate.toISOString(),
  };
}

export function getAdPriorityScore(ad: AdWithRelations): number {
  if (ad.ownershipScope === 'PLATFORM_CAMPAIGN') {
    const typeScore =
      ad.campaign?.ownershipType === 'PLATFORM_SPONSORED'
        ? 400
        : ad.campaign?.ownershipType === 'PLATFORM_PAID'
          ? 300
          : 100;
    return typeScore + (ad.campaign?.priority ?? 0);
  }
  return 200;
}

export async function serveAdForPlacementWithMeta(
  placementCode: AdPlacementCode,
  stationId?: string
): Promise<{ value: AdvertisementDTO | null; source: CacheHitSource }> {
  const key = stationId ? `ad:${placementCode}:${stationId}` : `ad:${placementCode}:platform`;
  return getOrSetCached(key, 30, async () => {
    const now = new Date();
    const candidates = await prisma.advertisement.findMany({
      where: {
        status: AdStatus.ACTIVE,
        startDate: { lte: now },
        endDate: { gte: now },
        placement: { code: placementCode, isActive: true },
        OR: [
          { ownershipScope: AdOwnershipScope.PLATFORM_CAMPAIGN },
          ...(stationId
            ? [{ ownershipScope: AdOwnershipScope.STATION_OWNED, stationId }]
            : []),
        ],
      },
      include: adInclude,
    });

    if (candidates.length === 0) return null;

    candidates.sort((a, b) => getAdPriorityScore(b) - getAdPriorityScore(a));
    return serializeAd(candidates[0]);
  });
}

export async function serveAdForPlacement(
  placementCode: AdPlacementCode,
  stationId?: string
): Promise<AdvertisementDTO | null> {
  const { value } = await serveAdForPlacementWithMeta(placementCode, stationId);
  return value;
}

export async function getHomepageAds(): Promise<{
  topBanner: AdvertisementDTO | null;
  belowPlayer: AdvertisementDTO | null;
  bottomBanner: AdvertisementDTO | null;
}> {
  const now = new Date();
  const rows = await prisma.advertisement.findMany({
    where: {
      status: AdStatus.ACTIVE,
      startDate: { lte: now },
      endDate: { gte: now },
      ownershipScope: AdOwnershipScope.PLATFORM_CAMPAIGN,
      placement: {
        code: { in: ['TOP_BANNER', 'BELOW_PLAYER', 'BOTTOM_BANNER'] },
        isActive: true,
      },
    },
    include: adInclude,
  });

  const pickBest = (code: AdPlacementCode) => {
    const matching = rows.filter((r) => r.placement.code === code);
    if (matching.length === 0) return null;
    matching.sort((a, b) => getAdPriorityScore(b) - getAdPriorityScore(a));
    return serializeAd(matching[0]);
  };

  return {
    topBanner: pickBest('TOP_BANNER'),
    belowPlayer: pickBest('BELOW_PLAYER'),
    bottomBanner: pickBest('BOTTOM_BANNER'),
  };
}

export async function getStationPageAds(stationId: string): Promise<{
  topBanner: AdvertisementDTO | null;
  belowPlayer: AdvertisementDTO | null;
  sidebar: AdvertisementDTO | null;
  bottomBanner: AdvertisementDTO | null;
  stationAds: AdvertisementDTO[];
}> {
  const now = new Date();
  const [stationRows, platformBelow, platformSidebar] = await Promise.all([
    prisma.advertisement.findMany({
      where: {
        ownershipScope: AdOwnershipScope.STATION_OWNED,
        stationId,
        status: AdStatus.ACTIVE,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
      include: adInclude,
    }),
    serveAdForPlacement('BELOW_PLAYER'),
    serveAdForPlacement('SIDEBAR'),
  ]);

  const stationAds = stationRows.map(serializeAd);
  const stationByPlacement = (code: AdPlacementCode) =>
    stationAds.find((a) => a.placementCode === code) ?? null;

  return {
    topBanner: stationByPlacement('TOP_BANNER'),
    belowPlayer: stationByPlacement('BELOW_PLAYER') ?? platformBelow,
    sidebar: stationByPlacement('SIDEBAR') ?? platformSidebar,
    bottomBanner: stationByPlacement('BOTTOM_BANNER'),
    stationAds,
  };
}

export async function listAllAdvertisements(): Promise<AdvertisementDTO[]> {
  const rows = await prisma.advertisement.findMany({
    orderBy: [{ createdAt: 'desc' }],
    include: adInclude,
  });
  return rows.map(serializeAd);
}

export async function listStationAdvertisements(stationId: string): Promise<AdvertisementDTO[]> {
  const rows = await prisma.advertisement.findMany({
    where: {
      stationId,
      ownershipScope: AdOwnershipScope.STATION_OWNED,
    },
    orderBy: [{ createdAt: 'desc' }],
    include: adInclude,
  });
  return rows.map(serializeAd);
}

export async function createAdvertisement(input: {
  title: string;
  description?: string | null;
  badgeText?: string | null;
  mediaType?: AdMediaType;
  ownershipScope: 'STATION_OWNED' | 'PLATFORM_CAMPAIGN';
  stationId?: string | null;
  placementCode: AdPlacementCode;
  imageUrl?: string | null;
  imageKey?: string | null;
  destinationUrl: string;
  ctaLabel: string;
  accentColor: string;
  status: AdStatus;
}) {
  const placement = await prisma.adPlacement.findUnique({
    where: { code: input.placementCode },
  });
  if (!placement) {
    throw new Error(`Placement "${input.placementCode}" not found`);
  }

  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  const created = await prisma.advertisement.create({
    data: {
      ownershipScope: input.ownershipScope,
      stationId: input.ownershipScope === 'STATION_OWNED' && input.stationId ? input.stationId : null,
      placementId: placement.id,
      mediaType: input.mediaType ?? 'BANNER',
      title: input.title,
      description: input.description || null,
      badgeText:
        input.badgeText ||
        (input.ownershipScope === 'STATION_OWNED' ? 'Station Sponsor' : 'Sponsored'),
      imageUrl: input.imageUrl || null,
      imageKey: input.imageKey || null,
      destinationUrl: input.destinationUrl,
      ctaLabel: input.ctaLabel,
      accentColor: input.accentColor,
      status: input.status,
      startDate: now,
      endDate: nextYear,
    },
    include: adInclude,
  });

  return serializeAd(created);
}

export async function updateAdvertisement(
  id: string,
  patch: Partial<{
    status: AdStatus;
    title: string;
    description: string | null;
    mediaType: AdMediaType;
    placementCode: AdPlacementCode;
    imageUrl: string | null;
    imageKey: string | null;
    ctaLabel: string;
    accentColor: string;
    destinationUrl: string;
  }>
) {
  const existing = await prisma.advertisement.findUnique({ where: { id } });
  if (!existing) return null;

  let placementId: string | undefined;
  if (patch.placementCode) {
    const placement = await prisma.adPlacement.findUnique({ where: { code: patch.placementCode } });
    if (placement) placementId = placement.id;
  }

  const updated = await prisma.advertisement.update({
    where: { id },
    data: {
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.description !== undefined ? { description: patch.description } : {}),
      ...(patch.mediaType !== undefined ? { mediaType: patch.mediaType } : {}),
      ...(placementId ? { placementId } : {}),
      ...(patch.imageUrl !== undefined ? { imageUrl: patch.imageUrl || null } : {}),
      ...(patch.imageKey !== undefined ? { imageKey: patch.imageKey || null } : {}),
      ...(patch.ctaLabel !== undefined ? { ctaLabel: patch.ctaLabel } : {}),
      ...(patch.accentColor !== undefined ? { accentColor: patch.accentColor } : {}),
      ...(patch.destinationUrl !== undefined ? { destinationUrl: patch.destinationUrl } : {}),
    },
    include: adInclude,
  });
  return serializeAd(updated);
}

export async function updateStationAdvertisement(
  stationId: string,
  adId: string,
  patch: Parameters<typeof updateAdvertisement>[1]
) {
  const existing = await prisma.advertisement.findUnique({ where: { id: adId } });
  if (!existing || existing.stationId !== stationId || existing.ownershipScope !== 'STATION_OWNED') {
    return null;
  }
  return updateAdvertisement(adId, patch);
}

export async function deleteStationAdvertisement(stationId: string, adId: string) {
  const existing = await prisma.advertisement.findUnique({ where: { id: adId } });
  if (!existing || existing.stationId !== stationId || existing.ownershipScope !== 'STATION_OWNED') {
    return false;
  }
  await prisma.advertisement.delete({ where: { id: adId } });
  return true;
}

export async function recordAdImpression(id: string) {
  return prisma.advertisement.update({
    where: { id },
    data: { impressionsCount: { increment: 1 } },
    select: { id: true, impressionsCount: true, clicksCount: true },
  });
}

export async function recordAdClick(id: string) {
  return prisma.advertisement.update({
    where: { id },
    data: { clicksCount: { increment: 1 } },
    select: { id: true, impressionsCount: true, clicksCount: true },
  });
}
