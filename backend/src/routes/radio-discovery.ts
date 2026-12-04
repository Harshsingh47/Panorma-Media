import { Router } from 'express';
import { sendError, sendSuccess } from '../lib/api-response';
import {
  discoveryImportSchema,
  discoveryReviewSchema,
  discoverySearchSchema,
} from '../lib/validation/discovery';
import { fetchRadioBrowserStations } from '../lib/radio-browser/client';
import { annotateDuplicates } from '../lib/radio-browser/dedupe';
import {
  DuplicateStationError,
  importDiscoveredStation,
  listImportedStationsForReview,
  reviewImportedStation,
} from '../lib/services/discovery';
import { invalidatePublicCatalogCache } from '../lib/services/stations';
import { applyNoStoreHeaders } from '../middleware/http-cache';

export const radioDiscoveryRouter = Router();

radioDiscoveryRouter.get('/search', async (req, res) => {
  try {
    const parsed = discoverySearchSchema.safeParse(req.query);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid discovery search query', 400, parsed.error.flatten());
    }

    const fetchResult = await fetchRadioBrowserStations(parsed.data);

    let items;
    let dbWarning: string | null = null;
    try {
      items = await annotateDuplicates(fetchResult.stations);
    } catch {
      dbWarning = 'Database unavailable for live duplicate checking.';
      items = fetchResult.stations.map((s) => ({
        ...s,
        duplicate: {
          isDuplicate: false,
          reason: null,
          existingStationId: null,
          existingStationName: null,
          existingStationStatus: null,
        },
      }));
    }

    return sendSuccess(res, {
      items,
      mirrorUsed: fetchResult.mirrorUsed,
      cached: fetchResult.cached,
      isDemoFixture: fetchResult.isDemoFixture,
      dbWarning,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Discovery query failed';
    if (msg.startsWith('RATE_LIMIT_EXCEEDED')) {
      return sendError(res, 'RATE_LIMITED', msg, 429);
    }
    if (msg.startsWith('ALL_MIRRORS_FAILED')) {
      return sendError(
        res,
        'EXTERNAL_API_UNAVAILABLE',
        'All configured Radio Browser API mirrors failed or timed out. Check network connectivity or load development fixtures explicitly.',
        502,
        { detail: msg }
      );
    }
    console.error('GET /api/radio-discovery/search error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to search Radio Browser directory', 500);
  }
});

radioDiscoveryRouter.post('/import', async (req, res) => {
  try {
    const parsed = discoveryImportSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid import payload', 400, parsed.error.flatten());
    }

    const imported = await importDiscoveredStation(parsed.data);
    return sendSuccess(res, imported, 201);
  } catch (error) {
    if (error instanceof DuplicateStationError) {
      return sendError(res, 'DUPLICATE_STATION', error.message, 409, {
        reason: error.reason,
        existingStationId: error.existingStationId,
      });
    }
    console.error('POST /api/radio-discovery/import error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to import discovered station', 500);
  }
});

radioDiscoveryRouter.get('/review', async (_req, res) => {
  try {
    applyNoStoreHeaders(res);
    const stations = await listImportedStationsForReview();
    return sendSuccess(res, stations);
  } catch (error) {
    console.error('GET /api/radio-discovery/review error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load imported stations for review', 500);
  }
});

radioDiscoveryRouter.patch('/review', async (req, res) => {
  try {
    const parsed = discoveryReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid review decision payload', 400, parsed.error.flatten());
    }

    const updated = await reviewImportedStation(parsed.data);
    if (!updated) {
      return sendError(res, 'NOT_FOUND', 'Station not found', 404);
    }
    await invalidatePublicCatalogCache();
    return sendSuccess(res, updated);
  } catch (error) {
    const msg = error instanceof Error ? error.message : '';
    if (msg.startsWith('RIGHTS_CONFIRMATION_REQUIRED')) {
      return sendError(res, 'RIGHTS_CONFIRMATION_REQUIRED', msg, 400);
    }
    console.error('PATCH /api/radio-discovery/review error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to review imported station', 500);
  }
});
