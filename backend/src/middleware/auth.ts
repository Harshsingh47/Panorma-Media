import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/db';
import { sendError } from '../lib/api-response';
import { SESSION_COOKIE_NAME, SessionPayload, verifySessionToken } from '../lib/auth/session';

export interface AuthenticatedRequest extends Request {
  auth?: SessionPayload;
}

export function attachAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  let token: string | undefined;

  if (req.cookies && typeof req.cookies[SESSION_COOKIE_NAME] === 'string') {
    token = req.cookies[SESSION_COOKIE_NAME];
  } else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7).trim();
  }

  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      req.auth = payload;
    }
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.auth) {
    return sendError(res, 'UNAUTHORIZED', 'Authentication required. Please sign in.', 401);
  }
  return next();
}

export function requireRole(...roles: SessionPayload['role'][]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return sendError(res, 'UNAUTHORIZED', 'Authentication required. Please sign in.', 401);
    }
    if (!roles.includes(req.auth.role)) {
      return sendError(res, 'FORBIDDEN', 'You do not have permission for this action.', 403);
    }
    return next();
  };
}

export async function isUserOwnerOfStation(userId: string, stationId: string): Promise<boolean> {
  const manager = await prisma.stationManager.findFirst({
    where: {
      stationId,
      stationOwner: { userId },
    },
    select: { id: true },
  });
  return Boolean(manager);
}

export async function requireStationOwner(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.auth) {
    return sendError(
      res,
      'UNAUTHORIZED',
      'Sign in as the radio station owner to manage advertisements.',
      401
    );
  }

  const rawId = req.params.id;
  const stationId = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!stationId) {
    return sendError(res, 'VALIDATION_ERROR', 'Station ID is required', 400);
  }

  const isOwner = await isUserOwnerOfStation(req.auth.userId, stationId);
  if (!isOwner) {
    return sendError(
      res,
      'FORBIDDEN',
      'Only the registered owner of this radio station has permission to add or manage its advertisements.',
      403
    );
  }

  return next();
}
