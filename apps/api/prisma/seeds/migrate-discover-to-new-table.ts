import {
  PrismaClient,
  Prisma,
  DiscoverContentCategory,
  DiscoverRecommendationKind,
  DiscoverRecommendationType,
  DiscoverTransportMode,
} from '@prisma/client';

const prisma = new PrismaClient();

// Map old DiscoverCategory (7 values) to new DiscoverContentCategory (4 values)
const CATEGORY_MAP: Record<string, DiscoverContentCategory> = {
  CULTURE: 'CULTURE',
  HERITAGE: 'CULTURE',
  CUISINE: 'CUISINE',
  EXPERIENCE: 'EXPERIENCE',
  NATURE: 'EXPERIENCE',
  BEACH: 'EXPERIENCE',
  EVENT: 'EVENT',
};

type TransportOptions = {
  pickMe?: boolean;
  uber?: boolean;
  localBus?: boolean;
  train?: boolean;
  tips?: string[];
};

function asTransportOptions(value: Prisma.JsonValue | null | undefined): TransportOptions | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }

  const data = value as Prisma.JsonObject;
  return {
    pickMe: data.pickMe === true,
    uber: data.uber === true,
    localBus: data.localBus === true,
    train: data.train === true,
    tips: Array.isArray(data.tips) ? data.tips.filter((item): item is string => typeof item === 'string') : [],
  };
}

async function migrateDiscoverContent() {
  console.log('\n=== Migrate Discover Content from POI to DiscoverContent ===\n');

  // Find all POIs with a discoverCategory set
  const discoverPois = await prisma.pOI.findMany({
    where: { discoverCategory: { not: null } },
    include: { tags: { include: { tag: true } } },
  });

  console.log(`Found ${discoverPois.length} discover items in POI table\n`);

  let migrated = 0;
  let skipped = 0;

  for (const poi of discoverPois) {
    try {
      const newCategory = CATEGORY_MAP[poi.discoverCategory!];
      if (!newCategory) {
        console.log(`  SKIP: ${poi.title} — unknown category "${poi.discoverCategory}"`);
        skipped++;
        continue;
      }

      // Check if already migrated (by title match)
      const existing = await prisma.discoverContent.findFirst({ where: { title: poi.title } });
      if (existing) {
        console.log(`  SKIP: ${poi.title} — already exists in DiscoverContent`);
        skipped++;
        continue;
      }

      // Create in new DiscoverContent table
      const transportOptions = asTransportOptions(poi.transportOptions);

      const newItem = await prisma.discoverContent.create({
        data: {
          title: poi.title,
          subtitle: poi.subtitle,
          description: poi.description,
          shortDescription: poi.shortDescription,
          longDescription: poi.longDescription,
          primaryImage: poi.primaryImage,
          images: poi.images || [],
          lat: poi.lat,
          lng: poi.lng,
          location: poi.location,
          district: poi.district,
          category: newCategory,
          bestTime: poi.bestTime,
          duration: poi.duration,
          price: poi.price,
          priceLevel: poi.priceLevel,
          highlights: poi.highlights || [],
          tips: poi.tips || [],
          warnings: poi.warnings || [],
          rating: poi.rating,
          highlighted: poi.highlighted,
          status: poi.status,
          spiceLevel: poi.spiceLevel,
          eventMonth: poi.eventMonth,
          eventDate: poi.eventDate,
          startDate: poi.startDate,
          endDate: poi.endDate,
          transportModes: [
            transportOptions?.pickMe ? DiscoverTransportMode.PICKME : null,
            transportOptions?.uber ? DiscoverTransportMode.UBER : null,
            transportOptions?.localBus ? DiscoverTransportMode.LOCAL_BUS : null,
            transportOptions?.train ? DiscoverTransportMode.TRAIN : null,
          ].filter(Boolean) as DiscoverTransportMode[],
          transportTips: transportOptions?.tips || [],
          gettingThere: poi.gettingThere,
          safety: poi.safety,
          regionId: poi.regionId,
        },
      });

      if (Array.isArray(poi.stayRecommendations) && poi.stayRecommendations.length > 0) {
        await prisma.discoverRecommendation.createMany({
          data: poi.stayRecommendations.map((rec: any, index: number) => ({
            discoverContentId: newItem.id,
            kind: newCategory === DiscoverContentCategory.CUISINE
              ? DiscoverRecommendationKind.WHERE_TO_TRY
              : newCategory === DiscoverContentCategory.EXPERIENCE
                ? DiscoverRecommendationKind.WHERE_TO_STAY
                : DiscoverRecommendationKind.RELATED_PLACE,
            type: (
              {
                hotel: DiscoverRecommendationType.HOTEL,
                guesthouse: DiscoverRecommendationType.GUESTHOUSE,
                guest_house: DiscoverRecommendationType.GUESTHOUSE,
                hostel: DiscoverRecommendationType.HOSTEL,
                restaurant: DiscoverRecommendationType.RESTAURANT,
                cafe: DiscoverRecommendationType.CAFE,
              } as Record<string, DiscoverRecommendationType>
            )[rec.type] || DiscoverRecommendationType.OTHER,
            name: rec.name,
            priceLevel: rec.priceRange || undefined,
            distance: rec.distance || undefined,
            notes: rec.notes || undefined,
            lat: rec.lat || undefined,
            lng: rec.lng || undefined,
            location: rec.location || undefined,
            district: rec.district || undefined,
            sortOrder: index,
          })),
        });
      }

      if (Array.isArray(poi.importantPlaces) && poi.importantPlaces.length > 0) {
        await prisma.discoverNearbyPlace.createMany({
          data: poi.importantPlaces.map((place: any, index: number) => ({
            discoverContentId: newItem.id,
            name: place.name,
            type: place.type || 'other',
            distance: place.distance || undefined,
            description: place.description || undefined,
            lat: place.lat || undefined,
            lng: place.lng || undefined,
            sortOrder: index,
          })),
        });
      }

      // Copy tags to DiscoverContentTag
      if (poi.tags.length > 0) {
        await prisma.discoverContentTag.createMany({
          data: poi.tags.map(pt => ({
            discoverContentId: newItem.id,
            tagId: pt.tagId,
          })),
        });
      }

      console.log(`  Migrated: ${poi.title} (${poi.discoverCategory} → ${newCategory})`);
      migrated++;
    } catch (error: any) {
      console.error(`  FAILED: ${poi.title} — ${error.message}`);
      skipped++;
    }
  }

  console.log(`\n--- Migration Summary ---`);
  console.log(`  Migrated: ${migrated}`);
  console.log(`  Skipped:  ${skipped}`);
  console.log(`  Total:    ${discoverPois.length}\n`);

  if (migrated > 0) {
    console.log('Migration complete. Verify the data, then optionally delete old POI discover records.');
  }
}

migrateDiscoverContent()
  .catch((e) => { console.error('Migration failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
