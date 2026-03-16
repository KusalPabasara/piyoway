import {
  PrismaClient,
  DiscoverContentCategory,
  DiscoverRecommendationKind,
  DiscoverRecommendationType,
  DiscoverTransportMode,
  SpiceLevel,
  PriceLevel,
  PublishStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

// ── Helpers ──────────────────────────────────────────────────────────────────

async function getOrCreateRegion(client: PrismaClient, regionName?: string): Promise<string> {
  const regionMap: Record<string, { slug: string; name: string }> = {
    'Capital & Urban': { slug: 'colombo', name: 'Colombo & Western' },
    'Colombo': { slug: 'colombo', name: 'Colombo & Western' },
    'Southern Coast': { slug: 'south', name: 'Southern Coast' },
    'Hill Country': { slug: 'hill-country', name: 'Hill Country' },
    'Central Highlands': { slug: 'hill-country', name: 'Hill Country' },
    'Kandy': { slug: 'cultural-triangle', name: 'Cultural Triangle' },
    'Cultural Triangle': { slug: 'cultural-triangle', name: 'Cultural Triangle' },
    'Northern Province': { slug: 'north', name: 'Northern Province' },
    'Jaffna': { slug: 'north', name: 'Northern Province' },
    'North Central': { slug: 'north-central', name: 'North Central' },
  };

  const mapped = regionMap[regionName || ''] || { slug: 'all-island', name: 'All Island' };

  let region = await client.region.findUnique({ where: { slug: mapped.slug } });
  if (!region) {
    region = await client.region.create({
      data: { slug: mapped.slug, name: mapped.name, description: `Discover ${mapped.name}`, status: PublishStatus.PUBLISHED },
    });
  }
  return region.id;
}

async function ensureTags(client: PrismaClient, tagNames: string[]): Promise<string[]> {
  const tagIds: string[] = [];
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    let tag = await client.tag.findUnique({ where: { slug } });
    if (!tag) {
      tag = await client.tag.create({ data: { slug, name } });
    }
    tagIds.push(tag.id);
  }
  return tagIds;
}

function toTransportModes(transportOptions?: any): DiscoverTransportMode[] {
  if (!transportOptions) return [];
  return [
    transportOptions.pickMe ? DiscoverTransportMode.PICKME : null,
    transportOptions.uber ? DiscoverTransportMode.UBER : null,
    transportOptions.localBus ? DiscoverTransportMode.LOCAL_BUS : null,
    transportOptions.train ? DiscoverTransportMode.TRAIN : null,
  ].filter(Boolean) as DiscoverTransportMode[];
}

function recommendationKindForCategory(category: DiscoverContentCategory): DiscoverRecommendationKind {
  switch (category) {
    case DiscoverContentCategory.CUISINE:
      return DiscoverRecommendationKind.WHERE_TO_TRY;
    case DiscoverContentCategory.EXPERIENCE:
      return DiscoverRecommendationKind.WHERE_TO_STAY;
    default:
      return DiscoverRecommendationKind.RELATED_PLACE;
  }
}

function toRecommendationType(rawType?: string): DiscoverRecommendationType {
  switch ((rawType || '').toLowerCase()) {
    case 'hotel':
      return DiscoverRecommendationType.HOTEL;
    case 'guesthouse':
    case 'guest_house':
      return DiscoverRecommendationType.GUESTHOUSE;
    case 'hostel':
      return DiscoverRecommendationType.HOSTEL;
    case 'restaurant':
      return DiscoverRecommendationType.RESTAURANT;
    case 'cafe':
      return DiscoverRecommendationType.CAFE;
    case 'food_stall':
      return DiscoverRecommendationType.FOOD_STALL;
    case 'venue':
      return DiscoverRecommendationType.VENUE;
    case 'landmark':
      return DiscoverRecommendationType.LANDMARK;
    case 'museum':
      return DiscoverRecommendationType.MUSEUM;
    default:
      return DiscoverRecommendationType.OTHER;
  }
}

// ── Discover Content Data ────────────────────────────────────────────────────
// ONLY items that are NOT already in Explore page POIs (attractions.ts)
// Culture, Cuisine, Events = unique to Discover
// Experiences = only whale-watching (rest overlap with explore)

