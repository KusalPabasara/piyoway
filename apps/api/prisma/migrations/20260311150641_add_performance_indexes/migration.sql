-- CreateIndex
CREATE INDEX "Listing_regionId_status_type_idx" ON "Listing"("regionId", "status", "type");

-- CreateIndex
CREATE INDEX "POI_status_title_idx" ON "POI"("status", "title");

-- CreateIndex
CREATE INDEX "POI_status_highlighted_idx" ON "POI"("status", "highlighted");
