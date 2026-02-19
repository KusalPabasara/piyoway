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
    }
];
