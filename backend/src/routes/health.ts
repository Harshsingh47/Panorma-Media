import { Router } from 'express';
import { prisma } from '../lib/db';
import { sendError, sendSuccess } from '../lib/api-response';
import {
  getStorageBucketName,
  isNeonStorageConfigured,
  listMediaObjects,
} from '../lib/storage/neon-storage';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  let dbConnected = false;
  let storageStatus: 'connected' | 'unconfigured' | 'error' = 'unconfigured';

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  if (isNeonStorageConfigured()) {
    try {
      await listMediaObjects('stations/');
      storageStatus = 'connected';
    } catch {
      storageStatus = 'error';
    }
  }

  if (!dbConnected) {
    return sendError(res, 'DB_UNAVAILABLE', 'Database connection failed', 503, {
      database: 'disconnected',
      objectStorage: storageStatus,
    });
  }

  return sendSuccess(res, {
    status: 'ok',
    database: 'connected',
    branch: process.env.NEON_BRANCH || 'unknown',
    objectStorage: {
      status: storageStatus,
      bucket: getStorageBucketName(),
    },
  });
});
