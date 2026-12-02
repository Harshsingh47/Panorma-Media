import { z } from 'zod';

export const registerUserSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  phone: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['LISTENER', 'STATION_OWNER']).default('LISTENER'),
  organizationName: z.string().trim().max(120).optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const registerStationOwnerAndStationSchema = z.object({
  // Owner fields (optional if already logged in)
  ownerName: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  phone: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(6).max(128).optional(),
  organizationName: z.string().trim().max(120).optional().nullable(),

  // Station fields
  stationName: z.string().trim().min(2, 'Station name is required').max(120),
  tagline: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(4000),
  countryId: z.string().uuid('Valid country is required'),
  stateId: z.string().uuid().optional().nullable().or(z.literal('')),
  cityId: z.string().uuid().optional().nullable().or(z.literal('')),
  languageId: z.string().uuid('Valid language is required'),
  categoryIds: z.array(z.string().uuid()).min(1, 'Select at least one category'),
  websiteUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  contactEmail: z.string().trim().email().optional().nullable().or(z.literal('')),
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
    .refine(
      (u) => u.startsWith('http://') || u.startsWith('https://'),
      'Fallback stream URL must use http or https'
    )
    .optional()
    .nullable()
    .or(z.literal('')),
  format: z.enum(['MP3', 'AAC', 'HLS', 'OGG', 'UNKNOWN']).default('MP3'),
  rightsDeclarationAccepted: z.literal(true, {
    errorMap: () => ({
      message: 'You must accept the broadcasting & branding rights declaration.',
    }),
  }),
});
