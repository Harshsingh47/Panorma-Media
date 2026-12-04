import { Prisma, StationStatus, StreamStatus } from '@prisma/client';
import { prisma } from '../db';
import { withDbRetry } from '../db-retry';
import {
  buildStableQueryKey,
  CacheHitSource,
  getOrSetCached,
  invalidatePublicCatalogCache,
} from '../cache/redis-cache';
import { CategoryDTO, LocationTreeDTO, StationCardDTO } from '../../types/station';
import { slugify } from '../validation/station';
import { getStationPageAds } from './ads';

const HOMEPAGE_CACHE_TTL_SEC = 60;
const DIRECTORY_CACHE_TTL_SEC = 60;
const STATION_DETAIL_CACHE_TTL_SEC = 60;
const TAXONOMY_CACHE_TTL_SEC = 300;

export { invalidatePublicCatalogCache };

export async function invalidateHomepageCache(): Promise<void> {
  await invalidatePublicCatalogCache();
}

const stationInclude = {
  country: { select: { id: true, name: true, code: true, slug: true } },
  state: { select: { id: true, name: true, slug: true } },
  city: { select: { id: true, name: true, slug: true } },
  language: { select: { id: true, name: true, code: true, slug: true } },
  categories: {
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  },
  streams: {
    orderBy: [{ isPrimary: 'desc' as const }, { priority: 'asc' as const }],
    select: {
      id: true,
      streamUrl: true,
      resolvedStreamUrl: true,
      isPrimary: true,
      priority: true,
      format: true,
      codec: true,
      bitrateKbps: true,
      status: true,
    },
  },
} satisfies Prisma.RadioStationInclude;

type StationWithRelations = Prisma.RadioStationGetPayload<{ include: typeof stationInclude }>;

export function serializeStation(station: StationWithRelations): StationCardDTO {
  return {
    id: station.id,
    name: station.name,
    slug: station.slug,
    tagline: station.tagline,
    description: station.description,
    logoUrl: station.logoUrl,
    logoKey: station.logoKey,
    coverImageUrl: station.coverImageUrl,
    coverImageKey: station.coverImageKey,
    websiteUrl: station.websiteUrl,
    contactEmail: station.contactEmail,
    contactPhone: station.contactPhone,
    socialLinks: (station.socialLinks as Record<string, string> | null) ?? null,
    status: station.status,
    streamStatus: station.streamStatus,
    isDemoFixture: station.isDemoFixture,
    isVerified: station.isVerified,
    isFeatured: station.isFeatured,
    isTrending: station.isTrending,
    isRecommended: station.isRecommended,
    playCount: station.playCount,
    favouriteCount: station.favouriteCount,
    country: station.country,
    state: station.state,
    city: station.city,
    language: station.language,
    categories: station.categories.map((sc) => sc.category),
    streams: station.streams,
    createdAt: station.createdAt.toISOString(),
  };
}

export interface StationDirectoryParams {
  q?: string;
  country?: string;
  state?: string;
  city?: string;
  language?: string;
  category?: string;
  streamStatus?: 'ALL' | 'ONLINE' | 'OFFLINE' | 'UNSTABLE' | 'UNTESTED';
  sort?: 'popular' | 'recent' | 'alphabetical';
  page?: number;
  limit?: number;
}

export function buildPublicStationWhere(params: StationDirectoryParams): Prisma.RadioStationWhereInput {
  const where: Prisma.RadioStationWhereInput = {
    status: StationStatus.APPROVED,
  };

  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: 'insensitive' } },
      { tagline: { contains: params.q, mode: 'insensitive' } },
      { description: { contains: params.q, mode: 'insensitive' } },
      { city: { name: { contains: params.q, mode: 'insensitive' } } },
      { language: { name: { contains: params.q, mode: 'insensitive' } } },
    ];
  }

  if (params.country) {
    where.country = { slug: params.country };
  }
  if (params.state) {
    where.state = { slug: params.state };
  }
  if (params.city) {
    where.city = { slug: params.city };
  }
  if (params.language) {
    where.language = { slug: params.language };
  }
  if (params.category) {
    where.categories = {
      some: {
        category: { slug: params.category },
      },
    };
  }
  if (params.streamStatus && params.streamStatus !== 'ALL') {
    where.streamStatus = params.streamStatus as StreamStatus;
  }

  return where;
}

