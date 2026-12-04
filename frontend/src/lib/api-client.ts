import { CategoryDTO, LocationTreeDTO, StationCardDTO } from '@/types/station';
import { AdvertisementDTO } from '@/types/ad';
import { AuthUserDTO } from '@/types/auth';

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  meta?: ApiMeta;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface HomepageDataDTO {
  featured: StationCardDTO[];
  popular: StationCardDTO[];
  trending: StationCardDTO[];
  recent: StationCardDTO[];
  recommended: StationCardDTO[];
  categories: CategoryDTO[];
  locations: LocationTreeDTO;
  ads?: {
    topBanner: AdvertisementDTO | null;
    belowPlayer: AdvertisementDTO | null;
    bottomBanner: AdvertisementDTO | null;
  };
  promoBanner: {
    id: string;
    title: string;
    content: Record<string, unknown>;
  } | null;
}

export interface ImportedReviewStation extends StationCardDTO {
  rightsConfirmed: boolean;
  verificationNotes: string | null;
  externalUuid: string | null;
}

function getBackendBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return '';
  }
  return (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(
    /\/+$/,
    ''
  );
}

interface ApiGetOptions {
  cookieHeader?: string;
  revalidateSeconds?: number;
}

function buildFetchCacheInit(opts?: ApiGetOptions): RequestInit {
  if (opts?.cookieHeader) {
    return {
      cache: 'no-store',
      headers: { cookie: opts.cookieHeader },
    };
  }
  if (typeof opts?.revalidateSeconds === 'number' && opts.revalidateSeconds > 0) {
    return {
      next: { revalidate: opts.revalidateSeconds },
    };
  }
  return { cache: 'no-store' };
}

async function apiGet<T>(
  path: string,
  cookieHeaderOrOpts?: string | ApiGetOptions
): Promise<{ data: T; meta?: ApiMeta }> {
  const baseUrl = getBackendBaseUrl();
  const opts =
    typeof cookieHeaderOrOpts === 'string'
      ? { cookieHeader: cookieHeaderOrOpts }
      : cookieHeaderOrOpts;

  const res = await fetch(`${baseUrl}${path}`, buildFetchCacheInit(opts));
  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.success || json.data === undefined) {
    throw new Error(json.error?.message || `Backend request failed (${res.status})`);
  }
  return { data: json.data, meta: json.meta };
}

export async function fetchHomepageData(): Promise<HomepageDataDTO> {
  const { data } = await apiGet<HomepageDataDTO>('/api/stations/homepage', {
    revalidateSeconds: 60,
  });
  return data;
}

export async function fetchStationsDirectory(
  params: Record<string, string | undefined>
): Promise<{ items: StationCardDTO[]; meta: ApiMeta }> {
  const search = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val) search.set(key, val);
  }
  const qs = search.toString();
  const { data, meta } = await apiGet<StationCardDTO[]>(
    `/api/stations${qs ? `?${qs}` : ''}`,
    { revalidateSeconds: 60 }
  );
  return {
    items: data,
    meta: meta ?? { page: 1, limit: 12, total: data.length, totalPages: 1 },
  };
}

export async function fetchStationBySlug(
  slug: string,
  cookieHeader?: string
): Promise<{
  station: StationCardDTO;
  related: StationCardDTO[];
  ads?: {
    topBanner: AdvertisementDTO | null;
    belowPlayer: AdvertisementDTO | null;
    sidebar: AdvertisementDTO | null;
    bottomBanner: AdvertisementDTO | null;
    stationAds: AdvertisementDTO[];
  };
  isOwnedByCurrentUser?: boolean;
} | null> {
  const baseUrl = getBackendBaseUrl();
  const res = await fetch(
    `${baseUrl}/api/stations/${encodeURIComponent(slug)}`,
    buildFetchCacheInit({
      cookieHeader: cookieHeader || undefined,
      revalidateSeconds: cookieHeader ? undefined : 60,
    })
  );
  if (res.status === 404) return null;
  const json = (await res.json()) as ApiResponse<{
    station: StationCardDTO;
    related: StationCardDTO[];
    ads?: {
      topBanner: AdvertisementDTO | null;
      belowPlayer: AdvertisementDTO | null;
      sidebar: AdvertisementDTO | null;
      bottomBanner: AdvertisementDTO | null;
      stationAds: AdvertisementDTO[];
    };
    isOwnedByCurrentUser?: boolean;
  }>;
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.error?.message || `Failed to load station (${res.status})`);
  }
  return json.data;
}

export async function fetchStationAds(
  stationId: string,
  cookieHeader?: string
): Promise<AdvertisementDTO[]> {
  const { data } = await apiGet<AdvertisementDTO[]>(
    `/api/stations/${encodeURIComponent(stationId)}/ads`,
    cookieHeader
  );
  return data;
}

export async function fetchCurrentUser(cookieHeader?: string): Promise<AuthUserDTO | null> {
  try {
    const baseUrl = getBackendBaseUrl();
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      cache: 'no-store',
      ...(cookieHeader ? { headers: { cookie: cookieHeader } } : {}),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<AuthUserDTO | null>;
    return json.data ?? null;
  } catch {
    return null;
  }
}

export async function fetchAllAds(): Promise<AdvertisementDTO[]> {
  const { data } = await apiGet<AdvertisementDTO[]>('/api/advertisements');
  return data;
}

export async function fetchAdForPlacement(
  placement: string,
  stationId?: string
): Promise<AdvertisementDTO | null> {
  const params = new URLSearchParams({ placement });
  if (stationId) params.set('stationId', stationId);
  const { data } = await apiGet<AdvertisementDTO | null>(
    `/api/advertisements/serve?${params.toString()}`,
    { revalidateSeconds: 30 }
  );
  return data;
}

export async function fetchActiveCategories(): Promise<CategoryDTO[]> {
  const { data } = await apiGet<CategoryDTO[]>('/api/categories', {
    revalidateSeconds: 300,
  });
  return data;
}

export async function fetchLocationTree(): Promise<LocationTreeDTO> {
  const { data } = await apiGet<LocationTreeDTO>('/api/locations', {
    revalidateSeconds: 300,
  });
  return data;
}

export async function fetchAdminStations(): Promise<StationCardDTO[]> {
  const { data } = await apiGet<StationCardDTO[]>('/api/stations/admin');
  return data;
}

export async function fetchImportedStationsForReview(): Promise<ImportedReviewStation[]> {
  const { data } = await apiGet<ImportedReviewStation[]>('/api/radio-discovery/review');
  return data;
}
