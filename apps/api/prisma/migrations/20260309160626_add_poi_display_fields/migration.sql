-- AlterTable
ALTER TABLE "POI" ADD COLUMN     "district" TEXT,
ADD COLUMN     "duration" TEXT,
ADD COLUMN     "highlighted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "hotels" JSONB,
ADD COLUMN     "location" TEXT,
ADD COLUMN     "price" TEXT,
ADD COLUMN     "rating" DOUBLE PRECISION,
ADD COLUMN     "restaurants" JSONB,
ADD COLUMN     "scams" TEXT,
ADD COLUMN     "subtitle" TEXT,
ADD COLUMN     "tips" TEXT[] DEFAULT ARRAY[]::TEXT[];
