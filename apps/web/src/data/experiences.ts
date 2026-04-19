import { DiscoverItem } from './types';

/**
 * EXPERIENCES DATA
 * ------------------------------------------------
 * This file contains curated experiences and specific activities.
 * 
 * SECTIONS:
 * 1. FEATURED_EXPERIENCES: Top-level highlights (Home Page).
 * 2. UNIQUE_EXPERIENCES: Special activities (Home "Unique" section).
 * 3. EXPERIENCE_ITEMS: General experiences navigable in Explore.
 * 
 * IMAGE LOCATION:
 * - /public/images/experiences/
 * 
 * KEY FIELDS:
 * - 'id': Unique identifier.
 * - 'image': Path to image in public folder.
 */

export const FEATURED_EXPERIENCES = [
    {
        id: '1',
        slug: 'pekoe-trail',
        name: 'The Pekoe Trail',
        location: 'Central Highlands',
        image: '/images/experiences/proketail.webp',
        description: 'A 300km walking trail through tea plantations and hill country villages.'
    },
    {
        id: '2',
        slug: 'train-to-ella',
        name: 'Train to Ella',
        location: 'Kandy to Ella',
        image: '/images/experiences/train.webp',
        description: 'One of the most scenic train journeys in the world crossing the Nine Arch Bridge.'
    },
    {
        id: '3',
        slug: 'stilt-fishing',
        name: 'Stilt Fishing',
        location: 'Weligama & Koggala Coast',
        image: '/images/experiences/stilt_fishing.webp',
        description: 'Watch fishermen perched on wooden poles rising from the Indian Ocean, a centuries-old technique unique to southern Sri Lanka.'
    }
];

export const UNIQUE_EXPERIENCES = [
    {
        id: 'stilt-fishing',
        name: 'Stilt Fishing',
        tagline: 'An ancient fishing tradition found nowhere else on earth',
        image: '/images/experiences/stilt_fishing.webp',
        location: 'Weligama & Koggala Coast',
        description: 'Watch fishermen perched on wooden poles rising from the Indian Ocean, a centuries-old technique unique to southern Sri Lanka.',
    },
    {
        id: 'ceylon-tea',
        name: 'Ceylon Tea Trails',
        tagline: 'Walk through the world\'s finest tea gardens',
        image: '/images/experiences/tea_trails.webp',
        location: 'Central Highlands — Nuwara Eliya',
        description: 'Tour a working tea estate, hand-pick leaves with Tamil pickers, and taste the freshest cup of Ceylon tea at its origin.',
    },
    {
        id: 'ayurveda',
        name: 'Traditional Ayurveda',
        tagline: '3,000 years of natural healing wisdom',
        image: '/images/experiences/Traditional_Ayurveda.webp',
        location: 'Bentota & Beruwala',
        description: 'Immerse yourself in authentic Ayurvedic treatments — herbal baths, oil massages, and wellness retreats refined over millennia.',
    },
    {
        id: 'tuktuk-safari',
        name: 'Tuk-Tuk Adventure',
        tagline: 'See the island the way locals do',
        image: '/images/experiences/Tuktuk_safari.webp',
        location: 'Colombo & Countryside',
        description: 'Rent a colorful three-wheeler and navigate bustling Colombo streets or wind through rural villages with the wind in your hair.',
    },
    {
        id: 'gem-mining',
        name: 'Sapphire & Gem Mining',
        tagline: 'The island of gems — Ratnapura awaits',
        image: '/images/experiences/Blue_sapphire.webp',
        location: 'Ratnapura — City of Gems',
        description: 'Visit traditional gem mines, watch artisans cut blue sapphires, and learn about Sri Lanka\'s 2,000-year gemstone legacy.',
    },
    {
        id: 'cooking-class',
        name: 'Sri Lankan Cooking Class',
        tagline: 'Master the art of spice and fire',
        image: '/images/experiences/Cooking_class.webp',
        location: 'Galle, Kandy, Ella',
        description: 'Learn to prepare authentic rice & curry, hoppers, and coconut sambol in a village kitchen with local cooks as your guide.',
    },
];

// Base manual items
const BASE_EXPERIENCE_ITEMS: DiscoverItem[] = [
    // Sigiriya removed (exists in attractions.ts)
    // Train to Ella removed (exists in attractions.ts)
    {
        id: 'whale-watching',
        category: 'experience',
        title: 'Mirissa Whale Watching',
        subtitle: 'Giants of the Ocean',
        image: '/images/experiences/Whale_watching.webp',
        shortDescription: 'Spot the majestic Blue Whale, the largest animal on Earth, off the southern coast.',
        longDescription: 'Mirissa is one of the world\'s best spots to see Blue Whales, Sperm Whales, and Spinner Dolphins. The continental shelf drops deep close to the shore, bringing these giants near the coast during their migration. Ethical tours adhere to speed limits and distance guidelines to protect the marine life.',
        tips: ['Best Season: Nov - April', 'Take seasickness pills 1hr before', 'Choose an ethical operator (e.g., Raja & the Whales)'],
        location: 'Mirissa (South Coast)',
        bestTime: 'Nov - April',
        tags: ['Wildlife', 'Ocean', 'Nature'],
        coordinates: { lat: 5.9482, lng: 80.4716 },
        district: 'Matara District'
    },
    // Yala Safari removed (exists in attractions.ts)
];

/**
 * AGGREGATE EXPORT
 * ------------------------------------------------
 * Merges all experience sources into a single list for the Discover page.
 */
export const EXPERIENCE_ITEMS: DiscoverItem[] = [
    // Base manual items (Sigiriya, Train, etc.)
    ...BASE_EXPERIENCE_ITEMS,
    // Map Featured items
    ...FEATURED_EXPERIENCES
        .map(f => ({
            id: `featured-${f.id}`,
            category: 'experience' as const,
            title: f.name,
            subtitle: f.location,
            image: f.image,
            shortDescription: f.description,
            longDescription: f.description,
            location: f.location,
            tags: ['Featured', 'Must Do'],
            highlighted: true
        })),
    // Map Unique items
    ...UNIQUE_EXPERIENCES.map(u => ({
        id: u.id,
        category: 'experience' as const,
        title: u.name,
        subtitle: u.tagline,
        image: u.image,
        shortDescription: u.description,
        longDescription: u.description,
        location: u.location,
        tags: ['Unique', 'Culture'],
    }))
].slice(0, 4); // Limit to top 4 experiences as requested
