import { StreamFormat } from '@prisma/client';
import { NormalizedDiscoveryStation, RadioBrowserStationRaw } from './types';

export function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeStreamUrlForDedupe(raw?: string | null): string | null {
  const safe = sanitizeHttpUrl(raw);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    const hostname = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname.replace(/\/+$/, '') || '';
    return `${hostname}${parsed.port ? `:${parsed.port}` : ''}${pathname}${parsed.search}`.toLowerCase();
  } catch {
    return null;
  }
}

export function mapCodecToStreamFormat(
  codec?: string | null,
  hls?: number,
  streamUrl?: string | null
): StreamFormat {
  const upperCodec = (codec ?? '').trim().toUpperCase();
  const lowerUrl = (streamUrl ?? '').toLowerCase();

  if (hls === 1 || lowerUrl.includes('.m3u8') || upperCodec.includes('HLS')) {
    return 'HLS';
  }
  if (upperCodec.includes('MP3') || upperCodec === 'MPEG') {
    return 'MP3';
  }
  if (upperCodec.includes('AAC')) {
    return 'AAC';
  }
  if (upperCodec.includes('OGG') || upperCodec.includes('VORBIS') || upperCodec.includes('OPUS')) {
    return 'OGG';
  }
  if (lowerUrl.endsWith('.mp3')) return 'MP3';
  if (lowerUrl.endsWith('.aac') || lowerUrl.endsWith('.aacp')) return 'AAC';
  if (lowerUrl.endsWith('.ogg') || lowerUrl.endsWith('.opus')) return 'OGG';
  return 'UNKNOWN';
}

function parsePrimaryLanguage(language?: string, languageCodes?: string): { name: string; code: string } {
  const firstLang = (language ?? '')
    .split(',')
    .map((s) => s.trim())
    .find(Boolean);
  const firstCode = (languageCodes ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .find(Boolean);

  if (!firstLang) {
    return { name: 'English', code: firstCode || 'en' };
  }
  const formattedName = firstLang.charAt(0).toUpperCase() + firstLang.slice(1).toLowerCase();
  return {
    name: formattedName,
    code: (firstCode || formattedName.slice(0, 2).toLowerCase()).slice(0, 10),
  };
}

export function normalizeRadioBrowserStation(
  raw: RadioBrowserStationRaw,
  isDemoFixture = false
): NormalizedDiscoveryStation | null {
  const uuid = (raw.stationuuid ?? '').trim();
  const streamUrl = sanitizeHttpUrl(raw.url);
  const resolvedStreamUrl = sanitizeHttpUrl(raw.url_resolved);
  const primaryStream = resolvedStreamUrl ?? streamUrl;

  if (!uuid || !primaryStream) {
    return null;
  }

  const cleanName = (raw.name ?? '').trim().replace(/\s+/g, ' ') || `Unnamed Station (${uuid.slice(0, 6)})`;
  const countryCode = (raw.countrycode ?? '').trim().toUpperCase().slice(0, 2) || 'XX';
  const countryName = (raw.country ?? '').trim() || (countryCode === 'XX' ? 'International' : countryCode);
  const stateName = (raw.state ?? '').trim() || null;
  const lang = parsePrimaryLanguage(raw.language, raw.languagecodes);
  const tags = (raw.tags ?? '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2 && t.length <= 40)
    .slice(0, 8);

  const bitrate = typeof raw.bitrate === 'number' && raw.bitrate > 0 ? Math.round(raw.bitrate) : null;
  const codec = (raw.codec ?? '').trim().toUpperCase() || null;
  const isHls = raw.hls === 1 || primaryStream.toLowerCase().includes('.m3u8');

  return {
    externalSource: 'radio-browser',
    externalUuid: uuid,
    name: cleanName.slice(0, 120),
    country: countryName.slice(0, 80),
    countryCode,
    state: stateName ? stateName.slice(0, 80) : null,
    language: lang.name,
    languageCode: lang.code,
    tags,
    logoUrl: sanitizeHttpUrl(raw.favicon),
    homepageUrl: sanitizeHttpUrl(raw.homepage),
    streamUrl: streamUrl ?? primaryStream,
    resolvedStreamUrl,
    codec,
    bitrateKbps: bitrate,
    format: mapCodecToStreamFormat(codec, raw.hls, primaryStream),
    isHls,
    lastCheckOk: raw.lastcheckok === 1,
    lastCheckedAt: raw.lastchecktime_iso8601 ?? null,
    clickCount: typeof raw.clickcount === 'number' ? raw.clickcount : 0,
    votes: typeof raw.votes === 'number' ? raw.votes : 0,
    ...(isDemoFixture ? { isDemoFixture: true } : {}),
    rawPayload: raw,
  };
}
