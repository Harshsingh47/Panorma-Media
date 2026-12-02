-- CreateTable
CREATE TABLE "station_owners" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "organization_name" TEXT,
    "contact_email" TEXT NOT NULL,
    "contact_phone" TEXT,
    "verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "station_owners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_managers" (
    "id" TEXT NOT NULL,
    "station_id" TEXT NOT NULL,
    "station_owner_id" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'PRIMARY_OWNER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "station_managers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "station_applications" (
    "id" TEXT NOT NULL,
    "station_id" TEXT,
    "applicant_user_id" TEXT NOT NULL,
    "application_type" TEXT NOT NULL DEFAULT 'NEW_STATION',
    "rights_declaration_accepted" BOOLEAN NOT NULL DEFAULT false,
    "status" "StationStatus" NOT NULL DEFAULT 'PENDING',
    "reviewer_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "station_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "station_owners_user_id_key" ON "station_owners"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "station_managers_station_id_station_owner_id_key" ON "station_managers"("station_id", "station_owner_id");

-- AddForeignKey
ALTER TABLE "station_owners" ADD CONSTRAINT "station_owners_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_managers" ADD CONSTRAINT "station_managers_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "radio_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_managers" ADD CONSTRAINT "station_managers_station_owner_id_fkey" FOREIGN KEY ("station_owner_id") REFERENCES "station_owners"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_applications" ADD CONSTRAINT "station_applications_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "radio_stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "station_applications" ADD CONSTRAINT "station_applications_applicant_user_id_fkey" FOREIGN KEY ("applicant_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
