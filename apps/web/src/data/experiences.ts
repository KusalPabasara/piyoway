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
        name: 'The Pekoe Trail',
        location: 'Central Highlands',
        image: '/images/experiences/pekoe-trail.jpg',
        description: 'A 300km walking trail through tea plantations and hill country villages.'
    },
    {
        id: '2',
        name: 'Train to Ella',
        location: 'Kandy to Ella',
        image: '/images/experiences/train-to-ella.jpg',
        description: 'One of the most scenic train journeys in the world crossing the Nine Arch Bridge.'
    },
    {
        id: '3',
        name: 'Leopard Safari',
        location: 'Yala National Park',
        image: '/images/experiences/leopard-safari.jpg',
        description: 'Spot the elusive leopards and elephants in the wild.'
    }
];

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

export const EXPERIENCE_ITEMS: DiscoverItem[] = [
    {
        id: 'sigiriya',
        category: 'experience',
        title: 'Sigiriya: The Lion Rock',
        subtitle: 'The 8th Wonder of the World',
        image: '/images/home/Sigiriya.jpg',
        shortDescription: 'Climb the ancient rock fortress built by King Kasyapa, featuring frescoes, the Mirror Wall, and water gardens.',
        longDescription: 'Rising 200 meters from the jungle, Sigiriya is an ancient rock fortress and palace built by King Kasyapa in the 5th century. It is an engineering marvel with functioning hydraulic systems. The climb takes you past the famous "Mirror Wall" (ancient graffiti) and the beautiful frescoes of the "Cloud Maidens" before reaching the lion paw entrance at the summit.',
        tips: ['Best time: 7 AM or 3:30 PM to avoid heat', 'Wear gripping shoes', 'Watch out for cheeky monkeys'],
        location: 'Dambulla / Sigiriya',
        bestTime: 'Jan - April',
        tags: ['Adventure', 'History', 'UNESCO'],
        coordinates: { lat: 7.9570, lng: 80.7603 },
        district: 'Matale District'
    },
    {
        id: 'train-ella',
        category: 'experience',
        title: 'Kandy to Ella Train',
        subtitle: 'The Most Beautiful Journey',
        image: '/images/experiences/train-to-ella.jpg',
        shortDescription: 'A 7-hour scenic ride through misty tea plantations, pine forests, and waterfalls.',
        longDescription: 'Often cited as the most beautiful train ride in the world, this journey takes you through the heart of Sri Lanka\'s hill country. The blue train winds through emerald tea estates, crosses the Nine Arch Bridge, and passes through clouds. The open doors allow you to feel the cool mountain breeze and buy spicy "wade" snacks from hopping vendors.',
        tips: ['Book reserved seats 30 days ahead', 'Sit on the RIGHT side for Kandy-Nuwara Eliya leg', 'Sit on the LEFT for Nuwara Eliya-Ella leg'],
        location: 'Central Highlands',
        tags: ['Scenic', 'Transport', 'Iconic'],
        coordinates: { lat: 6.8781, lng: 81.0500 },
        district: 'Badulla District'
    },
    {
        id: 'whale-watching',
        category: 'experience',
        title: 'Mirissa Whale Watching',
        subtitle: 'Giants of the Ocean',
        image: 'https://images.unsplash.com/photo-1568430462989-44163eb1752f?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'Spot the majestic Blue Whale, the largest animal on Earth, off the southern coast.',
        longDescription: 'Mirissa is one of the world\'s best spots to see Blue Whales, Sperm Whales, and Spinner Dolphins. The continental shelf drops deep close to the shore, bringing these giants near the coast during their migration. Ethical tours adhere to speed limits and distance guidelines to protect the marine life.',
        tips: ['Best Season: Nov - April', 'Take seasickness pills 1hr before', 'Choose an ethical operator (e.g., Raja & the Whales)'],
        location: 'Mirissa (South Coast)',
        bestTime: 'Nov - April',
        tags: ['Wildlife', 'Ocean', 'Nature'],
        coordinates: { lat: 5.9482, lng: 80.4716 },
        district: 'Matara District'
    },
    {
        id: 'yala-safari',
        category: 'experience',
        title: 'Yala Leopard Safari',
        subtitle: 'In Search of the Spotted Prince',
        image: 'https://images.unsplash.com/photo-1625516599786-2c5545d61413?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'Explore the highest density of leopards in the world in a rugged scrubland adventure.',
        longDescription: 'Yala National Park is famous for its Sri Lankan Leopards (Panthera pardus kotiya). Unlike in Africa, leopards here are the apex predators and are less shy. The park also hosts elephants, sloth bears, and crocodiles. Block 1 is popular, but Blocks 5 and 6 offer quieter sightings.',
        tips: ['Best time: Feb - July (Dry season)', 'Book a full-day safari for best odds', 'Wear dust protection'],
        location: 'Yala National Park',
        bestTime: 'Feb - July',
        tags: ['Wildlife', 'Adventure', 'Safari'],
        coordinates: { lat: 6.3667, lng: 81.5333 },
        district: 'Hambantota District'
    }
];
