export const CATEGORIES = [
  { id: 'beaches', name: 'Beaches', icon: 'Umbrella' },
  { id: 'heritage', name: 'Heritage', icon: 'History' },
  { id: 'food', name: 'Food', icon: 'Utensils' },
  { id: 'nature', name: 'Nature', icon: 'Leaf' },
];

export const SEASONAL_HIGHLIGHTS = [
  {
    id: '1',
    name: 'South & West Coast Beach Season',
    months: 'Dec – March',
    image: '/images/highlights/south-west-beach-season.jpg',
    description: 'The golden period for sun-seekers and surfers on the southern coast.'
  },
  {
    id: '2',
    name: 'Whale Watching in Mirissa',
    months: 'Dec – April',
    image: '/images/highlights/whale-watching-mirissa.jpg',
    description: 'Top marine life experience: Witness blue whales in their natural habitat.'
  },
  {
    id: '3',
    name: 'Cultural Triangle Dry Season',
    months: 'Dec – April',
    image: '/images/highlights/cultural-triangle-dry-season.jpg',
    description: 'Perfect weather for exploring Sigiriya, Dambulla, and Polonnaruwa.'
  },
  {
    id: '4',
    name: 'East Coast Surf Season',
    months: 'May – Sept',
    image: '/images/highlights/east-coast-surf-season.jpg',
    description: 'World-class surfing conditions in Trincomalee and Arugam Bay.'
  }
];

export const FEATURED_EXPERIENCES = [
  {
    id: '1',
    name: 'The Pekoe Trail',
    location: 'Central Highlands',
    image: '/images/featured/pekoe-trail.jpg',
    description: 'A 300km walking trail through tea plantations and hill country villages.'
  },
  {
    id: '2',
    name: 'Train to Ella',
    location: 'Kandy to Ella',
    image: '/images/featured/train-to-ella.jpg',
    description: 'One of the most scenic train journeys in the world crossing the Nine Arch Bridge.'
  },
  {
    id: '3',
    name: 'Leopard Safari',
    location: 'Yala National Park',
    image: '/images/featured/leopard-safari.jpg',
    description: 'Spot the elusive leopards and elephants in the wild.'
  }
];

export const REGIONS = [
  {
    id: 'south',
    name: 'Southern Coast',
    subRegions: ['Galle', 'Mirissa', 'Unawatuna', 'Weligama', 'Hikkaduwa'],
    image: '/images/regions/southern-coast.jpg',
    coords: { x: 45, y: 85 }
  },
  {
    id: 'triangle',
    name: 'Cultural Triangle',
    subRegions: ['Sigiriya', 'Dambulla', 'Polonnaruwa', 'Anuradhapura'],
    image: '/images/regions/cultural-triangle.jpg',
    coords: { x: 55, y: 40 }
  },
  {
    id: 'hills',
    name: 'Hill Country',
    subRegions: ['Kandy', 'Nuwara Eliya', 'Ella'],
    image: '/images/regions/hill-country.jpg',
    coords: { x: 55, y: 60 }
  },
  {
    id: 'east',
    name: 'East Coast',
    subRegions: ['Trincomalee', 'Arugam Bay', 'Passikudah'],
    image: '/images/regions/east-coast.jpg',
    coords: { x: 75, y: 45 }
  },
  {
    id: 'wildlife',
    name: 'Wildlife Parks',
    subRegions: ['Yala', 'Udawalawe', 'Wilpattu'],
    image: '/images/regions/wildlife-parks.jpg',
    coords: { x: 65, y: 75 }
  },
  {
    id: 'urban',
    name: 'Capital & Urban',
    subRegions: ['Colombo', 'Negombo'],
    image: '/images/regions/capital-urban.jpg',
    coords: { x: 30, y: 65 }
  },
];

