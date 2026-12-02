import { prisma } from '../db';
import { normalizeStreamUrlForDedupe } from './normalizer';
import {
  DiscoveryResultItem,
  DuplicateMatch,
  NormalizedDiscoveryStation,
} from './types';

export interface ExistingStationSnapshot {
  id: string;
  name: string;
  status: string;
  externalUuid: string | null;
  countryCode: string;
  streamUrls: string[];
}

export function matchStationAgainstExisting(
  candidate: NormalizedDiscoveryStation,
  existingList: ExistingStationSnapshot[]
): DuplicateMatch {
  const candidateStreams = [
    normalizeStreamUrlForDedupe(candidate.streamUrl),
    normalizeStreamUrlForDedupe(candidate.resolvedStreamUrl),
  ].filter((u): u is string => Boolean(u));

  const normalizedCandidateName = candidate.name.trim().toLowerCase();
  const normalizedCountry = candidate.countryCode.trim().toUpperCase();

  for (const existing of existingList) {
    if (existing.externalUuid && existing.externalUuid === candidate.externalUuid) {
      return {
        isDuplicate: true,
        reason: 'EXTERNAL_UUID',
        existingStationId: existing.id,
        existingStationName: existing.name,
        existingStationStatus: existing.status,
      };
    }

    const existingNormalizedUrls = existing.streamUrls
      .map((u) => normalizeStreamUrlForDedupe(u))
      .filter((u): u is string => Boolean(u));

    if (candidateStreams.some((cu) => existingNormalizedUrls.includes(cu))) {
      return {
        isDuplicate: true,
        reason: 'STREAM_URL',
        existingStationId: existing.id,
        existingStationName: existing.name,
        existingStationStatus: existing.status,
      };
    }

    if (
      existing.name.trim().toLowerCase() === normalizedCandidateName &&
      existing.countryCode.trim().toUpperCase() === normalizedCountry
    ) {
      return {
        isDuplicate: true,
        reason: 'NAME_COUNTRY',
        existingStationId: existing.id,
        existingStationName: existing.name,
        existingStationStatus: existing.status,
      };
    }
  }

  return {
    isDuplicate: false,
    reason: null,
    existingStationId: null,
    existingStationName: null,
    existingStationStatus: null,
  };
}

export async function annotateDuplicates(
  candidates: NormalizedDiscoveryStation[]
): Promise<DiscoveryResultItem[]> {
  if (candidates.length === 0) return [];

  const existing = await prisma.radioStation.findMany({
    select: {
      id: true,
      name: true,
      status: true,
      externalUuid: true,
      country: { select: { code: true } },
      streams: { select: { streamUrl: true, resolvedStreamUrl: true } },
    },
  });

  const snapshots: ExistingStationSnapshot[] = existing.map((row) => ({
    id: row.id,
    name: row.name,
    status: row.status,
    externalUuid: row.externalUuid,
    countryCode: row.country.code,
    streamUrls: row.streams.flatMap((s) =>
      [s.streamUrl, s.resolvedStreamUrl].filter((u): u is string => Boolean(u))
    ),
  }));

  return candidates.map((candidate) => ({
    ...candidate,
    duplicate: matchStationAgainstExisting(candidate, snapshots),
  }));
}
