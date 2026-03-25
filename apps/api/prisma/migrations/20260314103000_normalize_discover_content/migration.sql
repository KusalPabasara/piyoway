DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DiscoverContentCategory') THEN
    CREATE TYPE "DiscoverContentCategory" AS ENUM ('CULTURE', 'CUISINE', 'EXPERIENCE', 'EVENT');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DiscoverRecommendationKind') THEN
    CREATE TYPE "DiscoverRecommendationKind" AS ENUM ('WHERE_TO_TRY', 'WHERE_TO_STAY', 'RELATED_PLACE');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DiscoverRecommendationType') THEN
    CREATE TYPE "DiscoverRecommendationType" AS ENUM (
      'HOTEL',
      'GUESTHOUSE',
      'HOSTEL',
      'RESTAURANT',
      'CAFE',
      'FOOD_STALL',
      'VENUE',
      'LANDMARK',
      'MUSEUM',
      'OTHER'
    );
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'DiscoverTransportMode') THEN
    CREATE TYPE "DiscoverTransportMode" AS ENUM ('PICKME', 'UBER', 'LOCAL_BUS', 'TRAIN');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS "DiscoverContent" (
  "id" TEXT NOT NULL,
  "regionId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT,
  "description" TEXT NOT NULL,
  "shortDescription" TEXT,
  "longDescription" TEXT,
  "primaryImage" TEXT,
  "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "lat" DOUBLE PRECISION,
  "lng" DOUBLE PRECISION,
  "location" TEXT,
  "district" TEXT,
  "category" "DiscoverContentCategory" NOT NULL,
  "bestTime" TEXT,
  "duration" TEXT,
  "price" TEXT,
  "priceLevel" "PriceLevel" NOT NULL DEFAULT 'LOW',
  "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "tips" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "warnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "rating" DOUBLE PRECISION,
  "highlighted" BOOLEAN NOT NULL DEFAULT false,
  "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
  "spiceLevel" "SpiceLevel",
  "eventMonth" TEXT,
  "eventDate" TEXT,
  "startDate" TIMESTAMP(3),
  "endDate" TIMESTAMP(3),
  "transportOptions" JSONB,
  "gettingThere" TEXT,
  "stayRecommendations" JSONB,
  "importantPlaces" JSONB,
  "safety" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DiscoverContent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "DiscoverContentTag" (
  "discoverContentId" TEXT NOT NULL,
  "tagId" TEXT NOT NULL,

  CONSTRAINT "DiscoverContentTag_pkey" PRIMARY KEY ("discoverContentId","tagId")
);

CREATE INDEX IF NOT EXISTS "DiscoverContent_regionId_category_status_idx"
ON "DiscoverContent"("regionId", "category", "status");

CREATE INDEX IF NOT EXISTS "DiscoverContent_category_status_idx"
ON "DiscoverContent"("category", "status");

CREATE INDEX IF NOT EXISTS "DiscoverContent_status_highlighted_idx"
ON "DiscoverContent"("status", "highlighted");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'DiscoverContent_regionId_fkey'
  ) THEN
    ALTER TABLE "DiscoverContent"
    ADD CONSTRAINT "DiscoverContent_regionId_fkey"
    FOREIGN KEY ("regionId") REFERENCES "Region"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'DiscoverContentTag_discoverContentId_fkey'
  ) THEN
    ALTER TABLE "DiscoverContentTag"
    ADD CONSTRAINT "DiscoverContentTag_discoverContentId_fkey"
    FOREIGN KEY ("discoverContentId") REFERENCES "DiscoverContent"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'DiscoverContentTag_tagId_fkey'
  ) THEN
    ALTER TABLE "DiscoverContentTag"
    ADD CONSTRAINT "DiscoverContentTag_tagId_fkey"
    FOREIGN KEY ("tagId") REFERENCES "Tag"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;

ALTER TABLE "DiscoverContent"
ADD COLUMN IF NOT EXISTS "transportModes" "DiscoverTransportMode"[] DEFAULT ARRAY[]::"DiscoverTransportMode"[],
ADD COLUMN IF NOT EXISTS "transportTips" TEXT[] DEFAULT ARRAY[]::TEXT[];

CREATE TABLE IF NOT EXISTS "DiscoverRecommendation" (
  "id" TEXT NOT NULL,
  "discoverContentId" TEXT NOT NULL,
  "kind" "DiscoverRecommendationKind" NOT NULL,
  "type" "DiscoverRecommendationType" NOT NULL DEFAULT 'OTHER',
  "name" TEXT NOT NULL,
  "priceLevel" "PriceLevel",
  "distance" TEXT,
  "notes" TEXT,
  "lat" DOUBLE PRECISION,
  "lng" DOUBLE PRECISION,
  "location" TEXT,
  "district" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DiscoverRecommendation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "DiscoverNearbyPlace" (
  "id" TEXT NOT NULL,
  "discoverContentId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "distance" TEXT,
  "description" TEXT,
  "lat" DOUBLE PRECISION,
  "lng" DOUBLE PRECISION,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DiscoverNearbyPlace_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "DiscoverRecommendation_discoverContentId_kind_sortOrder_idx"
ON "DiscoverRecommendation"("discoverContentId", "kind", "sortOrder");

CREATE INDEX IF NOT EXISTS "DiscoverNearbyPlace_discoverContentId_sortOrder_idx"
ON "DiscoverNearbyPlace"("discoverContentId", "sortOrder");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'DiscoverRecommendation_discoverContentId_fkey'
  ) THEN
    ALTER TABLE "DiscoverRecommendation"
    ADD CONSTRAINT "DiscoverRecommendation_discoverContentId_fkey"
    FOREIGN KEY ("discoverContentId") REFERENCES "DiscoverContent"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'DiscoverNearbyPlace_discoverContentId_fkey'
  ) THEN
    ALTER TABLE "DiscoverNearbyPlace"
    ADD CONSTRAINT "DiscoverNearbyPlace_discoverContentId_fkey"
    FOREIGN KEY ("discoverContentId") REFERENCES "DiscoverContent"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;

