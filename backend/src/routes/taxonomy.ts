import { Router } from 'express';
import { sendError, sendSuccess } from '../lib/api-response';
import { getActiveCategories, getLocationTree } from '../lib/services/stations';

export const categoriesRouter = Router();
export const locationsRouter = Router();

categoriesRouter.get('/', async (_req, res) => {
  try {
    const categories = await getActiveCategories();
    return sendSuccess(res, categories);
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load categories', 500);
  }
});

locationsRouter.get('/', async (_req, res) => {
  try {
    const locations = await getLocationTree();
    return sendSuccess(res, locations);
  } catch (error) {
    console.error('GET /api/locations error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load locations and languages', 500);
  }
});