const DISCOVER_ITEMS: any[] = [

  // ════════════════════════════════════════════════════════════════════
  // CULTURE ITEMS (2)
  // ════════════════════════════════════════════════════════════════════

  {
    title: 'Kandyan Dance (Udarata Natum)',
    subtitle: 'The Sacred Rhythm of the Hills',
    category: 'culture',
    discoverCategory: DiscoverContentCategory.CULTURE,
    image: '/images/culture/Kandyan_Dance.webp',
    shortDescription: 'The national dance of Sri Lanka, characterized by powerful footwork, whirls, and the iconic silver "Ves" costume.',
    longDescription: `Kandyan dance, or "Udarata Natum", originated from the ancient "Kohomba Kankariya" purification ritual performed to heal a king. Today, it is a spectacular display of athleticism and grace. Dancers wear the sacred "Ves" costume, featuring a metallic headdress and silver ornaments that symbolize the sun's rays. The performance is driven by the rhythmic beating of the "Geta Beraya" drum. Evening performances are held daily at the Kandy Lake Club and the Temple of the Tooth cultural hall.`,
    region: 'Kandy',
    location: 'Kandy',
    district: 'Kandy District',
    lat: 7.2906,
    lng: 80.6337,
    highlights: ['Ves Dance (Sacred)', 'Vannam (18 animal movements)', 'Geta Beraya Drumming', 'Fire Dancing Finale'],
    tags: ['Heritage', 'Performance', 'Ritual', 'Dance'],
    bestTime: 'Year Round (daily shows at 5 PM)',
    duration: '1 Hour',
    price: 'LKR 1500',
    tips: [
      'Evening shows at Kandy Lake Club start at 5:00 PM daily',
      'Arrive 15 minutes early for front-row seats',
      'Photography is allowed but no flash during sacred segments',
      'Temple of the Tooth also hosts cultural shows',
    ],
    warnings: [
      'Dress modestly when visiting cultural venues near temples',
      'Some shows have limited seating — book in advance during peak season',
    ],
    safety: 'Cultural venues in Kandy are safe for tourists. The shows are family-friendly and well-organized.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'PickMe tuk-tuks are widely available in Kandy city',
        'Train from Colombo to Kandy takes about 3 hours (scenic route)',
        'Local buses run from Kandy bus stand to all cultural venues',
        'Walking distance from Kandy Lake area to most venues',
      ],
    },
    gettingThere: 'Kandy is 115km from Colombo. Take the scenic train (3h) or drive via A1 highway (2.5h). Cultural shows are near Kandy Lake, walkable from most hotels.',
    stayRecommendations: [
      { name: 'Earl\'s Regency', type: 'hotel', priceRange: 'HIGH', distance: '5km from city center', notes: 'Luxury hilltop hotel with pool and cultural show views' },
      { name: 'Kandy City Hostel', type: 'hostel', priceRange: 'LOW', distance: '500m from Kandy Lake', notes: 'Budget-friendly, walking distance to all cultural sites' },
    ],
    importantPlaces: [
      { name: 'Temple of the Tooth (Dalada Maligawa)', type: 'religious', distance: '200m', description: 'Sacred Buddhist temple housing the tooth relic of Buddha' },
      { name: 'Kandy Lake', type: 'landmark', distance: 'adjacent', description: 'Beautiful artificial lake in the heart of Kandy' },
    ],
  },

  {
    title: 'Ambalangoda Mask Making',
    subtitle: 'Faces of Folklore',
    category: 'culture',
    discoverCategory: DiscoverContentCategory.CULTURE,
    image: '/images/culture/Ambalangoda_masks.webp',
    shortDescription: 'Intricately carved wooden masks used in traditional healing rituals and storytelling dramas.',
    longDescription: `The coastal town of Ambalangoda is the heart of Sri Lanka's mask-making tradition. Carved from light "Kaduru" wood, these masks fall into three categories: "Kolam" (folklore/satire), "Sanni" (healing demons — 18 types representing different ailments), and "Raksha" (mythical protectors like the Cobra or Fire devil). Each color and expression has a specific meaning, often used in "Thovil" exorcism ceremonies. Visit the Ariyapala Mask Museum for live carving demonstrations.`,
    region: 'Southern Coast',
    location: 'Ambalangoda',
    district: 'Galle District',
    lat: 6.2346,
    lng: 80.0601,
    highlights: ['Kolam Masks (Folklore)', 'Sanni Masks (18 Healing Demons)', 'Raksha Masks (Mythical)', 'Live Carving Demonstrations'],
    tags: ['Art', 'Craft', 'Legend', 'Traditional'],
    bestTime: 'Year Round (museums open 8 AM - 5 PM)',
    duration: '1-2 Hours',
    price: 'LKR 500',
    tips: [
      'Visit Ariyapala Mask Museum for the most authentic experience',
      'Masks make excellent souvenirs — negotiate prices at workshops',
      'Ask artisans to explain the meaning behind each mask type',
      'Combine with a visit to Ambalangoda Beach nearby',
    ],
    warnings: [
      'Some roadside shops sell mass-produced replicas — visit established workshops',
    ],
    safety: 'Ambalangoda is a small, safe coastal town. Tourist-friendly museums and workshops are well-maintained.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'Coastal train from Colombo or Galle stops at Ambalangoda station',
        'Frequent buses along Galle Road (A2 highway)',
        'PickMe available for local travel within town',
        'About 1 hour south of Colombo by expressway',
      ],
    },
    gettingThere: 'Ambalangoda is on the southern coastal road A2, 90km from Colombo (1.5h via Southern Expressway) or 30km north of Galle (30min). The train station is in town center.',
    stayRecommendations: [
      { name: 'Wijaya Beach Restaurant & Guesthouse', type: 'guesthouse', priceRange: 'LOW', distance: '1km from museum', notes: 'Beachfront budget stay with great local food' },
    ],
    importantPlaces: [
      { name: 'Ariyapala Mask Museum', type: 'landmark', distance: 'main attraction', description: 'Family-run museum with 3 generations of mask carvers' },
      { name: 'Ambalangoda Beach', type: 'landmark', distance: '500m', description: 'Quiet beach for relaxing after visiting workshops' },
    ],
  },

  // ════════════════════════════════════════════════════════════════════
  // CUISINE ITEMS (6)
  // ════════════════════════════════════════════════════════════════════

  {
    title: 'Kottu Roti',
    subtitle: 'The Rhythm of Sri Lankan Street Food',
    category: 'cuisine',
    discoverCategory: DiscoverContentCategory.CUISINE,
    image: '/images/cuisine/Kottu_roti.webp',
    shortDescription: 'Chopped flatbread stir-fried with vegetables, eggs, and spicy curry.',
    longDescription: `Kottu Roti is the quintessential Sri Lankan street food experience. Listen for the rhythmic clanging of metal blades on a hot griddle as godamba roti (flatbread) is shredded and stir-fried with a mix of fresh vegetables, eggs, and your choice of meat or seafood. Served with a side of spicy curry sauce, it's a chaotic, delicious, and filling meal best enjoyed after sunset. The sound of kottu being made is instantly recognizable across Sri Lanka.`,
    region: 'Capital & Urban',
    location: 'Colombo Street Stalls',
    district: 'Colombo',
    lat: 6.9271,
    lng: 79.8612,
    highlighted: true,
    spiceLevel: SpiceLevel.HOT,
    tags: ['Street Food', 'Spicy', 'Dinner', 'Iconic'],
    tips: [
      'Specify your spice level when ordering — ask for "less chili" if unsure',
      'Try "cheese kottu" for a milder, cheesy version popular with visitors',
      'Eat with your hands like locals do — spoon out the curry sauce on top',
      'Best enjoyed fresh and hot — eat at the stall, not as takeaway',
    ],
    warnings: [
      'Choose busy stalls for better hygiene and freshness',
      'Agree on price before ordering at street stalls',
    ],
    safety: 'Street food in Colombo is generally safe at popular, busy stalls. Avoid stalls with few customers.',
    transportOptions: {
      pickMe: true,
      uber: true,
      localBus: true,
      train: false,
      tips: [
        'PickMe and Uber are widely available in Colombo',
        'Street stalls are concentrated near Galle Face Green and Bambalapitiya',
        'Most restaurants serving kottu are open from 6 PM to midnight',
      ],
    },
    gettingThere: 'Kottu is available everywhere in Colombo. Best street food areas: Galle Face Green, Bambalapitiya, and Pettah market area.',
    stayRecommendations: [
      { name: 'Pilawoos Restaurant', type: 'restaurant', priceRange: 'LOW', distance: 'Bambalapitiya', notes: 'Legendary late-night kottu spot, open until 2 AM' },
      { name: 'Hotel de Pilawoos', type: 'restaurant', priceRange: 'LOW', distance: 'Multiple locations', notes: 'Famous chain — try the chicken cheese kottu' },
    ],
    importantPlaces: [
      { name: 'Galle Face Green', type: 'landmark', distance: 'central', description: 'Best street food area in Colombo, safe and tourist-friendly' },
    ],
  },

  {
    title: 'Fish Ambul Thiyal',
    subtitle: 'Sour Fish Curry',
    category: 'cuisine',
    discoverCategory: DiscoverContentCategory.CUISINE,
    image: '/images/cuisine/Ambul_thiyal.webp',
    shortDescription: 'A unique dry fish curry with a distinctive sour flavor from goraka fruit.',
    longDescription: `Originating from the Southern coast, this dry fish curry uses "goraka" (dried garcinia cambogia) to give it a tart, sour flavor and to preserve the fish. Cubes of tuna or sailfish are simmered with black pepper, cinnamon, turmeric, and garlic until the liquid is absorbed, resulting in a rich, intense coating that pairs perfectly with rice. The goraka also acts as a natural preservative, making this a fisherman's staple during long voyages.`,
    region: 'Southern Coast',
    location: 'Galle & Southern Coast',
    district: 'Galle',
    lat: 6.0535,
    lng: 80.2210,
    spiceLevel: SpiceLevel.MEDIUM,
    tags: ['Seafood', 'Traditional', 'Lunch'],
    bestTime: 'Year Round',
    tips: [
      'Best enjoyed with plain white rice and coconut sambol',
      'Ask for "ambul thiyal" at any traditional rice-and-curry restaurant',
      'The darker the color, the more authentic the preparation',
    ],
    warnings: [],
    safety: 'Fish dishes in the south are freshly prepared. Restaurants near Galle Fort are tourist-friendly.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'PickMe available in Galle area',
        'Coastal train from Colombo to Galle takes 2-3 hours',
        'Most rice-and-curry restaurants serve ambul thiyal as a staple',
      ],
    },
    gettingThere: 'Available at traditional restaurants throughout the Southern coast. Best tried in Galle, Matara, or small fishing villages.',
    stayRecommendations: [
      { name: 'Lucky Fort Restaurant', type: 'restaurant', priceRange: 'LOW', distance: 'Inside Galle Fort', notes: 'Authentic local rice and curry with excellent ambul thiyal' },
    ],
    importantPlaces: [
      { name: 'Galle Fort', type: 'landmark', distance: 'central', description: 'UNESCO World Heritage site with many local restaurants' },
    ],
  },

  {
    title: 'Egg Hoppers (Appa)',
    subtitle: 'Bowl-shaped Rice Pancakes',
    category: 'cuisine',
    discoverCategory: DiscoverContentCategory.CUISINE,
    image: '/images/cuisine/Egg_hoppers.webp',
    shortDescription: 'Crispy bowl-shaped pancakes with soft centers, often served with an egg.',
    longDescription: `Hoppers are a breakfast and dinner staple across Sri Lanka. Made from fermented rice flour and coconut milk batter, they are swirled in a small wok-like pan to create a crispy edge and a soft, spongy center. "Egg hoppers" have a whole egg baked into the bottom. They are traditionally eaten with lunu miris (onion and chili sambol) or seeni sambol (sweet caramelized onion relish). String hoppers — steamed noodle nests — are a popular variation.`,
    region: 'Capital & Urban',
    location: 'Island-wide',
    district: 'Colombo',
    lat: 6.9218,
    lng: 79.8562,
    spiceLevel: SpiceLevel.MILD,
    tags: ['Breakfast', 'Dinner', 'Vegetarian Option'],
    tips: [
      'Eat with your hands — tear off the crispy edge and dip in sambol',
      'Try with lunu miris (chili sambol) for the authentic experience',
      'Order both egg hoppers and plain hoppers to compare',
      'Available at breakfast and dinner — most hopper stalls close by 9 AM',
    ],
    warnings: [],
    safety: 'Hoppers are a very safe food option — cooked fresh at high heat.',
    transportOptions: {
      pickMe: true,
      uber: true,
      localBus: true,
      train: false,
      tips: [
        'Small hopper stalls are found in every neighborhood',
        'In Colombo, try the Barefoot Garden Cafe or Ministry of Crab area',
      ],
    },
    gettingThere: 'Hoppers are available island-wide. In Colombo, check local neighborhoods early morning or evening for street-side hopper makers.',
    stayRecommendations: [
      { name: 'The Fab', type: 'restaurant', priceRange: 'MEDIUM', distance: 'Colombo 03', notes: 'Modern take on traditional hoppers in a trendy setting' },
    ],
    importantPlaces: [],
  },

  {
    title: 'Lamprais',
    subtitle: 'A Dutch-Burgher Legacy',
    category: 'cuisine',
    discoverCategory: DiscoverContentCategory.CUISINE,
    image: '/images/cuisine/Lamprais.webp',
    shortDescription: 'Rice, curry, and frikkadels baked in a banana leaf.',
    longDescription: `A culinary heirloom from the Dutch Burgher community. A packet of Lamprais is a labor of love: savory rice boiled in stock, accompanied by a mixed meat curry (lampara), frikkadels (Dutch meatballs), blachan (shrimp paste), ash plantain, and eggplant pahi. All wrapped in a banana leaf and baked to infuse the complex aromas. This dish is typically only available at specialty restaurants or during festive occasions.`,
    region: 'Capital & Urban',
    location: 'Colombo',
    district: 'Colombo',
    lat: 6.9147,
    lng: 79.8650,
    spiceLevel: SpiceLevel.MEDIUM,
    price: '$$',
    tags: ['Colonial Heritage', 'Lunch', 'Special Occasion'],
    tips: [
      'Lamprais is a complete meal — no side dishes needed',
      'Best ordered in advance as preparation takes hours',
      'Try at Burgher-heritage restaurants for authenticity',
      'The banana leaf wrapper adds distinctive flavor — eat every bit of the rice touching it',
    ],
    warnings: [
      'Contains multiple proteins — inform the restaurant of allergies',
    ],
    safety: 'Available at reputable restaurants. A premium dish with consistent quality.',
    transportOptions: {
      pickMe: true,
      uber: true,
      localBus: true,
      train: false,
      tips: [
        'Most lamprais restaurants are in Colombo 03 and Colombo 07',
        'PickMe and Uber easily available throughout Colombo',
      ],
    },
    gettingThere: 'Lamprais is a Colombo specialty. Try at Dutch Burgher Union, or order from specialty caterers.',
    stayRecommendations: [
      { name: 'Dutch Burgher Union', type: 'restaurant', priceRange: 'MEDIUM', distance: 'Colombo 02', notes: 'Heritage venue, authentic Burgher cuisine including lamprais' },
    ],
    importantPlaces: [],
  },

  {
    title: 'Lagoon Crab Curry',
    subtitle: 'The Seafood Star of Sri Lanka',
    category: 'cuisine',
    discoverCategory: DiscoverContentCategory.CUISINE,
    image: '/images/cuisine/crab_curry.webp',
    shortDescription: 'Fresh mud crabs cooked in a fiery, aromatic curry with coconut milk.',
    longDescription: `Sri Lankan lagoon crabs are world-famous for their sweet, succulent meat. In the culinary tradition of the North and at Colombo's top restaurants, they are cooked in a thick, spicy gravy rich with toasted spices, drumstick leaves (murunga), and coconut milk. It's a messy, hands-on feast that is absolutely worth the effort. The Ministry of Crab in Colombo, run by cricket legends, has put Sri Lankan crab on the global culinary map.`,
    region: 'Capital & Urban',
    location: 'Colombo',
    district: 'Colombo',
    lat: 6.9344,
    lng: 79.8428,
    spiceLevel: SpiceLevel.HOT,
    price: '$$$',
    tags: ['Seafood', 'Premium', 'Dinner'],
    tips: [
      'Go hungry — crab portions are generous',
      'Wear the bib provided — this is a hands-on meal',
      'Try the garlic crab or chili crab variations',
      'Book in advance at popular restaurants, especially weekends',
    ],
    warnings: [
      'Premium pricing — expect USD 30-60 per person at top restaurants',
      'Shellfish allergy alert — inform the restaurant',
    ],
    safety: 'Top restaurants maintain excellent hygiene. Stick to well-known venues.',
    transportOptions: {
      pickMe: true,
      uber: true,
      localBus: true,
      train: false,
      tips: [
        'Most crab restaurants are in Colombo Fort or Colombo 03 area',
        'Book a tuk-tuk or PickMe for the evening — parking is limited near restaurants',
      ],
    },
    gettingThere: 'Best crab restaurants are in Colombo. Ministry of Crab is inside the Dutch Hospital complex in Colombo Fort.',
    stayRecommendations: [
      { name: 'Ministry of Crab', type: 'restaurant', priceRange: 'HIGH', distance: 'Colombo Fort', notes: 'World-famous, must-visit. Book 2+ days ahead.' },
      { name: 'Crab Factory', type: 'restaurant', priceRange: 'MEDIUM', distance: 'Colombo 03', notes: 'Good alternative with more casual atmosphere' },
    ],
    importantPlaces: [
      { name: 'Dutch Hospital Complex', type: 'landmark', distance: 'houses Ministry of Crab', description: 'Restored colonial building with restaurants and shops' },
    ],
  },

  {
    title: 'Polos Ambula (Jackfruit Curry)',
    subtitle: 'The Meat Substitute of the Tropics',
    category: 'cuisine',
    discoverCategory: DiscoverContentCategory.CUISINE,
    image: '/images/cuisine/Polos_Ambula.webp',
    shortDescription: 'Young jackfruit slow-cooked until tender and meaty.',
    longDescription: `A favorite in the Kandyan hills and rural villages. Young, unripe jackfruit (polos) is cut into chunks and simmered for hours with spices and coconut milk until it turns dark brown and takes on a pulled-pork-like texture. It's a hearty, savory vegetarian dish that convinces even the most ardent meat-eaters. A staple of Sri Lankan home cooking, rarely found in tourist restaurants.`,
    region: 'Hill Country',
    location: 'Kandy & Rural Villages',
    district: 'Kandy',
    lat: 7.2906,
    lng: 80.6337,
    spiceLevel: SpiceLevel.MEDIUM,
    tags: ['Vegetarian', 'Vegan', 'Traditional', 'Home Cooking'],
    bestTime: 'Year Round',
    tips: [
      'Ask for "polos curry" at any rice-and-curry restaurant',
      'Best tried at village homestays where it is freshly prepared',
      'Pairs perfectly with plain white rice, dhal, and coconut sambol',
      'Vegan-friendly — no animal products in the authentic recipe',
    ],
    warnings: [],
    safety: 'A common, safe vegetarian dish found across Sri Lanka.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'Available at traditional restaurants throughout the hill country',
        'Village homestays often serve the most authentic version',
      ],
    },
    gettingThere: 'Polos curry is available at local restaurants island-wide, but best in the Kandy region and rural hill country villages.',
    stayRecommendations: [
      { name: 'Helga\'s Folly', type: 'hotel', priceRange: 'MEDIUM', distance: 'Kandy', notes: 'Eccentric boutique hotel with excellent Sri Lankan cuisine' },
    ],
    importantPlaces: [],
  },

  // ════════════════════════════════════════════════════════════════════
  // EVENT ITEMS (4) — Dates based on Buddhist/Hindu lunar calendar
  // ════════════════════════════════════════════════════════════════════

  {
    title: 'Kandy Esala Perahera',
    category: 'event',
    discoverCategory: DiscoverContentCategory.EVENT,
    image: '/images/events/Esala_perahera.webp',
    shortDescription: `Asia's grandest Buddhist pageant with over 100 decorated elephants, Kandyan dancers, and fire-spinners.`,
    longDescription: `The Esala Perahera in Kandy is one of the oldest and grandest Buddhist festivals in Asia, dating back to the 3rd century BC. It features a procession of over 100 beautifully caparisoned elephants, thousands of Kandyan dancers, whip-crackers, drummers, and fire-spinners winding through the streets at night. The highlight is the Maligawa Tusker carrying the golden casket containing the sacred Tooth Relic of Lord Buddha. The festival runs for 10 consecutive nights, building in grandeur each night.`,
    region: 'Kandy',
    location: 'Kandy',
    district: 'Kandy District',
    lat: 7.2936,
    lng: 80.6413,
    eventMonth: 'July/August',
    eventDate: 'Jul — Aug (10 nights, dates follow the Esala full moon)',
    highlights: ['Sacred Tooth Relic Procession', '100+ Temple Elephants', 'Kandyan Dance Troupes', 'Fire Dancers & Whip-Crackers', 'Kumbal Perahera (first 5 nights)', 'Randoli Perahera (final 5 nights)'],
    tags: ['Festival', 'Buddhist', 'Kandy', 'Cultural', 'Must-See'],
    tips: [
      'Paid seating is available through hotels (LKR 5,000 - 15,000)',
      'Free street viewing is possible — arrive by 4 PM for a good spot',
      'The final 5 nights (Randoli Perahera) are the most spectacular',
      'The "Water Cutting" ceremony on the final day is at the Mahaweli River',
      'Download offline maps — mobile network congestion is heavy',
      'Wear white or light clothing out of respect for the Buddhist tradition',
    ],
    warnings: [
      'Extreme crowds — keep valuables secure and watch for pickpockets',
      'Book accommodation at least 3-6 months in advance',
      'Dress modestly — shoulders and knees should be covered',
      'No flash photography during sacred moments of the procession',
      'Road closures start from 4 PM — plan transport early',
    ],
    safety: 'The festival is well-policed with heavy security presence. Stick to well-lit areas and official viewing spots. Emergency services are stationed along the route.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'Train from Colombo to Kandy takes about 3 hours — book 30 days in advance during festival season',
        'PickMe tuk-tuks are available in Kandy but scarce during procession hours',
        'No vehicle access on the procession route after 4 PM',
        'Consider staying within walking distance of the temple',
        'Return trains/buses are fully packed — consider staying overnight',
      ],
    },
    gettingThere: 'Kandy is 115km from Colombo. Train is recommended (book ahead). Drives take 2.5-3h via A1. During festival, arrive by early afternoon as road closures begin at 4 PM.',
    stayRecommendations: [
      { name: 'Queens Hotel', type: 'hotel', priceRange: 'MEDIUM', distance: 'Directly opposite Temple of the Tooth', notes: 'Balcony rooms offer direct procession views — book 6 months ahead' },
      { name: 'The Radh Hotel', type: 'hotel', priceRange: 'LOW', distance: '1km from route', notes: 'Budget option with rooftop views of the lake' },
      { name: 'Mahaweli Reach Hotel', type: 'hotel', priceRange: 'HIGH', distance: '2km from temple', notes: 'Luxury hotel near the final Water Cutting ceremony location' },
    ],
    importantPlaces: [
      { name: 'Temple of the Tooth (Sri Dalada Maligawa)', type: 'religious', distance: 'procession start point', description: 'Sacred Buddhist temple — the center of the Perahera festival' },
      { name: 'Kandy Lake', type: 'landmark', distance: 'adjacent to route', description: 'The procession circles the lake — good vantage points from the east side' },
    ],
  },

  {
    title: 'Poson Full Moon Poya',
    category: 'event',
    discoverCategory: DiscoverContentCategory.EVENT,
    image: '/images/events/Poson_Poya.webp',
    shortDescription: 'Commemorating the arrival of Buddhism to Sri Lanka in the 3rd century BC.',
    longDescription: `Poson Poya marks the arrival of Arahat Mahinda (son of Emperor Ashoka) who introduced Buddhism to the island in 236 BC. The center of celebrations is Mihintale, 13km from Anuradhapura, considered the cradle of Sri Lankan Buddhism. Thousands of white-clad pilgrims climb the 1,840 rock steps to the summit, and the ancient sacred city is illuminated with thousands of lanterns. Dansals (free food stalls) line every road, offering refreshments to pilgrims.`,
    region: 'North Central',
    location: 'Anuradhapura & Mihintale',
    district: 'Anuradhapura District',
    lat: 8.3516,
    lng: 80.5034,
    eventMonth: 'June',
    eventDate: 'June Full Moon Day (Poson Poya — public holiday)',
    highlights: ['Mihintale Pilgrimage (1,840 steps)', 'Ancient City Illumination', 'Dansals (Free Food Stalls)', 'Meditation & Dhamma Talks', 'Anuradhapura Sacred City Visit'],
    tags: ['Religious', 'Buddhist', 'Pilgrimage', 'History'],
    tips: [
      'Wear comfortable shoes for the 1,840 steps at Mihintale',
      'Start climbing early morning (5-6 AM) to avoid heat',
      'White clothing is traditional and respectful',
      'Try the dansals (free food stalls) — a unique Poson tradition',
      'Combine with visits to Anuradhapura sacred city nearby',
    ],
    warnings: [
      'Extremely hot in June in the dry zone — carry water and sunscreen',
      'Steps can be slippery — wear proper footwear, not sandals',
      'Remove shoes before entering temple areas',
    ],
    safety: 'Well-organized religious event with police presence. The climbing path is well-maintained. Medical stations are available at the summit.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'Train from Colombo to Anuradhapura takes 4-5 hours',
        'Special bus services run from Anuradhapura to Mihintale on Poson day',
        'PickMe tuk-tuks available in Anuradhapura town',
        'Consider hiring a vehicle with driver for the Anuradhapura-Mihintale circuit',
      ],
    },
    gettingThere: 'Anuradhapura is 205km from Colombo (4h drive or 5h train). Mihintale is 13km east of Anuradhapura town. Special bus services run during Poson.',
    stayRecommendations: [
      { name: 'Ulagalla by Uga Escapes', type: 'hotel', priceRange: 'HIGH', distance: '15km from Anuradhapura', notes: 'Luxury villa resort set in a 150-acre estate' },
      { name: 'Milano Tourist Rest', type: 'guesthouse', priceRange: 'LOW', distance: 'Anuradhapura town', notes: 'Clean budget option near the ancient city' },
    ],
    importantPlaces: [
      { name: 'Mihintale Rock Summit', type: 'religious', distance: 'main pilgrimage site', description: 'Where Arahat Mahinda first taught Buddhism to King Devanampiyatissa' },
      { name: 'Anuradhapura Sacred City', type: 'religious', distance: '13km from Mihintale', description: 'UNESCO World Heritage site with ancient stupas and Bo tree' },
    ],
  },

  {
    title: 'Nallur Festival',
    category: 'event',
    discoverCategory: DiscoverContentCategory.EVENT,
    image: '/images/events/Nallur_festival.webp',
    shortDescription: 'A vibrant 25-day Hindu festival at the Nallur Kandaswamy Kovil in Jaffna.',
    longDescription: `Held in Jaffna, this is the most significant Hindu festival in Sri Lanka's north. The 25-day celebration at the iconic Nallur Kandaswamy Kovil features daily processions, traditional music, and culminates in the spectacular "Ther" (Chariot) festival where the deity is paraded in a massive ornate chariot pulled by hundreds of devotees. The air fills with the sacred sounds of "Nadaswaram" music, the scent of burning camphor, and the vibrant colors of devotees performing Kavadi dances and fire-walking rituals.`,
    region: 'Jaffna',
    location: 'Jaffna',
    district: 'Jaffna District',
    lat: 9.6736,
    lng: 80.0298,
    eventMonth: 'August',
    eventDate: 'Aug (25 days, exact dates follow Hindu lunar calendar)',
    highlights: ['Golden Chariot Procession (Ther Festival)', 'Kavadi Dance (Devotional)', 'Fire Walking Ceremony', 'Nadaswaram Music', 'Temple Illumination'],
    tags: ['Hindu', 'Jaffna', 'Colorful', 'Religious'],
    tips: [
      'The final day Ther (chariot) procession is the grandest — plan to be there',
      'Dress conservatively — cover shoulders and knees inside the temple',
      'Photography is permitted outside the temple but restricted inside',
      'Try Jaffna cuisine while visiting — famous for its crab curry and dosa',
      'Visit the Jaffna Library and Fort while in town',
    ],
    warnings: [
      'Extreme heat in August in Jaffna — stay hydrated',
      'Remove shoes before entering the kovil (temple)',
      'Respect religious customs — some areas restricted to devotees',
    ],
    safety: 'Jaffna is safe for tourists. The festival is well-organized with police presence. Locals are welcoming and helpful to visitors.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'Train from Colombo to Jaffna takes 6-7 hours (overnight trains available)',
        'Domestic flights from Colombo to Jaffna take 1 hour (Cinnamon Air)',
        'PickMe tuk-tuks are the main transport in Jaffna city',
        'Bicycle rentals available near Jaffna Fort for exploring the town',
      ],
    },
    gettingThere: 'Jaffna is 400km from Colombo. Options: train (6-7h, scenic), domestic flight (1h), or drive via A9 highway (6h). The kovil is in the heart of Jaffna town.',
    stayRecommendations: [
      { name: 'Jetwing Jaffna', type: 'hotel', priceRange: 'MEDIUM', distance: '2km from Nallur Kovil', notes: 'Best hotel in Jaffna with good restaurant' },
      { name: 'Lux Etoile Hotel', type: 'hotel', priceRange: 'LOW', distance: '1km from kovil', notes: 'Clean budget hotel with friendly staff' },
    ],
    importantPlaces: [
      { name: 'Nallur Kandaswamy Kovil', type: 'religious', distance: 'main venue', description: 'One of the most significant Hindu temples in Sri Lanka' },
      { name: 'Jaffna Fort', type: 'landmark', distance: '3km', description: 'Dutch-era fort with ocean views — great for a morning visit' },
      { name: 'Jaffna Public Library', type: 'landmark', distance: '2km', description: 'Rebuilt iconic library symbolizing cultural resilience' },
    ],
  },

  {
    title: 'Vesak Festival',
    category: 'event',
    discoverCategory: DiscoverContentCategory.EVENT,
    image: '/images/events/Vesak_Poya.webp',
    shortDescription: 'The Festival of Lights celebrating the birth, enlightenment, and passing of Buddha.',
    longDescription: `Vesak is the most sacred day in the Buddhist calendar, celebrated island-wide on the May full moon. The entire island lights up with colorful handmade lanterns (koodu), massive illuminated pandals (thoranas) depicting Jataka stories up to 30 feet tall, and thousands of free food stalls (dansals) offering treats to passersby. Colombo becomes a glowing wonderland of light as families walk the streets admiring the decorations. The two-day public holiday makes this the most festive time to visit Sri Lanka.`,
    region: 'Capital & Urban',
    location: 'Colombo & Island-wide',
    district: 'Colombo District',
    lat: 6.9271,
    lng: 79.8612,
    eventMonth: 'May',
    eventDate: 'May Full Moon Day & following day (2-day public holiday)',
    highlights: ['Vesak Lanterns (Koodu)', 'Giant Illuminated Pandals (Thoranas)', 'Dansals (Free Food Stalls)', 'Temple Ceremonies & Meditation', 'Beira Lake Floating Decorations'],
    tags: ['Buddhist', 'Lights', 'Family', 'Free'],
    tips: [
      'Walk the streets of Colombo after dark to see the pandals and lanterns',
      'Try food from the dansals — free meals offered by communities as an act of merit',
      'Best pandals are along Bauddhaloka Mawatha and Beira Lake area',
      'Visit a temple for the morning ceremony — deeply peaceful experience',
      'Bring a camera — the illuminations are spectacular',
    ],
    warnings: [
      'Large crowds on Vesak night — keep children close and valuables secure',
      'Alcohol is not sold during the two Vesak days — respect the tradition',
      'Firecrackers may be heard in some areas — not dangerous but can startle',
    ],
    safety: 'Vesak is a peaceful, family-friendly celebration. Heavy police presence ensures safety. It is considered the safest time to walk the streets at night.',
    transportOptions: {
      pickMe: true,
      uber: true,
      localBus: true,
      train: true,
      tips: [
        'Many roads in Colombo are closed to traffic on Vesak night',
        'Walking is the best way to experience the pandals',
        'PickMe and Uber may have limited availability during peak hours',
        'Special late-night buses run in Colombo on Vesak night',
      ],
    },
    gettingThere: 'Vesak is celebrated island-wide, but Colombo has the most spectacular displays. Best viewed on foot — start from Gangaramaya Temple area and walk along Beira Lake.',
    stayRecommendations: [
      { name: 'Cinnamon Lakeside', type: 'hotel', priceRange: 'HIGH', distance: 'Beira Lake', notes: 'Right on Beira Lake — perfect for viewing floating pandals from the hotel' },
      { name: 'City Rest Fort', type: 'guesthouse', priceRange: 'LOW', distance: 'Colombo Fort', notes: 'Budget option in walking distance to main pandal route' },
    ],
    importantPlaces: [
      { name: 'Gangaramaya Temple', type: 'religious', distance: 'central', description: 'Major Buddhist temple — starting point for Vesak celebrations' },
      { name: 'Beira Lake', type: 'landmark', distance: 'adjacent', description: 'Beautiful floating lanterns and illuminated pandals around the lake' },
    ],
  },

  // ════════════════════════════════════════════════════════════════════
  // EXPERIENCE (1 unique — others overlap with explore POIs)
  // ════════════════════════════════════════════════════════════════════

  {
    title: 'Mirissa Whale Watching',
    subtitle: 'Giants of the Indian Ocean',
    category: 'experience',
    discoverCategory: DiscoverContentCategory.EXPERIENCE,
    image: '/images/experiences/Whale_watching.webp',
    shortDescription: 'Spot the majestic Blue Whale, the largest animal on Earth, off the southern coast.',
    longDescription: `Mirissa is one of the world's best spots to see Blue Whales, Sperm Whales, and pods of Spinner Dolphins. The continental shelf drops deep close to the shore, bringing these giants remarkably near the coast during their winter migration (November to April). Ethical tour operators adhere to strict approach distances and speed limits to protect the marine life. A typical trip departs at 6:30 AM and lasts 4-5 hours. Sighting rates exceed 90% during peak season.`,
    region: 'Southern Coast',
    location: 'Mirissa (South Coast)',
    district: 'Matara District',
    lat: 5.9482,
    lng: 80.4716,
    bestTime: 'November - April (peak: Jan-Mar)',
    duration: '4-5 Hours',
    price: 'USD 35-50',
    tags: ['Wildlife', 'Ocean', 'Nature', 'Must-Do'],
    tips: [
      'Book with an ethical operator — look for "whale-friendly" certification',
      'Take seasickness medication 1 hour before departure',
      'Recommended operator: Raja & the Whales (conservation-focused)',
      'Sit at the back of the boat for less rocking — bring a rain jacket',
      'Binoculars improve the experience significantly',
    ],
    warnings: [
      'Boats depart at 6:30 AM — be at the harbor by 6:00 AM',
      'Sea can be rough — not recommended for those with severe motion sickness',
      'Avoid operators who chase whales or approach too close',
    ],
    safety: 'Licensed tours are safe with life jackets provided. Choose reputable operators with safety records. Sea conditions are calmer Dec-Mar.',
    transportOptions: {
      pickMe: true,
      uber: false,
      localBus: true,
      train: true,
      tips: [
        'PickMe available in Mirissa and Weligama area',
        'Coastal train from Colombo to Weligama (nearest station) takes 3 hours',
        'Most hotels arrange tuk-tuk pickups for the early morning departure',
        'From Weligama station, Mirissa harbor is 10 minutes by tuk-tuk',
      ],
    },
    gettingThere: 'Mirissa is 150km south of Colombo (2.5h by Southern Expressway + coastal road). Nearest train station is Weligama (3km). Harbor is on the main road in Mirissa.',
    stayRecommendations: [
      { name: 'Paradise Beach Club', type: 'hotel', priceRange: 'MEDIUM', distance: '500m from harbor', notes: 'Beachfront hotel with early morning wake-up service for whale tours' },
      { name: 'Lazycat Hostel', type: 'hostel', priceRange: 'LOW', distance: 'Mirissa Beach', notes: 'Popular backpacker hostel right on the beach' },
    ],
    importantPlaces: [
      { name: 'Mirissa Harbor', type: 'service', distance: 'departure point', description: 'Main departure point for all whale watching tours' },
      { name: 'Parrot Rock', type: 'landmark', distance: '500m from harbor', description: 'Iconic rock with panoramic views — great for sunrise before the tour' },
    ],
  },
];

