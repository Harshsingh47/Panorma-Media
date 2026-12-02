-- CreateEnum
CREATE TYPE "AdMediaType" AS ENUM ('BANNER', 'IMAGE', 'VIDEO');

-- AlterTable
ALTER TABLE "advertisements"
  ADD COLUMN "media_type" "AdMediaType" NOT NULL DEFAULT 'BANNER';
