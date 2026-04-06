import { PrismaClient, DiscoverCategory, PublishStatus } from '@prisma/client';

// Seed data for DiscoverItem - this is what the API actually uses
// The categories map to tabs: EXPERIENCE, CUISINE, EVENT

type DiscoverItemSeed = {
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
  tags?: string[];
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
  status?: PublishStatus;
};

const discoverItemSeeds: DiscoverItemSeed[] = [
  // ═══════ EXPERIENCES ═══════
  {
    slug: 'galle-fort-walking-tour',
    category: DiscoverCategory.EXPERIENCE,
    title: 'Galle Fort Walking Tour',
    subtitle: 'Explore UNESCO Heritage',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076875/piyoway/pois/galle-fort.jpg',
    shortDescription: 'Discover the historic Galle Fort through a guided walking tour of its colonial streets and ramparts.',
    longDescription: 'Experience the magic of Galle Fort, a UNESCO World Heritage Site dating back to the 16th century. Walk along the ancient ramparts, explore charming colonial architecture, visit boutique shops and cafes, and learn about the rich Dutch and Portuguese history of this remarkable fortress city.',
    highlights: ['UNESCO World Heritage Site', 'Colonial architecture', 'Sunset views from ramparts', 'Local artisan shops'],
    tips: ['Start early morning to avoid heat', 'Wear comfortable walking shoes', 'Bring water and sunscreen'],
    location: 'Galle Fort, Southern Province',
    bestTime: 'Morning or Late Afternoon',
    tags: ['heritage', 'walking', 'history', 'photography'],
    regionLabel: 'Galle',
    lat: 6.0267,
    lng: 80.2167,
    district: 'Galle',
    price: 'Free - $25',
    rating: 4.8,
    duration: '2-3 hours',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'unawatuna-beach-day',
    category: DiscoverCategory.BEACH,
    title: 'Unawatuna Beach Experience',
    subtitle: 'Tropical Paradise',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076882/piyoway/pois/unawatuna-beach.jpg',
    shortDescription: 'Relax on one of Sri Lanka\'s most beautiful beaches with crystal-clear waters.',
    longDescription: 'Unawatuna is a stunning crescent-shaped beach known for its calm turquoise waters and vibrant coral reefs. Perfect for swimming, snorkeling, and simply relaxing under swaying palm trees. The beach is lined with restaurants and cafes offering fresh seafood and tropical drinks.',
    highlights: ['Crystal clear waters', 'Coral reef snorkeling', 'Beachside dining', 'Sunset views'],
    tips: ['Visit early for best snorkeling visibility', 'Rent snorkeling gear locally', 'Try the fresh seafood'],
    location: 'Unawatuna, Galle District',
    bestTime: 'Morning',
    tags: ['beach', 'snorkeling', 'relaxation', 'swimming'],
    regionLabel: 'Galle',
    lat: 6.0100,
    lng: 80.2400,
    district: 'Galle',
    price: 'Free',
    rating: 4.7,
    duration: 'Half day',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'whale-watching-mirissa',
    category: DiscoverCategory.EXPERIENCE,
    title: 'Whale Watching in Mirissa',
    subtitle: 'See Blue Whales',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076922/piyoway/pois/mirissa-whale-watching.jpg',
    shortDescription: 'Witness majestic blue whales and dolphins in their natural habitat.',
    longDescription: 'Mirissa is one of the best places in the world to see blue whales, the largest animals on Earth. Join an early morning boat tour and watch these magnificent creatures breach and spout, along with playful dolphins and other marine life.',
    highlights: ['Blue whale sightings', 'Dolphin pods', 'Professional guides', 'Marine photography'],
    tips: ['Book in advance during peak season', 'Take motion sickness medicine', 'Bring binoculars and camera'],
    location: 'Mirissa Harbour',
    bestTime: 'November to April',
    tags: ['wildlife', 'ocean', 'adventure', 'photography'],
    regionLabel: 'Galle',
    lat: 5.9483,
    lng: 80.4528,
    district: 'Matara',
    price: '$35-60',
    rating: 4.6,
    duration: '4-5 hours',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'hikkaduwa-coral-sanctuary',
    category: DiscoverCategory.NATURE,
    title: 'Hikkaduwa Coral Sanctuary',
    subtitle: 'Underwater Paradise',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076920/piyoway/pois/hikkaduwa-coral.jpg',
    shortDescription: 'Explore vibrant coral reefs and tropical fish in a protected marine sanctuary.',
    longDescription: 'The Hikkaduwa Coral Sanctuary is a marine protected area teeming with colorful coral formations and exotic fish species. Glass-bottom boats allow non-swimmers to enjoy the underwater beauty, while snorkelers can swim among sea turtles and tropical fish.',
    highlights: ['Protected coral reef', 'Sea turtle encounters', 'Glass-bottom boat rides', 'Tropical fish'],
    tips: ['Don\'t touch the coral', 'Bring underwater camera', 'Visit early for clearer water'],
    location: 'Hikkaduwa Beach',
    bestTime: 'Morning',
    tags: ['snorkeling', 'marine life', 'nature', 'family-friendly'],
    regionLabel: 'Galle',
    lat: 6.1400,
    lng: 80.1000,
    district: 'Galle',
    price: '$10-20',
    rating: 4.5,
    duration: '2-3 hours',
    highlighted: false,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'stilt-fishermen-koggala',
    category: DiscoverCategory.CULTURE,
    title: 'Stilt Fishermen of Koggala',
    subtitle: 'Iconic Sri Lankan Tradition',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076934/piyoway/pois/koggala-stilt-fishermen.jpg',
    shortDescription: 'Witness the unique traditional stilt fishing practiced along the southern coast.',
    longDescription: 'The stilt fishermen of Koggala are an iconic symbol of Sri Lanka. Watch as fishermen perch on wooden poles planted in the shallow reef waters, using traditional techniques passed down through generations. Best viewed at sunrise or sunset for spectacular photography.',
    highlights: ['Traditional fishing method', 'Photography opportunity', 'Cultural heritage', 'Sunset views'],
    tips: ['Visit at sunrise or sunset', 'Bring telephoto lens', 'Small tip appreciated for photos'],
    location: 'Koggala Beach',
    bestTime: 'Early Morning or Sunset',
    tags: ['culture', 'photography', 'tradition', 'local-life'],
    regionLabel: 'Galle',
    lat: 5.9881,
    lng: 80.3269,
    district: 'Galle',
    price: 'Free (tips appreciated)',
    rating: 4.4,
    duration: '1 hour',
    highlighted: false,
    status: PublishStatus.PUBLISHED,
  },

  // ═══════ CUISINE ═══════
  {
    slug: 'galle-fort-food-tour',
    category: DiscoverCategory.CUISINE,
    title: 'Galle Fort Food Tour',
    subtitle: 'Culinary Adventure',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076951/piyoway/pois/galle-food-walk.jpg',
    shortDescription: 'Taste your way through Galle Fort with a guided culinary walking tour.',
    longDescription: 'Discover the diverse flavors of Sri Lankan cuisine on a guided food tour through Galle Fort. Sample traditional rice and curry, fresh seafood, tropical fruits, and colonial-era fusion dishes while learning about the culinary history of this UNESCO heritage site.',
    highlights: ['Local street food', 'Fine dining tastings', 'Spice market visit', 'Cooking demonstrations'],
    tips: ['Come hungry!', 'Mention dietary restrictions in advance', 'Wear comfortable walking shoes'],
    location: 'Galle Fort',
    bestTime: 'Late Morning',
    tags: ['food', 'walking-tour', 'local-cuisine', 'cultural'],
    spiceLevel: 'Varied',
    regionLabel: 'Galle',
    lat: 6.0267,
    lng: 80.2167,
    district: 'Galle',
    price: '$25-45',
    rating: 4.7,
    duration: '3 hours',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'sri-lankan-rice-curry',
    category: DiscoverCategory.CUISINE,
    title: 'Traditional Rice & Curry',
    subtitle: 'Sri Lanka\'s National Dish',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1775503453/piyoway/discover/sri-lanka-culture.jpg',
    shortDescription: 'Experience the authentic flavors of Sri Lankan rice and curry.',
    longDescription: 'Rice and curry is the heart of Sri Lankan cuisine. A traditional meal includes fragrant rice served with an array of curries - fish, chicken, vegetable, dhal - along with sambols, pickles, and papadam. Each region has its own variations and secret family recipes.',
    highlights: ['Multiple curry varieties', 'Fresh coconut sambol', 'Traditional preparation', 'Vegetarian options'],
    tips: ['Eat with your right hand for authentic experience', 'Start mild and work up to spicy', 'Try the dhal curry'],
    location: 'Throughout Galle',
    bestTime: 'Lunch',
    tags: ['local-food', 'traditional', 'must-try', 'authentic'],
    spiceLevel: 'Medium to Hot',
    regionLabel: 'Galle',
    district: 'Galle',
    price: '$3-8',
    rating: 4.8,
    duration: '1 hour',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'fresh-seafood-unawatuna',
    category: DiscoverCategory.CUISINE,
    title: 'Fresh Seafood at Unawatuna',
    subtitle: 'Ocean to Table',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1775503456/piyoway/discover/sri-lanka-cuisine.jpg',
    shortDescription: 'Enjoy freshly caught seafood at beachside restaurants in Unawatuna.',
    longDescription: 'Unawatuna\'s beachfront restaurants serve some of the freshest seafood in Sri Lanka. Watch as the day\'s catch is grilled to perfection - lobster, prawns, crab, and fish - while enjoying stunning ocean views. Many restaurants let you choose your fish directly from the day\'s catch.',
    highlights: ['Fresh catch of the day', 'Beachside dining', 'Grilled lobster', 'Sunset views'],
    tips: ['Choose your fish from the display', 'Try the garlic butter prawns', 'Best at sunset'],
    location: 'Unawatuna Beach',
    bestTime: 'Dinner',
    tags: ['seafood', 'beach-dining', 'fresh', 'romantic'],
    spiceLevel: 'Mild to Medium',
    regionLabel: 'Galle',
    lat: 6.0100,
    lng: 80.2400,
    district: 'Galle',
    price: '$15-40',
    rating: 4.6,
    duration: '2 hours',
    highlighted: false,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'ceylon-tea-experience',
    category: DiscoverCategory.CUISINE,
    title: 'Ceylon Tea Tasting',
    subtitle: 'World-Famous Tea',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076938/piyoway/pois/handunugoda-tea.jpg',
    shortDescription: 'Sample premium Ceylon tea at the historic Handunugoda Tea Estate.',
    longDescription: 'Visit the Handunugoda Tea Estate near Galle to learn about Ceylon tea production and taste rare varieties including the famous Virgin White Tea. Tour the factory, walk through tea gardens, and enjoy a traditional tea tasting with stunning views of the surrounding landscape.',
    highlights: ['Factory tour', 'Tea garden walk', 'Premium tea tasting', 'Virgin White Tea'],
    tips: ['Book in advance', 'Bring cash for purchases', 'Best in the morning'],
    location: 'Handunugoda, Ahangama',
    bestTime: 'Morning',
    tags: ['tea', 'tour', 'local-product', 'cultural'],
    regionLabel: 'Galle',
    lat: 5.9742,
    lng: 80.3631,
    district: 'Galle',
    price: '$10-15',
    rating: 4.5,
    duration: '2 hours',
    highlighted: false,
    status: PublishStatus.PUBLISHED,
  },

  // ═══════ EVENTS ═══════
  {
    slug: 'galle-literary-festival',
    category: DiscoverCategory.EVENT,
    title: 'Galle Literary Festival',
    subtitle: 'Annual Literary Celebration',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1775503459/piyoway/discover/galle-library.jpg',
    shortDescription: 'South Asia\'s premier literary festival held annually in historic Galle Fort.',
    longDescription: 'The Galle Literary Festival brings together renowned authors, poets, and thinkers from around the world for readings, discussions, and workshops within the stunning backdrop of Galle Fort. Events take place in historic venues, gardens, and colonial buildings throughout the UNESCO heritage site.',
    highlights: ['International authors', 'Writing workshops', 'Book signings', 'Historic venues'],
    tips: ['Book tickets early', 'Check the program in advance', 'Explore the fort between sessions'],
    location: 'Galle Fort',
    bestTime: 'January',
    tags: ['festival', 'culture', 'literature', 'arts'],
    dateLabel: 'January 22-26',
    monthLabel: 'January',
    regionLabel: 'Galle',
    lat: 6.0267,
    lng: 80.2167,
    district: 'Galle',
    price: 'Varies by event',
    rating: 4.7,
    duration: '5 days',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'vesak-celebrations-galle',
    category: DiscoverCategory.EVENT,
    title: 'Vesak Festival',
    subtitle: 'Buddhist Celebration of Light',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1775503462/piyoway/discover/beach-festival.jpg',
    shortDescription: 'Experience the magical Vesak celebrations with lanterns and lights throughout Galle.',
    longDescription: 'Vesak, celebrating Buddha\'s birth, enlightenment, and death, transforms Galle into a wonderland of lights. Streets are adorned with colorful lanterns (pandols), temples hold special ceremonies, and free food stalls (dansal) are set up throughout the city. A truly magical experience.',
    highlights: ['Colorful lanterns', 'Temple ceremonies', 'Free food stalls', 'Community celebrations'],
    tips: ['Dress modestly for temple visits', 'Try the dansal food', 'Best viewed after dark'],
    location: 'Throughout Galle',
    bestTime: 'Full Moon in May',
    tags: ['festival', 'religious', 'cultural', 'lights'],
    dateLabel: 'May Full Moon',
    monthLabel: 'May',
    regionLabel: 'Galle',
    district: 'Galle',
    price: 'Free',
    rating: 4.8,
    duration: '2-3 days',
    highlighted: true,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'poson-poya-galle',
    category: DiscoverCategory.EVENT,
    title: 'Poson Poya Celebrations',
    subtitle: 'Arrival of Buddhism',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1775503448/piyoway/people/male-portrait-3.jpg',
    shortDescription: 'Celebrate the introduction of Buddhism to Sri Lanka during Poson full moon.',
    longDescription: 'Poson commemorates the introduction of Buddhism to Sri Lanka in 236 BC. Temples in Galle hold special services, processions with traditional dancers and drummers parade through streets, and devotees dressed in white visit sacred sites. A deeply spiritual experience.',
    highlights: ['Temple processions', 'Traditional dancers', 'White-clad devotees', 'Special ceremonies'],
    tips: ['Wear white or modest clothing', 'Remove shoes at temples', 'Be respectful during ceremonies'],
    location: 'Temples throughout Galle',
    bestTime: 'Full Moon in June',
    tags: ['festival', 'religious', 'cultural', 'tradition'],
    dateLabel: 'June Full Moon',
    monthLabel: 'June',
    regionLabel: 'Galle',
    district: 'Galle',
    price: 'Free',
    rating: 4.6,
    duration: '1 day',
    highlighted: false,
    status: PublishStatus.PUBLISHED,
  },
  {
    slug: 'surf-season-opening',
    category: DiscoverCategory.EVENT,
    title: 'South Coast Surf Season',
    subtitle: 'Best Waves of the Year',
    image: 'https://res.cloudinary.com/dfpz2s0rk/image/upload/v1773076947/piyoway/pois/ahangama-surf.jpg',
    shortDescription: 'The southern surf season brings perfect waves to Weligama, Ahangama, and Mirissa.',
    longDescription: 'From November to April, the southern coast comes alive with perfect surfing conditions. Beginners can learn in the gentle waves of Weligama Bay, while experienced surfers tackle the reef breaks of Ahangama and Mirissa. Surf schools and board rentals are plentiful.',
    highlights: ['Perfect wave conditions', 'Beginner-friendly spots', 'Pro surf breaks', 'Surf camps'],
    tips: ['Book lessons in advance during peak season', 'Bring reef-safe sunscreen', 'Respect the lineup'],
    location: 'Southern Coast',
    bestTime: 'November to April',
    tags: ['surfing', 'sports', 'seasonal', 'adventure'],
    dateLabel: 'Nov - Apr',
    monthLabel: 'November-April',
    regionLabel: 'Galle',
    lat: 5.9700,
    lng: 80.3647,
    district: 'Galle',
    price: '$15-40 (lessons)',
    rating: 4.7,
    duration: 'Season-long',
    highlighted: false,
    status: PublishStatus.PUBLISHED,
  },
];

