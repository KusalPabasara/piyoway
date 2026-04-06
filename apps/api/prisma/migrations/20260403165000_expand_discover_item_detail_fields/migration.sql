-- Expand DiscoverItem to support the richer admin form/detail page flow.
ALTER TABLE "DiscoverItem"
  ADD COLUMN IF NOT EXISTS "warnings" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "transportModes" "DiscoverTransportMode"[] NOT NULL DEFAULT ARRAY[]::"DiscoverTransportMode"[],
  ADD COLUMN IF NOT EXISTS "transportTips" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "gettingThere" TEXT,
  ADD COLUMN IF NOT EXISTS "recommendations" JSONB,
  ADD COLUMN IF NOT EXISTS "nearbyPlaces" JSONB,
  ADD COLUMN IF NOT EXISTS "safety" TEXT;
