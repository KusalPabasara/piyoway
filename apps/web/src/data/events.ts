import { DiscoverItem } from './types';

/**
 * EVENTS DATA
 * ------------------------------------------------
 * This file contains data for festivals and cultural events.
 * 
 * USAGE:
 * - Home Page: "Cultural Events" section.
 * - Explore Page: Filter by 'Event' category.
 * 
 * IMAGE LOCATION:
 * - /public/images/events/
 * 
 * FIELD NOTES:
 * - 'month': Displayed on the event card.
 * - 'date': Specific date or full moon day (Poya).
 */

export const EVENT_ITEMS: DiscoverItem[] = [

    {
        id: 'perahera',
        category: 'event',
        title: 'Kandy Esala Perahera',
        month: 'July/August',
        date: 'Jul — Aug (10 nights)',
        location: 'Kandy',
        image: 'https://images.unsplash.com/photo-1625128223410-ed5ca8e10210?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
        shortDescription: 'Asia\'s grandest Buddhist pageant with elephants, dancers, and drummers.',
        longDescription: 'The Esala Perahera in Kandy is one of the oldest and grandest Buddhist festivals in Sri Lanka. It features a procession of beautifully caparisoned elephants, thousands of Kandyan dancers, drummers, and fire-spinners winding through the streets at night. The highlight is the Maligawa Tusker carrying the sacred Tooth Relic casket.',
        highlights: ['Sacred Tooth Relic', 'Temple Elephants', 'Kandyan Dance'],
        tags: ['Festival', 'Kandy', 'Cultural'],
        coordinates: { lat: 7.2936, lng: 80.6413 },
        district: 'Kandy District'
    },

    {
        id: 'poson',
        category: 'event',
        title: 'Poson Full Moon Poya',
        month: 'June',
        date: 'June Full Moon',
        location: 'Anuradhapura & Mihintale',
        image: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
        shortDescription: 'Commemorating the arrival of Buddhism to Sri Lanka in the 3rd century BC.',
        longDescription: 'Poson Poya marks the arrival of Arahat Mahinda, who introduced Buddhism to the island. The center of celebrations is Mihintale, the cradle of Sri Lankan Buddhism. Thousands of white-clad pilgrims climb the rock steps, and the area is beautifully illuminated with lanterns.',
        highlights: ['Mihintale Pilgrimage', 'Ancient City Lights', 'Meditation Retreats'],
        tags: ['Religious', 'History', 'Pilgrimage'],
        coordinates: { lat: 8.3516, lng: 80.5034 },
        district: 'Anuradhapura District'
    },
    {
        id: 'nallur',
        category: 'event',
        title: 'Nallur Festival',
        month: 'August',
        date: 'Aug (25 days)',
        location: 'Jaffna',
        image: 'https://images.unsplash.com/photo-1544070078-a212eda27b49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
        shortDescription: 'A vibrant 25-day Hindu festival at the Nallur Kandaswamy Kovil.',
        longDescription: 'Held in Jaffna, this is the most significant Hindu festival in the north. The "Ther" (Chariot) festival is the highlight, where the deity is paraded in a massive ornate chariot pulled by devotees. The air is filled with the sound of "Nadaswaram" music and the scent of camphor.',
        highlights: ['Chariot Procession', 'Kavadi Dance', 'Fire Walking'],
        tags: ['Hindu', 'Jaffna', 'Colorful'],
        coordinates: { lat: 9.6736, lng: 80.0298 },
        district: 'Jaffna District'
    },
    {
        id: 'vesak',
        category: 'event',
        title: 'Vesak Festival',
        month: 'May',
        date: 'May Full Moon',
        location: 'Colombo & Island-wide',
        image: 'https://images.unsplash.com/photo-1589405858862-2ac9cbb41360?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'The Festival of Lights celebrating the birth, enlightenment, and passing of Buddha.',
        longDescription: 'Vesak is the most sacred day in the Buddhist calendar. The entire island lights up with colorful lanterns (koodu), massive illuminated pandals (thoranas) depicting jataka stories, and free food stalls (dansals) offering treats to passersby. Colombo becomes a glowing wonderland of light.',
        highlights: ['Lantern Competitions', 'Pandals', 'Dansals (Free Food)'],
        tags: ['Religious', 'Lights', 'Family'],
        coordinates: { lat: 6.9271, lng: 79.8612 },
        district: 'Colombo District'
    },

];