export async function seedDiscoverItems(prisma: PrismaClient): Promise<void> {
  console.log('==> Seeding DiscoverItems...');

  // Get the Galle region for linking
  const galleRegion = await prisma.region.findFirst({
    where: { slug: 'galle' },
  });

  let created = 0;
  let updated = 0;

  for (const item of discoverItemSeeds) {
    const data = {
      slug: item.slug,
      category: item.category,
      title: item.title,
      subtitle: item.subtitle || null,
      image: item.image,
      shortDescription: item.shortDescription,
      longDescription: item.longDescription,
      highlights: item.highlights || [],
      tips: item.tips || [],
      location: item.location || null,
      bestTime: item.bestTime || null,
      tags: item.tags || [],
      spiceLevel: item.spiceLevel || null,
      regionLabel: item.regionLabel || null,
      dateLabel: item.dateLabel || null,
      monthLabel: item.monthLabel || null,
      lat: item.lat || null,
      lng: item.lng || null,
      district: item.district || null,
      price: item.price || null,
      rating: item.rating || null,
      duration: item.duration || null,
      highlighted: item.highlighted ?? false,
      status: item.status ?? PublishStatus.PUBLISHED,
      regionId: galleRegion?.id || null,
    };

    const existing = await prisma.discoverItem.findUnique({
      where: { slug: item.slug },
    });

    if (existing) {
      await prisma.discoverItem.update({
        where: { slug: item.slug },
        data,
      });
      updated++;
    } else {
      await prisma.discoverItem.create({ data });
      created++;
    }
  }

  console.log(`    DiscoverItems: Created ${created}, Updated ${updated}`);
}