export function buildStationOrderBy(
  sort: StationDirectoryParams['sort']
): Prisma.RadioStationOrderByWithRelationInput[] {
  switch (sort) {
    case 'alphabetical':
      return [{ name: 'asc' }];
    case 'recent':
      return [{ publishedAt: 'desc' }, { createdAt: 'desc' }];
    case 'popular':
    default:
      return [{ playCount: 'desc' }, { isFeatured: 'desc' }, { createdAt: 'desc' }];
  }
}

export async function queryPublicStationsWithMeta(params: StationDirectoryParams) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 12));
  const skip = (page - 1) * limit;

  const cacheKey = buildStableQueryKey('stations', {
    q: params.q,
    country: params.country,
    state: params.state,
    city: params.city,
    language: params.language,
    category: params.category,
    streamStatus: params.streamStatus,
    sort: params.sort ?? 'popular',
    page,
    limit,
  });

  return getOrSetCached(cacheKey, DIRECTORY_CACHE_TTL_SEC, async () => {
    const where = buildPublicStationWhere(params);
    const orderBy = buildStationOrderBy(params.sort);

    const [rows, total] = await withDbRetry(() =>
      Promise.all([
        prisma.radioStation.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: stationInclude,
        }),
        prisma.radioStation.count({ where }),
      ])
    );

    return {
      items: rows.map(serializeStation),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  });
}

export async function queryPublicStations(params: StationDirectoryParams) {
  const { value } = await queryPublicStationsWithMeta(params);
  return value;
}

async function loadPublicStationBySlug(
  slug: string,
  viewerUserId?: string,
  viewerRole?: string
) {
  const station = await withDbRetry(() =>
    prisma.radioStation.findUnique({
      where: { slug },
      include: {
        ...stationInclude,
        managers: {
          select: {
            stationOwner: { select: { userId: true } },
          },
        },
      },
    })
  );

  if (!station) return null;

  const isOwnedByCurrentUser = Boolean(
    viewerUserId && station.managers.some((m) => m.stationOwner.userId === viewerUserId)
  );
  const canView =
    station.status === StationStatus.APPROVED ||
    isOwnedByCurrentUser ||
    viewerRole === 'ADMIN';

  if (!canView) return null;

  const categoryIds = station.categories.map((c) => c.categoryId);
  const [related, ads] = await Promise.all([
    prisma.radioStation.findMany({
      where: {
        status: StationStatus.APPROVED,
        id: { not: station.id },
        OR: [
          ...(categoryIds.length > 0
            ? [{ categories: { some: { categoryId: { in: categoryIds } } } }]
            : []),
          { languageId: station.languageId },
          { countryId: station.countryId },
        ],
      },
      orderBy: [{ playCount: 'desc' }],
      take: 3,
      include: stationInclude,
    }),
    getStationPageAds(station.id),
  ]);

  return {
    station: serializeStation(station),
    related: related.map(serializeStation),
    ads,
    isOwnedByCurrentUser,
  };
}

export async function getPublicStationBySlugWithMeta(
  slug: string,
  viewerUserId?: string,
  viewerRole?: string
): Promise<{
  value: Awaited<ReturnType<typeof loadPublicStationBySlug>>;
  source: CacheHitSource | 'bypass';
}> {
  if (viewerUserId) {
    return {
      value: await loadPublicStationBySlug(slug, viewerUserId, viewerRole),
      source: 'bypass',
    };
  }
  return getOrSetCached(`station:${slug}`, STATION_DETAIL_CACHE_TTL_SEC, () =>
    loadPublicStationBySlug(slug)
  );
}

