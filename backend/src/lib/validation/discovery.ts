import { z } from 'zod';

export const discoverySearchSchema = z.object({
  mode: z
    .enum(['search', 'topclick', 'topvote', 'lastchange', 'bycountrycode', 'bylanguage', 'bytag'])
    .optional()
    .default('search'),
  q: z.string().trim().max(100).optional(),
  countryCode: z.string().trim().max(4).optional(),
  country: z.string().trim().max(80).optional(),
  language: z.string().trim().max(60).optional(),
  tag: z.string().trim().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  hideBroken: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v !== 'false'),
  useFixtures: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export const discoveryImportSchema = z.object({
  externalUuid: z.string().trim().min(1, 'External UUID is required'),
  name: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(80),
  countryCode: z.string().trim().min(2).max(2),
  state: z.string().trim().max(80).optional().nullable(),
  language: z.string().trim().min(2).max(60),
  languageCode: z.string().trim().min(1).max(10),
  tags: z.array(z.string().trim()).max(12).default([]),
  logoUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  homepageUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  streamUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('http://') || u.startsWith('https://')),
  resolvedStreamUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('http://') || u.startsWith('https://'))
    .optional()
    .nullable()
    .or(z.literal('')),
  codec: z.string().trim().max(40).optional().nullable(),
  bitrateKbps: z.coerce.number().int().min(8).max(2000).optional().nullable(),
  format: z.enum(['MP3', 'AAC', 'HLS', 'OGG', 'UNKNOWN']).default('UNKNOWN'),
  lastCheckOk: z.boolean().optional().default(false),
  isDemoFixture: z.boolean().optional().default(false),
  rawPayload: z.record(z.unknown()).optional(),
});

export const discoveryReviewSchema = z.object({
  stationId: z.string().uuid('Valid station ID is required'),
  decision: z.enum(['APPROVE', 'REJECT', 'REQUEST_CHANGES']),
  isVerified: z.boolean().optional(),
  rightsConfirmed: z.boolean().optional(),
  verificationNotes: z.string().trim().max(2000).optional().nullable(),
});
