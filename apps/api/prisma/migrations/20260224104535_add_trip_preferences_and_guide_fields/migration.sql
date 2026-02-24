-- CreateEnum
CREATE TYPE "TravelPace" AS ENUM ('RELAXED', 'MODERATE', 'ACTIVE');

-- AlterTable
ALTER TABLE "Itinerary" ADD COLUMN     "budget" "BudgetRange" NOT NULL DEFAULT 'MEDIUM',
ADD COLUMN     "guideId" TEXT,
ADD COLUMN     "startTime" TEXT,
ADD COLUMN     "travelPace" "TravelPace" NOT NULL DEFAULT 'MODERATE',
ADD COLUMN     "travelers" INTEGER NOT NULL DEFAULT 2;

-- AlterTable
ALTER TABLE "ItineraryItem" ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "experience" TEXT,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "languages" TEXT[],
ADD COLUMN     "rating" DOUBLE PRECISION,
ADD COLUMN     "specialization" TEXT;

-- CreateIndex
CREATE INDEX "Itinerary_guideId_idx" ON "Itinerary"("guideId");

-- AddForeignKey
ALTER TABLE "Itinerary" ADD CONSTRAINT "Itinerary_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;