UPDATE "DiscoverContent"
SET "transportModes" = array_remove(ARRAY[
  CASE WHEN COALESCE(("transportOptions"->>'pickMe')::boolean, false) THEN 'PICKME'::"DiscoverTransportMode" END,
  CASE WHEN COALESCE(("transportOptions"->>'uber')::boolean, false) THEN 'UBER'::"DiscoverTransportMode" END,
  CASE WHEN COALESCE(("transportOptions"->>'localBus')::boolean, false) THEN 'LOCAL_BUS'::"DiscoverTransportMode" END,
  CASE WHEN COALESCE(("transportOptions"->>'train')::boolean, false) THEN 'TRAIN'::"DiscoverTransportMode" END
], NULL),
    "transportTips" = COALESCE((
      SELECT array_agg(value)
      FROM jsonb_array_elements_text(COALESCE("transportOptions"->'tips', '[]'::jsonb)) AS value
    ), ARRAY[]::TEXT[])
WHERE "transportOptions" IS NOT NULL;

INSERT INTO "DiscoverRecommendation" (
  "id",
  "discoverContentId",
  "kind",
  "type",
  "name",
  "priceLevel",
  "distance",
  "notes",
  "lat",
  "lng",
  "location",
  "district",
  "sortOrder"
)
SELECT
  md5(dc.id || '-recommendation-' || rec.ordinality::text),
  dc.id,
  CASE
    WHEN dc.category = 'CUISINE' THEN 'WHERE_TO_TRY'::"DiscoverRecommendationKind"
    WHEN dc.category = 'EXPERIENCE' THEN 'WHERE_TO_STAY'::"DiscoverRecommendationKind"
    ELSE 'RELATED_PLACE'::"DiscoverRecommendationKind"
  END,
  CASE lower(COALESCE(rec.item->>'type', ''))
    WHEN 'hotel' THEN 'HOTEL'::"DiscoverRecommendationType"
    WHEN 'guesthouse' THEN 'GUESTHOUSE'::"DiscoverRecommendationType"
    WHEN 'guest_house' THEN 'GUESTHOUSE'::"DiscoverRecommendationType"
    WHEN 'hostel' THEN 'HOSTEL'::"DiscoverRecommendationType"
    WHEN 'restaurant' THEN 'RESTAURANT'::"DiscoverRecommendationType"
    WHEN 'cafe' THEN 'CAFE'::"DiscoverRecommendationType"
    WHEN 'food_stall' THEN 'FOOD_STALL'::"DiscoverRecommendationType"
    WHEN 'venue' THEN 'VENUE'::"DiscoverRecommendationType"
    WHEN 'landmark' THEN 'LANDMARK'::"DiscoverRecommendationType"
    WHEN 'museum' THEN 'MUSEUM'::"DiscoverRecommendationType"
    ELSE 'OTHER'::"DiscoverRecommendationType"
  END,
  rec.item->>'name',
  CASE upper(COALESCE(rec.item->>'priceRange', ''))
    WHEN 'LOW' THEN 'LOW'::"PriceLevel"
    WHEN 'MEDIUM' THEN 'MEDIUM'::"PriceLevel"
    WHEN 'HIGH' THEN 'HIGH'::"PriceLevel"
    WHEN 'FREE' THEN 'FREE'::"PriceLevel"
    ELSE NULL
  END,
  rec.item->>'distance',
  rec.item->>'notes',
  NULLIF(rec.item->>'lat', '')::double precision,
  NULLIF(rec.item->>'lng', '')::double precision,
  rec.item->>'location',
  rec.item->>'district',
  rec.ordinality - 1
FROM "DiscoverContent" dc
CROSS JOIN LATERAL jsonb_array_elements(COALESCE(dc."stayRecommendations", '[]'::jsonb)) WITH ORDINALITY AS rec(item, ordinality)
WHERE COALESCE(rec.item->>'name', '') <> '';

INSERT INTO "DiscoverNearbyPlace" (
  "id",
  "discoverContentId",
  "name",
  "type",
  "distance",
  "description",
  "lat",
  "lng",
  "sortOrder"
)
SELECT
  md5(dc.id || '-nearby-place-' || place.ordinality::text),
  dc.id,
  place.item->>'name',
  COALESCE(place.item->>'type', 'other'),
  place.item->>'distance',
  place.item->>'description',
  NULLIF(place.item->>'lat', '')::double precision,
  NULLIF(place.item->>'lng', '')::double precision,
  place.ordinality - 1
FROM "DiscoverContent" dc
CROSS JOIN LATERAL jsonb_array_elements(COALESCE(dc."importantPlaces", '[]'::jsonb)) WITH ORDINALITY AS place(item, ordinality)
WHERE COALESCE(place.item->>'name', '') <> '';

ALTER TABLE "DiscoverContent"
DROP COLUMN IF EXISTS "transportOptions",
DROP COLUMN IF EXISTS "stayRecommendations",
DROP COLUMN IF EXISTS "importantPlaces";
