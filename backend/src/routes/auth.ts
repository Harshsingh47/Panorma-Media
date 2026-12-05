import { Router } from 'express';
import { prisma } from '../lib/db';
import { sendError, sendSuccess } from '../lib/api-response';
import {
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from '../lib/auth/session';
import { loginSchema, registerUserSchema } from '../lib/validation/auth';
import { AuthenticatedRequest } from '../middleware/auth';
import { applyNoStoreHeaders } from '../middleware/http-cache';

export const authRouter = Router();

async function getUserProfileWithStations(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      status: true,
      stationOwner: {
        select: {
          id: true,
          organizationName: true,
          stations: {
            select: {
              role: true,
              station: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  status: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    status: user.status,
    stationOwnerId: user.stationOwner?.id ?? null,
    organizationName: user.stationOwner?.organizationName ?? null,
    ownedStations:
      user.stationOwner?.stations.map((m) => ({
        id: m.station.id,
        name: m.station.name,
        slug: m.station.slug,
        status: m.station.status,
        managerRole: m.role,
      })) ?? [],
  };
}

authRouter.post('/register', async (req, res) => {
  applyNoStoreHeaders(res);
  try {
    const parsed = registerUserSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid registration details', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return sendError(res, 'CONFLICT', 'An account with this email already exists', 409);
    }

    const passwordHash = await hashPassword(data.password);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          fullName: data.fullName,
          phone: data.phone || null,
          role: data.role,
          status: 'ACTIVE',
          emailVerifiedAt: new Date(),
        },
      });

      if (data.role === 'STATION_OWNER') {
        await tx.stationOwner.create({
          data: {
            userId: user.id,
            organizationName: data.organizationName || null,
            contactEmail: user.email,
            contactPhone: user.phone,
            verifiedAt: new Date(),
          },
        });
      }

      return user;
    });

    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      role: created.role,
    });
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    const profile = await getUserProfileWithStations(created.id);
    return sendSuccess(res, profile, 201);
  } catch (error) {
    console.error('POST /api/auth/register error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Registration failed', 500);
  }
});

authRouter.post('/login', async (req, res) => {
  applyNoStoreHeaders(res);
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid login credentials', 400, parsed.error.flatten());
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user) {
      return sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    const profile = await getUserProfileWithStations(user.id);
    return sendSuccess(res, profile);
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Login failed', 500);
  }
});

authRouter.post('/logout', (_req, res) => {
  applyNoStoreHeaders(res);
  res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions());
  return sendSuccess(res, { loggedOut: true });
});

authRouter.get('/me', async (req: AuthenticatedRequest, res) => {
  applyNoStoreHeaders(res);
  try {
    if (!req.auth) {
      return sendSuccess(res, null);
    }
    const profile = await getUserProfileWithStations(req.auth.userId);
    return sendSuccess(res, profile);
  } catch (error) {
    console.error('GET /api/auth/me error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load current session', 500);
  }
});
