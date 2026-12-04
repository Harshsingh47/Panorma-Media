import { Router } from 'express';
import { sendError, sendSuccess } from '../lib/api-response';
import { getActiveCategoriesWithMeta, getLocationTreeWithMeta } from '../lib/services/stations';
import { applyPublicCacheHeaders } from '../middleware/http-cache';

export const categoriesRouter = Router();
export const locationsRouter = Router();

categoriesRouter.get('/', async (_req, res) => {
  try {
    const { value: categories, source } = await getActiveCategoriesWithMeta();
    applyPublicCacheHeaders(res, {
      maxAge: 60,
      sMaxAge: 300,
      staleWhileRevalidate: 600,
      cacheSource: source,
    });
    return sendSuccess(res, categories);
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load categories', 500);
  }
});

locationsRouter.get('/', async (_req, res) => {
  try {
    const { value: locations, source } = await getLocationTreeWithMeta();
    applyPublicCacheHeaders(res, {
      maxAge: 60,
      sMaxAge: 300,
      staleWhileRevalidate: 600,
      cacheSource: source,
    });
    return sendSuccess(res, locations);
  } catch (error) {
    console.error('GET /api/locations error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load locations and languages', 500);
  }
});
