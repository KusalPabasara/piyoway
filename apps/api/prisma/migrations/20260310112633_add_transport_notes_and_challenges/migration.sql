-- AlterTable
ALTER TABLE "POI" ADD COLUMN     "challenges" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "transportNotes" TEXT;
