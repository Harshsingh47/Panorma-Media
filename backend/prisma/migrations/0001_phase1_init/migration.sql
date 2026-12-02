-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('LISTENER', 'STATION_OWNER', 'ADVERTISER', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'DELETED');

-- CreateEnum
CREATE TYPE "StationStatus" AS ENUM ('DRAFT', 'PENDING', 'UNDER_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'SUSPENDED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "StationSourceType" AS ENUM ('MANUAL_ADMIN', 'SELF_REGISTERED', 'RADIO_BROWSER');

-- CreateEnum
CREATE TYPE "StreamStatus" AS ENUM ('ONLINE', 'OFFLINE', 'CONNECTING', 'UNSTABLE', 'UNTESTED');

-- CreateEnum
CREATE TYPE "StreamFormat" AS ENUM ('MP3', 'AAC', 'HLS', 'OGG', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "CmsItemType" AS ENUM ('HOMEPAGE_BANNER', 'FAQ', 'ANNOUNCEMENT', 'STATIC_PAGE', 'SITE_SETTING');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "phone" TEXT,
    "avatar_url" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'LISTENER',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "email_verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "countries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" VARCHAR(2) NOT NULL,
    "slug" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "countries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "states" (
    "id" TEXT NOT NULL,
    "country_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "slug" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cities" (
    "id" TEXT NOT NULL,
    "state_id" TEXT NOT NULL,
    "country_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "languages" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "languages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "radio_stations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "tagline" TEXT,
    "description" TEXT NOT NULL,
    "country_id" TEXT NOT NULL,
    "state_id" TEXT,
    "city_id" TEXT,
    "language_id" TEXT NOT NULL,
    "logo_url" TEXT,
    "cover_image_url" TEXT,
    "website_url" TEXT,
    "contact_email" TEXT,
    "contact_phone" TEXT,
    "social_links" JSONB,
    "status" "StationStatus" NOT NULL DEFAULT 'PENDING',
    "source_type" "StationSourceType" NOT NULL DEFAULT 'MANUAL_ADMIN',
    "external_source" TEXT,
    "external_uuid" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "rights_confirmed" BOOLEAN NOT NULL DEFAULT false,
    "rights_confirmed_at" TIMESTAMP(3),
    "is_demo_fixture" BOOLEAN NOT NULL DEFAULT false,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "is_trending" BOOLEAN NOT NULL DEFAULT false,
    "is_recommended" BOOLEAN NOT NULL DEFAULT false,
    "stream_status" "StreamStatus" NOT NULL DEFAULT 'UNTESTED',
    "play_count" INTEGER NOT NULL DEFAULT 0,
    "favourite_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "published_at" TIMESTAMP(3),

    CONSTRAINT "radio_stations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_categories" (
    "station_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,

    CONSTRAINT "station_categories_pkey" PRIMARY KEY ("station_id","category_id")
);

-- CreateTable
CREATE TABLE "station_streams" (
    "id" TEXT NOT NULL,
    "station_id" TEXT NOT NULL,
    "stream_url" TEXT NOT NULL,
    "resolved_stream_url" TEXT,
    "is_primary" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 1,
    "format" "StreamFormat" NOT NULL DEFAULT 'MP3',
    "codec" TEXT,
    "bitrate_kbps" INTEGER,
    "content_type" TEXT,
    "status" "StreamStatus" NOT NULL DEFAULT 'UNTESTED',
    "last_checked_at" TIMESTAMP(3),
    "last_success_at" TIMESTAMP(3),
    "last_failure_at" TIMESTAMP(3),
    "consecutive_failures" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "station_streams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_items" (
    "id" TEXT NOT NULL,
    "type" "CmsItemType" NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cms_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "countries_code_key" ON "countries"("code");

-- CreateIndex
CREATE UNIQUE INDEX "countries_slug_key" ON "countries"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "states_country_id_slug_key" ON "states"("country_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "cities_state_id_slug_key" ON "cities"("state_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "languages_code_key" ON "languages"("code");

-- CreateIndex
CREATE UNIQUE INDEX "languages_slug_key" ON "languages"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "radio_stations_slug_key" ON "radio_stations"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "radio_stations_external_uuid_key" ON "radio_stations"("external_uuid");

-- CreateIndex
CREATE INDEX "radio_stations_status_is_featured_idx" ON "radio_stations"("status", "is_featured");

-- CreateIndex
CREATE INDEX "radio_stations_status_play_count_idx" ON "radio_stations"("status", "play_count" DESC);

-- CreateIndex
CREATE INDEX "radio_stations_status_created_at_idx" ON "radio_stations"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "radio_stations_country_id_state_id_city_id_idx" ON "radio_stations"("country_id", "state_id", "city_id");

-- CreateIndex
CREATE INDEX "radio_stations_language_id_idx" ON "radio_stations"("language_id");

-- CreateIndex
CREATE INDEX "station_streams_station_id_is_primary_idx" ON "station_streams"("station_id", "is_primary");

-- CreateIndex
CREATE UNIQUE INDEX "cms_items_key_key" ON "cms_items"("key");

-- AddForeignKey
ALTER TABLE "states" ADD CONSTRAINT "states_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "radio_stations" ADD CONSTRAINT "radio_stations_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "radio_stations" ADD CONSTRAINT "radio_stations_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "radio_stations" ADD CONSTRAINT "radio_stations_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "radio_stations" ADD CONSTRAINT "radio_stations_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_categories" ADD CONSTRAINT "station_categories_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "radio_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_categories" ADD CONSTRAINT "station_categories_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_streams" ADD CONSTRAINT "station_streams_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "radio_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

