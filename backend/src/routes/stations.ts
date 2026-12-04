import { Router } from 'express';
import { prisma } from '../lib/db';
import { sendError, sendSuccess } from '../lib/api-response';
import {
  adminCreateStationSchema,
  adminUpdateStationSchema,
  stationQuerySchema,
} from '../lib/validation/station';
import {
  generateUniqueStationSlug,
  getHomepageDataWithMeta,
  getPublicStationBySlugWithMeta,
  invalidatePublicCatalogCache,
  listAdminStations,
  queryPublicStationsWithMeta,
  serializeStation,
} from '../lib/services/stations';

import {
  createAdvertisement,
  deleteStationAdvertisement,
  listStationAdvertisements,
  updateStationAdvertisement,
} from '../lib/services/ads';
import {
  AuthenticatedRequest,
  requireAuth,
  requireStationOwner,
} from '../middleware/auth';
import { applyNoStoreHeaders, applyPublicCacheHeaders } from '../middleware/http-cache';
import { createAdSchema, updateAdSchema } from '../lib/validation/ad';

export const stationsRouter = Router();

stationsRouter.get('/homepage', async (_req, res) => {
  try {
    const { value, source } = await getHomepageDataWithMeta();
    applyPublicCacheHeaders(res, {
      maxAge: 30,
      sMaxAge: 60,
      staleWhileRevalidate: 300,
      cacheSource: source,
    });
    return sendSuccess(res, value);
  } catch (error) {
    console.error('GET /api/stations/homepage error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load homepage data', 500);
  }
});

stationsRouter.get('/admin', async (_req, res) => {
  try {
    applyNoStoreHeaders(res);
    const data = await listAdminStations();
    return sendSuccess(res, data);
  } catch (error) {
    console.error('GET /api/stations/admin error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load admin stations', 500);
  }
});

stationsRouter.get('/', async (req, res) => {
  try {
    const parsed = stationQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid query parameters', 400, parsed.error.flatten());
    }

    const { value: result, source } = await queryPublicStationsWithMeta(parsed.data);
    applyPublicCacheHeaders(res, {
      maxAge: 30,
      sMaxAge: 60,
      staleWhileRevalidate: 300,
      cacheSource: source,
    });
    return sendSuccess(res, result.items, 200, result.meta);
  } catch (error) {
    console.error('GET /api/stations error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load radio stations', 500);
  }
});

stationsRouter.get('/:slug', async (req: AuthenticatedRequest, res) => {
  try {
    const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
    const { value: result, source } = await getPublicStationBySlugWithMeta(
      slug,
      req.auth?.userId,
      req.auth?.role
    );
    if (!result) {
      return sendError(res, 'NOT_FOUND', 'Radio station not found', 404);
    }
    if (req.auth?.userId) {
      applyNoStoreHeaders(res);
    } else {
      applyPublicCacheHeaders(res, {
        maxAge: 30,
        sMaxAge: 60,
        staleWhileRevalidate: 300,
        cacheSource: source,
      });
    }
    return sendSuccess(res, result);
  } catch (error) {
    console.error('GET /api/stations/:slug error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load station details', 500);
  }
});

