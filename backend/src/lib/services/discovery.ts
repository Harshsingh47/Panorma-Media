import { Prisma, StationSourceType, StationStatus, StreamStatus } from '@prisma/client';
import { prisma } from '../db';
import { slugify } from '../validation/station';
import { normalizeStreamUrlForDedupe } from '../radio-browser/normalizer';
import { generateUniqueStationSlug, serializeStation } from './stations';

export interface ImportDiscoveryInput {
  externalUuid: string;
  name: string;
  country: string;
  countryCode: string;
  state?: string | null;
  language: string;
  languageCode: string;
  tags: string[];
  logoUrl?: string | null;
  homepageUrl?: string | null;
  streamUrl: string;
  resolvedStreamUrl?: string | null;
  codec?: string | null;
  bitrateKbps?: number | null;
  format: 'MP3' | 'AAC' | 'HLS' | 'OGG' | 'UNKNOWN';
  lastCheckOk?: boolean;
  isDemoFixture?: boolean;
  rawPayload?: Record<string, unknown>;
}

export class DuplicateStationError extends Error {
  constructor(
    message: string,
    public readonly reason: string,
    public readonly existingStationId: string
  ) {
    super(message);
    this.name = 'DuplicateStationError';
  }
}

export async function importDiscoveredStation(input: ImportDiscoveryInput) {
  // 1. Strict duplicate check before creating
  const byUuid = await prisma.radioStation.findUnique({
    where: { externalUuid: input.externalUuid },
    select: { id: true, name: true },
  });
  if (byUuid) {
    throw new DuplicateStationError(
      `Station "${byUuid.name}" is already imported with UUID ${input.externalUuid}`,
      'EXTERNAL_UUID',
      byUuid.id
    );
  }

  const candidateNormalizedUrls = [
    normalizeStreamUrlForDedupe(input.streamUrl),
    normalizeStreamUrlForDedupe(input.resolvedStreamUrl),
  ].filter((u): u is string => Boolean(u));

  const existingStreams = await prisma.stationStream.findMany({
    select: { stationId: true, streamUrl: true, resolvedStreamUrl: true },
  });
  for (const s of existingStreams) {
    const u1 = normalizeStreamUrlForDedupe(s.streamUrl);
    const u2 = normalizeStreamUrlForDedupe(s.resolvedStreamUrl);
    if (candidateNormalizedUrls.some((cu) => cu === u1 || cu === u2)) {
      throw new DuplicateStationError(
        'A station with this exact streaming endpoint already exists in the database.',
        'STREAM_URL',
        s.stationId
      );
    }
  }

  const countryCode = input.countryCode.toUpperCase();
  const countrySlug = slugify(input.country) || countryCode.toLowerCase();

  return prisma.$transaction(async (tx) => {
    // 2. Upsert Country
    const country = await tx.country.upsert({
      where: { code: countryCode },
      update: {},
      create: {
        name: input.country,
        code: countryCode,
        slug: countrySlug,
      },
    });

    // 3. Upsert optional State
    let stateId: string | null = null;
    if (input.state && input.state.trim()) {
      const stateSlug = slugify(input.state) || 'region';
      const state = await tx.state.upsert({
        where: { countryId_slug: { countryId: country.id, slug: stateSlug } },
        update: {},
        create: {
          countryId: country.id,
          name: input.state.trim(),
          slug: stateSlug,
        },
      });
      stateId = state.id;
    }

    // 4. Upsert Language
    const langCode = input.languageCode.toLowerCase();
    const langSlug = slugify(input.language) || langCode;
    const language = await tx.language.upsert({
      where: { code: langCode },
      update: {},
      create: {
        name: input.language,
        code: langCode,
        slug: langSlug,
      },
    });

    // 5. Match tags to existing active categories (fallback to first active category if none match)
    const allCategories = await tx.category.findMany({ where: { isActive: true } });
    const matchedCategoryIds = new Set<string>();
    for (const tag of input.tags) {
      const tagSlug = slugify(tag);
      const match = allCategories.find(
        (c) =>
          c.slug === tagSlug ||
          c.slug.includes(tagSlug) ||
          c.name.toLowerCase().includes(tag.toLowerCase())
      );
      if (match) matchedCategoryIds.add(match.id);
    }
    if (matchedCategoryIds.size === 0 && allCategories[0]) {
      matchedCategoryIds.add(allCategories[0].id);
    }

    // 6. Generate unique slug & create UNVERIFIED PENDING station
    const slug = await generateUniqueStationSlug(input.name);
    const streamStatus: StreamStatus = input.lastCheckOk ? 'ONLINE' : 'UNTESTED';

    const created = await tx.radioStation.create({
      data: {
        name: input.name,
        slug,
        tagline: input.tags.slice(0, 3).join(' · ') || null,
        description: `Imported from Radio Browser directory (${input.country}, ${input.language}). Pending verification of stream playability and broadcasting authorization.`,
        countryId: country.id,
        stateId,
        languageId: language.id,
        logoUrl: input.logoUrl || null,
        websiteUrl: input.homepageUrl || null,
        status: StationStatus.PENDING,
        sourceType: StationSourceType.RADIO_BROWSER,
        externalSource: 'radio-browser',
        externalUuid: input.externalUuid,
        isVerified: false,
        rightsConfirmed: false,
        isDemoFixture: Boolean(input.isDemoFixture),
        lastExternalCheckAt: new Date(),
        streamStatus,
        categories: {
          create: Array.from(matchedCategoryIds).map((categoryId) => ({ categoryId })),
        },
        streams: {
          create: {
            streamUrl: input.streamUrl,
            resolvedStreamUrl: input.resolvedStreamUrl || null,
            isPrimary: true,
            priority: 1,
            format: input.format,
            codec: input.codec || null,
            bitrateKbps: input.bitrateKbps ?? null,
            status: streamStatus,
          },
        },
      },
      include: {
        country: { select: { id: true, name: true, code: true, slug: true } },
        state: { select: { id: true, name: true, slug: true } },
        city: { select: { id: true, name: true, slug: true } },
        language: { select: { id: true, name: true, code: true, slug: true } },
        categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
        streams: {
          orderBy: [{ isPrimary: 'desc' }, { priority: 'asc' }],
          select: {
            id: true,
            streamUrl: true,
            resolvedStreamUrl: true,
            isPrimary: true,
            priority: true,
            format: true,
            codec: true,
            bitrateKbps: true,
            status: true,
          },
        },
      },
    });

    await tx.discoveryImportLog.create({
      data: {
        externalSource: 'radio-browser',
        externalUuid: input.externalUuid,
        stationId: created.id,
        stationName: created.name,
        rawPayload: (input.rawPayload ?? {}) as Prisma.InputJsonValue,
        importStatus: 'IMPORTED_PENDING',
        notes: input.isDemoFixture ? 'Imported from offline development fixtures' : 'Imported via Radio Browser API',
      },
    });

    return serializeStation(created);
  });
}

