import { describe, expect, it } from 'vitest';
import {
  adminCreateStationSchema,
  slugify,
  stationQuerySchema,
} from './station';

describe('slugify', () => {
  it('converts station names into clean URL-safe slugs', () => {
    expect(slugify('Radio Horizon 98.3 FM!')).toBe('radio-horizon-983-fm');
    expect(slugify('  Mumbai   Beats  -- Live  ')).toBe('mumbai-beats-live');
  });
});

describe('stationQuerySchema', () => {
  it('applies sensible defaults for empty params', () => {
    const parsed = stationQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(12);
    expect(parsed.sort).toBe('popular');
    expect(parsed.streamStatus).toBe('ALL');
  });

  it('rejects out-of-range page or limit values', () => {
    expect(stationQuerySchema.safeParse({ page: '0' }).success).toBe(false);
    expect(stationQuerySchema.safeParse({ limit: '100' }).success).toBe(false);
  });
});

describe('adminCreateStationSchema', () => {
  const validPayload = {
    name: 'Test Radio FM',
    description: 'A clean test station description with sufficient length.',
    countryId: '11111111-1111-4111-8111-111111111111',
    languageId: '22222222-2222-4222-8222-222222222222',
    categoryIds: ['33333333-3333-4333-8333-333333333333'],
    streamUrl: 'https://stream.example.org/live.mp3',
  };

  it('accepts valid station payload', () => {
    const res = adminCreateStationSchema.safeParse(validPayload);
    expect(res.success).toBe(true);
  });

  it('rejects non-http stream URLs to prevent unsafe schemes', () => {
    const res = adminCreateStationSchema.safeParse({
      ...validPayload,
      streamUrl: 'javascript:alert(1)',
    });
    expect(res.success).toBe(false);
  });

  it('requires at least one category', () => {
    const res = adminCreateStationSchema.safeParse({
      ...validPayload,
      categoryIds: [],
    });
    expect(res.success).toBe(false);
  });
});
