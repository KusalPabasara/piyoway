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

export const POIS = [
    {
        id: 'galle-fort',
        name: 'Galle Fort',
        region: 'Southern Coast',
        category: 'heritage',
        image: '/images/attractions/galleport.jpg',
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
        image: '/images/home/Sigiriya.jpg',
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
        image: '/images/experiences/leopard-safari.jpg',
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
        image: '/images/experiences/train-to-ella.jpg',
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
