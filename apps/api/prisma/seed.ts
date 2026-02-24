import {
  ListingType,
  PriceLevel,
  PrismaClient,
  PublishStatus,
  TipType
} from "@prisma/client";

const prisma = new PrismaClient();

type SeedPoi = {
  id: string;
  title: string;
  shortDesc: string;
  description: string;
  categorySlug: string;
  bestTime: string;
  durationMin: number;
  equipment: string[];
  warnings: string[];
  priceLevel: PriceLevel;
};

const poiSeeds: SeedPoi[] = [
  {
    id: "seed-poi-galle-fort",
    title: "Galle Fort",
    shortDesc: "UNESCO heritage fort area",
    description: "Historic fort walls, museums, and colonial streets.",
    categorySlug: "heritage",
    bestTime: "Late afternoon",
    durationMin: 120,
    equipment: ["water", "hat"],
    warnings: ["Watch traffic in narrow streets"],
    priceLevel: PriceLevel.FREE
  },
  {
    id: "seed-poi-unawatuna-beach",
    title: "Unawatuna Beach",
    shortDesc: "Popular beach close to Galle",
    description: "Swimming and relaxed beach cafes with sunset views.",
    categorySlug: "beach",
    bestTime: "Morning and sunset",
    durationMin: 150,
    equipment: ["sunscreen", "sandals"],
    warnings: ["Check sea condition flags before swimming"],
    priceLevel: PriceLevel.LOW
  },
  {
    id: "seed-poi-jungle-beach",
    title: "Jungle Beach",
    shortDesc: "Small scenic cove",
    description: "A quieter beach option with short walking access.",
    categorySlug: "beach",
    bestTime: "Morning",
    durationMin: 120,
    equipment: ["water", "sunscreen"],
    warnings: ["Limited shade during midday"],
    priceLevel: PriceLevel.LOW
  },
  {
    id: "seed-poi-japanese-peace-pagoda",
    title: "Japanese Peace Pagoda",
    shortDesc: "Hilltop viewpoint and temple",
    description: "Panoramic coastal views and peaceful atmosphere.",
    categorySlug: "heritage",
    bestTime: "Morning",
    durationMin: 90,
    equipment: ["water", "light footwear"],
    warnings: ["Follow respectful temple dress guidance"],
    priceLevel: PriceLevel.FREE
  },
  {
    id: "seed-poi-maritime-museum",
    title: "Maritime Museum",
    shortDesc: "Maritime heritage exhibits",
    description: "Museum inside Galle Fort with naval history and trade artifacts.",
    categorySlug: "heritage",
    bestTime: "Late morning",
    durationMin: 75,
    equipment: ["camera"],
    warnings: ["Check opening hours in advance"],
    priceLevel: PriceLevel.LOW
  },
  {
    id: "seed-poi-rumassala",
    title: "Rumassala Sanctuary",
    shortDesc: "Nature and coastal trail spot",
    description: "Green hill area with ocean viewpoints and biodiversity.",
    categorySlug: "nature",
    bestTime: "Early morning",
    durationMin: 100,
    equipment: ["shoes", "water"],
    warnings: ["Use marked paths"],
    priceLevel: PriceLevel.FREE
  },
  {
    id: "seed-poi-sea-turtle-hatchery",
    title: "Sea Turtle Hatchery",
    shortDesc: "Conservation learning visit",
    description: "Educational stop focused on marine turtle conservation.",
    categorySlug: "activities",
    bestTime: "Morning",
    durationMin: 60,
    equipment: ["water"],
    warnings: ["Use ethical and verified operators only"],
    priceLevel: PriceLevel.MEDIUM
  },
  {
    id: "seed-poi-galle-lighthouse",
    title: "Galle Lighthouse",
    shortDesc: "Iconic fort landmark",
    description: "Classic photo spot near the fort ramparts and seaside walk.",
    categorySlug: "heritage",
    bestTime: "Sunset",
    durationMin: 45,
    equipment: ["camera"],
    warnings: ["Busy at peak sunset times"],
    priceLevel: PriceLevel.FREE
  },
  {
    id: "seed-poi-moon-bastion",
    title: "Moon Bastion",
    shortDesc: "Historic bastion viewpoint",
    description: "Part of fort defenses with broad sea and city views.",
    categorySlug: "heritage",
    bestTime: "Late afternoon",
    durationMin: 45,
    equipment: ["water"],
    warnings: ["Windy conditions possible"],
    priceLevel: PriceLevel.FREE
  },
  {
    id: "seed-poi-hikkaduwa-coral",
    title: "Hikkaduwa Coral Area",
    shortDesc: "Coral and marine activity zone",
    description: "Day-trip suitable marine area with glass-bottom and snorkeling options.",
    categorySlug: "activities",
    bestTime: "Morning",
    durationMin: 180,
    equipment: ["sunscreen", "waterproof bag"],
    warnings: ["Use licensed providers"],
    priceLevel: PriceLevel.MEDIUM
  }
];

