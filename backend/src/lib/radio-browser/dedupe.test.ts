import { describe, expect, it } from 'vitest';
import { matchStationAgainstExisting } from './dedupe';
import { NormalizedDiscoveryStation } from './types';

const baseCandidate: NormalizedDiscoveryStation = {
  externalSource: 'radio-browser',
  externalUuid: 'uuid-new',
  name: 'Alpha FM',
  country: 'India',
  countryCode: 'IN',
  state: 'Delhi',
  language: 'Hindi',
  languageCode: 'hi',
  tags: ['hindi'],
  logoUrl: null,
  homepageUrl: null,
  streamUrl: 'https://stream.alpha.fm/live.mp3',
  resolvedStreamUrl: 'https://cdn.alpha.fm/live.mp3',
  codec: 'MP3',
  bitrateKbps: 128,
  format: 'MP3',
  isHls: false,
  lastCheckOk: true,
  lastCheckedAt: null,
  clickCount: 10,
  votes: 2,
  rawPayload: {
    stationuuid: 'uuid-new',
    name: 'Alpha FM',
    url: 'https://stream.alpha.fm/live.mp3',
  },
};

describe('matchStationAgainstExisting', () => {
  it('detects duplicate by externalUuid', () => {
    const match = matchStationAgainstExisting(baseCandidate, [
      {
        id: 'st-1',
        name: 'Different Name',
        status: 'APPROVED',
        externalUuid: 'uuid-new',
        countryCode: 'US',
        streamUrls: [],
      },
    ]);
    expect(match.isDuplicate).toBe(true);
    expect(match.reason).toBe('EXTERNAL_UUID');
  });

  it('detects duplicate by normalized stream URL', () => {
    const match = matchStationAgainstExisting(baseCandidate, [
      {
        id: 'st-2',
        name: 'Other Name',
        status: 'PENDING',
        externalUuid: null,
        countryCode: 'US',
        streamUrls: ['http://CDN.ALPHA.FM/live.mp3/'],
      },
    ]);
    expect(match.isDuplicate).toBe(true);
    expect(match.reason).toBe('STREAM_URL');
  });

  it('detects duplicate by station name and country code', () => {
    const match = matchStationAgainstExisting(baseCandidate, [
      {
        id: 'st-3',
        name: '  alpha fm ',
        status: 'APPROVED',
        externalUuid: null,
        countryCode: 'in',
        streamUrls: ['https://other.stream.fm/a.mp3'],
      },
    ]);
    expect(match.isDuplicate).toBe(true);
    expect(match.reason).toBe('NAME_COUNTRY');
  });
});
