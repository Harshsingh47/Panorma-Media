import { Router } from 'express';
import { prisma } from '../lib/db';
import { sendError, sendSuccess } from '../lib/api-response';
import {
  getSessionCookieOptions,
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '../lib/auth/session';
import { registerStationOwnerAndStationSchema } from '../lib/validation/auth';
import { generateUniqueStationSlug, serializeStation } from '../lib/services/stations';
import { AuthenticatedRequest } from '../middleware/auth';
import { applyNoStoreHeaders } from '../middleware/http-cache';

export const stationApplicationsRouter = Router();

stationApplicationsRouter.post('/register-station', async (req: AuthenticatedRequest, res) => {
  applyNoStoreHeaders(res);
  try {
    const parsed = registerStationOwnerAndStationSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(
        res,
        'VALIDATION_ERROR',
        'Invalid station registration form',
        400,
        parsed.error.flatten()
      );
    }

    const data = parsed.data;
    let targetUserId = req.auth?.userId;

    // If not already logged in, require owner account fields
    if (!targetUserId) {
      if (!data.ownerName || !data.email || !data.password) {
        return sendError(
          res,
          'VALIDATION_ERROR',
          'Owner name, email, and password are required when creating a new station owner account',
          400
        );
      }

      const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
      if (existingUser) {
        return sendError(
          res,
          'CONFLICT',
          'An account with this email already exists. Please sign in first to register another station.',
          409
        );
      }
    }

    const [slug, precomputedPasswordHash] = await Promise.all([
      generateUniqueStationSlug(data.stationName),
      targetUserId ? Promise.resolve(null) : hashPassword(data.password!),
    ]);

    const result = await prisma.$transaction(
      async (tx) => {
      let userRecord;
      if (targetUserId) {
        userRecord = await tx.user.findUniqueOrThrow({ where: { id: targetUserId } });
        if (userRecord.role === 'LISTENER') {
          userRecord = await tx.user.update({
            where: { id: userRecord.id },
            data: { role: 'STATION_OWNER' },
          });
        }
      } else {
        userRecord = await tx.user.create({
          data: {
            email: data.email!,
            passwordHash: precomputedPasswordHash!,
            fullName: data.ownerName!,
            phone: data.phone || null,
            role: 'STATION_OWNER',
            status: 'ACTIVE',
            emailVerifiedAt: new Date(),
          },
        });
      }

      const stationOwner = await tx.stationOwner.upsert({
        where: { userId: userRecord.id },
        update: {
          ...(data.organizationName ? { organizationName: data.organizationName } : {}),
          ...(data.phone ? { contactPhone: data.phone } : {}),
        },
        create: {
          userId: userRecord.id,
          organizationName: data.organizationName || data.stationName,
          contactEmail: userRecord.email,
          contactPhone: data.phone || userRecord.phone || null,
          verifiedAt: new Date(),
        },
      });

      const station = await tx.radioStation.create({
        data: {
          name: data.stationName,
          slug,
          tagline: data.tagline || null,
          description: data.description,
          countryId: data.countryId,
          stateId: data.stateId || null,
          cityId: data.cityId || null,
          languageId: data.languageId,
          websiteUrl: data.websiteUrl || null,
          contactEmail: data.contactEmail || userRecord.email,
          contactPhone: data.phone || userRecord.phone || null,
          status: 'PENDING',
          sourceType: 'SELF_REGISTERED',
          isVerified: false,
          rightsConfirmed: true,
          rightsConfirmedAt: new Date(),
          streamStatus: 'UNTESTED',
          categories: {
            create: data.categoryIds.map((categoryId) => ({ categoryId })),
          },
          streams: {
            create: [
              {
                streamUrl: data.streamUrl,
                isPrimary: true,
                priority: 1,
                format: data.format,
                status: 'UNTESTED',
              },
              ...(data.fallbackStreamUrl
                ? [
                    {
                      streamUrl: data.fallbackStreamUrl,
                      isPrimary: false,
                      priority: 2,
                      format: data.format,
                      status: 'UNTESTED' as const,
                    },
                  ]
                : []),
            ],
          },
        },
        include: {
          country: { select: { id: true, name: true, code: true, slug: true } },
          state: { select: { id: true, name: true, slug: true } },
          city: { select: { id: true, name: true, slug: true } },
          language: { select: { id: true, name: true, code: true, slug: true } },
          categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
          streams: {
            orderBy: [{ isPrimary: 'desc' }, { priority: 'asc' }],
            select: {
              id: true,
              streamUrl: true,
              resolvedStreamUrl: true,
              isPrimary: true,
              priority: true,
              format: true,
              codec: true,
              bitrateKbps: true,
              status: true,
            },
          },
        },
      });

      await tx.stationManager.create({
        data: {
          stationId: station.id,
          stationOwnerId: stationOwner.id,
          role: 'PRIMARY_OWNER',
        },
      });

      const application = await tx.stationApplication.create({
        data: {
          stationId: station.id,
          applicantUserId: userRecord.id,
          applicationType: 'NEW_STATION',
          rightsDeclarationAccepted: true,
          status: 'PENDING',
        },
      });

      return { user: userRecord, station, application };
      },
      { maxWait: 10000, timeout: 15000 }
    );

    const token = signSessionToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
    });
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());

    return sendSuccess(
      res,
      {
        station: serializeStation(result.station),
        applicationId: result.application.id,
      },
      201
    );
  } catch (error) {
    console.error('POST /api/station-applications/register-station error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to register radio station', 500);
  }
});
