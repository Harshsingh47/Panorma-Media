import './lib/env';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { healthRouter } from './routes/health';
import { stationsRouter } from './routes/stations';
import { categoriesRouter, locationsRouter } from './routes/taxonomy';
import { radioDiscoveryRouter } from './routes/radio-discovery';
import { mediaRouter } from './routes/media';
import { advertisementsRouter } from './routes/advertisements';
import { authRouter } from './routes/auth';
import { stationApplicationsRouter } from './routes/station-applications';
import { attachAuth } from './middleware/auth';
import { sendError } from './lib/api-response';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use(attachAuth);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/station-applications', stationApplicationsRouter);
  app.use('/api/stations', stationsRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/locations', locationsRouter);
  app.use('/api/radio-discovery', radioDiscoveryRouter);
  app.use('/api/media', mediaRouter);
  app.use('/api/advertisements', advertisementsRouter);

  app.use((_req, res) => {
    return sendError(res, 'NOT_FOUND', 'API endpoint not found', 404);
  });

  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('Unhandled API error:', err);
      return sendError(res, 'INTERNAL_ERROR', 'Internal server error', 500);
    }
  );

  return app;
}

const app = createApp();

export default app;
