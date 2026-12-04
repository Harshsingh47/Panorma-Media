import { Router } from 'express';
import { sendError, sendSuccess } from '../lib/api-response';
import {
  createAdSchema,
  serveAdQuerySchema,
  updateAdSchema,
} from '../lib/validation/ad';
import {
  createAdvertisement,
  listAllAdvertisements,
  recordAdClick,
  recordAdImpression,
  serveAdForPlacementWithMeta,
  updateAdvertisement,
} from '../lib/services/ads';
import { invalidatePublicCatalogCache } from '../lib/services/stations';
import {
  AuthenticatedRequest,
  isUserOwnerOfStation,
  requireAuth,
  requireRole,
} from '../middleware/auth';
import { applyNoStoreHeaders, applyPublicCacheHeaders } from '../middleware/http-cache';

export const advertisementsRouter = Router();

advertisementsRouter.get('/serve', async (req, res) => {
  try {
    const parsed = serveAdQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid ad serve parameters', 400, parsed.error.flatten());
    }
    const { value: ad, source } = await serveAdForPlacementWithMeta(
      parsed.data.placement,
      parsed.data.stationId
    );
    applyPublicCacheHeaders(res, {
      maxAge: 15,
      sMaxAge: 30,
      staleWhileRevalidate: 60,
      cacheSource: source,
    });
    return sendSuccess(res, ad);
  } catch (error) {
    console.error('GET /api/advertisements/serve error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to serve advertisement', 500);
  }
});

advertisementsRouter.get('/', async (_req, res) => {
  try {
    applyNoStoreHeaders(res);
    const ads = await listAllAdvertisements();
    return sendSuccess(res, ads);
  } catch (error) {
    console.error('GET /api/advertisements error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load advertisements', 500);
  }
});

advertisementsRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const parsed = createAdSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid advertisement data', 400, parsed.error.flatten());
    }

    if (parsed.data.ownershipScope === 'STATION_OWNED') {
      if (!parsed.data.stationId) {
        return sendError(res, 'VALIDATION_ERROR', 'stationId is required for station-owned ads', 400);
      }
      const isOwner = await isUserOwnerOfStation(req.auth!.userId, parsed.data.stationId);
      if (!isOwner) {
        return sendError(
          res,
          'FORBIDDEN',
          'Only the registered owner of this radio station can add station advertisements.',
          403
        );
      }
    } else if (req.auth!.role !== 'ADMIN') {
      return sendError(res, 'FORBIDDEN', 'Only platform administrators can create platform campaigns.', 403);
    }

    const created = await createAdvertisement(parsed.data);
    await invalidatePublicCatalogCache();
    return sendSuccess(res, created, 201);
  } catch (error) {
    console.error('POST /api/advertisements error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to create advertisement', 500);
  }
});

advertisementsRouter.patch('/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const parsed = updateAdSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid advertisement update', 400, parsed.error.flatten());
    }
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const updated = await updateAdvertisement(id, parsed.data);
    if (!updated) {
      return sendError(res, 'NOT_FOUND', 'Advertisement not found', 404);
    }
    await invalidatePublicCatalogCache();
    return sendSuccess(res, updated);
  } catch (error) {
    console.error('PATCH /api/advertisements/:id error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to update advertisement', 500);
  }
});

advertisementsRouter.post('/:id/impression', async (req, res) => {
  try {
    const updated = await recordAdImpression(req.params.id);
    return sendSuccess(res, updated);
  } catch {
    return sendError(res, 'NOT_FOUND', 'Advertisement not found', 404);
  }
});

advertisementsRouter.post('/:id/click', async (req, res) => {
  try {
    const updated = await recordAdClick(req.params.id);
    return sendSuccess(res, updated);
  } catch {
    return sendError(res, 'NOT_FOUND', 'Advertisement not found', 404);
  }
});
