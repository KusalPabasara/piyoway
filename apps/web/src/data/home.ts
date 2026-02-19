/**
 * HOME PAGE DATA
 * ------------------------------------------------
 * This file contains all the static content for the Home Page.
 * 
 * SECTIONS:
 * 1. HERO_SLIDES: Main slider at the top of the home page.
 *    - Images: /public/images/home/{filename}.jpg
 *    - Usage: components/home/Hero.tsx
 * 
 * 2. SEASONAL_HIGHLIGHTS: "Best Time to Visit" section.
 *    - Images: /public/images/home/{filename}.jpg
 *    - Usage: components/home/SeasonalHighlights.tsx
 * 
 * 3. TRAVEL_ESSENTIALS: "Good to Know" info cards.
 *    - Icons: Lucide-react icons
 *    - Usage: components/home/TravelEssentials.tsx
 * 
 * 4. TESTIMONIALS: User reviews.
 *    - Images: Unsplash URLs (avatars)
 *    - Usage: components/home/Testimonials.tsx
 * 
 * 5. STATS: "Why Visit Sri Lanka" numbers.
 *    - Usage: components/home/StatsBanner.tsx
 * 

 * 
 * 7. LOCALS: "Meet the Locals" section.
 *    - Images: Unsplash URLs
 *    - Usage: components/home/HumanConnection.tsx
 * 
 * UPDATE INSTRUCTIONS:
 * - To add a new slide/item, duplicate an object structure and update the ID.
 * - Ensure local images are placed in /public/images/home/
 */

export const HERO_SLIDES = [
    {
        id: 'hero-sigiriya',
        title: 'Discover the Wonder of Asia',
        subtitle: 'Ancient kingdoms, golden beaches, and misty highlands — Sri Lanka awaits.',
        cta: 'Plan Your Journey',
        ctaLink: '/planner',
        image: '/images/home/Sigiriya.jpg',
        alt: 'Sigiriya Lion Rock fortress at sunrise',
    },
    {
        id: 'hero-train',
        title: 'The World\'s Most Scenic Rail Journey',
        subtitle: 'Wind through emerald tea plantations on the iconic Kandy-to-Ella train.',
        cta: 'Explore Hill Country',
        ctaLink: '/explore?region=hills',
        image: '/images/home/train.avif',
        alt: 'Blue train crossing Nine Arch Bridge in Ella',
    },
    {
        id: 'hero-beach',
        title: 'Sun-Kissed Shores & Turquoise Waters',
        subtitle: 'From the golden sands of Unawatuna to the surf breaks of Arugam Bay.',
        cta: 'Find Your Beach',
        ctaLink: '/explore?category=beaches',
        image: '/images/home/beach.avif',
        alt: 'Tropical beach in southern Sri Lanka',
    },
    {
        id: 'hero-temple',
        title: 'A Living Buddhist Heritage',
        subtitle: 'Walk through 2,500 years of spiritual history at ancient temples and dagobas.',
        cta: 'Explore Heritage',
        ctaLink: '/explore?category=heritage',
        image: '/images/home/temple.jpg',
        alt: 'Buddhist temple in Kandy Sri Lanka',
    },
    {
        id: 'hero-wildlife',
        title: 'Where Leopards Roam Free',
        subtitle: 'The highest leopard density on Earth — witness it at Yala National Park.',
        cta: 'Safari Adventures',
        ctaLink: '/explore?category=nature',
        image: '/images/home/Elephants.jpg',
        alt: 'Elephant at Yala National Park',
    },
];

export const SEASONAL_HIGHLIGHTS = [
    {
        id: '1',
        name: 'South & West Coast Beach Season',
        months: 'Dec – March',
        image: '/images/home/south-west-beach-season.jpg',
        description: 'The golden period for sun-seekers and surfers on the southern coast.'
    },
    {
        id: '2',
        name: 'Whale Watching in Mirissa',
        months: 'Dec – April',
        image: '/images/home/whale-watching-mirissa.jpg',
        description: 'Top marine life experience: Witness blue whales in their natural habitat.'
    },
    {
        id: '3',
        name: 'Cultural Triangle Dry Season',
        months: 'Dec – April',
        image: '/images/home/cultural-triangle-dry-season.jpg',
        description: 'Perfect weather for exploring Sigiriya, Dambulla, and Polonnaruwa.'
    },
    {
        id: '4',
        name: 'East Coast Surf Season',
        months: 'May – Sept',
        image: '/images/home/east-coast-surf-season.jpg',
        description: 'World-class surfing conditions in Trincomalee and Arugam Bay.'
    }
];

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

export const STATS = [
    { id: 'unesco', value: 8, label: 'UNESCO World Heritage Sites', icon: 'Landmark' },
    { id: 'coastline', value: 1340, suffix: 'km', label: 'Pristine Coastline', icon: 'Waves' },
    { id: 'waterfalls', value: 130, suffix: '+', label: 'Stunning Waterfalls', icon: 'Droplets' },
    { id: 'history', value: 2500, suffix: '+', label: 'Years of Rich History', icon: 'Clock' },
];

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
