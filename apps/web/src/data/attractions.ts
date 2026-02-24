/**
 * ATTRACTIONS / POIS DATA
 * ------------------------------------------------
 * This file contains specific points of interest (Points of Interest).
 * 
 * USAGE:
 * - Explore Page: Main content grid (components/explore/*)
 * - Map: Markers on the interactive map.
 * - Detail Overlay: "Quick View" modal when clicking an item.
 * 
 * IMAGE LOCATION:
 * - /public/images/attractions/
 * 
 * HOW TO UPDATE:
 * - 'category': Must match one of the categories in categories.ts
 * - 'region': Must match a region name from regions.ts
 * - 'coordinates' (if added): Lat/Lng for map placement.
 */

import { DiscoverItem } from './types';

// Extend DiscoverItem to include POI-specific fields
interface PoiItem extends DiscoverItem {
    hotels?: { name: string; price: string; rating: number; image: string; }[];
    restaurants?: { name: string; cuisine: string; rating: number; }[];
    whatToCarry?: string[];
    safety?: string;
    scams?: string;
}

export const POIS: PoiItem[] = [
    {
        id: 'galle-fort',
        title: 'Galle Fort',
        region: 'Southern Coast',
        category: 'heritage',
        image: '/images/attractions/galleport.jpg',
        bestTime: 'Dec - April',
        duration: '3-4 Hours',
        price: 'Free',
        rating: 4.8,
        tags: ['Historic', 'Walkable', 'Dutch Colonial'],
        shortDescription: 'A UNESCO World Heritage site, the Galle Fort is a living museum of colonial history, vibrant streets, and stunning ocean views.',
        longDescription: 'A UNESCO World Heritage site, the Galle Fort is a living museum of colonial history, vibrant streets, and stunning ocean views. Explore the ramparts, visit the lighthouse, and wander through the cobblestone streets lined with cafes and boutiques.',
        coordinates: { lat: 6.0286, lng: 80.2168 },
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
        title: 'Sigiriya Lion Rock',
        region: 'Cultural Triangle',
        category: 'heritage',
        image: '/images/home/Sigiriya.jpg',
        bestTime: 'Jan - April',
        duration: '2-3 Hours',
        price: '$30',
        rating: 4.9,
        tags: ['Adventure', 'Ancient', 'UNESCO'],
        shortDescription: 'Climb the massive rock fortress built by King Kasyapa in the 5th century, featuring the famous Lion Gate and ancient frescoes.',
        longDescription: 'Climb the massive rock fortress built by King Kasyapa in the 5th century, featuring the famous Lion Gate and ancient frescoes. The site also includes the Water Gardens, the Mirror Wall, and the Museum.',
        coordinates: { lat: 7.9570, lng: 80.7603 },
        hotels: [
            { name: 'Jetwing Vil Uyana', price: '$$$$', rating: 4.9, image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
            { name: 'Aliya Resort', price: '$$$', rating: 4.6, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
        ]
    },
    {
        id: 'yala-park',
        title: 'Yala National Park',
        region: 'Wildlife Parks',
        category: 'nature',
        image: '/images/experiences/leopard-safari.jpg',
        bestTime: 'Feb - June',
        duration: 'Full Day',
        price: '$$',
        rating: 4.7,
        tags: ['Leopards', 'Safari', 'Birds'],
        shortDescription: 'The premier destination for wildlife in Sri Lanka, boasting the highest density of leopards in the world.',
        longDescription: 'The premier destination for wildlife in Sri Lanka, boasting the highest density of leopards in the world. Yala is also home to elephants, sloth bears, sambar deer, and a variety of bird species.',
        coordinates: { lat: 6.3798, lng: 81.5167 },
        hotels: [
            { name: 'Wild Coast Tented Lodge', price: '$$$$', rating: 5.0, image: 'https://images.unsplash.com/photo-1469796466635-455ede028924?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
            { name: 'Cinnamon Wild', price: '$$$', rating: 4.7, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
        ]
    },
    {
        id: 'ella-train',
        title: 'Tea Hill Train Journey',
        region: 'Hill Country',
        category: 'nature',
        image: '/images/experiences/train-to-ella.jpg',
        bestTime: 'Jan - May',
        duration: '7 Hours',
        price: '$',
        rating: 4.9,
        tags: ['Scenic', 'Must-Do', 'Iconic'],
        shortDescription: 'The train journey from Kandy to Ella is often cited as the most beautiful in the world, passing through emerald-green tea plantations.',
        longDescription: 'The train journey from Kandy to Ella is often cited as the most beautiful in the world, passing through emerald-green tea plantations. The route takes you over the Nine Arch Bridge and through misty mountains.',
        coordinates: { lat: 6.8667, lng: 81.0500 },
        hotels: [
            { name: '98 Acres Resort', price: '$$$$', rating: 4.9, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' },
            { name: 'Hide Ella Hotel', price: '$$', rating: 4.5, image: 'https://images.unsplash.com/photo-1563911146282-7051dde71ce0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
        ]
    },
    {
        id: 'galle-lighthouse',
        title: 'Galle Lighthouse',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'heritage',
        image: 'https://images.unsplash.com/photo-1550953613-2d17c7d42cfd?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Early Morning',
        duration: '1 Hour',
        price: 'Free',
        rating: 4.8,
        tags: ['Iconic', 'Photography', 'History'],
        shortDescription: 'Sri Lanka\'s oldest light station, standing guard over the Galle Fort ramparts and offering iconic views of the Indian Ocean.',
        longDescription: 'Sri Lanka\'s oldest light station, standing guard over the Galle Fort ramparts and offering iconic views of the Indian Ocean. It is a popular spot for photography and watching the sunset.',
        coordinates: { lat: 6.0256, lng: 80.2170 }
    },
    {
        id: 'maritime-museum',
        title: 'National Maritime Museum',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'heritage',
        image: 'https://images.unsplash.com/photo-1588506070656-78c2e64ca658?auto=format&fit=crop&q=80&w=800', // Generic museum/fort image
        bestTime: '9 AM - 4 PM',
        duration: '1-2 Hours',
        price: '$5',
        rating: 4.4,
        tags: ['Museum', 'History', 'Educational'],
        shortDescription: 'Located in a 1671 Dutch warehouse, showcasing artifacts from shipwrecks and the maritime history of southern Sri Lanka.',
        longDescription: 'Located in a 1671 Dutch warehouse, showcasing artifacts from shipwrecks and the maritime history of southern Sri Lanka. The museum displays maps, ropes, earthenware, and other items recovered from the sea.',
        coordinates: { lat: 6.0270, lng: 80.2185 }
    },
    {
        id: 'unawatuna-beach',
        title: 'Unawatuna Beach',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1582208037628-8686d11f71df?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Dec - April',
        duration: 'Half Day',
        price: 'Free',
        rating: 4.6,
        tags: ['Beach', 'Swimming', 'Nightlife'],
        shortDescription: 'A banana-shaped golden beach with calm turquoise waters, perfect for swimming and lined with vibrant beach bars.',
        longDescription: 'A banana-shaped golden beach with calm turquoise waters, perfect for swimming and lined with vibrant beach bars. It is one of the most popular beaches in the south, offering water sports and a lively atmosphere.',
        coordinates: { lat: 6.0108, lng: 80.2470 }
    },
    {
        id: 'jungle-beach',
        title: 'Jungle Beach',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1586036735349-43c39174112e?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Morning',
        duration: '2 Hours',
        price: 'Free',
        rating: 4.7,
        tags: ['Hidden Gem', 'Snorkeling', 'Nature'],
        shortDescription: 'A secluded cove tucked between the jungle and the sea, offering clear waters for snorkeling away from the main crowds.',
        longDescription: 'A secluded cove tucked between the jungle and the sea, offering clear waters for snorkeling away from the main crowds. Access is via a steep path, making it a hidden gem for nature lovers.',
        coordinates: { lat: 6.0163, lng: 80.2384 }
    },
    {
        id: 'peace-pagoda',
        title: 'Japanese Peace Pagoda',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'heritage',
        image: 'https://images.unsplash.com/photo-1620025754581-2244192b02a2?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Sunset',
        duration: '1 Hour',
        price: 'Free',
        rating: 4.8,
        tags: ['Temple', 'Views', 'Peace'],
        shortDescription: 'A stunning white stupa on the Rumble Cliff offering panoramic views of Galle Fort and the Indian Ocean, especially at sunset.',
        longDescription: 'A stunning white stupa on the Rumble Cliff offering panoramic views of Galle Fort and the Indian Ocean, especially at sunset. It was built by Japanese monks and is a symbol of peace and harmony.',
        coordinates: { lat: 6.0142, lng: 80.2307 }
    },
    {
        id: 'rumassala-hill',
        title: 'Rumassala Hill',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Morning / Sunset',
        duration: '2-3 Hours',
        price: 'Free',
        rating: 4.6,
        tags: ['Hiking', 'Mythology', 'Views', 'Nature'],
        shortDescription: 'A mystical jungle hill linked to the Ramayana epic, offering scenic hikes, endemic wildlife, and panoramic views of Galle Bay.',
        longDescription: 'Rumassala Hill rises 70m above the southern coast and is steeped in Ramayana legend — said to be a piece of the Himalayas dropped by Hanuman. Today it offers jungle trails, endemic birds, purple-faced leaf monkeys, the Sri Vivekaramaya Temple with its towering Hanuman statue, and breathtaking views of Galle Fort and the Indian Ocean.',
        coordinates: { lat: 6.0218, lng: 80.2411 },
        whatToCarry: ['Hiking shoes', 'Water bottle', 'Insect repellent', 'Camera'],
        safety: 'Trails can be slippery after rain — wear proper footwear.'
    },
    {
        id: 'hikkaduwa-coral',
        title: 'Hikkaduwa Coral Reef',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Nov - April',
        duration: '2-3 Hours',
        price: '$10-20',
        rating: 4.3,
        tags: ['Snorkeling', 'Marine Life', 'Coral', 'Beach'],
        shortDescription: 'A protected marine sanctuary with 60+ coral species, sea turtles, and 170+ reef fish — ideal for snorkeling and glass-bottom boat rides.',
        longDescription: 'The Hikkaduwa Coral Reef is a vibrant underwater ecosystem within the Hikkaduwa National Park. Home to over 60 species of coral and 170+ species of reef fish, its shallow and calm waters make it accessible to beginners. Glass-bottom boat rides offer a non-diving alternative, and sea turtles are regular visitors to the reef.',
        coordinates: { lat: 6.1412, lng: 80.0925 },
        whatToCarry: ['Swimwear', 'Reef-safe sunscreen', 'Underwater camera', 'Towel'],
        safety: 'Do not touch or stand on coral. Use reef-safe sunscreen only.',
        restaurants: [
            { name: 'Refresh Hikkaduwa', cuisine: 'Seafood/Local', rating: 4.4 },
            { name: 'Bookworm Library Restaurant', cuisine: 'International', rating: 4.3 }
        ]
    },
    {
        id: 'mirissa-beach',
        title: 'Mirissa Beach',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Nov - April',
        duration: 'Half Day',
        price: 'Free',
        rating: 4.7,
        tags: ['Beach', 'Whale Watching', 'Surfing', 'Sunset'],
        shortDescription: 'A crescent-shaped beach famous for whale and dolphin watching, golden sand, and a vibrant nightlife and surf scene.',
        longDescription: 'Mirissa is one of Sri Lanka\'s most iconic beach destinations. The palm-fringed crescent bay offers world-class whale and dolphin watching between November and April, excellent surf breaks, and the famous Parrot Rock viewpoint. At night, beachfront restaurants and bars come alive with an international crowd.',
        coordinates: { lat: 5.9483, lng: 80.4528 },
        whatToCarry: ['Sunscreen', 'Swimwear', 'Cash for local vendors'],
        restaurants: [
            { name: 'Dewmini Roti Shop', cuisine: 'Sri Lankan Roti', rating: 4.8 },
            { name: 'No. 1 Dewmini', cuisine: 'Local/Curry', rating: 4.6 }
        ],
        hotels: [
            { name: 'Lantern Boutique Hotel', price: '$$$', rating: 4.7, image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
        ]
    },
    {
        id: 'galle-dutch-hospital',
        title: 'Dutch Hospital Shopping Precinct',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'heritage',
        image: 'https://images.unsplash.com/photo-1555217851-6141535bd771?auto=format&fit=crop&q=80&w=800',
        bestTime: '10 AM - 9 PM',
        duration: '1-2 Hours',
        price: 'Free Entry',
        rating: 4.5,
        tags: ['Shopping', 'Dining', 'Colonial', 'Architecture'],
        shortDescription: 'The oldest surviving Dutch colonial building in Galle Fort, restored into a charming complex of boutique shops, cafés, and restaurants.',
        longDescription: 'Built in the 18th century as a hospital for the Dutch East India Company, this beautifully restored heritage building now houses upscale restaurants, jewellery shops, and craft stores. It is one of the most photographed buildings inside Galle Fort and a great place to relax after walking the ramparts.',
        coordinates: { lat: 6.0273, lng: 80.2178 },
        restaurants: [
            { name: 'Heritage Café', cuisine: 'International/Fusion', rating: 4.5 },
            { name: 'Royal Dutch Café', cuisine: 'European', rating: 4.3 }
        ]
    },
    {
        id: 'koggala-beach',
        title: 'Koggala Beach',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Dec - April',
        duration: 'Half Day',
        price: 'Free',
        rating: 4.5,
        tags: ['Beach', 'Quiet', 'Stilt Fishing', 'Swimming'],
        shortDescription: 'One of the longest beaches in Sri Lanka, famous for its iconic stilt fishermen and a peaceful alternative to busier southern beaches.',
        longDescription: 'Koggala Beach stretches for several kilometres along the southern coast, offering golden sands and calm waters. It is most famous for its traditional stilt fishermen, an iconic Sri Lankan image. Nearby attractions include Martin Wickramasinghe Folk Art Museum and the tranquil Koggala Lake with its small islands.',
        coordinates: { lat: 5.9867, lng: 80.3167 },
        whatToCarry: ['Sunscreen', 'Camera for stilt fishermen', 'Swimwear'],
        restaurants: [
            { name: 'The Stilt Fisherman', cuisine: 'Seafood', rating: 4.4 },
            { name: 'Koggala Beach Restaurant', cuisine: 'Sri Lankan', rating: 4.2 }
        ]
    },
    {
        id: 'sea-turtle-hatchery',
        title: 'Koggala Sea Turtle Hatchery',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'experience',
        image: 'https://images.unsplash.com/photo-1591025207163-942350e47db2?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Year Round',
        duration: '1-2 Hours',
        price: '$5',
        rating: 4.4,
        tags: ['Wildlife', 'Conservation', 'Family', 'Educational'],
        shortDescription: 'A conservation centre protecting five species of sea turtles, where visitors can see hatchlings and learn about marine conservation efforts.',
        longDescription: 'The Koggala Sea Turtle Hatchery is dedicated to protecting Sri Lanka\'s five species of sea turtles: Green, Hawksbill, Loggerhead, Leatherback, and Olive Ridley. Visitors can observe turtle eggs in incubation tanks, newly hatched baby turtles, and rehabilitated adults. The centre educates visitors on threats facing sea turtles and ongoing conservation work.',
        coordinates: { lat: 5.9900, lng: 80.3100 },
        whatToCarry: ['Camera', 'Small donation for conservation'],
        safety: 'Only visit reputable, conservation-focused hatcheries.'
    },
    {
        id: 'weligama-bay',
        title: 'Weligama Bay',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'nature',
        image: 'https://images.unsplash.com/photo-1502933691298-84fc14542831?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Nov - April',
        duration: 'Half Day',
        price: 'Free',
        rating: 4.6,
        tags: ['Surfing', 'Beach', 'Beginner Surf', 'Fishing'],
        shortDescription: 'A wide sandy bay with gentle waves, making it Sri Lanka\'s top destination for beginner surfers and a colourful fishing village.',
        longDescription: 'Weligama Bay is a wide, crescent-shaped bay with consistently gentle waves, making it the premier spot in Sri Lanka for beginner surfers. Numerous surf schools line the beach, offering lessons and board rentals. The bay is also home to a traditional fishing village, the small Taprobane Island, and a growing café scene along the coast road.',
        coordinates: { lat: 5.9728, lng: 80.4297 },
        whatToCarry: ['Swimwear', 'Sunscreen', 'Cash for surf lessons'],
        restaurants: [
            { name: 'Hangtime', cuisine: 'International/Surf Café', rating: 4.5 },
            { name: 'The Fish Market', cuisine: 'Seafood', rating: 4.4 }
        ],
        hotels: [
            { name: 'W15 Weligama', price: '$$$$', rating: 4.8, image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400' }
        ]
    },
    {
        id: 'handunugoda-tea',
        title: 'Handunugoda Tea Estate',
        region: 'Southern Coast',
        district: 'Galle District',
        category: 'experience',
        image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&q=80&w=800',
        bestTime: 'Year Round',
        duration: '2-3 Hours',
        price: '$10',
        rating: 4.7,
        tags: ['Tea', 'Plantation', 'Culture', 'Guided Tour'],
        shortDescription: 'Home of the legendary "Virgin White Tea", this coastal plantation offers guided tours through lush tea fields and a tasting experience.',
        longDescription: 'Handunugoda Tea Estate is one of the few low-altitude tea plantations in Sri Lanka, producing the ultra-premium "Virgin White Tea" — reportedly the most expensive tea in the world. Guided tours take visitors through the plantation, explain the harvesting process, and conclude with a tasting session of various tea varieties in a colonial-era bungalow.',
        coordinates: { lat: 5.9950, lng: 80.3350 },
        whatToCarry: ['Comfortable shoes', 'Camera', 'Light jacket'],
        restaurants: [
            { name: 'Estate Tea Room', cuisine: 'Tea & Pastries', rating: 4.6 }
        ]
    }
];