export async function listImportedStationsForReview() {
  const rows = await prisma.radioStation.findMany({
    where: { sourceType: StationSourceType.RADIO_BROWSER },
    orderBy: [{ createdAt: 'desc' }],
    include: {
      country: { select: { id: true, name: true, code: true, slug: true } },
      state: { select: { id: true, name: true, slug: true } },
      city: { select: { id: true, name: true, slug: true } },
      language: { select: { id: true, name: true, code: true, slug: true } },
      categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
      streams: {
        orderBy: [{ isPrimary: 'desc' }, { priority: 'asc' }],
        select: {
          id: true,
          streamUrl: true,
          resolvedStreamUrl: true,
          isPrimary: true,
          priority: true,
          format: true,
          codec: true,
          bitrateKbps: true,
          status: true,
        },
      },
    },
  });

  return rows.map((r) => ({
    ...serializeStation(r),
    rightsConfirmed: r.rightsConfirmed,
    verificationNotes: r.verificationNotes,
    externalUuid: r.externalUuid,
  }));
}

export async function reviewImportedStation(params: {
  stationId: string;
  decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES';
  isVerified?: boolean;
  rightsConfirmed?: boolean;
  verificationNotes?: string | null;
}) {
  const station = await prisma.radioStation.findUnique({ where: { id: params.stationId } });
  if (!station) {
    return null;
  }

  if (params.decision === 'APPROVE' && !params.rightsConfirmed) {
    throw new Error(
      'RIGHTS_CONFIRMATION_REQUIRED: You must verify authorization to list this station and distribute its stream before publishing.'
    );
  }

  const nextStatus: StationStatus =
    params.decision === 'APPROVE'
      ? 'APPROVED'
      : params.decision === 'REJECT'
        ? 'REJECTED'
        : 'CHANGES_REQUESTED';

  const updated = await prisma.radioStation.update({
    where: { id: params.stationId },
    data: {
      status: nextStatus,
      isVerified: params.decision === 'APPROVE' ? (params.isVerified ?? true) : false,
      rightsConfirmed: params.decision === 'APPROVE' ? true : Boolean(params.rightsConfirmed),
      rightsConfirmedAt: params.decision === 'APPROVE' ? new Date() : station.rightsConfirmedAt,
      verificationNotes: params.verificationNotes ?? station.verificationNotes,
      publishedAt: params.decision === 'APPROVE' ? station.publishedAt ?? new Date() : station.publishedAt,
    },
    include: {
      country: { select: { id: true, name: true, code: true, slug: true } },
      state: { select: { id: true, name: true, slug: true } },
      city: { select: { id: true, name: true, slug: true } },
      language: { select: { id: true, name: true, code: true, slug: true } },
      categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
      streams: {
        orderBy: [{ isPrimary: 'desc' }, { priority: 'asc' }],
        select: {
          id: true,
          streamUrl: true,
          resolvedStreamUrl: true,
          isPrimary: true,
          priority: true,
          format: true,
          codec: true,
          bitrateKbps: true,
          status: true,
        },
      },
    },
  });

  return serializeStation(updated);
}
