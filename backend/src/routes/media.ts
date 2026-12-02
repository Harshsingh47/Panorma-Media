import { Router } from 'express';
import multer from 'multer';
import { sendError, sendSuccess } from '../lib/api-response';
import { requireAuth } from '../middleware/auth';
import {
  checkMediaObjectExists,
  getPresignedMediaUrl,
  isNeonStorageConfigured,
  uploadMediaObject,
} from '../lib/storage/neon-storage';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

export const mediaRouter = Router();

mediaRouter.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!isNeonStorageConfigured()) {
      return sendError(
        res,
        'STORAGE_UNAVAILABLE',
        'Neon Object Storage credentials are not configured',
        503
      );
    }

    if (!req.file) {
      return sendError(res, 'VALIDATION_ERROR', 'Missing multipart file field "file"', 400);
    }

    const rawFolder = typeof req.body?.folder === 'string' ? req.body.folder : 'logos';
    const folder =
      rawFolder === 'covers' || rawFolder === 'banners' || rawFolder === 'videos'
        ? rawFolder
        : 'logos';

    const result = await uploadMediaObject({
      buffer: req.file.buffer,
      declaredMimeType: req.file.mimetype,
      folder,
    });

    return sendSuccess(res, result, 201);
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Upload failed';
    if (msg.startsWith('INVALID_UPLOAD:')) {
      return sendError(res, 'VALIDATION_ERROR', msg.replace('INVALID_UPLOAD: ', ''), 400);
    }
    console.error('POST /api/media/upload error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to upload image to Neon Object Storage', 500);
  }
});

mediaRouter.get('/url', async (req, res) => {
  try {
    const key = typeof req.query.key === 'string' ? req.query.key : '';
    if (!key) {
      return sendError(res, 'VALIDATION_ERROR', 'Query parameter "key" is required', 400);
    }

    const exists = await checkMediaObjectExists(key);
    if (!exists) {
      return sendError(res, 'NOT_FOUND', 'Media object not found', 404);
    }

    const url = await getPresignedMediaUrl(key, 3600);
    return sendSuccess(res, { key, url, expiresIn: 3600 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : '';
    if (msg === 'INVALID_OBJECT_KEY') {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid media object key', 400);
    }
    console.error('GET /api/media/url error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to generate presigned URL', 500);
  }
});

mediaRouter.get('/view', async (req, res) => {
  try {
    const key = typeof req.query.key === 'string' ? req.query.key : '';
    if (!key) {
      return sendError(res, 'VALIDATION_ERROR', 'Query parameter "key" is required', 400);
    }

    const url = await getPresignedMediaUrl(key, 3600);
    return res.redirect(302, url);
  } catch (error) {
    const msg = error instanceof Error ? error.message : '';
    if (msg === 'INVALID_OBJECT_KEY') {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid media object key', 400);
    }
    console.error('GET /api/media/view error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to redirect to media object', 500);
  }
});
