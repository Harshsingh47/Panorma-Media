-- CreateEnum
CREATE TYPE "AdPlacementCode" AS ENUM ('TOP_BANNER', 'BELOW_PLAYER', 'SIDEBAR', 'BOTTOM_BANNER', 'MOBILE_BANNER', 'FEATURED_PROMO');

-- CreateEnum
CREATE TYPE "AdOwnershipScope" AS ENUM ('STATION_OWNED', 'PLATFORM_CAMPAIGN');

-- CreateEnum
CREATE TYPE "CampaignOwnershipType" AS ENUM ('PLATFORM_SPONSORED', 'PLATFORM_PAID', 'PLATFORM_HOUSE');

-- CreateEnum
CREATE TYPE "AdStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'PAUSED', 'REJECTED', 'EXPIRED');

-- CreateTable
CREATE TABLE "ad_placements" (
    "id" TEXT NOT NULL,
    "code" "AdPlacementCode" NOT NULL,
    "name" TEXT NOT NULL,
    "recommended_width" INTEGER NOT NULL,
    "recommended_height" INTEGER NOT NULL,
    "priority_weight" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ad_placements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "advertiser_name" TEXT NOT NULL,
    "description" TEXT,
    "ownership_type" "CampaignOwnershipType" NOT NULL DEFAULT 'PLATFORM_PAID',
    "priority" INTEGER NOT NULL DEFAULT 10,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "status" "AdStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "advertisements" (
    "id" TEXT NOT NULL,
    "ownership_scope" "AdOwnershipScope" NOT NULL DEFAULT 'PLATFORM_CAMPAIGN',
    "station_id" TEXT,
    "campaign_id" TEXT,
    "placement_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "badge_text" TEXT,
    "image_url" TEXT,
    "image_key" TEXT,
    "destination_url" TEXT NOT NULL,
    "cta_label" TEXT NOT NULL DEFAULT 'Learn More',
    "accent_color" TEXT NOT NULL DEFAULT 'indigo',
    "status" "AdStatus" NOT NULL DEFAULT 'ACTIVE',
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "impressions_count" INTEGER NOT NULL DEFAULT 0,
    "clicks_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "advertisements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ad_placements_code_key" ON "ad_placements"("code");

-- CreateIndex
CREATE INDEX "campaigns_status_start_date_end_date_idx" ON "campaigns"("status", "start_date", "end_date");

-- CreateIndex
CREATE INDEX "advertisements_placement_id_status_start_date_end_date_idx" ON "advertisements"("placement_id", "status", "start_date", "end_date");

-- CreateIndex
CREATE INDEX "advertisements_station_id_status_idx" ON "advertisements"("station_id", "status");

-- AddForeignKey
ALTER TABLE "advertisements" ADD CONSTRAINT "advertisements_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "radio_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "advertisements" ADD CONSTRAINT "advertisements_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "advertisements" ADD CONSTRAINT "advertisements_placement_id_fkey" FOREIGN KEY ("placement_id") REFERENCES "ad_placements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
