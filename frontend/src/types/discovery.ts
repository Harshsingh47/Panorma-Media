export type DiscoveryMode =
  | 'search'
  | 'topclick'
  | 'topvote'
  | 'lastchange'
  | 'bycountrycode'
  | 'bylanguage'
  | 'bytag';

export interface DuplicateMatch {
  isDuplicate: boolean;
  reason: 'EXTERNAL_UUID' | 'STREAM_URL' | 'NAME_COUNTRY' | null;
  existingStationId: string | null;
  existingStationName: string | null;
  existingStationStatus: string | null;
}

export interface DiscoveryResultItem {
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
  format: 'MP3' | 'AAC' | 'HLS' | 'OGG' | 'UNKNOWN';
  isHls: boolean;
  lastCheckOk: boolean;
  lastCheckedAt: string | null;
  clickCount: number;
  votes: number;
  isDemoFixture?: boolean;
  rawPayload: Record<string, unknown>;
  duplicate: DuplicateMatch;
}
