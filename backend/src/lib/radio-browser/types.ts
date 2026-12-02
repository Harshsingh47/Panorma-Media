import { StreamFormat } from '@prisma/client';

export interface RadioBrowserStationRaw {
  changeuuid?: string;
  stationuuid: string;
  name: string;
  url: string;
  url_resolved?: string;
  homepage?: string;
  favicon?: string;
  tags?: string;
  country?: string;
  countrycode?: string;
  iso_3166_2?: string;
  state?: string;
  language?: string;
  languagecodes?: string;
  votes?: number;
  lastchangetime_iso8601?: string;
  codec?: string;
  bitrate?: number;
  hls?: number;
  lastcheckok?: number;
  lastchecktime_iso8601?: string;
  clickcount?: number;
  clicktrend?: number;
}

export interface NormalizedDiscoveryStation {
  externalSource: 'radio-browser';
  externalUuid: string;
  name: string;
  country: string;
  countryCode: string;
  state: string | null;
  language: string;
  languageCode: string;
  tags: string[];
  logoUrl: string | null;
  homepageUrl: string | null;
  streamUrl: string;
  resolvedStreamUrl: string | null;
  codec: string | null;
  bitrateKbps: number | null;
  format: StreamFormat;
  isHls: boolean;
  lastCheckOk: boolean;
  lastCheckedAt: string | null;
  clickCount: number;
  votes: number;
  isDemoFixture?: boolean;
  rawPayload: RadioBrowserStationRaw;
}

export interface DuplicateMatch {
  isDuplicate: boolean;
  reason: 'EXTERNAL_UUID' | 'STREAM_URL' | 'NAME_COUNTRY' | null;
  existingStationId: string | null;
  existingStationName: string | null;
  existingStationStatus: string | null;
}

export interface DiscoveryResultItem extends NormalizedDiscoveryStation {
  duplicate: DuplicateMatch;
}

export type DiscoveryMode =
  | 'search'
  | 'topclick'
  | 'topvote'
  | 'lastchange'
  | 'bycountrycode'
  | 'bylanguage'
  | 'bytag';

export interface DiscoverySearchParams {
  mode: DiscoveryMode;
  q?: string;
  countryCode?: string;
  country?: string;
  language?: string;
  tag?: string;
  limit: number;
  hideBroken?: boolean;
  useFixtures?: boolean;
}