const tipSeeds: Array<{ id: string; type: TipType; title: string; content: string }> = [
  { id: "seed-tip-01", type: TipType.ARRIVAL, title: "Get a local SIM", content: "Buy SIM cards from official airport counters and keep passport ready." },
  { id: "seed-tip-02", type: TipType.MONEY, title: "Use trusted ATMs", content: "Use bank ATMs and avoid exchanging cash in unofficial locations." },
  { id: "seed-tip-03", type: TipType.SAFETY, title: "Emergency contacts", content: "Save emergency numbers and your embassy contacts before travel." },
  { id: "seed-tip-04", type: TipType.SCAM, title: "Price confirmation", content: "Confirm prices before tuk, cab, or guide services." },
  { id: "seed-tip-05", type: TipType.INSURANCE, title: "Travel insurance", content: "Keep policy details offline and verify medical coverage scope." },
  { id: "seed-tip-06", type: TipType.TRANSPORT, title: "Train timing buffer", content: "Arrive early for trains, especially on weekends and holidays." },
  { id: "seed-tip-07", type: TipType.ETIQUETTE, title: "Temple dress", content: "Cover shoulders and knees at religious sites." },
  { id: "seed-tip-08", type: TipType.SAFETY, title: "Hydration", content: "Carry water during daytime activities in coastal heat." },
  { id: "seed-tip-09", type: TipType.SCAM, title: "Guide verification", content: "Use verified guides and avoid cash-only pressure tactics." },
  { id: "seed-tip-10", type: TipType.ARRIVAL, title: "Airport transport", content: "Choose app-based or official taxi counters after arrival." },
  { id: "seed-tip-11", type: TipType.MONEY, title: "Small cash notes", content: "Keep small notes for bus fares and local shops." },
  { id: "seed-tip-12", type: TipType.TRANSPORT, title: "Public bus planning", content: "Check bus routes and expected traffic before departure." },
  { id: "seed-tip-13", type: TipType.ETIQUETTE, title: "Respect local customs", content: "Ask before taking close-up photos of people." },
  { id: "seed-tip-14", type: TipType.SAFETY, title: "Night walking", content: "Prefer lit areas and avoid isolated lanes late at night." },
  { id: "seed-tip-15", type: TipType.SCAM, title: "Overpriced souvenirs", content: "Compare prices in multiple stores before buying." },
  { id: "seed-tip-16", type: TipType.INSURANCE, title: "Medication list", content: "Carry critical medication details and prescriptions." },
  { id: "seed-tip-17", type: TipType.TRANSPORT, title: "Ride app matching", content: "Verify plate number and driver profile before boarding." },
  { id: "seed-tip-18", type: TipType.ARRIVAL, title: "Cash + card mix", content: "Keep both card and some cash for backup." },
  { id: "seed-tip-19", type: TipType.MONEY, title: "Avoid dynamic conversion", content: "Choose local currency billing on card terminals." },
  { id: "seed-tip-20", type: TipType.SAFETY, title: "Beach warning flags", content: "Obey warning flags and local lifeguard guidance." }
];

