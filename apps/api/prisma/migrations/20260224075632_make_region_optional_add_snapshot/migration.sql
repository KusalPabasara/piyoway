-- AlterTable
ALTER TABLE "Itinerary" ALTER COLUMN "regionId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "ItineraryItem" ADD COLUMN     "snapshotCategory" TEXT,
ADD COLUMN     "snapshotImageUrl" TEXT,
ADD COLUMN     "snapshotLocation" TEXT,
ADD COLUMN     "snapshotTitle" TEXT;
