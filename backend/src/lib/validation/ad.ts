import { z } from 'zod';

const placementEnum = z.enum([
  'TOP_BANNER',
  'BELOW_PLAYER',
  'SIDEBAR',
  'BOTTOM_BANNER',
  'MOBILE_BANNER',
  'FEATURED_PROMO',
]);

const mediaTypeEnum = z.enum(['BANNER', 'IMAGE', 'VIDEO']);

export const serveAdQuerySchema = z.object({
  placement: placementEnum,
  stationId: z.string().uuid().optional(),
});

export const createAdSchema = z.object({
  title: z.string().trim().min(3, 'Ad title is required').max(160),
  description: z.string().trim().max(400).optional().nullable(),
  badgeText: z.string().trim().max(60).optional().nullable(),
  mediaType: mediaTypeEnum.default('BANNER'),
  ownershipScope: z.enum(['STATION_OWNED', 'PLATFORM_CAMPAIGN']).default('PLATFORM_CAMPAIGN'),
  stationId: z.string().uuid().optional().nullable().or(z.literal('')),
  placementCode: placementEnum,
  imageUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/api/media/') || u.startsWith('http://') || u.startsWith('https://'),
      'Media must be an uploaded Neon Storage path or http(s) URL'
    )
    .optional()
    .nullable()
    .or(z.literal('')),
  imageKey: z.string().trim().max(300).optional().nullable().or(z.literal('')),
  destinationUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/') || u.startsWith('http://') || u.startsWith('https://'),
      'Destination URL must be a valid path or http(s) URL'
    ),
  ctaLabel: z.string().trim().min(2).max(40).default('Learn More'),
  accentColor: z.enum(['indigo', 'emerald', 'amber', 'slate']).default('indigo'),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'PAUSED', 'REJECTED', 'EXPIRED']).default('ACTIVE'),
});

export const updateAdSchema = z.object({
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'PAUSED', 'REJECTED', 'EXPIRED']).optional(),
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().max(400).optional().nullable(),
  mediaType: mediaTypeEnum.optional(),
  placementCode: placementEnum.optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (u) => u.startsWith('/api/media/') || u.startsWith('http://') || u.startsWith('https://'),
      'Media must be an uploaded Neon Storage path or http(s) URL'
    )
    .optional()
    .nullable()
    .or(z.literal('')),
  imageKey: z.string().trim().max(300).optional().nullable().or(z.literal('')),
  ctaLabel: z.string().trim().min(2).max(40).optional(),
  accentColor: z.enum(['indigo', 'emerald', 'amber', 'slate']).optional(),
  destinationUrl: z
    .string()
    .trim()
    .refine((u) => u.startsWith('/') || u.startsWith('http://') || u.startsWith('https://'))
    .optional(),
});