// ── Seed Function ────────────────────────────────────────────────────────────

export async function seedDiscoverContent(client: PrismaClient = prisma) {
  console.log('\n=== Discover Content Seed ===\n');

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of DISCOVER_ITEMS) {
    try {
      const regionId = await getOrCreateRegion(client, item.region);
      const tagIds = await ensureTags(client, item.tags || []);

      // Check for existing item by title (avoid duplicates)
      const existing = await client.discoverContent.findFirst({
        where: { title: item.title },
      });

      const data: any = {
        title: item.title,
        subtitle: item.subtitle,
        shortDescription: item.shortDescription,
        longDescription: item.longDescription,
        description: item.longDescription || item.shortDescription,
        primaryImage: item.image,
        images: item.image ? [item.image] : [],
        lat: item.lat,
        lng: item.lng,
        location: item.location,
        district: item.district,
        bestTime: item.bestTime,
        duration: item.duration,
        price: item.price,
        priceLevel: item.price === '$$$' ? PriceLevel.HIGH : item.price === '$$' ? PriceLevel.MEDIUM : PriceLevel.LOW,
        category: item.discoverCategory,
        highlights: item.highlights || [],
        tips: item.tips || [],
        warnings: item.warnings || [],
        highlighted: item.highlighted || false,
        status: PublishStatus.PUBLISHED,
        spiceLevel: item.spiceLevel || null,
        eventMonth: item.eventMonth,
        eventDate: item.eventDate,
        regionId,
        transportModes: toTransportModes(item.transportOptions),
        transportTips: item.transportOptions?.tips || [],
        gettingThere: item.gettingThere,
        safety: item.safety,
      };

      const recommendations = (item.stayRecommendations || []).map((rec: any, index: number) => ({
        kind: recommendationKindForCategory(item.discoverCategory),
        type: toRecommendationType(rec.type),
        name: rec.name,
        priceLevel: rec.priceRange || null,
        distance: rec.distance,
        notes: rec.notes,
        lat: rec.lat || null,
        lng: rec.lng || null,
        location: rec.location || null,
        district: rec.district || null,
        sortOrder: index,
      }));

      const nearbyPlaces = (item.importantPlaces || []).map((place: any, index: number) => ({
        name: place.name,
        type: place.type,
        distance: place.distance,
        description: place.description,
        lat: place.lat || null,
        lng: place.lng || null,
        sortOrder: index,
      }));

      if (existing) {
        await client.discoverContent.update({ where: { id: existing.id }, data });
        await client.discoverRecommendation.deleteMany({ where: { discoverContentId: existing.id } });
        await client.discoverNearbyPlace.deleteMany({ where: { discoverContentId: existing.id } });
        if (recommendations.length > 0) {
          await client.discoverRecommendation.createMany({
            data: recommendations.map((rec: any) => ({ ...rec, discoverContentId: existing.id })),
          });
        }
        if (nearbyPlaces.length > 0) {
          await client.discoverNearbyPlace.createMany({
            data: nearbyPlaces.map((place: any) => ({ ...place, discoverContentId: existing.id })),
          });
        }
        await client.discoverContentTag.deleteMany({ where: { discoverContentId: existing.id } });
        if (tagIds.length > 0) {
          await client.discoverContentTag.createMany({
            data: tagIds.map(tagId => ({ discoverContentId: existing.id, tagId })),
          });
        }
        updated++;
        console.log(`  Updated: ${item.title}`);
      } else {
        const newItem = await client.discoverContent.create({ data });
        if (recommendations.length > 0) {
          await client.discoverRecommendation.createMany({
            data: recommendations.map((rec: any) => ({ ...rec, discoverContentId: newItem.id })),
          });
        }
        if (nearbyPlaces.length > 0) {
          await client.discoverNearbyPlace.createMany({
            data: nearbyPlaces.map((place: any) => ({ ...place, discoverContentId: newItem.id })),
          });
        }
        if (tagIds.length > 0) {
          await client.discoverContentTag.createMany({
            data: tagIds.map(tagId => ({ discoverContentId: newItem.id, tagId })),
          });
        }
        created++;
        console.log(`  Created: ${item.title}`);
      }
    } catch (error: any) {
      skipped++;
      console.error(`  FAILED: ${item.title} — ${error.message}`);
    }
  }

  console.log(`\n--- Summary ---`);
  console.log(`  Created: ${created}`);
  console.log(`  Updated: ${updated}`);
  console.log(`  Skipped: ${skipped}`);
  console.log(`  Total:   ${DISCOVER_ITEMS.length}\n`);
}

// ── Run ──────────────────────────────────────────────────────────────────────
if (require.main === module) {
  seedDiscoverContent()
    .catch((e) => { console.error('Seed failed:', e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
}