const foodSeeds = [
  "Fish ambul thiyal",
  "Kottu roti",
  "String hoppers",
  "Hoppers",
  "Pol sambol",
  "Lamprais",
  "Devilled prawns",
  "Crab curry",
  "Watalappan",
  "Curd with treacle"
];

const listingSeeds: Array<{
  id: string;
  type: ListingType;
  name: string;
  contact: string;
  pricingRange: string;
  description: string;
  // Guide-specific fields
  image?: string;
  languages?: string[];
  specialization?: string;
  experience?: string;
  rating?: number;
}> = [
    { id: "seed-listing-01", type: ListingType.HOTEL, name: "Fort Stay Galle", contact: "+94-91-000-1001", pricingRange: "MEDIUM", description: "Boutique stay close to Galle Fort." },
    { id: "seed-listing-02", type: ListingType.HOTEL, name: "Unawatuna Breeze", contact: "+94-91-000-1002", pricingRange: "LOW-MEDIUM", description: "Beachside hotel with family rooms." },
    { id: "seed-listing-03", type: ListingType.HOTEL, name: "Rumassala View Hotel", contact: "+94-91-000-1003", pricingRange: "MEDIUM", description: "Hillside hotel with sea-view rooms." },
    // Guide listings with full profile data
    {
      id: "seed-listing-04",
      type: ListingType.GUIDE,
      name: "Anura Kumara",
      contact: "+94-77-100-1004",
      pricingRange: "$30 / day",
      description: "Experienced heritage guide specializing in Galle Fort history and colonial architecture.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=crop&h=400&w=400&q=80",
      languages: ["English", "Sinhala", "German"],
      specialization: "Heritage",
      experience: "12 Years",
      rating: 4.9
    },
    {
      id: "seed-listing-05",
      type: ListingType.GUIDE,
      name: "Dilini Perera",
      contact: "+94-77-100-1005",
      pricingRange: "$25 / day",
      description: "Wildlife and safari specialist with extensive knowledge of Yala and Bundala parks.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=crop&h=400&w=400&q=80",
      languages: ["English", "Sinhala", "French"],
      specialization: "Safari",
      experience: "5 Years",
      rating: 4.7
    },
    {
      id: "seed-listing-06",
      type: ListingType.GUIDE,
      name: "Ruwan Silva",
      contact: "+94-77-100-1006",
      pricingRange: "$20 / day",
      description: "Family-friendly guide perfect for travelers with children, focusing on educational and fun experiences.",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?crop=entropy&cs=tinysrgb&fit=crop&h=400&w=400&q=80",
      languages: ["English", "Sinhala"],
      specialization: "Family",
      experience: "8 Years",
      rating: 4.8
    },
    {
      id: "seed-listing-11",
      type: ListingType.GUIDE,
      name: "Chaminda Jayawardena",
      contact: "+94-77-100-1011",
      pricingRange: "$35 / day",
      description: "Nature and photography specialist, ideal for capturing Sri Lanka's stunning landscapes.",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=crop&h=400&w=400&q=80",
      languages: ["English", "Sinhala", "Japanese"],
      specialization: "Nature",
      experience: "10 Years",
      rating: 4.6
    },
    { id: "seed-listing-07", type: ListingType.RENTAL, name: "Galle Bike Rental Hub", contact: "+94-77-200-1007", pricingRange: "LOW", description: "Daily and hourly bike rentals." },
    { id: "seed-listing-08", type: ListingType.RENTAL, name: "South Wheels Car Rental", contact: "+94-77-200-1008", pricingRange: "MEDIUM", description: "Self-drive and chauffeur car rentals." },
    { id: "seed-listing-09", type: ListingType.RENTAL, name: "Coastline Scooter Rentals", contact: "+94-77-200-1009", pricingRange: "LOW", description: "Scooter rentals for short regional travel." },
    { id: "seed-listing-10", type: ListingType.HOTEL, name: "Lighthouse Harbor Inn", contact: "+94-91-000-1010", pricingRange: "MEDIUM-HIGH", description: "City hotel near landmark attractions." }
  ];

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

  const categories = [
    { slug: "heritage", name: "Heritage" },
    { slug: "beach", name: "Beach" },
    { slug: "nature", name: "Nature" },
    { slug: "activities", name: "Activities" }
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category
    });
  }

  const tags = ["sunset", "family", "budget", "culture", "outdoor", "food"];
  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag },
      update: {},
      create: { slug: tag, name: tag.charAt(0).toUpperCase() + tag.slice(1) }
    });
  }

  for (const poi of poiSeeds) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: poi.categorySlug } });

    await prisma.pOI.upsert({
      where: { id: poi.id },
      update: {
        title: poi.title,
        shortDesc: poi.shortDesc,
        description: poi.description,
        bestTime: poi.bestTime,
        durationMin: poi.durationMin,
        equipment: poi.equipment,
        warnings: poi.warnings,
        priceLevel: poi.priceLevel,
        status: PublishStatus.PUBLISHED
      },
      create: {
        id: poi.id,
        regionId: region.id,
        categoryId: category.id,
        title: poi.title,
        shortDesc: poi.shortDesc,
        description: poi.description,
        bestTime: poi.bestTime,
        durationMin: poi.durationMin,
        equipment: poi.equipment,
        warnings: poi.warnings,
        priceLevel: poi.priceLevel,
        status: PublishStatus.PUBLISHED
      }
    });
  }

  for (const tip of tipSeeds) {
    await prisma.tip.upsert({
      where: { id: tip.id },
      update: {
        type: tip.type,
        title: tip.title,
        content: tip.content,
        status: PublishStatus.PUBLISHED
      },
      create: {
        id: tip.id,
        regionId: region.id,
        type: tip.type,
        title: tip.title,
        content: tip.content,
        status: PublishStatus.PUBLISHED
      }
    });
  }

  for (let i = 0; i < foodSeeds.length; i += 1) {
    const id = `seed-food-${String(i + 1).padStart(2, "0")}`;
    await prisma.foodItem.upsert({
      where: { id },
      update: {
        name: foodSeeds[i],
        description: `${foodSeeds[i]} is a recommended local item in the Galle region.`,
        status: PublishStatus.PUBLISHED
      },
      create: {
        id,
        regionId: region.id,
        name: foodSeeds[i],
        description: `${foodSeeds[i]} is a recommended local item in the Galle region.`,
        status: PublishStatus.PUBLISHED
      }
    });
  }

  for (const listing of listingSeeds) {
    await prisma.listing.upsert({
      where: { id: listing.id },
      update: {
        type: listing.type,
        name: listing.name,
        contact: listing.contact,
        pricingRange: listing.pricingRange,
        description: listing.description,
        image: listing.image,
        languages: listing.languages || [],
        specialization: listing.specialization,
        experience: listing.experience,
        rating: listing.rating,
        status: PublishStatus.PUBLISHED
      },
      create: {
        id: listing.id,
        regionId: region.id,
        type: listing.type,
        name: listing.name,
        contact: listing.contact,
        pricingRange: listing.pricingRange,
        description: listing.description,
        image: listing.image,
        languages: listing.languages || [],
        specialization: listing.specialization,
        experience: listing.experience,
        rating: listing.rating,
        status: PublishStatus.PUBLISHED
      }
    });
  }

  console.log("Seed complete", {
    pois: poiSeeds.length,
    tips: tipSeeds.length,
    foods: foodSeeds.length,
    listings: listingSeeds.length
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