export async function getPublicStationBySlug(
  slug: string,
  viewerUserId?: string,
  viewerRole?: string
) {
  const { value } = await getPublicStationBySlugWithMeta(slug, viewerUserId, viewerRole);
  return value;
}

export async function getHomepageDataWithMeta() {
  return getOrSetCached('homepage', HOMEPAGE_CACHE_TTL_SEC, async () => {
    const [stations, categories, locations] = await withDbRetry(() =>
      Promise.all([
        prisma.radioStation.findMany({
          where: { status: StationStatus.APPROVED },
          orderBy: [{ isFeatured: 'desc' }, { playCount: 'desc' }],
          take: 4,
          include: stationInclude,
        }),
        getActiveCategories(),
        getLocationTree(),
      ])
    );

    const serialized = stations.map(serializeStation);
    return {
      featured: serialized,
      popular: serialized,
      trending: serialized,
      recent: serialized,
      recommended: serialized,
      categories,
      locations,
      ads: {
        topBanner: null,
        belowPlayer: null,
        bottomBanner: null,
      },
      promoBanner: null,
    };
  });
}

export async function getHomepageData() {
  const { value } = await getHomepageDataWithMeta();
  return value;
}

export async function getActiveCategoriesWithMeta(): Promise<{
  value: CategoryDTO[];
  source: CacheHitSource;
}> {
  return getOrSetCached('categories', TAXONOMY_CACHE_TTL_SEC, async () => {
    const categories = await withDbRetry(() =>
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: {
          _count: {
            select: {
              stations: {
                where: {
                  station: { status: StationStatus.APPROVED },
                },
              },
            },
          },
        },
      })
    );

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      icon: c.icon,
      stationCount: c._count.stations,
    }));
  });
}

export async function getActiveCategories(): Promise<CategoryDTO[]> {
  const { value } = await getActiveCategoriesWithMeta();
  return value;
}

export async function getLocationTreeWithMeta(): Promise<{
  value: LocationTreeDTO;
  source: CacheHitSource;
}> {
  return getOrSetCached('locations', TAXONOMY_CACHE_TTL_SEC, async () => {
    const [countries, languages] = await withDbRetry(() =>
      Promise.all([
        prisma.country.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' },
          include: {
            _count: { select: { stations: { where: { status: StationStatus.APPROVED } } } },
            states: {
              where: { isActive: true },
              orderBy: { name: 'asc' },
              include: {
                _count: { select: { stations: { where: { status: StationStatus.APPROVED } } } },
                cities: {
                  where: { isActive: true },
                  orderBy: { name: 'asc' },
                  include: {
                    _count: { select: { stations: { where: { status: StationStatus.APPROVED } } } },
                  },
                },
              },
            },
          },
        }),
        prisma.language.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' },
          include: {
            _count: { select: { stations: { where: { status: StationStatus.APPROVED } } } },
          },
        }),
      ])
    );

    return {
      countries: countries.map((country) => ({
        id: country.id,
        name: country.name,
        code: country.code,
        slug: country.slug,
        stationCount: country._count.stations,
        states: country.states.map((state) => ({
          id: state.id,
          name: state.name,
          slug: state.slug,
          stationCount: state._count.stations,
          cities: state.cities.map((city) => ({
            id: city.id,
            name: city.name,
            slug: city.slug,
            stationCount: city._count.stations,
          })),
        })),
      })),
      languages: languages.map((lang) => ({
        id: lang.id,
        name: lang.name,
        code: lang.code,
        slug: lang.slug,
        stationCount: lang._count.stations,
      })),
    };
  });
}

export async function getLocationTree(): Promise<LocationTreeDTO> {
  const { value } = await getLocationTreeWithMeta();
  return value;
}

export async function listAdminStations() {
  const stations = await prisma.radioStation.findMany({
    orderBy: [{ updatedAt: 'desc' }],
    include: stationInclude,
  });
  return stations.map(serializeStation);
}

export async function generateUniqueStationSlug(baseName: string): Promise<string> {
  const base = slugify(baseName) || 'radio-station';
  let candidate = base;
  let counter = 2;
  while (await prisma.radioStation.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}
