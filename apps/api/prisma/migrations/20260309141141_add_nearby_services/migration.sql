-- CreateTable
CREATE TABLE "NearbyService" (
    "id" TEXT NOT NULL,
    "poiId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "distance" TEXT,
    "address" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NearbyService_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NearbyService_poiId_idx" ON "NearbyService"("poiId");

-- AddForeignKey
ALTER TABLE "NearbyService" ADD CONSTRAINT "NearbyService_poiId_fkey" FOREIGN KEY ("poiId") REFERENCES "POI"("id") ON DELETE CASCADE ON UPDATE CASCADE;