export const POIS = [
  {
    id: 'galle-fort',
    name: 'Galle Fort',
    region: 'Southern Coast',
    category: 'heritage',
    image: '/images/pois/galle-fort.jpg',
    bestTime: 'Dec - April',
    duration: '3-4 Hours',
    price: 'Free',
    rating: 4.8,
    tags: ['Historic', 'Walkable', 'Dutch Colonial'],
    description: 'A UNESCO World Heritage site, the Galle Fort is a living museum of colonial history, vibrant streets, and stunning ocean views.',
    whatToCarry: ['Sunscreen', 'Comfortable shoes', 'Camera'],
    safety: 'Watch out for unofficial guides offering "free" tours.',
    scams: 'Overpriced tuk-tuks outside the main gate.',
    hotels: [
      { name: 'Amangalla', price: '$$$$', rating: 5.0, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
      { name: 'Galle Fort Hotel', price: '$$$', rating: 4.8, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4df85b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
    ],
    restaurants: [
      { name: 'Fort Bazaar', cuisine: 'International', rating: 4.7 },
      { name: 'Pedlar’s Inn', cuisine: 'Italian/Local', rating: 4.5 }
    ]
  },
  {
    id: 'sigiriya',
    name: 'Sigiriya Lion Rock',
    region: 'Cultural Triangle',
    category: 'heritage',
    image: '/images/pois/sigiriya.jpg',
    bestTime: 'Jan - April',
    duration: '2-3 Hours',
    price: '$30',
    rating: 4.9,
    tags: ['Adventure', 'Ancient', 'UNESCO'],
    description: 'Climb the massive rock fortress built by King Kasyapa in the 5th century, featuring the famous Lion Gate and ancient frescoes.',
    hotels: [
      { name: 'Jetwing Vil Uyana', price: '$$$$', rating: 4.9, image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
      { name: 'Aliya Resort', price: '$$$', rating: 4.6, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
    ]
  },
  {
    id: 'yala-park',
    name: 'Yala National Park',
    region: 'Wildlife Parks',
    category: 'nature',
    image: '/images/pois/yala-park.jpg',
    bestTime: 'Feb - June',
    duration: 'Full Day',
    price: '$$',
    rating: 4.7,
    tags: ['Leopards', 'Safari', 'Birds'],
    description: 'The premier destination for wildlife in Sri Lanka, boasting the highest density of leopards in the world.',
    hotels: [
      { name: 'Wild Coast Tented Lodge', price: '$$$$', rating: 5.0, image: 'https://images.unsplash.com/photo-1469796466635-455ede028924?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
      { name: 'Cinnamon Wild', price: '$$$', rating: 4.7, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
    ]
  },
  {
    id: 'ella-train',
    name: 'Tea Hill Train Journey',
    region: 'Hill Country',
    category: 'nature',
    image: '/images/pois/ell-train.jpg',
    bestTime: 'Jan - May',
    duration: '7 Hours',
    price: '$',
    rating: 4.9,
    tags: ['Scenic', 'Must-Do', 'Iconic'],
    description: 'The train journey from Kandy to Ella is often cited as the most beautiful in the world, passing through emerald-green tea plantations.',
    hotels: [
      { name: '98 Acres Resort', price: '$$$$', rating: 4.9, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
      { name: 'Hide Ella Hotel', price: '$$', rating: 4.5, image: 'https://images.unsplash.com/photo-1563911146282-7051dde71ce0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
    ]
  }
];

export const GUIDES = [
  {
    id: 'guide-1',
    name: 'Anura Kumara',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=crop&h=400&w=400&q=80',
    languages: ['English', 'Sinhala', 'German'],
    specialization: 'Heritage',
    experience: '12 Years',
    rating: 4.9,
    price: '$30 / day'
  },
  {
    id: 'guide-2',
    name: 'Dilini Perera',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=crop&h=400&w=400&q=80',
    languages: ['English', 'Sinhala', 'French'],
    specialization: 'Safari',
    experience: '5 Years',
    rating: 4.7,
    price: '$25 / day'
  }
];

export const QUICK_ROUTES = [
  { id: 'south-4', name: 'South Coast 4 Days', days: 4, interests: ['Beaches', 'Food'] },
  { id: 'cultural-explorer', name: 'Cultural Triangle Explorer', days: 5, interests: ['Heritage', 'Ancient'] },
  { id: 'wildlife-beach', name: 'Wildlife + Beaches Combo', days: 6, interests: ['Nature', 'Beaches'] },
  { id: 'hill-tea', name: 'Hill Country & Tea Escape', days: 3, interests: ['Scenic', 'Cool Climate'] },
];

// ─── HERO SLIDES ──────────────────────────────────────────────
export const HERO_SLIDES = [
  {
    id: 'hero-sigiriya',
    title: 'Discover the Wonder of Asia',
    subtitle: 'Ancient kingdoms, golden beaches, and misty highlands — Sri Lanka awaits.',
    cta: 'Plan Your Journey',
    ctaLink: '/planner',
    image: '/images/hero/Sigiriya.jpg',
    alt: 'Sigiriya Lion Rock fortress at sunrise',
  },
  {
    id: 'hero-train',
    title: 'The World\'s Most Scenic Rail Journey',
    subtitle: 'Wind through emerald tea plantations on the iconic Kandy-to-Ella train.',
    cta: 'Explore Hill Country',
    ctaLink: '/explore?region=hills',
    image: '/images/hero/train.avif',
    alt: 'Blue train crossing Nine Arch Bridge in Ella',
  },
  {
    id: 'hero-beach',
    title: 'Sun-Kissed Shores & Turquoise Waters',
    subtitle: 'From the golden sands of Unawatuna to the surf breaks of Arugam Bay.',
    cta: 'Find Your Beach',
    ctaLink: '/explore?category=beaches',
    image: '/images/hero/beach.avif',
    alt: 'Tropical beach in southern Sri Lanka',
  },
  {
    id: 'hero-temple',
    title: 'A Living Buddhist Heritage',
    subtitle: 'Walk through 2,500 years of spiritual history at ancient temples and dagobas.',
    cta: 'Explore Heritage',
    ctaLink: '/explore?category=heritage',
    image: '/images/hero/temple.jpg',
    alt: 'Buddhist temple in Kandy Sri Lanka',
  },
  {
    id: 'hero-wildlife',
    title: 'Where Leopards Roam Free',
    subtitle: 'The highest leopard density on Earth — witness it at Yala National Park.',
    cta: 'Safari Adventures',
    ctaLink: '/explore?category=nature',
    image: '/images/hero/Elephants.jpg',
    alt: 'Elephant at Yala National Park',
  },
];

// ─── CULTURAL EVENTS & FESTIVALS ─────────────────────────────
export const CULTURAL_EVENTS = [
  {
    id: 'vesak',
    name: 'Vesak Full Moon Poya',
    month: 'May',
    date: 'May Full Moon',
    location: 'Island-wide',
    image: 'https://images.unsplash.com/photo-1590123793-0fdb8b9f4a07?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description: 'The most sacred Buddhist festival celebrating the birth, enlightenment, and passing of Lord Buddha. Streets come alive with illuminated pandals, lanterns, and free food stalls (dansalas).',
    highlights: ['Colombo Vesak Zone', 'Gangaramaya Temple', 'Nationwide Dansalas'],
  },
  {
    id: 'perahera',
    name: 'Kandy Esala Perahera',
    month: 'July/August',
    date: 'Jul — Aug (10 nights)',
    location: 'Kandy',
    image: 'https://images.unsplash.com/photo-1625128223410-ed5ca8e10210?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description: 'Asia\'s grandest Buddhist pageant — over 100 caparisoned elephants, Kandyan dancers, fire-spinners, and whip-crackers parade through the streets of Kandy under moonlight.',
    highlights: ['Sacred Tooth Relic', 'Temple Elephants', 'Kandyan Dance'],
  },
  {
    id: 'sinhala-new-year',
    name: 'Sinhala & Tamil New Year',
    month: 'April',
    date: 'April 13–14',
    location: 'Island-wide',
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description: 'The dawn of the traditional new year — marked by rituals, family gatherings, traditional games (avurudu kreeda), oil baths, and tables laden with kavum, kokis, and kiribath.',
    highlights: ['Traditional Games', 'Kavum & Kokis', 'Community Celebrations'],
  },
  {
    id: 'poson',
    name: 'Poson Full Moon Poya',
    month: 'June',
    date: 'June Full Moon',
    location: 'Anuradhapura & Mihintale',
    image: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description: 'Commemorates the arrival of Buddhism to Sri Lanka. Pilgrims climb the sacred Mihintale rock, illuminated by thousands of lanterns and oil lamps.',
    highlights: ['Mihintale Pilgrimage', 'Ancient City Lights', 'Meditation Retreats'],
  },
  {
    id: 'nallur',
    name: 'Nallur Festival',
    month: 'August',
    date: 'Aug (25 days)',
    location: 'Jaffna',
    image: 'https://images.unsplash.com/photo-1544070078-a212eda27b49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description: 'A spectacular 25-day Hindu festival at Nallur Kandaswamy Kovil in Jaffna, featuring elaborate chariot processions, kavadi dancers, and fire-walking ceremonies.',
    highlights: ['Chariot Procession', 'Kavadi Dance', 'Fire Walking'],
  },
  {
    id: 'deepavali',
    name: 'Deepavali — Festival of Lights',
    month: 'October/November',
    date: 'Oct — Nov',
    location: 'Island-wide',
    image: 'https://images.unsplash.com/photo-1574265935812-27e8c11a6a61?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    description: 'The Hindu festival of lights transforms homes and temples with oil lamps, rangoli, firecrackers, and festive sweets. Best experienced in Colombo\'s Pettah and Jaffna.',
    highlights: ['Oil Lamp Displays', 'Temple Celebrations', 'Traditional Sweets'],
  },
];

// ─── UNIQUE "ONLY IN SRI LANKA" EXPERIENCES ───────────────────
export const UNIQUE_EXPERIENCES = [
  {
    id: 'stilt-fishing',
    name: 'Stilt Fishing',
    tagline: 'An ancient fishing tradition found nowhere else on earth',
    image: 'https://images.unsplash.com/photo-1560060141-72901682a833?auto=format&fit=crop&q=80',
    location: 'Weligama & Koggala Coast',
    description: 'Watch fishermen perched on wooden poles rising from the Indian Ocean, a centuries-old technique unique to southern Sri Lanka.',
  },
  {
    id: 'ceylon-tea',
    name: 'Ceylon Tea Trails',
    tagline: 'Walk through the world\'s finest tea gardens',
    image: 'https://images.unsplash.com/photo-1544451822-38e32b887c08?auto=format&fit=crop&q=80',
    location: 'Central Highlands — Nuwara Eliya',
    description: 'Tour a working tea estate, hand-pick leaves with Tamil pickers, and taste the freshest cup of Ceylon tea at its origin.',
  },
  {
    id: 'ayurveda',
    name: 'Traditional Ayurveda',
    tagline: '3,000 years of natural healing wisdom',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    location: 'Bentota & Beruwala',
    description: 'Immerse yourself in authentic Ayurvedic treatments — herbal baths, oil massages, and wellness retreats refined over millennia.',
  },
  {
    id: 'tuktuk-safari',
    name: 'Tuk-Tuk Adventure',
    tagline: 'See the island the way locals do',
    image: 'https://images.unsplash.com/photo-1582208037628-8686d11f71df?auto=format&fit=crop&q=80',
    location: 'Colombo & Countryside',
    description: 'Rent a colorful three-wheeler and navigate bustling Colombo streets or wind through rural villages with the wind in your hair.',
  },
  {
    id: 'gem-mining',
    name: 'Sapphire & Gem Mining',
    tagline: 'The island of gems — Ratnapura awaits',
    image: 'https://images.unsplash.com/photo-1615655114865-4cc16e6ae00a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    location: 'Ratnapura — City of Gems',
    description: 'Visit traditional gem mines, watch artisans cut blue sapphires, and learn about Sri Lanka\'s 2,000-year gemstone legacy.',
  },
  {
    id: 'cooking-class',
    name: 'Sri Lankan Cooking Class',
    tagline: 'Master the art of spice and fire',
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
    location: 'Galle, Kandy, Ella',
    description: 'Learn to prepare authentic rice & curry, hoppers, and coconut sambol in a village kitchen with local cooks as your guide.',
  },
];

// ─── SRI LANKAN CUISINE ───────────────────────────────────────
export const SRI_LANKAN_CUISINE = [
  {
    id: 'hoppers',
    name: 'Hoppers (Appa)',
    image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600',
    description: 'Bowl-shaped fermented rice flour pancakes — crispy edges, soft center, often served with an egg nestled inside.',
    region: 'Island-wide',
    spiceLevel: 'Mild',
  },
  {
    id: 'kottu',
    name: 'Kottu Roti',
    image: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600',
    description: 'Chopped flatbread stir-fried with vegetables, egg, and spices on a hot griddle — listen for the rhythmic clanging of the kottu maker.',
    region: 'Island-wide',
    spiceLevel: 'Medium-Hot',
  },
  {
    id: 'crab-curry',
    name: 'Jaffna Crab Curry',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600',
    description: 'Fiery and fragrant crab curry cooked in roasted spices, coconut milk, and tamarind — a Jaffna masterpiece.',
    region: 'Northern Province',
    spiceLevel: 'Hot',
  },
  {
    id: 'rice-curry',
    name: 'Rice & Curry',
    image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600',
    description: 'The quintessential Sri Lankan meal — a plate of steamed rice surrounded by up to 8 different curries, sambols, and pickles.',
    region: 'Island-wide',
    spiceLevel: 'Varies',
  },
  {
    id: 'wood-apple',
    name: 'Wood Apple Juice',
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600',
    description: 'A uniquely Sri Lankan drink — the hard-shelled wood apple is cracked open and blended with jaggery and water into a tangy, refreshing juice.',
    region: 'Island-wide',
    spiceLevel: 'None',
  },
  {
    id: 'lamprais',
    name: 'Lamprais',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600',
    description: 'A Dutch-Burgher legacy — rice, meats, sambol, and prawn paste baked together in a banana leaf parcel. A Sri Lankan Sunday special.',
    region: 'Colombo & Western',
    spiceLevel: 'Medium',
  },
];

// ─── TRAVEL ESSENTIALS ────────────────────────────────────────
export const TRAVEL_ESSENTIALS = [
  {
    id: 'visa',
    title: 'Visa & Entry',
    icon: 'FileText',
    summary: 'Most nationals can apply for an ETA (Electronic Travel Authorization) online before arrival. Valid passport with 6+ months required.',
    details: ['ETA costs ~$50 USD', '30-day tourist visa standard', 'Extendable at Dept. of Immigration'],
  },
  {
    id: 'currency',
    title: 'Currency & Payments',
    icon: 'Banknote',
    summary: 'Sri Lankan Rupee (LKR). ATMs widely available. Major hotels and restaurants accept cards; carry cash for local markets and tuk-tuks.',
    details: ['1 USD ≈ 320 LKR (approx.)', 'ATMs in all major towns', 'Cash preferred for street food'],
  },
  {
    id: 'best-time',
    title: 'Best Time to Visit',
    icon: 'Sun',
    summary: 'Sri Lanka is a year-round destination thanks to two monsoon seasons. The south/west is best Dec–March; east coast May–September.',
    details: ['South & West: Dec – Mar', 'East Coast: May – Sep', 'Cultural Triangle: Jan – Apr'],
  },
  {
    id: 'transport',
    title: 'Getting Around',
    icon: 'Train',
    summary: 'Scenic railways, air-conditioned buses, tuk-tuks, and ride-hailing apps (PickMe). Renting a car with driver is popular and affordable.',
    details: ['Train: book 1st class in advance', 'Tuk-tuk: negotiate price first', 'PickMe app for rides'],
  },
  {
    id: 'safety',
    title: 'Safety Tips',
    icon: 'ShieldCheck',
    summary: 'Sri Lanka is generally very safe for tourists. Be aware of common scams, swim at lifeguarded beaches, and respect religious sites.',
    details: ['Cover shoulders at temples', 'Drink bottled water', 'Avoid unlicensed tour guides'],
  },
  {
    id: 'connectivity',
    title: 'SIM & WiFi',
    icon: 'Wifi',
    summary: 'Buy a tourist SIM at the airport (Dialog, Mobitel, or Airtel). 4G coverage is good across the island. Most hotels offer free WiFi.',
    details: ['Tourist SIM: ~$5 with data', '4G covers 90%+ of island', 'Airport counter available 24/7'],
  },
];

// ─── TESTIMONIALS ─────────────────────────────────────────────
export const TESTIMONIALS = [
  {
    id: 't1',
    name: 'Emma Richardson',
    country: 'United Kingdom',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?crop=entropy&cs=tinysrgb&fit=crop&w=120&h=120&q=80',
    quote: 'Sri Lanka exceeded every expectation. The people are incredibly warm, the food is extraordinary, and Sigiriya at sunrise was the highlight of my life.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Marco Bianchi',
    country: 'Italy',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=crop&w=120&h=120&q=80',
    quote: 'The train from Kandy to Ella is pure magic. Green hills, waterfalls, tea pickers waving — it felt like a movie. I\'m already planning my return.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Yuki Tanaka',
    country: 'Japan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=tinysrgb&fit=crop&w=120&h=120&q=80',
    quote: 'I came for the temples and stayed for the curries. Every meal was an adventure. The Ayurveda spa in Bentota was deeply restorative.',
    rating: 5,
  },
  {
    id: 't4',
    name: 'Sarah Mitchell',
    country: 'Australia',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?crop=entropy&cs=tinysrgb&fit=crop&w=120&h=120&q=80',
    quote: 'From whale watching in Mirissa to leopard spotting in Yala — the wildlife here is world-class. Piyoway made planning so easy!',
    rating: 5,
  },
  {
    id: 't5',
    name: 'David Chen',
    country: 'Canada',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=crop&w=120&h=120&q=80',
    quote: 'The Galle Fort sunset walk, fresh king coconut on the beach, and the friendliest locals — this tiny island packs an incredible punch.',
    rating: 4,
  },
];

// ─── KEY STATS ────────────────────────────────────────────────
export const STATS = [
  { id: 'unesco', value: 8, label: 'UNESCO World Heritage Sites', icon: 'Landmark' },
  { id: 'coastline', value: 1340, suffix: 'km', label: 'Pristine Coastline', icon: 'Waves' },
  { id: 'waterfalls', value: 130, suffix: '+', label: 'Stunning Waterfalls', icon: 'Droplets' },
  { id: 'history', value: 2500, suffix: '+', label: 'Years of Rich History', icon: 'Clock' },
];

// ─── HUMAN CONNECTION (LOCALS) ──────────────────────────────
export const LOCALS = [
  {
    id: 'l1',
    name: 'Raja',
    role: 'Stilt Fisherman',
    location: 'Koggala',
    quote: 'The ocean gives what it wants. Patience is the only net you need.',
    image: 'https://images.unsplash.com/photo-1560060141-72901682a833?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'l2',
    name: 'Lakshmi',
    role: 'Tea Plucker',
    location: 'Nuwara Eliya',
    quote: 'Every two leaves and a bud has a story. This is the heart of our hills.',
    image: 'https://images.unsplash.com/photo-1544451822-38e32b887c08?auto=format&fit=crop&q=80&w=600', // Reusing tea image for now
  },
  {
    id: 'l3',
    name: 'Kamal',
    role: 'Temple Guardian',
    location: 'Kandy',
    quote: 'To guard the tooth relic is to guard the soul of our nation.',
    image: 'https://images.unsplash.com/photo-1590123793-0fdb8b9f4a07?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600', // Generic temple/monk vibe
  },
];

// ─── TRENDING EXPERIENCES ─────────────────────────────────────
export const TRENDING_EXPERIENCES = [
  {
    id: 't1',
    name: 'Hot Air Ballooning',
    location: 'Dambulla',
    category: 'Adventure',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1582234057635-f0932da1e84d?auto=format&fit=crop&q=80&w=600',
    tag: 'Trending Now'
  },
  {
    id: 't2',
    name: 'Surfing Lessons',
    location: 'Weligama',
    category: 'Water Sports',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1517482866657-3a17e0828552?auto=format&fit=crop&q=80&w=600',
    tag: 'Popular'
  },
  {
    id: 't3',
    name: 'Street Food Tour',
    location: 'Colombo',
    category: 'Food',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1601639017688-2cb2c9d64bef?auto=format&fit=crop&q=80&w=600',
    tag: 'Must Try'
  }
];
