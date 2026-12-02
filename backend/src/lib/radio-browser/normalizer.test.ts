import { describe, expect, it } from 'vitest';
import {
  mapCodecToStreamFormat,
  normalizeRadioBrowserStation,
  normalizeStreamUrlForDedupe,
  sanitizeHttpUrl,
} from './normalizer';

describe('sanitizeHttpUrl', () => {
  it('allows http and https URLs and rejects unsafe schemes', () => {
    expect(sanitizeHttpUrl('https://stream.example.org/radio.mp3')).toBe(
      'https://stream.example.org/radio.mp3'
    );
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeHttpUrl('ftp://files.example.org/a.mp3')).toBeNull();
    expect(sanitizeHttpUrl('not a url')).toBeNull();
  });
});

describe('mapCodecToStreamFormat', () => {
  it('identifies HLS, MP3, AAC, and OGG accurately', () => {
    expect(mapCodecToStreamFormat('AAC', 1, 'https://x.com/stream.m3u8')).toBe('HLS');
    expect(mapCodecToStreamFormat('MP3', 0, 'https://x.com/stream')).toBe('MP3');
    expect(mapCodecToStreamFormat('AAC+', 0, 'https://x.com/stream')).toBe('AAC');
    expect(mapCodecToStreamFormat('OGG', 0, 'https://x.com/stream')).toBe('OGG');
    expect(mapCodecToStreamFormat('', 0, 'https://x.com/live.mp3')).toBe('MP3');
  });
});

describe('normalizeStreamUrlForDedupe', () => {
  it('normalizes scheme and trailing slashes', () => {
    expect(normalizeStreamUrlForDedupe('HTTP://Radio.Example.com/live/')).toBe(
      'radio.example.com/live'
    );
    expect(normalizeStreamUrlForDedupe('https://radio.example.com/live')).toBe(
      'radio.example.com/live'
    );
  });
});

describe('normalizeRadioBrowserStation', () => {
  it('handles missing and inconsistent metadata gracefully', () => {
    const normalized = normalizeRadioBrowserStation({
      stationuuid: 'uuid-1234',
      name: '  Radio   City   Hindi  ',
      url: 'https://stream.example.org/city.mp3',
      url_resolved: 'https://cdn.example.org/city.mp3',
      homepage: 'javascript:alert(1)',
      favicon: 'https://cdn.example.org/logo.png',
      tags: 'bollywood, hindi, , pop',
      country: '',
      countrycode: 'in',
      state: 'Maharashtra',
      language: 'hindi, english',
      languagecodes: 'hi,en',
      codec: 'mp3',
      bitrate: 128,
      hls: 0,
      lastcheckok: 1,
      clickcount: 500,
      votes: 40,
    });

    expect(normalized).not.toBeNull();
    expect(normalized?.name).toBe('Radio City Hindi');
    expect(normalized?.countryCode).toBe('IN');
    expect(normalized?.language).toBe('Hindi');
    expect(normalized?.languageCode).toBe('hi');
    expect(normalized?.homepageUrl).toBeNull();
    expect(normalized?.logoUrl).toBe('https://cdn.example.org/logo.png');
    expect(normalized?.tags).toEqual(['bollywood', 'hindi', 'pop']);
    expect(normalized?.format).toBe('MP3');
  });

  it('returns null when uuid or valid stream URL is missing', () => {
    expect(
      normalizeRadioBrowserStation({
        stationuuid: 'uuid-only',
        name: 'Broken',
        url: 'invalid-url',
      })
    ).toBeNull();
  });
});
