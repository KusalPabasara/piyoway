import {
  DiscoverCategory,
  ListingType,
  PriceLevel,
  PrismaClient,
  PublishStatus,
  TipType,
  UserRole
} from "@prisma/client";
import * as bcrypt from "bcrypt";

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
  rating?: number;
  district?: string;
  scams?: string;
  duration?: string;
  price?: string;
  location?: string;
  highlights?: string[];
  hotels?: any[];
  restaurants?: any[];
};

type SeedDiscoverItem = {
  slug: string;
  category: DiscoverCategory;
  title: string;
  subtitle?: string;
  image: string;
  shortDescription: string;
  longDescription: string;
  highlights?: string[];
  tips?: string[];
  location?: string;
  bestTime?: string;
  tags: string[];
  spiceLevel?: string;
  regionLabel?: string;
  dateLabel?: string;
  monthLabel?: string;
  lat?: number;
  lng?: number;
  district?: string;
  price?: string;
  rating?: number;
  duration?: string;
  highlighted?: boolean;
};

const poiSeeds: SeedPoi[] = [
  // ═══════ GALLE REGION ═══════
  {
    id: "galle-fort",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076875/piyoway/pois/galle-fort.jpg"],
    rating: 4.8,
    duration: "3-4 Hours",
    price: "Free",
    location: "Southern Coast",
    scams: "Overpriced tuk-tuks outside the main gate.",
    hotels: [
      { name: "Amangalla", price: "$$$$", rating: 5.0, image: "/images/placeholder.svg" },
      { name: "Galle Fort Hotel", price: "$$$", rating: 4.8, image: "/images/placeholder.svg" }
    ],
    restaurants: [
      { name: "Fort Bazaar", cuisine: "International", rating: 4.7 },
      { name: "Pedlar's Inn", cuisine: "Italian/Local", rating: 4.5 }
    ]
  },
  {
    id: "unawatuna-beach",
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
    tags: ["outdoor", "sunset", "family", "budget", "beach"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076882/piyoway/pois/unawatuna-beach.jpg"],
    rating: 4.6,
    duration: "Half Day",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "jungle-beach",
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
    tags: ["outdoor", "budget", "beach"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076886/piyoway/pois/jungle-beach.webp"],
    rating: 4.7,
    duration: "2 Hours",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "peace-pagoda",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076891/piyoway/pois/peace-pagoda.webp"],
    rating: 4.8,
    duration: "1 Hour",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "maritime-museum",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076894/piyoway/pois/maritime-museum.webp"],
    rating: 4.4,
    duration: "1-2 Hours",
    price: "$5",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "rumassala-hill",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076899/piyoway/pois/rumassala-hill.webp"],
    rating: 4.6,
    duration: "2-3 Hours",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "sea-turtle-hatchery",
    title: "Sea Turtle Hatchery",
    shortDesc: "Conservation learning visit",
    description: "Educational stop focused on marine turtle conservation in Habaraduwa. Learn about five species of sea turtles and see hatchlings being cared for before release.",
    categorySlug: "experience",
    bestTime: "Morning",
    durationMin: 60,
    equipment: ["water"],
    warnings: ["Use ethical and verified operators only"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 5.9896, lng: 80.2755,
    tags: ["family", "outdoor"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076903/piyoway/pois/sea-turtle-hatchery.jpg"],
    rating: 4.4,
    duration: "1-2 Hours",
    price: "$5",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "galle-lighthouse",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076910/piyoway/pois/galle-lighthouse.jpg"],
    rating: 4.8,
    duration: "1 Hour",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District"
  },
  {
    id: "moon-bastion",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076915/piyoway/pois/moon-bastion.webp"],
    rating: 4.5,
    duration: "1 Hour",
    price: "Free",
    location: "Southern Coast"
  },
  {
    id: "hikkaduwa-coral",
    title: "Hikkaduwa Coral Area",
    shortDesc: "Coral and marine activity zone",
    description: "Day-trip suitable marine area with glass-bottom boat rides and snorkeling. See colorful coral reefs and tropical fish in shallow turquoise waters.",
    categorySlug: "experience",
    bestTime: "Morning",
    durationMin: 180,
    equipment: ["sunscreen", "waterproof bag"],
    warnings: ["Use licensed providers"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.1333, lng: 80.1000,
    tags: ["outdoor", "family"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076920/piyoway/pois/hikkaduwa-coral.jpg"],
    rating: 4.3,
    duration: "2-3 Hours",
    price: "$10-20",
    location: "Southern Coast",
    district: "Galle District",
    restaurants: [
      { name: "Refresh Hikkaduwa", cuisine: "Seafood/Local", rating: 4.4 },
      { name: "Bookworm Library Restaurant", cuisine: "International", rating: 4.3 }
    ]
  },
  // ═══════ ADDITIONAL GALLE-AREA POIS ═══════
  {
    id: "mirissa-whale-watching",
    title: "Mirissa Whale Watching",
    shortDesc: "Blue whale spotting tours",
    description: "Mirissa is one of the best whale watching destinations in the world. November to April is peak season for blue whales and dolphins. Early morning boat trips last 3-5 hours.",
    categorySlug: "experience",
    bestTime: "Early morning (6 AM)",
    durationMin: 240,
    equipment: ["sunscreen", "seasickness meds", "camera"],
    warnings: ["Book with licensed operators", "Can be rough seas"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 5.9480, lng: 80.4590,
    tags: ["outdoor", "family"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076922/piyoway/pois/mirissa-whale-watching.jpg"],
    rating: 4.6,
    duration: "4-5 Hours",
    price: "$$",
    location: "Southern Coast"
  },
  {
    id: "mirissa-beach",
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
    tags: ["outdoor", "sunset", "budget", "beach"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076925/piyoway/pois/mirissa-beach.jpg"],
    rating: 4.7,
    duration: "Half Day",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District",
    restaurants: [
      { name: "Dewmini Roti Shop", cuisine: "Sri Lankan Roti", rating: 4.8 },
      { name: "No. 1 Dewmini", cuisine: "Local/Curry", rating: 4.6 }
    ],
    hotels: [
      { name: "Lantern Boutique Hotel", price: "$$$", rating: 4.7, image: "/images/placeholder.svg" }
    ]
  },
  {
    id: "weligama-bay",
    title: "Weligama Bay Surfing",
    shortDesc: "Beginner-friendly surf spot",
    description: "A wide, sandy bay with gentle waves perfect for beginner surfers. Numerous surf schools, board rentals, and beachside cafes line the shore.",
    categorySlug: "experience",
    bestTime: "Morning",
    durationMin: 150,
    equipment: ["swimwear", "sunscreen"],
    warnings: ["Hire certified instructors"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 5.9720, lng: 80.4277,
    tags: ["outdoor", "budget"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076929/piyoway/pois/weligama-bay.webp"],
    rating: 4.6,
    duration: "Half Day",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District",
    restaurants: [
      { name: "Hangtime", cuisine: "International/Surf Cafe", rating: 4.5 },
      { name: "The Fish Market", cuisine: "Seafood", rating: 4.4 }
    ],
    hotels: [
      { name: "W15 Weligama", price: "$$$$", rating: 4.8, image: "/images/placeholder.svg" }
    ]
  },
  {
    id: "koggala-stilt-fishermen",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076934/piyoway/pois/koggala-stilt-fishermen.jpg"],
    rating: 4.5,
    duration: "1 Hour",
    price: "Free",
    location: "Southern Coast"
  },
  {
    id: "handunugoda-tea",
    title: "Handunugoda Tea Estate",
    shortDesc: "Virgin White Tea plantation",
    description: "Home of the famous Virgin White Tea. Tour the tea fields, learn about tea production from bush to cup, and taste rare varieties. A unique Galle-district experience.",
    categorySlug: "experience",
    bestTime: "Morning",
    durationMin: 120,
    equipment: ["hat", "water"],
    warnings: ["Book in advance for guided tours"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.0494, lng: 80.3314,
    tags: ["culture", "food", "family"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076938/piyoway/pois/handunugoda-tea.jpg"],
    rating: 4.7,
    duration: "2-3 Hours",
    price: "$10",
    location: "Southern Coast",
    district: "Galle District",
    restaurants: [
      { name: "Estate Tea Room", cuisine: "Tea & Pastries", rating: 4.6 }
    ]
  },
  {
    id: "sinharaja-rainforest",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076942/piyoway/pois/sinharaja-rainforest.jpg"],
    rating: 4.7,
    duration: "Full Day",
    price: "$15",
    location: "Rainforest Belt"
  },
  {
    id: "ahangama-surf",
    title: "Ahangama & Kabalana Surf Breaks",
    shortDesc: "Advanced surf reef breaks",
    description: "Intermediate to advanced surf breaks with reef point. The Lazy Left and other reef breaks attract experienced surfers. Good vibes, surf camps, and yoga retreats.",
    categorySlug: "experience",
    bestTime: "Morning",
    durationMin: 180,
    equipment: ["surfboard", "reef booties", "sunscreen"],
    warnings: ["Reef breaks - not for beginners", "Strong currents"],
    priceLevel: PriceLevel.LOW,
    lat: 5.9681, lng: 80.3617,
    tags: ["outdoor"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076947/piyoway/pois/ahangama-surf.jpg"],
    rating: 4.5,
    duration: "3-4 Hours",
    price: "Free",
    location: "Southern Coast"
  },
  {
    id: "galle-food-walk",
    title: "Galle Fort Food Walk",
    shortDesc: "Culinary walking tour",
    description: "Sample local and fusion cuisine inside Galle Fort. Visit authentic rice and curry spots, fresh seafood restaurants, and colonial-era cafes serving Dutch cake and Ceylon tea.",
    categorySlug: "experience",
    bestTime: "Lunchtime",
    durationMin: 120,
    equipment: ["appetite"],
    warnings: ["Many places close on Sundays"],
    priceLevel: PriceLevel.MEDIUM,
    lat: 6.0275, lng: 80.2180,
    tags: ["food", "culture", "family"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076951/piyoway/pois/galle-food-walk.jpg"],
    rating: 4.6,
    duration: "2 Hours",
    price: "$15",
    location: "Southern Coast"
  },
  {
    id: "dalawella-beach-swing",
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
    tags: ["outdoor", "budget", "beach"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076958/piyoway/pois/dalawella-beach-swing.jpg"],
    rating: 4.5,
    duration: "1-2 Hours",
    price: "Free",
    location: "Southern Coast"
  },
  {
    id: "yala-park",
    title: "Yala National Park Safari (day trip)",
    shortDesc: "Leopard spotting safari",
    description: "Sri Lanka's most famous wildlife park with the highest leopard density in the world. Also home to elephants, sloth bears, crocodiles, and over 200 bird species.",
    categorySlug: "experience",
    bestTime: "Early morning (5:30 AM)",
    durationMin: 360,
    equipment: ["binoculars", "camera", "hat", "water"],
    warnings: ["Park closed September-October", "Book jeep in advance"],
    priceLevel: PriceLevel.HIGH,
    lat: 6.3696, lng: 81.5140,
    tags: ["outdoor", "family"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076965/piyoway/pois/yala-park.jpg"],
    rating: 4.7,
    duration: "Full Day",
    price: "$$",
    location: "Wildlife Parks",
    hotels: [
      { name: "Wild Coast Tented Lodge", price: "$$$$", rating: 5.0, image: "/images/placeholder.svg" },
      { name: "Cinnamon Wild", price: "$$$", rating: 4.7, image: "/images/placeholder.svg" }
    ]
  },

  // ═══════ CULTURAL TRIANGLE & HILL COUNTRY (popular day/multi-day trips) ═══════
  {
    id: "sigiriya",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076973/piyoway/pois/sigiriya.jpg"],
    rating: 4.9,
    duration: "2-3 Hours",
    price: "$30",
    location: "Cultural Triangle",
    hotels: [
      { name: "Jetwing Vil Uyana", price: "$$$$", rating: 4.9, image: "/images/placeholder.svg" },
      { name: "Aliya Resort", price: "$$$", rating: 4.6, image: "/images/placeholder.svg" }
    ]
  },
  {
    id: "ella-train",
    title: "Tea Hill Train Journey",
    shortDesc: "Scenic highland rail ride",
    description: "One of the most scenic train journeys in the world, passing through lush tea plantations, misty mountains, and over the iconic Nine Arch Bridge. The Kandy-to-Ella route is a must-do Sri Lankan experience.",
    categorySlug: "experience",
    bestTime: "Morning departure",
    durationMin: 420,
    equipment: ["warm layer", "camera", "snacks"],
    warnings: ["Book tickets in advance", "Trains can be very crowded"],
    priceLevel: PriceLevel.LOW,
    lat: 6.8667, lng: 81.0500,
    tags: ["outdoor", "culture"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076980/piyoway/pois/ella-train.jpg"],
    rating: 4.9,
    duration: "7 Hours",
    price: "$",
    location: "Hill Country",
    hotels: [
      { name: "98 Acres Resort", price: "$$$$", rating: 4.9, image: "/images/placeholder.svg" },
      { name: "Hide Ella Hotel", price: "$$", rating: 4.5, image: "/images/placeholder.svg" }
    ]
  },
  {
    id: "nine-arch-bridge",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076985/piyoway/pois/nine-arch-bridge.jpg"],
    rating: 4.8,
    duration: "1 Hour",
    price: "Free",
    location: "Hill Country"
  },
  {
    id: "kandy-temple",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076989/piyoway/pois/kandy-temple.webp"],
    rating: 4.7,
    duration: "1-2 Hours",
    price: "$10",
    location: "Hill Country"
  },
  {
    id: "dambulla-cave",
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
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076994/piyoway/pois/dambulla-cave.jpg"],
    rating: 4.6,
    duration: "1-2 Hours",
    price: "$10",
    location: "Cultural Triangle"
  },

  // ═══════ NEW POIS FROM FRONTEND ═══════
  {
    id: "galle-dutch-hospital",
    title: "Dutch Hospital Shopping Precinct",
    shortDesc: "The oldest surviving Dutch colonial building in Galle Fort, restored into a charming complex of boutique shops, cafes, and restaurants.",
    description: "Built in the 18th century as a hospital for the Dutch East India Company, this beautifully restored heritage building now houses upscale restaurants, jewellery shops, and craft stores. It is one of the most photographed buildings inside Galle Fort and a great place to relax after walking the ramparts.",
    categorySlug: "heritage",
    bestTime: "10 AM - 9 PM",
    durationMin: 90,
    equipment: ["camera"],
    warnings: [],
    priceLevel: PriceLevel.FREE,
    lat: 6.0273, lng: 80.2178,
    tags: ["culture", "food", "family"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076999/piyoway/pois/galle-dutch-hospital.jpg"],
    rating: 4.5,
    duration: "1-2 Hours",
    price: "Free Entry",
    location: "Southern Coast",
    district: "Galle District",
    restaurants: [
      { name: "Heritage Cafe", cuisine: "International/Fusion", rating: 4.5 },
      { name: "Royal Dutch Cafe", cuisine: "European", rating: 4.3 }
    ]
  },
  {
    id: "koggala-beach",
    title: "Koggala Beach",
    shortDesc: "One of the longest beaches in Sri Lanka, famous for its iconic stilt fishermen and a peaceful alternative to busier southern beaches.",
    description: "Koggala Beach stretches for several kilometres along the southern coast, offering golden sands and calm waters. It is most famous for its traditional stilt fishermen, an iconic Sri Lankan image. Nearby attractions include Martin Wickramasinghe Folk Art Museum and the tranquil Koggala Lake with its small islands.",
    categorySlug: "beach",
    bestTime: "Dec - April",
    durationMin: 180,
    equipment: ["sunscreen", "camera", "swimwear"],
    warnings: [],
    priceLevel: PriceLevel.FREE,
    lat: 5.9867, lng: 80.3167,
    tags: ["outdoor", "family", "budget", "beach"],
    images: ["https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773077003/piyoway/pois/koggala-beach.webp"],
    rating: 4.5,
    duration: "Half Day",
    price: "Free",
    location: "Southern Coast",
    district: "Galle District",
    restaurants: [
      { name: "The Stilt Fisherman", cuisine: "Seafood", rating: 4.4 },
      { name: "Koggala Beach Restaurant", cuisine: "Sri Lankan", rating: 4.2 }
    ]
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

const discoverSeeds: SeedDiscoverItem[] = [
  {
    slug: "featured-1",
    category: DiscoverCategory.EXPERIENCE,
    title: "The Pekoe Trail",
    subtitle: "Central Highlands",
    image: "/images/experiences/proketail.webp",
    shortDescription: "A 300km walking trail through tea plantations and hill country villages.",
    longDescription: "The Pekoe Trail is Sri Lanka's signature long-distance walking route, stitching together tea estates, railway towns, and hill-country villages. It is ideal for travelers who want a slower, landscape-first experience with local guides and carefully staged sections.",
    location: "Central Highlands",
    bestTime: "December to April",
    tags: ["Featured", "Must Do", "Hiking"],
    duration: "Half Day to Multi-day",
    highlighted: true,
  },
  {
    slug: "featured-2",
    category: DiscoverCategory.EXPERIENCE,
    title: "Train to Ella",
    subtitle: "Kandy to Ella",
    image: "/images/experiences/train.webp",
    shortDescription: "One of the most scenic train journeys in the world crossing the Nine Arch Bridge.",
    longDescription: "The hill-country train ride is a classic Sri Lanka experience, passing tea slopes, misty ridges, and photogenic stations. It works well as a slower itinerary day and pairs naturally with Ella highlights and nearby hikes.",
    location: "Kandy to Ella",
    bestTime: "Morning departure",
    tags: ["Featured", "Scenic", "Rail"],
    duration: "7 Hours",
    highlighted: true,
  },
  {
    slug: "featured-3",
    category: DiscoverCategory.EXPERIENCE,
    title: "Leopard Safari",
    subtitle: "Yala National Park",
    image: "/images/experiences/leopard_safari.webp",
    shortDescription: "Spot the elusive leopards and elephants in the wild.",
    longDescription: "Yala remains the best-known safari destination for visitors seeking leopard sightings, elephant herds, and dramatic dry-zone landscapes. Book licensed operators and plan departures early to avoid midday heat and congestion at the gates.",
    location: "Yala National Park",
    bestTime: "February to July",
    tags: ["Featured", "Wildlife", "Safari"],
    duration: "Full Day",
    highlighted: true,
  },
  {
    slug: "stilt-fishing",
    category: DiscoverCategory.EXPERIENCE,
    title: "Stilt Fishing",
    subtitle: "An ancient fishing tradition found nowhere else on earth",
    image: "/images/experiences/stilt_fishing.webp",
    shortDescription: "Watch fishermen perched on wooden poles rising from the Indian Ocean.",
    longDescription: "Stilt fishing along the southern coast is one of Sri Lanka's most recognizable visual traditions. Today it is best treated as a cultural photo stop and story-led experience rather than a major activity block in an itinerary.",
    location: "Weligama & Koggala Coast",
    tags: ["Unique", "Culture", "Photography"],
  },
  {
    slug: "ceylon-tea",
    category: DiscoverCategory.EXPERIENCE,
    title: "Ceylon Tea Trails",
    subtitle: "Walk through the world's finest tea gardens",
    image: "/images/experiences/tea_trails.webp",
    shortDescription: "Tour a working tea estate and taste fresh Ceylon tea at its origin.",
    longDescription: "Tea-estate visits are one of the easiest ways to explain Sri Lanka's plantation history, highland climate, and export identity in one experience. They fit well into scenic hill-country travel days with moderate walking.",
    location: "Central Highlands - Nuwara Eliya",
    tags: ["Unique", "Tea", "Hill Country"],
  },
  {
    slug: "ayurveda",
    category: DiscoverCategory.EXPERIENCE,
    title: "Traditional Ayurveda",
    subtitle: "3,000 years of natural healing wisdom",
    image: "/images/experiences/Traditional_Ayurveda.webp",
    shortDescription: "Immerse yourself in authentic Ayurvedic treatments and wellness rituals.",
    longDescription: "Ayurveda experiences can range from a short therapeutic consultation to full wellness stays. In the MVP, this content works best as contextual cultural guidance rather than as a treatment recommendation engine.",
    location: "Bentota & Beruwala",
    tags: ["Unique", "Wellness", "Culture"],
  },
  {
    slug: "tuktuk-safari",
    category: DiscoverCategory.EXPERIENCE,
    title: "Tuk-Tuk Adventure",
    subtitle: "See the island the way locals do",
    image: "/images/experiences/Tuktuk_safari.webp",
    shortDescription: "Rent a colorful three-wheeler and explore town streets or village roads.",
    longDescription: "Self-drive tuk-tuk trips appeal to independent travelers and backpackers seeking flexibility and novelty. They should be presented with practical caution around licensing, traffic conditions, and route planning.",
    location: "Colombo & Countryside",
    tags: ["Unique", "Road Trip", "Adventure"],
  },
  {
    slug: "gem-mining",
    category: DiscoverCategory.EXPERIENCE,
    title: "Sapphire & Gem Mining",
    subtitle: "The island of gems - Ratnapura awaits",
    image: "/images/experiences/Blue_sapphire.webp",
    shortDescription: "Visit traditional gem mines and learn about Sri Lanka's sapphire trade.",
    longDescription: "Gem-related experiences help explain one of Sri Lanka's oldest trade identities. For travelers, the main value is educational and cultural; any shopping advice should stay cautious and verification-focused.",
    location: "Ratnapura - City of Gems",
    tags: ["Unique", "Craft", "Trade"],
  },
  {
    slug: "cooking-class",
    category: DiscoverCategory.EXPERIENCE,
    title: "Sri Lankan Cooking Class",
    subtitle: "Master the art of spice and fire",
    image: "/images/experiences/Cooking_class.webp",
    shortDescription: "Learn to prepare rice and curry, hoppers, and sambols with local cooks.",
    longDescription: "Cooking classes are one of the best cross-demographic experiences because they work for families, couples, and small groups. They also connect naturally to the cuisine entries shown elsewhere in Discover.",
    location: "Galle, Kandy, Ella",
    tags: ["Unique", "Cuisine", "Hands-on"],
  },
  {
    slug: "kandyan-dance",
    category: DiscoverCategory.CULTURE,
    title: "Kandyan Dance (Udarata Natum)",
    subtitle: "The Sacred Rhythm of the Hills",
    image: "/images/culture/Kandyan_Dance.webp",
    shortDescription: "The national dance of Sri Lanka, marked by powerful footwork and ritual drumming.",
    longDescription: "Kandyan dance grew from ceremonial performance traditions and remains one of the strongest expressions of Sri Lankan ritual culture. Stage shows in Kandy often package several dance forms, costume changes, and fire acts into one evening experience.",
    highlights: ["Ves Dance", "Geta Beraya Drumming", "Fire Acts"],
    location: "Kandy & Cultural Triangle",
    tags: ["Heritage", "Performance", "Ritual"],
    lat: 7.2906,
    lng: 80.6337,
  },
  {
    slug: "ambalangoda-masks",
    category: DiscoverCategory.CULTURE,
    title: "Ambalangoda Mask Making",
    subtitle: "Faces of Folklore",
    image: "/images/culture/Ambalangoda_masks.webp",
    shortDescription: "Intricately carved wooden masks used in healing rituals and storytelling drama.",
    longDescription: "Ambalangoda is central to Sri Lanka's mask-making heritage, where workshops still produce Raksha, Sanni, and Kolam masks. Visits work best when combined with a live explanation of symbolism, carving techniques, and ritual use.",
    location: "Ambalangoda",
    tags: ["Art", "Craft", "Legend"],
    lat: 6.2346,
    lng: 80.0601,
  },
  {
    slug: "cuisine-kottu",
    category: DiscoverCategory.CUISINE,
    title: "Kottu Roti",
    subtitle: "The Rhythm of Sri Lankan Street Food",
    image: "/images/cuisine/Kottu_roti.webp",
    shortDescription: "Chopped flatbread stir-fried with vegetables, eggs, and spicy curry.",
    longDescription: "Kottu is a late-evening Sri Lankan staple best experienced from a busy local short-eats shop or roadside kitchen. It is loud, fast, filling, and one of the clearest introductions to the country's urban food culture.",
    regionLabel: "Capital & Urban",
    location: "Colombo Street Stalls",
    district: "Colombo",
    spiceLevel: "Hot",
    tags: ["Street Food", "Spicy", "Dinner", "Iconic"],
    highlighted: true,
  },
  {
    slug: "cuisine-ambul-thiyal",
    category: DiscoverCategory.CUISINE,
    title: "Fish Ambul Thiyal",
    subtitle: "Sour Fish Curry",
    image: "/images/cuisine/Ambul_thiyal.webp",
    shortDescription: "A dry fish curry with a distinctive sour note from goraka fruit.",
    longDescription: "Fish ambul thiyal is especially associated with the southern coast and works well as a regional callout when explaining Sri Lanka's contrast between coastal and hill-country food traditions.",
    regionLabel: "Southern Coast",
    location: "Galle & Southern Coast",
    district: "Galle",
    spiceLevel: "Medium",
    tags: ["Seafood", "Traditional", "Lunch"],
    bestTime: "Year Round",
  },
  {
    slug: "cuisine-hoppers",
    category: DiscoverCategory.CUISINE,
    title: "Egg Hoppers (Appa)",
    subtitle: "Bowl-shaped Rice Pancakes",
    image: "/images/cuisine/Egg_hoppers.webp",
    shortDescription: "Crispy bowl-shaped pancakes with soft centers, often served with an egg.",
    longDescription: "Hoppers are one of the easiest Sri Lankan dishes for new visitors to try, especially at breakfast or casual dinner. They pair well with sambols and mild curries and are useful in itinerary recommendations for mixed dietary groups.",
    regionLabel: "Capital & Urban",
    location: "Colombo & Island-wide",
    district: "Colombo",
    spiceLevel: "Mild",
    tags: ["Breakfast", "Dinner", "Vegetarian Option"],
    tips: ["Eat with your hands", "Try with lunu miris"],
  },
  {
    slug: "cuisine-lamprais",
    category: DiscoverCategory.CUISINE,
    title: "Lamprais",
    subtitle: "A Dutch-Burgher Legacy",
    image: "/images/cuisine/Lamprais.webp",
    shortDescription: "Rice, curry, and frikkadels baked inside a banana leaf parcel.",
    longDescription: "Lamprais is one of the clearest examples of Sri Lanka's Dutch-Burgher culinary inheritance. It is richer and more structured than a regular rice-and-curry plate, making it a standout heritage-food talking point.",
    regionLabel: "Capital & Urban",
    location: "Colombo",
    district: "Colombo",
    spiceLevel: "Medium",
    tags: ["Colonial Heritage", "Lunch", "Special Occasion"],
    price: "$$",
  },
  {
    slug: "cuisine-crab-curry",
    category: DiscoverCategory.CUISINE,
    title: "Lagoon Crab Curry",
    subtitle: "The Northern Delicacy",
    image: "/images/cuisine/crab_curry.webp",
    shortDescription: "Fresh mud crabs cooked in a fiery, aromatic curry.",
    longDescription: "Lagoon crab is one of Sri Lanka's best-known premium seafood specialties. It is best positioned in the product as a signature meal recommendation rather than a daily staple, especially for premium or celebration-oriented itineraries.",
    regionLabel: "Capital & Urban",
    location: "Colombo & Northern Province",
    district: "Colombo",
    spiceLevel: "Hot",
    tags: ["Seafood", "Premium", "Dinner"],
    price: "$$$",
  },
  {
    slug: "cuisine-polos",
    category: DiscoverCategory.CUISINE,
    title: "Polos Ambula (Jackfruit Curry)",
    subtitle: "The Meat Substitute of the Tropics",
    image: "/images/cuisine/Polos_Ambula.webp",
    shortDescription: "Young jackfruit slow-cooked until tender and deeply savory.",
    longDescription: "Polos ambula is a useful dish to surface for vegetarian-friendly travel planning because it carries rich, meaty texture while staying fully plant-based. It is especially associated with traditional home-style cooking.",
    regionLabel: "Hill Country",
    location: "Kandy & Rural Villages",
    district: "Kandy",
    spiceLevel: "Medium",
    tags: ["Vegetarian", "Vegan", "Traditional"],
    bestTime: "Lunch",
  },
  {
    slug: "perahera",
    category: DiscoverCategory.EVENT,
    title: "Kandy Esala Perahera",
    image: "/images/events/Esala_perahera.webp",
    shortDescription: "Asia's grand Buddhist pageant with elephants, dancers, and drummers.",
    longDescription: "The Esala Perahera is one of the country's biggest annual cultural draws, and accommodation timing matters heavily during festival nights. It should be treated as a high-demand seasonal event in itinerary planning and content calendars.",
    highlights: ["Sacred Tooth Relic", "Temple Elephants", "Kandyan Dance"],
    location: "Kandy",
    dateLabel: "Jul - Aug (10 nights)",
    monthLabel: "July/August",
    tags: ["Festival", "Kandy", "Cultural"],
    district: "Kandy District",
  },
  {
    slug: "poson",
    category: DiscoverCategory.EVENT,
    title: "Poson Full Moon Poya",
    image: "/images/events/Poson_Poya.webp",
    shortDescription: "Commemorating the arrival of Buddhism to Sri Lanka in the 3rd century BC.",
    longDescription: "Poson is one of Sri Lanka's most important Buddhist observances, centered on Mihintale and Anuradhapura. It is best surfaced as a seasonal cultural note because travel patterns, crowds, and public observance can strongly affect visitor movement.",
    highlights: ["Mihintale Pilgrimage", "Ancient City Lights", "Meditation Retreats"],
    location: "Anuradhapura & Mihintale",
    dateLabel: "June Full Moon",
    monthLabel: "June",
    tags: ["Religious", "History", "Pilgrimage"],
    district: "Anuradhapura District",
  },
  {
    slug: "nallur",
    category: DiscoverCategory.EVENT,
    title: "Nallur Festival",
    image: "/images/events/Nallur_festival.webp",
    shortDescription: "A vibrant 25-day Hindu festival at the Nallur Kandaswamy Kovil.",
    longDescription: "The Nallur Festival is one of the north's largest annual religious events, with strong ritual sequences, dress customs, and major local participation. It is especially relevant for culture-focused travelers planning around August.",
    highlights: ["Chariot Procession", "Kavadi Dance", "Fire Walking"],
    location: "Jaffna",
    dateLabel: "Aug (25 days)",
    monthLabel: "August",
    tags: ["Hindu", "Jaffna", "Colorful"],
    district: "Jaffna District",
  },
  {
    slug: "vesak",
    category: DiscoverCategory.EVENT,
    title: "Vesak Festival",
    image: "/images/events/Vesak_Poya.webp",
    shortDescription: "The Festival of Lights celebrating the birth, enlightenment, and passing of Buddha.",
    longDescription: "Vesak transforms towns and cities across Sri Lanka with lanterns, illuminated pandals, and food-sharing traditions. It is highly visible to travelers and should be treated as a major cultural season rather than a single-site event.",
    highlights: ["Lantern Competitions", "Pandals", "Dansals"],
    location: "Colombo & Island-wide",
    dateLabel: "May Full Moon",
    monthLabel: "May",
    tags: ["Religious", "Lights", "Family"],
    district: "Colombo District",
  },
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

type SeedNearbyService = {
  poiId: string;
  type: string;
  name: string;
  phone?: string;
  distance?: string;
  address?: string;
  lat?: number;
  lng?: number;
};

const nearbyServiceSeeds: SeedNearbyService[] = [
  // ── Galle Fort ──
  { poiId: "galle-fort", type: "police", name: "Galle Police Station", phone: "091-223-4222", distance: "1 km", lat: 6.0350, lng: 80.2170 },
  { poiId: "galle-fort", type: "tourist_police", name: "Tourist Police Unit – Galle", phone: "091-222-2222", distance: "0.5 km", lat: 6.0284, lng: 80.2161 },
  { poiId: "galle-fort", type: "hospital", name: "Mahamodara Hospital", phone: "091-222-2261", distance: "2 km", lat: 6.0390, lng: 80.2230 },
  { poiId: "galle-fort", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "3.5 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "galle-fort", type: "pharmacy", name: "City Pharmacy – Galle Fort", distance: "0.2 km", lat: 6.0282, lng: 80.2170 },
  { poiId: "galle-fort", type: "atm", name: "Commercial Bank ATM – Galle Fort", distance: "0.1 km", lat: 6.0286, lng: 80.2165 },

  // ── Galle Lighthouse ──
  { poiId: "galle-lighthouse", type: "police", name: "Galle Police Station", phone: "091-223-4222", distance: "1.2 km", lat: 6.0350, lng: 80.2170 },
  { poiId: "galle-lighthouse", type: "tourist_police", name: "Tourist Police Unit – Galle", phone: "091-222-2222", distance: "0.3 km", lat: 6.0284, lng: 80.2161 },
  { poiId: "galle-lighthouse", type: "hospital", name: "Mahamodara Hospital", phone: "091-222-2261", distance: "2.2 km", lat: 6.0390, lng: 80.2230 },
  { poiId: "galle-lighthouse", type: "pharmacy", name: "City Pharmacy – Galle Fort", distance: "0.3 km", lat: 6.0282, lng: 80.2170 },

  // ── Maritime Museum ──
  { poiId: "maritime-museum", type: "police", name: "Galle Police Station", phone: "091-223-4222", distance: "1 km", lat: 6.0350, lng: 80.2170 },
  { poiId: "maritime-museum", type: "tourist_police", name: "Tourist Police Unit – Galle", phone: "091-222-2222", distance: "0.4 km", lat: 6.0284, lng: 80.2161 },
  { poiId: "maritime-museum", type: "hospital", name: "Mahamodara Hospital", phone: "091-222-2261", distance: "2 km", lat: 6.0390, lng: 80.2230 },
  { poiId: "maritime-museum", type: "atm", name: "Bank of Ceylon ATM – Galle Fort", distance: "0.2 km", lat: 6.0290, lng: 80.2158 },

  // ── Unawatuna Beach ──
  { poiId: "unawatuna-beach", type: "police", name: "Unawatuna Police Post", phone: "091-222-4294", distance: "0.5 km", lat: 6.0098, lng: 80.2490 },
  { poiId: "unawatuna-beach", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "5 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "unawatuna-beach", type: "hospital", name: "Mahamodara Hospital", phone: "091-222-2261", distance: "4 km", lat: 6.0390, lng: 80.2230 },
  { poiId: "unawatuna-beach", type: "pharmacy", name: "Unawatuna Pharmacy", distance: "0.3 km", lat: 6.0105, lng: 80.2485 },
  { poiId: "unawatuna-beach", type: "atm", name: "Commercial Bank ATM – Unawatuna", distance: "0.4 km", lat: 6.0110, lng: 80.2480 },

  // ── Jungle Beach ──
  { poiId: "jungle-beach", type: "police", name: "Unawatuna Police Post", phone: "091-222-4294", distance: "1.5 km", lat: 6.0098, lng: 80.2490 },
  { poiId: "jungle-beach", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "6 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "jungle-beach", type: "pharmacy", name: "Unawatuna Pharmacy", distance: "1.5 km", lat: 6.0105, lng: 80.2485 },

  // ── Japanese Peace Pagoda ──
  { poiId: "peace-pagoda", type: "police", name: "Unawatuna Police Post", phone: "091-222-4294", distance: "2 km", lat: 6.0098, lng: 80.2490 },
  { poiId: "peace-pagoda", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "6 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "peace-pagoda", type: "hospital", name: "Mahamodara Hospital", phone: "091-222-2261", distance: "5 km", lat: 6.0390, lng: 80.2230 },

  // ── Rumassala Sanctuary ──
  { poiId: "rumassala-hill", type: "police", name: "Unawatuna Police Post", phone: "091-222-4294", distance: "1.5 km", lat: 6.0098, lng: 80.2490 },
  { poiId: "rumassala-hill", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "5.5 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "rumassala-hill", type: "hospital", name: "Mahamodara Hospital", phone: "091-222-2261", distance: "4.5 km", lat: 6.0390, lng: 80.2230 },

  // ── Sea Turtle Hatchery ──
  { poiId: "sea-turtle-hatchery", type: "police", name: "Habaraduwa Police Station", phone: "091-228-3222", distance: "2.5 km", lat: 5.9960, lng: 80.3145 },
  { poiId: "sea-turtle-hatchery", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "11 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "sea-turtle-hatchery", type: "pharmacy", name: "Koggala Pharmacy", distance: "1 km", lat: 5.9890, lng: 80.3095 },

  // ── Hikkaduwa Coral Area ──
  { poiId: "hikkaduwa-coral", type: "police", name: "Hikkaduwa Police Station", phone: "091-227-7222", distance: "1 km", lat: 6.1412, lng: 80.1010 },
  { poiId: "hikkaduwa-coral", type: "hospital", name: "Hikkaduwa District Hospital", distance: "1.5 km", lat: 6.1405, lng: 80.1020 },
  { poiId: "hikkaduwa-coral", type: "pharmacy", name: "Hikkaduwa Pharmacy", distance: "0.5 km", lat: 6.1400, lng: 80.1015 },
  { poiId: "hikkaduwa-coral", type: "atm", name: "People's Bank ATM – Hikkaduwa", distance: "0.8 km", lat: 6.1410, lng: 80.1022 },

  // ── Mirissa Beach ──
  { poiId: "mirissa-beach", type: "police", name: "Mirissa Police Post", phone: "041-225-1222", distance: "1 km", lat: 5.9485, lng: 80.4560 },
  { poiId: "mirissa-beach", type: "hospital", name: "Base Hospital Weligama", phone: "041-225-0261", distance: "6 km", lat: 5.9738, lng: 80.4295 },
  { poiId: "mirissa-beach", type: "hospital", name: "District General Hospital Matara", phone: "041-222-2261", distance: "12 km", lat: 5.9490, lng: 80.5350 },
  { poiId: "mirissa-beach", type: "pharmacy", name: "Mirissa Pharmacy", distance: "0.5 km", lat: 5.9480, lng: 80.4555 },

  // ── Weligama Bay Surfing ──
  { poiId: "weligama-bay", type: "police", name: "Weligama Police Station", phone: "041-225-0073", distance: "1 km", lat: 5.9745, lng: 80.4280 },
  { poiId: "weligama-bay", type: "hospital", name: "Base Hospital Weligama", phone: "041-225-0261", distance: "1.5 km", lat: 5.9738, lng: 80.4295 },
  { poiId: "weligama-bay", type: "pharmacy", name: "Weligama Town Pharmacy", distance: "0.5 km", lat: 5.9740, lng: 80.4275 },
  { poiId: "weligama-bay", type: "atm", name: "Sampath Bank ATM – Weligama", distance: "0.8 km", lat: 5.9742, lng: 80.4290 },

  // ── Koggala Stilt Fishermen ──
  { poiId: "koggala-stilt-fishermen", type: "police", name: "Habaraduwa Police Station", phone: "091-228-3222", distance: "3 km", lat: 5.9960, lng: 80.3145 },
  { poiId: "koggala-stilt-fishermen", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "12 km", lat: 6.0241, lng: 80.2200 },
  { poiId: "koggala-stilt-fishermen", type: "atm", name: "Bank of Ceylon ATM – Koggala", distance: "1 km", lat: 5.9890, lng: 80.3100 },

  // ── Handunugoda Tea Estate ──
  { poiId: "handunugoda-tea", type: "police", name: "Habaraduwa Police Station", phone: "091-228-3222", distance: "5 km", lat: 5.9960, lng: 80.3145 },
  { poiId: "handunugoda-tea", type: "hospital", name: "Karapitiya Teaching Hospital", phone: "091-223-2823", distance: "14 km", lat: 6.0241, lng: 80.2200 },

  // ── Sigiriya Lion Rock ──
  { poiId: "sigiriya", type: "police", name: "Sigiriya Police Station", phone: "066-228-6622", distance: "1 km", lat: 7.9560, lng: 80.7598 },
  { poiId: "sigiriya", type: "hospital", name: "Base Hospital Dambulla", phone: "066-228-4215", distance: "15 km", lat: 7.8600, lng: 80.6520 },
  { poiId: "sigiriya", type: "pharmacy", name: "Sigiriya Town Pharmacy", distance: "1 km", lat: 7.9555, lng: 80.7600 },
  { poiId: "sigiriya", type: "atm", name: "People's Bank ATM – Sigiriya", distance: "1.5 km", lat: 7.9550, lng: 80.7595 },

  // ── Yala National Park ──
  { poiId: "yala-park", type: "police", name: "Tissamaharama Police Station", phone: "047-223-7222", distance: "20 km", lat: 6.2830, lng: 81.2880 },
  { poiId: "yala-park", type: "hospital", name: "Base Hospital Tissamaharama", phone: "047-223-7261", distance: "20 km", lat: 6.2840, lng: 81.2875 },
  { poiId: "yala-park", type: "pharmacy", name: "Tissamaharama Town Pharmacy", distance: "20 km", lat: 6.2835, lng: 81.2885 },

  // ── Tea Hill Train Journey (Ella) ──
  { poiId: "ella-train", type: "police", name: "Ella Police Station", phone: "057-222-8622", distance: "0.5 km", lat: 6.8755, lng: 81.0465 },
  { poiId: "ella-train", type: "hospital", name: "Provincial General Hospital Badulla", phone: "055-222-2261", distance: "12 km", lat: 6.9895, lng: 81.0560 },
  { poiId: "ella-train", type: "hospital", name: "Ella Rural Hospital", distance: "0.5 km", lat: 6.8760, lng: 81.0470 },
  { poiId: "ella-train", type: "pharmacy", name: "Ella Town Pharmacy", distance: "0.3 km", lat: 6.8752, lng: 81.0462 },
  { poiId: "ella-train", type: "atm", name: "Bank of Ceylon ATM – Ella", distance: "0.4 km", lat: 6.8750, lng: 81.0460 },
];

async function main() {
  // ═══════ SEED SUPERADMIN ═══════
  const superAdminEmail = "admin@gmail.com";
  const superAdminPassword = "admin123";

  const existingAdmin = await prisma.user.findUnique({
    where: { email: superAdminEmail }
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(superAdminPassword, 10);
    await prisma.user.create({
      data: {
        email: superAdminEmail,
        passwordHash,
        role: UserRole.SUPERADMIN,
        profile: {
          create: {
            fullName: "Super Admin",
          }
        }
      }
    });
    console.log(`✅ Created SUPERADMIN: ${superAdminEmail}`);
  } else if (existingAdmin.role !== UserRole.SUPERADMIN) {
    await prisma.user.update({
      where: { email: superAdminEmail },
      data: { role: UserRole.SUPERADMIN }
    });
    console.log(`✅ Updated ${superAdminEmail} to SUPERADMIN`);
  } else {
    console.log(`ℹ️  SUPERADMIN ${superAdminEmail} already exists`);
  }

  // ═══════ SEED REGIONS ═══════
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
    { slug: "experience", name: "Experiences" }
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category
    });
  }

  const tags = ["sunset", "family", "budget", "culture", "outdoor", "food", "beach"];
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
        status: PublishStatus.PUBLISHED,
        rating: poi.rating,
        district: poi.district,
        scams: poi.scams,
        duration: poi.duration,
        price: poi.price,
        location: poi.location,
        highlights: poi.highlights || [],
        hotels: poi.hotels || undefined,
        restaurants: poi.restaurants || undefined,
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
        status: PublishStatus.PUBLISHED,
        rating: poi.rating,
        district: poi.district,
        scams: poi.scams,
        duration: poi.duration,
        price: poi.price,
        location: poi.location,
        highlights: poi.highlights || [],
        hotels: poi.hotels || undefined,
        restaurants: poi.restaurants || undefined,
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

  for (const item of discoverSeeds) {
    await prisma.discoverItem.upsert({
      where: { slug: item.slug },
      update: {
        regionId: region.id,
        category: item.category,
        title: item.title,
        subtitle: item.subtitle,
        image: item.image,
        shortDescription: item.shortDescription,
        longDescription: item.longDescription,
        highlights: item.highlights || [],
        tips: item.tips || [],
        location: item.location,
        bestTime: item.bestTime,
        tags: item.tags,
        spiceLevel: item.spiceLevel,
        regionLabel: item.regionLabel,
        dateLabel: item.dateLabel,
        monthLabel: item.monthLabel,
        lat: item.lat,
        lng: item.lng,
        district: item.district,
        price: item.price,
        rating: item.rating,
        duration: item.duration,
        highlighted: item.highlighted ?? false,
        status: PublishStatus.PUBLISHED,
      },
      create: {
        regionId: region.id,
        slug: item.slug,
        category: item.category,
        title: item.title,
        subtitle: item.subtitle,
        image: item.image,
        shortDescription: item.shortDescription,
        longDescription: item.longDescription,
        highlights: item.highlights || [],
        tips: item.tips || [],
        location: item.location,
        bestTime: item.bestTime,
        tags: item.tags,
        spiceLevel: item.spiceLevel,
        regionLabel: item.regionLabel,
        dateLabel: item.dateLabel,
        monthLabel: item.monthLabel,
        lat: item.lat,
        lng: item.lng,
        district: item.district,
        price: item.price,
        rating: item.rating,
        duration: item.duration,
        highlighted: item.highlighted ?? false,
        status: PublishStatus.PUBLISHED,
      }
    });
  }

  // Seed nearby services — clear existing and re-create
  await prisma.nearbyService.deleteMany({});
  for (const ns of nearbyServiceSeeds) {
    await prisma.nearbyService.create({
      data: {
        poiId: ns.poiId,
        type: ns.type,
        name: ns.name,
        phone: ns.phone,
        distance: ns.distance,
        address: ns.address,
        lat: ns.lat,
        lng: ns.lng,
      }
    });
  }

  console.log("Seed complete", {
    pois: poiSeeds.length,
    tips: tipSeeds.length,
    foods: foodSeeds.length,
    listings: listingSeeds.length,
    discoverItems: discoverSeeds.length,
    nearbyServices: nearbyServiceSeeds.length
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
