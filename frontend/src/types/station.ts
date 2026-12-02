export type StreamStatusType = 'ONLINE' | 'OFFLINE' | 'CONNECTING' | 'UNSTABLE' | 'UNTESTED';
export type StationStatusType =
  | 'DRAFT'
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'ARCHIVED';

export interface StationStreamDTO {
  id: string;
  streamUrl: string;
  resolvedStreamUrl: string | null;
  isPrimary: boolean;
  priority: number;
  format: 'MP3' | 'AAC' | 'HLS' | 'OGG' | 'UNKNOWN';
  codec: string | null;
  bitrateKbps: number | null;
  status: StreamStatusType;
}

export interface StationCardDTO {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  logoUrl: string | null;
  logoKey?: string | null;
  coverImageUrl: string | null;
  coverImageKey?: string | null;
  websiteUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  socialLinks: Record<string, string> | null;
  status: StationStatusType;
  streamStatus: StreamStatusType;
  isDemoFixture: boolean;
  isVerified: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isRecommended: boolean;
  playCount: number;
  favouriteCount: number;
  country: { id: string; name: string; code: string; slug: string };
  state: { id: string; name: string; slug: string } | null;
  city: { id: string; name: string; slug: string } | null;
  language: { id: string; name: string; code: string; slug: string };
  categories: { id: string; name: string; slug: string }[];
  streams: StationStreamDTO[];
  createdAt: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  stationCount: number;
}

export interface LocationTreeDTO {
  countries: {
    id: string;
    name: string;
    code: string;
    slug: string;
    stationCount: number;
    states: {
      id: string;
      name: string;
      slug: string;
      stationCount: number;
      cities: {
        id: string;
        name: string;
        slug: string;
        stationCount: number;
      }[];
    }[];
  }[];
  languages: {
    id: string;
    name: string;
    code: string;
    slug: string;
    stationCount: number;
  }[];
}
