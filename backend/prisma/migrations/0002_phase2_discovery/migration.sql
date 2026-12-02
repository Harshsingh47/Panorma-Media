-- AlterTable
ALTER TABLE "radio_stations"
  ADD COLUMN "verification_notes" TEXT,
  ADD COLUMN "last_external_check_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "discovery_import_logs" (
    "id" TEXT NOT NULL,
    "external_source" TEXT NOT NULL,
    "external_uuid" TEXT NOT NULL,
    "station_id" TEXT,
    "station_name" TEXT NOT NULL,
    "raw_payload" JSONB NOT NULL,
    "import_status" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "discovery_import_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "discovery_import_logs_external_uuid_idx" ON "discovery_import_logs"("external_uuid");

-- CreateIndex
CREATE INDEX "discovery_import_logs_created_at_idx" ON "discovery_import_logs"("created_at" DESC);

-- AddForeignKey
ALTER TABLE "discovery_import_logs"
  ADD CONSTRAINT "discovery_import_logs_station_id_fkey"
  FOREIGN KEY ("station_id") REFERENCES "radio_stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
