import { DiscoverItem } from './types';

export const EVENT_ITEMS: DiscoverItem[] = [
    {
        id: 'vesak',
        category: 'event',
        title: 'Vesak Full Moon Poya',
        month: 'May',
        date: 'May Full Moon',
        location: 'Island-wide',
        image: 'https://images.unsplash.com/photo-1590123793-0fdb8b9f4a07?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
        shortDescription: 'The most sacred Buddhist festival celebrating the birth, enlightenment, and passing of Lord Buddha.',
        longDescription: 'Vesak is the most sacred day in the Buddhist calendar, commemorating the birth, enlightenment, and death (Parinirvana) of Gautama Buddha. The entire island is decorated with colorful lanterns ("Vesak Kudu") and massive illuminated panels ("Pandals") depicting Jataka stories. Alms-giving stalls ("Dansals") offer free food and drinks to everyone.',
        highlights: ['Colombo Vesak Zone', 'Gangaramaya Temple', 'Nationwide Dansalas'],
        tags: ['Festival', 'Buddhist', 'Lights']
    },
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
        tags: ['Festival', 'Kandy', 'Cultural']
    },
    {
        id: 'sinhala-new-year',
        category: 'event',
        title: 'Sinhala & Tamil New Year',
        month: 'April',
        date: 'April 13–14',
        location: 'Island-wide',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
        shortDescription: 'The traditional New Year celebration with rituals, games, and sweetmeats.',
        longDescription: 'Known as "Avurudu", this major festival marks the sun\'s movement from Pisces to Aries. It is a time for family reunions, traditional rituals performed at auspicious times, and community games ("Avurudu Kreeda"). Homes are filled with the aroma of oil cakes ("Kavum") and milk rice ("Kiribath").',
        highlights: ['Traditional Games', 'Kavum & Kokis', 'Community Celebrations'],
        tags: ['Celebration', 'Tradition', 'Family']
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
        tags: ['Religious', 'History', 'Pilgrimage']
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
        tags: ['Hindu', 'Jaffna', 'Colorful']
    },
    {
        id: 'deepavali',
        category: 'event',
        title: 'Deepavali',
        month: 'October/November',
        date: 'Oct — Nov',
        location: 'Island-wide',
        image: 'https://images.unsplash.com/photo-1574265935812-27e8c11a6a61?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
        shortDescription: 'The Festival of Lights celebrating the victory of light over darkness.',
        longDescription: 'Deepavali (Diwali) is celebrated by Tamil Hindus with great fervor. Homes are lit with clay oil lamps to invite blessings. It involves wearing new clothes, visiting temples, and sharing sweets. It is a time of spiritual renewal and joy.',
        highlights: ['Oil Lamp Displays', 'Temple Celebrations', 'Traditional Sweets'],
        tags: ['Festival', 'Hindu', 'Lights']
    }
];
