-- CreateEnum (idempotent — DiscoverCategory may already exist from normalize_discover_content migration)
DO $$ BEGIN
  CREATE TYPE "DiscoverCategory" AS ENUM ('CULTURE', 'CUISINE', 'EXPERIENCE', 'EVENT');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- CreateTable
CREATE TABLE "DiscoverItem" (
    "id" TEXT NOT NULL,
    "regionId" TEXT,
    "slug" TEXT NOT NULL,
    "category" "DiscoverCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "image" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "longDescription" TEXT NOT NULL,
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "location" TEXT,
    "bestTime" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "spiceLevel" TEXT,
    "regionLabel" TEXT,
    "dateLabel" TEXT,
    "monthLabel" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "district" TEXT,
    "price" TEXT,
    "rating" DOUBLE PRECISION,
    "duration" TEXT,
    "highlighted" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiscoverItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DiscoverItem_slug_key" ON "DiscoverItem"("slug");

-- CreateIndex
CREATE INDEX "DiscoverItem_status_category_highlighted_idx" ON "DiscoverItem"("status", "category", "highlighted");

-- CreateIndex
CREATE INDEX "DiscoverItem_category_createdAt_idx" ON "DiscoverItem"("category", "createdAt");

-- CreateIndex
CREATE INDEX "DiscoverItem_regionId_status_idx" ON "DiscoverItem"("regionId", "status");

-- AddForeignKey
ALTER TABLE "DiscoverItem" ADD CONSTRAINT "DiscoverItem_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE SET NULL ON UPDATE CASCADE;