stationsRouter.post('/', async (req, res) => {
  try {
    const parsed = adminCreateStationSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid station data', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    const slug = data.slug ? data.slug : await generateUniqueStationSlug(data.name);

    const existingSlug = await prisma.radioStation.findUnique({ where: { slug }, select: { id: true } });
    if (existingSlug) {
      return sendError(res, 'CONFLICT', `A station with slug "${slug}" already exists`, 409);
    }

    const created = await prisma.radioStation.create({
      data: {
        name: data.name,
        slug,
        tagline: data.tagline || null,
        description: data.description,
        countryId: data.countryId,
        stateId: data.stateId || null,
        cityId: data.cityId || null,
        languageId: data.languageId,
        logoUrl: data.logoUrl || null,
        logoKey: data.logoKey || null,
        coverImageUrl: data.coverImageUrl || null,
        coverImageKey: data.coverImageKey || null,
        websiteUrl: data.websiteUrl || null,
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        status: data.status,
        streamStatus: data.streamStatus,
        sourceType: 'MANUAL_ADMIN',
        isFeatured: data.isFeatured,
        isTrending: data.isTrending,
        isRecommended: data.isRecommended,
        publishedAt: data.status === 'APPROVED' ? new Date() : null,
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
              bitrateKbps: data.bitrateKbps ?? null,
              status: data.streamStatus,
            },
            ...(data.fallbackStreamUrl
              ? [
                  {
                    streamUrl: data.fallbackStreamUrl,
                    isPrimary: false,
                    priority: 2,
                    format: data.format,
                    bitrateKbps: data.bitrateKbps ?? null,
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

    await invalidatePublicCatalogCache();
    return sendSuccess(res, serializeStation(created), 201);
  } catch (error) {
    console.error('POST /api/stations error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to create station', 500);
  }
});

stationsRouter.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = adminUpdateStationSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid station update data', 400, parsed.error.flatten());
    }

    const existing = await prisma.radioStation.findUnique({ where: { id } });
    if (!existing) {
      return sendError(res, 'NOT_FOUND', 'Station not found', 404);
    }

    const data = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      if (data.categoryIds) {
        await tx.stationCategory.deleteMany({ where: { stationId: id } });
        await tx.stationCategory.createMany({
          data: data.categoryIds.map((categoryId) => ({ stationId: id, categoryId })),
        });
      }

      if (data.streamUrl) {
        const primaryStream = await tx.stationStream.findFirst({
          where: { stationId: id, isPrimary: true },
        });
        if (primaryStream) {
          await tx.stationStream.update({
            where: { id: primaryStream.id },
            data: {
              streamUrl: data.streamUrl,
              ...(data.format ? { format: data.format } : {}),
              ...(data.bitrateKbps !== undefined ? { bitrateKbps: data.bitrateKbps } : {}),
              ...(data.streamStatus ? { status: data.streamStatus } : {}),
            },
          });
        } else {
          await tx.stationStream.create({
            data: {
              stationId: id,
              streamUrl: data.streamUrl,
              isPrimary: true,
              priority: 1,
              format: data.format ?? 'MP3',
              bitrateKbps: data.bitrateKbps ?? null,
              status: data.streamStatus ?? 'UNTESTED',
            },
          });
        }
      }

      return tx.radioStation.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.tagline !== undefined ? { tagline: data.tagline || null } : {}),
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.countryId !== undefined ? { countryId: data.countryId } : {}),
          ...(data.stateId !== undefined ? { stateId: data.stateId || null } : {}),
          ...(data.cityId !== undefined ? { cityId: data.cityId || null } : {}),
          ...(data.languageId !== undefined ? { languageId: data.languageId } : {}),
          ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl || null } : {}),
          ...(data.logoKey !== undefined ? { logoKey: data.logoKey || null } : {}),
          ...(data.coverImageUrl !== undefined ? { coverImageUrl: data.coverImageUrl || null } : {}),
          ...(data.coverImageKey !== undefined ? { coverImageKey: data.coverImageKey || null } : {}),
          ...(data.websiteUrl !== undefined ? { websiteUrl: data.websiteUrl || null } : {}),
          ...(data.contactEmail !== undefined ? { contactEmail: data.contactEmail || null } : {}),
          ...(data.contactPhone !== undefined ? { contactPhone: data.contactPhone || null } : {}),
          ...(data.status !== undefined
            ? {
                status: data.status,
                publishedAt: data.status === 'APPROVED' && !existing.publishedAt ? new Date() : existing.publishedAt,
              }
            : {}),
          ...(data.streamStatus !== undefined ? { streamStatus: data.streamStatus } : {}),
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
          ...(data.isTrending !== undefined ? { isTrending: data.isTrending } : {}),
          ...(data.isRecommended !== undefined ? { isRecommended: data.isRecommended } : {}),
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
    });

    await invalidatePublicCatalogCache();
    return sendSuccess(res, serializeStation(updated));
  } catch (error) {
    console.error('PATCH /api/stations/:id error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to update station', 500);
  }
});

// Station-scoped advertisement management (ONLY registered owners of this station can add/edit/delete ads)
stationsRouter.get('/:id/ads', requireAuth, requireStationOwner, async (req, res) => {
  try {
    applyNoStoreHeaders(res);
    const stationId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const station = await prisma.radioStation.findUnique({
      where: { id: stationId },
      select: { id: true },
    });
    if (!station) {
      return sendError(res, 'NOT_FOUND', 'Station not found', 404);
    }
    const ads = await listStationAdvertisements(stationId);
    return sendSuccess(res, ads);
  } catch (error) {
    console.error('GET /api/stations/:id/ads error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load station advertisements', 500);
  }
});

stationsRouter.post('/:id/ads', requireAuth, requireStationOwner, async (req, res) => {
  try {
    const stationId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const station = await prisma.radioStation.findUnique({
      where: { id: stationId },
      select: { id: true },
    });
    if (!station) {
      return sendError(res, 'NOT_FOUND', 'Station not found', 404);
    }

    const parsed = createAdSchema.safeParse({
      ...req.body,
      ownershipScope: 'STATION_OWNED',
      stationId,
    });
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid station ad data', 400, parsed.error.flatten());
    }

    const created = await createAdvertisement({
      ...parsed.data,
      ownershipScope: 'STATION_OWNED',
      stationId,
    });
    await invalidatePublicCatalogCache();
    return sendSuccess(res, created, 201);
  } catch (error) {
    console.error('POST /api/stations/:id/ads error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to create station advertisement', 500);
  }
});

stationsRouter.patch('/:id/ads/:adId', requireAuth, requireStationOwner, async (req, res) => {
  try {
    const stationId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const adId = Array.isArray(req.params.adId) ? req.params.adId[0] : req.params.adId;
    const parsed = updateAdSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid station ad update', 400, parsed.error.flatten());
    }
    const updated = await updateStationAdvertisement(stationId, adId, parsed.data);
    if (!updated) {
      return sendError(res, 'NOT_FOUND', 'Station advertisement not found or access denied', 404);
    }
    await invalidatePublicCatalogCache();
    return sendSuccess(res, updated);
  } catch (error) {
    console.error('PATCH /api/stations/:id/ads/:adId error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to update station advertisement', 500);
  }
});

stationsRouter.delete('/:id/ads/:adId', requireAuth, requireStationOwner, async (req, res) => {
  try {
    const stationId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const adId = Array.isArray(req.params.adId) ? req.params.adId[0] : req.params.adId;
    const deleted = await deleteStationAdvertisement(stationId, adId);
    if (!deleted) {
      return sendError(res, 'NOT_FOUND', 'Station advertisement not found or access denied', 404);
    }
    await invalidatePublicCatalogCache();
    return sendSuccess(res, { deleted: true });
  } catch (error) {
    console.error('DELETE /api/stations/:id/ads/:adId error:', error);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to delete station advertisement', 500);
  }
});
