-- CreateIndex
CREATE INDEX "POI_regionId_status_createdAt_idx" ON "POI"("regionId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Tip_regionId_status_type_idx" ON "Tip"("regionId", "status", "type");

-- CreateIndex
CREATE INDEX "FoodItem_regionId_status_idx" ON "FoodItem"("regionId", "status");

-- CreateIndex
CREATE INDEX "Event_regionId_status_startDate_idx" ON "Event"("regionId", "status", "startDate");
