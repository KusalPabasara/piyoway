/**
 * REGIONS DATA
 * ------------------------------------------------
 * This file defines the 6 main travel regions of Sri Lanka.
 * 
 * USAGE:
 * - Home Page: "Discover Sri Lanka" section (components/home/DiscoverRegions.tsx)
 * - Explore Page: Filtering options and Map markers (components/explore/*)
 * 
 * IMAGE LOCATION:
 * - /public/images/regions/
 * - /public/images/home/ (some shared images)
 * 
 * HOW TO UPDATE:
 * - 'id': Used for routing (e.g., /explore?region=south)
 * - 'coords': Percentage X/Y for the interactive map placement.
 */

export const REGIONS = [
    {
        id: 'south',
        name: 'Southern Coast',
        subRegions: ['Galle', 'Mirissa', 'Unawatuna', 'Weligama', 'Hikkaduwa'],
        image: '/images/regions/southern-coast.webp',
        coords: { x: 45, y: 85 }
    },
    {
        id: 'triangle',
        name: 'Cultural Triangle',
        subRegions: ['Sigiriya', 'Dambulla', 'Polonnaruwa', 'Anuradhapura'],
        image: '/images/attractions/polonaruwa.webp', // User changed this recently
        coords: { x: 55, y: 40 }
    },
    {
        id: 'hills',
        name: 'Hill Country',
        subRegions: ['Kandy', 'Nuwara Eliya', 'Ella'],
        image: '/images/experiences/proketail.webp',
        coords: { x: 55, y: 60 }
    },
    {
        id: 'east',
        name: 'East Coast',
        subRegions: ['Trincomalee', 'Arugam Bay', 'Passikudah'],
        image: '/images/home/east-coast-surf-season.webp',
        coords: { x: 75, y: 45 }
    },
    {
        id: 'wildlife',
        name: 'Wildlife Parks',
        subRegions: ['Yala', 'Udawalawe', 'Wilpattu'],
        image: '/images/home/Elephants.webp',
        coords: { x: 65, y: 75 }
    },
    {
        id: 'urban',
        name: 'Capital & Urban',
        subRegions: ['Colombo', 'Negombo'],
        image: '/images/home/Colombo.webp',
        coords: { x: 30, y: 65 }
    },
];
