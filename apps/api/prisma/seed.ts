import { PrismaClient, PriceLevel, PublishStatus, TipType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const region = await prisma.region.upsert({
    where: { slug: "galle" },
    update: {},
    create: {
      slug: "galle",
      name: "Galle",
      description: "Pilot region for the Tourist Guide Assistant",
      status: PublishStatus.PUBLISHED
    }
  });

  const heritage = await prisma.category.upsert({
    where: { slug: "heritage" },
    update: {},
    create: { slug: "heritage", name: "Heritage" }
  });

  const beach = await prisma.category.upsert({
    where: { slug: "beach" },
    update: {},
    create: { slug: "beach", name: "Beach" }
  });

  await prisma.tag.upsert({
    where: { slug: "sunset" },
    update: {},
    create: { slug: "sunset", name: "Sunset" }
  });

  await prisma.poi.upsert({
    where: { id: "seed-galle-fort" },
    update: {},
    create: {
      id: "seed-galle-fort",
      regionId: region.id,
      categoryId: heritage.id,
      title: "Galle Fort",
      shortDesc: "UNESCO heritage fort area",
      description: "Historic walls, streets, and colonial architecture.",
      bestTime: "Late afternoon",
      durationMin: 120,
      equipment: ["water", "hat"],
      warnings: ["Stay alert for crowds"],
      priceLevel: PriceLevel.FREE,
      status: PublishStatus.PUBLISHED
    }
  });

  await prisma.poi.upsert({
    where: { id: "seed-unawatuna" },
    update: {},
    create: {
      id: "seed-unawatuna",
      regionId: region.id,
      categoryId: beach.id,
      title: "Unawatuna Beach",
      shortDesc: "Popular beach near Galle",
      description: "Swimming, sunset, and beachside food options.",
      bestTime: "Morning and sunset",
      durationMin: 150,
      equipment: ["sunscreen", "sandals"],
      warnings: ["Check sea conditions before swimming"],
      priceLevel: PriceLevel.LOW,
      status: PublishStatus.PUBLISHED
    }
  });

  await prisma.tip.createMany({
    data: [
      {
        regionId: region.id,
        type: TipType.ARRIVAL,
        title: "Arrival Checklist",
        content: "Get a local SIM, keep emergency cash, and confirm transport options.",
        status: PublishStatus.PUBLISHED
      },
      {
        regionId: region.id,
        type: TipType.SCAM,
        title: "Scam Awareness",
        content: "Confirm prices before rides or guided services and avoid unverified agents.",
        status: PublishStatus.PUBLISHED
      }
    ],
    skipDuplicates: true
  });

  console.log("Seed complete for Galle MVP");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
