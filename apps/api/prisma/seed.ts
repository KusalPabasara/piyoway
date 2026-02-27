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
  lat: number;
  lng: number;
  tags: string[];    // maps to tag slugs
  images: string[];
};

const poiSeeds: SeedPoi[] = [
  // ═══════ GALLE REGION ═══════
  {
    id: "seed-poi-galle-fort",
    title: "Galle Fort",
    shortDesc: "UNESCO heritage fort area",
    description: "Historic fort walls dating back to the 16th century built by the Portuguese and later fortified by the Dutch. Walk the ramparts, explore museums, boutique shops, and colonial streets inside the fort.",
    categorySlug: "heritage",
    bestTime: "Late afternoon",
    durationMin: 120,
    equipment: ["water", "hat"],
    warnings: ["Watch traffic in narrow streets"],
    priceLevel: PriceLevel.FREE,
    lat: 6.0267, lng: 80.2170,
    tags: ["culture", "sunset", "family"],
    images: ["/images/pois/galle-fort.webp"]
  },
  {
    id: "seed-poi-unawatuna-beach",
    title: "Unawatuna Beach",
    shortDesc: "Popular beach close to Galle",
    description: "A crescent-shaped bay with calm turquoise water perfect for swimming. Famous for beachside cafes, sunset views, and a lively atmosphere. One of the best beaches in southern Sri Lanka.",
    categorySlug: "beach",
    bestTime: "Morning and sunset",
    durationMin: 150,
    equipment: ["sunscreen", "sandals"],
    warnings: ["Check sea condition flags before swimming"],
    priceLevel: PriceLevel.LOW,
    lat: 6.0174, lng: 80.2497,
    tags: ["outdoor", "sunset", "family", "budget"],
    images: ["/images/pois/unawatuna.webp"]
  },
  {
    id: "seed-poi-jungle-beach",
    title: "Jungle Beach",
    shortDesc: "Small scenic cove",
    description: "A quieter, more hidden beach accessible via a short jungle trail from Unawatuna. Crystal-clear water, snorkeling opportunities, and a peaceful atmosphere away from crowds.",
    categorySlug: "beach",
    bestTime: "Morning",
    durationMin: 120,
    equipment: ["water", "sunscreen"],
    warnings: ["Limited shade during midday"],
    priceLevel: PriceLevel.LOW,
    lat: 6.0119, lng: 80.2458,
    tags: ["outdoor", "budget"],
    images: ["/images/pois/jungle-beach.webp"]
  },
  {
    id: "seed-poi-japanese-peace-pagoda",
    title: "Japanese Peace Pagoda",
    shortDesc: "Hilltop viewpoint and temple",
    description: "A gleaming white stupa built by Japanese monks overlooking the Indian Ocean. Offers panoramic coastal views of Unawatuna bay and a serene atmosphere for meditation.",
    categorySlug: "heritage",
    bestTime: "Morning",
    durationMin: 90,
    equipment: ["water", "light footwear"],
    warnings: ["Follow respectful temple dress guidance"],
    priceLevel: PriceLevel.FREE,
    lat: 6.0125, lng: 80.2407,
    tags: ["culture", "outdoor"],
    images: ["/images/pois/peace-pagoda.webp"]
  },
  {
    id: "seed-poi-maritime-museum",
    title: "Maritime Museum",
    shortDesc: "Maritime heritage exhibits",
    description: "Museum inside Galle Fort showcasing naval history, shipwreck artifacts, and the maritime trade heritage of Sri Lanka's southern coast.",
    categorySlug: "heritage",
    bestTime: "Late morning",
    durationMin: 75,
    equipment: ["camera"],
    warnings: ["Check opening hours in advance"],
    priceLevel: PriceLevel.LOW,
    lat: 6.0280, lng: 80.2170,
    tags: ["culture", "family"],
    images: ["/images/pois/maritime-museum.webp"]
  },
  {
    id: "seed-poi-rumassala",
    title: "Rumassala Sanctuary",
    shortDesc: "Nature and coastal trail spot",
    description: "A green hill with ocean viewpoints, biodiversity trails, and connections to the Ramayana legend. Great for bird watching and light hiking with coastal breeze.",
    categorySlug: "nature",
    bestTime: "Early morning",
    durationMin: 100,
    equipment: ["shoes", "water"],
    warnings: ["Use marked paths"],
    priceLevel: PriceLevel.FREE,
    lat: 6.0092, lng: 80.2393,
    tags: ["outdoor", "budget"],
    images: ["/images/pois/rumassala.webp"]
  },
  {
    id: "seed-poi-sea-turtle-hatchery",
    title: "Sea Turtle Hatchery",
    shortDesc: "Conservation learning visit",
    description: "Educational stop focused on marine turtle conservation in Habaraduwa. Learn about five species of sea turtles and see hatchlings being cared for before release.",
    categorySlug: "activities",
    bestTime: "Morning",
    durationMin: 60,
    equipment: ["water"],
    warnings: ["Use ethical and verified operators only"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 5.9896, lng: 80.2755,
    tags: ["family", "outdoor"],
    images: ["/images/pois/turtle-hatchery.webp"]
  },
  {
    id: "seed-poi-galle-lighthouse",
    title: "Galle Lighthouse",
    shortDesc: "Iconic fort landmark",
    description: "The iconic white lighthouse at the southeast corner of Galle Fort. Classic photo spot near the fort ramparts with ocean views. Beautiful at sunset.",
    categorySlug: "heritage",
    bestTime: "Sunset",
    durationMin: 45,
    equipment: ["camera"],
    warnings: ["Busy at peak sunset times"],
    priceLevel: PriceLevel.FREE,
    lat: 6.0241, lng: 80.2195,
    tags: ["sunset", "culture"],
    images: ["/images/pois/galle-lighthouse.webp"]
  },
  {
    id: "seed-poi-moon-bastion",
    title: "Moon Bastion",
    shortDesc: "Historic bastion viewpoint",
    description: "Part of the Galle Fort defensive walls with broad views of the sea and the cricket stadium. A great spot for sunset watching and photography.",
    categorySlug: "heritage",
    bestTime: "Late afternoon",
    durationMin: 45,
    equipment: ["water"],
    warnings: ["Windy conditions possible"],
    priceLevel: PriceLevel.FREE,
    lat: 6.0307, lng: 80.2151,
    tags: ["sunset", "culture", "budget"],
    images: ["/images/pois/moon-bastion.webp"]
  },
  {
    id: "seed-poi-hikkaduwa-coral",
    title: "Hikkaduwa Coral Area",
    shortDesc: "Coral and marine activity zone",
    description: "Day-trip suitable marine area with glass-bottom boat rides and snorkeling. See colorful coral reefs and tropical fish in shallow turquoise waters.",
    categorySlug: "activities",
    bestTime: "Morning",
    durationMin: 180,
    equipment: ["sunscreen", "waterproof bag"],
    warnings: ["Use licensed providers"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.1333, lng: 80.1000,
    tags: ["outdoor", "family"],
    images: ["/images/pois/hikkaduwa-coral.webp"]
  },
  // ═══════ ADDITIONAL GALLE-AREA POIS ═══════
  {
    id: "seed-poi-mirissa-whale-watching",
    title: "Mirissa Whale Watching",
    shortDesc: "Blue whale spotting tours",
    description: "Mirissa is one of the best whale watching destinations in the world. November to April is peak season for blue whales and dolphins. Early morning boat trips last 3-5 hours.",
    categorySlug: "activities",
    bestTime: "Early morning (6 AM)",
    durationMin: 240,
    equipment: ["sunscreen", "seasickness meds", "camera"],
    warnings: ["Book with licensed operators", "Can be rough seas"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 5.9480, lng: 80.4590,
    tags: ["outdoor", "family"],
    images: ["/images/pois/mirissa-whales.webp"]
  },
  {
    id: "seed-poi-mirissa-beach",
    title: "Mirissa Beach",
    shortDesc: "Palm-fringed surfing beach",
    description: "A stunning golden sand beach popular for surfing, sunbathing, and nightlife. The iconic coconut tree hill provides Instagram-worthy views. Great for sunset cocktails.",
    categorySlug: "beach",
    bestTime: "Afternoon to sunset",
    durationMin: 180,
    equipment: ["sunscreen", "swimwear"],
    warnings: ["Strong currents during monsoon"],
    priceLevel: PriceLevel.LOW,
    lat: 5.9483, lng: 80.4528,
    tags: ["outdoor", "sunset", "budget"],
    images: ["/images/pois/mirissa-beach.webp"]
  },
  {
    id: "seed-poi-weligama-surfing",
    title: "Weligama Bay Surfing",
    shortDesc: "Beginner-friendly surf spot",
    description: "A wide, sandy bay with gentle waves perfect for beginner surfers. Numerous surf schools, board rentals, and beachside cafes line the shore.",
    categorySlug: "activities",
    bestTime: "Morning",
    durationMin: 150,
    equipment: ["swimwear", "sunscreen"],
    warnings: ["Hire certified instructors"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 5.9720, lng: 80.4277,
    tags: ["outdoor", "budget"],
    images: ["/images/pois/weligama-surf.webp"]
  },
  {
    id: "seed-poi-koggala-stilt-fishermen",
    title: "Koggala Stilt Fishermen",
    shortDesc: "Iconic Sri Lankan tradition",
    description: "Watch the famous stilt fishermen balanced on poles in the shallow waters. A unique cultural practice found only in southern Sri Lanka, dating back generations.",
    categorySlug: "heritage",
    bestTime: "Early morning or late afternoon",
    durationMin: 45,
    equipment: ["camera"],
    warnings: ["Ask permission before photographing, tip expected"],
    priceLevel: PriceLevel.FREE,
    lat: 5.9833, lng: 80.3167,
    tags: ["culture", "budget"],
    images: ["/images/pois/stilt-fishermen.webp"]
  },
  {
    id: "seed-poi-handunugoda-tea-estate",
    title: "Handunugoda Tea Estate",
    shortDesc: "Virgin White Tea plantation",
    description: "Home of the famous Virgin White Tea. Tour the tea fields, learn about tea production from bush to cup, and taste rare varieties. A unique Galle-district experience.",
    categorySlug: "nature",
    bestTime: "Morning",
    durationMin: 120,
    equipment: ["hat", "water"],
    warnings: ["Book in advance for guided tours"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.0494, lng: 80.3314,
    tags: ["culture", "food", "family"],
    images: ["/images/pois/tea-estate.webp"]
  },
  {
    id: "seed-poi-sinharaja-rainforest",
    title: "Sinharaja Rain Forest (day trip)",
    shortDesc: "UNESCO World Heritage rainforest",
    description: "Sri Lanka's last viable area of primary tropical rainforest. Home to rare endemic species. Guided treks through dense canopy, waterfalls, and incredible biodiversity.",
    categorySlug: "nature",
    bestTime: "Morning",
    durationMin: 300,
    equipment: ["hiking boots", "rain jacket", "water", "leech socks"],
    warnings: ["Hire mandatory guide at entrance", "Leeches common"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.3989, lng: 80.4750,
    tags: ["outdoor", "culture"],
    images: ["/images/pois/sinharaja.webp"]
  },
  {
    id: "seed-poi-ahangama-surf",
    title: "Ahangama & Kabalana Surf Breaks",
    shortDesc: "Advanced surf reef breaks",
    description: "Intermediate to advanced surf breaks with reef point. The Lazy Left and other reef breaks attract experienced surfers. Good vibes, surf camps, and yoga retreats.",
    categorySlug: "activities",
    bestTime: "Morning",
    durationMin: 180,
    equipment: ["surfboard", "reef booties", "sunscreen"],
    warnings: ["Reef breaks - not for beginners", "Strong currents"],
    priceLevel: PriceLevel.LOW,
    lat: 5.9681, lng: 80.3617,
    tags: ["outdoor"],
    images: ["/images/pois/ahangama-surf.webp"]
  },
  {
    id: "seed-poi-galle-food-walk",
    title: "Galle Fort Food Walk",
    shortDesc: "Culinary walking tour",
    description: "Sample local and fusion cuisine inside Galle Fort. Visit authentic rice and curry spots, fresh seafood restaurants, and colonial-era cafes serving Dutch cake and Ceylon tea.",
    categorySlug: "activities",
    bestTime: "Lunchtime",
    durationMin: 120,
    equipment: ["appetite"],
    warnings: ["Many places close on Sundays"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.0275, lng: 80.2180,
    tags: ["food", "culture", "family"],
    images: ["/images/pois/galle-food.webp"]
  },
  {
    id: "seed-poi-dalawella-beach-swing",
    title: "Dalawella Beach & Palm Swing",
    shortDesc: "Famous Instagram swing",
    description: "Home to the world-famous palm tree rope swing over the ocean. A beautiful beach with a relaxed atmosphere, great for photos and swimming.",
    categorySlug: "beach",
    bestTime: "Morning",
    durationMin: 90,
    equipment: ["swimwear", "camera"],
    warnings: ["Queue for swing can be long", "Small fee for swing"],
    priceLevel: PriceLevel.LOW,
    lat: 5.9650, lng: 80.4389,
    tags: ["outdoor", "budget"],
    images: ["/images/pois/dalawella-swing.webp"]
  },
  {
    id: "seed-poi-yala-safari",
    title: "Yala National Park Safari (day trip)",
    shortDesc: "Leopard spotting safari",
    description: "Sri Lanka's most famous wildlife park with the highest leopard density in the world. Also home to elephants, sloth bears, crocodiles, and over 200 bird species.",
    categorySlug: "activities",
    bestTime: "Early morning (5:30 AM)",
    durationMin: 360,
    equipment: ["binoculars", "camera", "hat", "water"],
    warnings: ["Park closed September-October", "Book jeep in advance"],
    priceLevel: PriceLevel.HIGH,
    lat: 6.3696, lng: 81.5140,
    tags: ["outdoor", "family"],
    images: ["/images/pois/yala-safari.webp"]
  },

  // ═══════ CULTURAL TRIANGLE & HILL COUNTRY (popular day/multi-day trips) ═══════
  {
    id: "seed-poi-sigiriya",
    title: "Sigiriya Lion Rock",
    shortDesc: "Ancient rock fortress & UNESCO site",
    description: "The iconic 5th-century rock fortress rising 200m above the surrounding plains. Features ancient frescoes, the mirror wall, landscaped gardens, and panoramic views from the summit. One of Sri Lanka's most visited landmarks.",
    categorySlug: "heritage",
    bestTime: "Early morning (7 AM)",
    durationMin: 180,
    equipment: ["water", "hat", "comfortable shoes"],
    warnings: ["Steep climb — not suitable for those with mobility issues", "Very hot during midday"],
    priceLevel: PriceLevel.HIGH,
    lat: 7.9570, lng: 80.7603,
    tags: ["culture", "outdoor"],
    images: ["/images/pois/sigiriya.webp"]
  },
  {
    id: "seed-poi-ella-train",
    title: "Tea Hill Train Journey",
    shortDesc: "Scenic highland rail ride",
    description: "One of the most scenic train journeys in the world, passing through lush tea plantations, misty mountains, and over the iconic Nine Arch Bridge. The Kandy-to-Ella route is a must-do Sri Lankan experience.",
    categorySlug: "activities",
    bestTime: "Morning departure",
    durationMin: 420,
    equipment: ["warm layer", "camera", "snacks"],
    warnings: ["Book tickets in advance", "Trains can be very crowded"],
    priceLevel: PriceLevel.LOW,
    lat: 6.8667, lng: 81.0500,
    tags: ["outdoor", "culture"],
    images: ["/images/pois/ella-train.webp"]
  },
  {
    id: "seed-poi-nine-arch-bridge",
    title: "Nine Arch Bridge",
    shortDesc: "Colonial-era stone railway bridge",
    description: "A stunning stone viaduct bridge built during British colonial rule without steel reinforcement. Set amid lush green tea plantations in Ella, it's one of the best examples of colonial-era railway construction in Sri Lanka.",
    categorySlug: "heritage",
    bestTime: "Morning (9-10 AM for train crossing)",
    durationMin: 60,
    equipment: ["camera", "comfortable shoes"],
    warnings: ["Stay clear of tracks when train approaches"],
    priceLevel: PriceLevel.FREE,
    lat: 6.8788, lng: 81.0590,
    tags: ["outdoor", "culture"],
    images: ["/images/pois/nine-arch.webp"]
  },
  {
    id: "seed-poi-kandy-temple",
    title: "Temple of the Tooth",
    shortDesc: "Sacred Buddhist temple in Kandy",
    description: "Sri Lanka's most important Buddhist temple, housing a relic of the tooth of the Buddha. Located in the royal palace complex in Kandy, it's a UNESCO World Heritage Site and a centre of daily worship.",
    categorySlug: "heritage",
    bestTime: "Morning or evening puja",
    durationMin: 90,
    equipment: ["modest clothing", "camera"],
    warnings: ["Remove shoes and cover shoulders/knees", "Can be crowded during puja times"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 7.2936, lng: 80.6413,
    tags: ["culture", "family"],
    images: ["/images/pois/kandy-temple.webp"]
  },
  {
    id: "seed-poi-dambulla-cave",
    title: "Dambulla Cave Temple",
    shortDesc: "Ancient cave temple complex",
    description: "A complex of five cave temples with over 150 Buddha statues and murals dating back to the 1st century BC. Perched atop a massive rock, it offers views of the surrounding countryside including Sigiriya in the distance.",
    categorySlug: "heritage",
    bestTime: "Morning",
    durationMin: 90,
    equipment: ["water", "comfortable shoes"],
    warnings: ["Stairs are steep", "Remove shoes before entering caves"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 7.8566, lng: 80.6494,
    tags: ["culture"],
    images: ["/images/pois/dambulla.webp"]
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

    const created = await prisma.pOI.upsert({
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
        lat: poi.lat,
        lng: poi.lng,
        images: poi.images,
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
        lat: poi.lat,
        lng: poi.lng,
        images: poi.images,
        status: PublishStatus.PUBLISHED
      }
    });

    // Link tags
    for (const tagSlug of poi.tags) {
      const tag = await prisma.tag.findUnique({ where: { slug: tagSlug } });
      if (tag) {
        await prisma.pOITag.upsert({
          where: { poiId_tagId: { poiId: created.id, tagId: tag.id } },
          update: {},
          create: { poiId: created.id, tagId: tag.id }
        });
      }
    }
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
