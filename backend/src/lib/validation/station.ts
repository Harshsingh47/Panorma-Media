import { z } from 'zod';

export const stationQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  country: z.string().trim().max(80).optional(),
  state: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  language: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  streamStatus: z.enum(['ALL', 'ONLINE', 'OFFLINE', 'UNSTABLE', 'UNTESTED']).optional().default('ALL'),
  sort: z.enum(['popular', 'recent', 'alphabetical']).optional().default('popular'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});

export const adminCreateStationSchema = z.object({
  name: z.string().trim().min(2, 'Station name must be at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens')
    .optional(),
  tagline: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(4000),
  countryId: z.string().uuid('Valid country is required'),
  stateId: z.string().uuid().optional().nullable().or(z.literal('')),
  cityId: z.string().uuid().optional().nullable().or(z.literal('')),
  languageId: z.string().uuid('Valid language is required'),
  categoryIds: z.array(z.string().uuid()).min(1, 'Select at least one category'),
  logoUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/api/media/') || u.startsWith('http://') || u.startsWith('https://'),
      'Logo must be a valid URL or uploaded media path'
    )
    .optional()
    .nullable()
    .or(z.literal('')),
  logoKey: z.string().trim().max(300).optional().nullable().or(z.literal('')),
  coverImageUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/api/media/') || u.startsWith('http://') || u.startsWith('https://'),
      'Cover image must be a valid URL or uploaded media path'
    )
    .optional()
    .nullable()
    .or(z.literal('')),
  coverImageKey: z.string().trim().max(300).optional().nullable().or(z.literal('')),
  websiteUrl: z.string().trim().url('Website must be a valid URL').optional().nullable().or(z.literal('')),
  contactEmail: z.string().trim().email().optional().nullable().or(z.literal('')),
  contactPhone: z.string().trim().max(30).optional().nullable(),
  streamUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/demo-streams/') || u.startsWith('http://') || u.startsWith('https://'),
      'Stream URL must use http, https, or /demo-streams/'
    ),
  fallbackStreamUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('http://') || u.startsWith('https://'), 'Fallback URL must use http or https')
    .optional()
    .nullable()
    .or(z.literal('')),
  format: z.enum(['MP3', 'AAC', 'HLS', 'OGG', 'UNKNOWN']).default('MP3'),
  bitrateKbps: z.coerce.number().int().min(16).max(1500).optional().nullable(),
  status: z
    .enum(['DRAFT', 'PENDING', 'UNDER_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'SUSPENDED', 'ARCHIVED'])
    .default('APPROVED'),
  streamStatus: z.enum(['ONLINE', 'OFFLINE', 'CONNECTING', 'UNSTABLE', 'UNTESTED']).default('UNTESTED'),
  isFeatured: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isRecommended: z.boolean().optional().default(false),
});

export const adminUpdateStationSchema = adminCreateStationSchema.partial().extend({
  status: z
    .enum(['DRAFT', 'PENDING', 'UNDER_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'SUSPENDED', 'ARCHIVED'])
    .optional(),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
