-- CreateEnum
CREATE TYPE "SpiceLevel" AS ENUM ('NONE', 'MILD', 'MEDIUM', 'MEDIUM_HOT', 'HOT', 'VARIES');

-- CreateEnum
CREATE TYPE "DiscoverCategory" AS ENUM ('CULTURE', 'CUISINE', 'EXPERIENCE', 'EVENT', 'HERITAGE', 'NATURE', 'BEACH');

-- AlterTable
ALTER TABLE "POI" ADD COLUMN     "discoverCategory" "DiscoverCategory",
ADD COLUMN     "endDate" TIMESTAMP(3),
ADD COLUMN     "eventDate" TEXT,
ADD COLUMN     "eventMonth" TEXT,
ADD COLUMN     "longDescription" TEXT,
ADD COLUMN     "primaryImage" TEXT,
ADD COLUMN     "shortDescription" TEXT,
ADD COLUMN     "spiceLevel" "SpiceLevel",
ADD COLUMN     "startDate" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "POI_discoverCategory_status_idx" ON "POI"("discoverCategory", "status");
