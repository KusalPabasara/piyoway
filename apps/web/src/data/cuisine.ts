import { DiscoverItem } from './types';

/**
 * CUISINE DATA
 * ------------------------------------------------
 * This file contains data for the "Food" category in Explore.
 * 
 * USAGE:
 * - Explore Page: Filter by 'Food' category.
 * - 'spiceLevel': Used for UI badges (Mild, Medium, Spicy).
 * 
 * IMAGE LOCATION:
 * - /public/images/cuisine/
 * 
 * HOW TO UPDATE:
 * - Add new dishes with 'category: cuisine'.
 * - 'region' should link to a valid region ID.
 */

export const CUISINE_ITEMS: DiscoverItem[] = [
    {
        id: 'cuisine-kottu',
        slug: 'kottu-roti',
        category: 'cuisine',
        title: 'Kottu Roti',
        subtitle: 'The Rhythm of Sri Lankan Street Food',
        image: '/images/cuisine/Kottu_roti.webp',
        shortDescription: 'Chopped flatbread stir-fried with vegetables, eggs, and spicy curry.',
        longDescription: 'Kottu Roti is the quintessential Sri Lankan street food experience. Listen for the rhythmic clanging of metal blades on a hot griddle as godamba roti (flatbread) is shredded and stir-fried with a mix of fresh vegetables, eggs, and your choice of meat or seafood. Served with a side of spicy curry sauce, it’s a chaotic, delicious, and filling meal best enjoyed after sunset.',
        region: 'Capital & Urban', // Mapped to 'urban' ID logic
        location: 'Colombo Street Stalls',
        district: 'Colombo',
        coordinates: { lat: 6.9271, lng: 79.8612 },
        spiceLevel: 'Hot',
        tags: ['Street Food', 'Spicy', 'Dinner', 'Iconic'],
        highlighted: true
    },
    {
        id: 'cuisine-ambul-thiyal',
        slug: 'fish-ambul-thiyal',
        category: 'cuisine',
        title: 'Fish Ambul Thiyal',
        subtitle: 'Sour Fish Curry',
        image: '/images/cuisine/Ambul_thiyal.webp',
        shortDescription: 'A unique dry fish curry with a distinctive sour flavor from goraka fruit.',
        longDescription: 'Originating from the Southern coast, this dry fish curry uses "goraka" (dried garcinia cambogia) to give it a tart, sour flavor and to preserve the fish. Cubes of tuna or sailfish are simmered with black pepper, cinnamon, turmeric, and garlic until the liquid is absorbed, resulting in a rich, intense coating that pairs perfectly with rice.',
        region: 'Southern Coast', // Mapped to 'south' ID logic
        location: 'Galle & Southern Coast',
        district: 'Galle',
        coordinates: { lat: 6.0535, lng: 80.2210 },
        spiceLevel: 'Medium',
        tags: ['Seafood', 'Traditional', 'Lunch'],
        bestTime: 'Year Round'
    },
    {
        id: 'cuisine-hoppers',
        slug: 'egg-hoppers',
        category: 'cuisine',
        title: 'Egg Hoppers (Appa)',
        subtitle: 'Bowl-shaped Rice Pancakes',
        image: '/images/cuisine/Egg_hoppers.webp',
        shortDescription: 'Crispy bowl-shaped pancakes with soft centers, often served with an egg.',
        longDescription: 'Hoppers are a breakfast and dinner staple. Made from fermented rice flour and coconut milk batter, they are swirled in a small wok to create a crispy edge and a soft, spongy center. "Egg hoppers" have a whole egg baked into the bottom. They are traditionally eaten with lunu miris (onion and chili sambol) or seeni sambol (sweet onion relish).',
        region: 'Capital & Urban',
        location: 'Colombo & Island-wide',
        district: 'Colombo',
        coordinates: { lat: 6.9218, lng: 79.8562 },
        spiceLevel: 'Mild',
        tags: ['Breakfast', 'Dinner', 'Vegetarian Option'],
        tips: ['Eat with your hands', 'Try with Lunu Miris']
    },
    {
        id: 'cuisine-lamprais',
        slug: 'lamprais',
        category: 'cuisine',
        title: 'Lamprais',
        subtitle: 'A Dutch-Burgher Legacy',
        image: '/images/cuisine/Lamprais.webp',
        shortDescription: 'Rice, curry, and frikkadels baked in a banana leaf.',
        longDescription: 'A culinary heirloom from the Dutch Burgher community. A packet of Lamprais is a labor of love: savory rice boiled in stock, accompanied by a mixed meat curry (lampara), frikkadels (Dutch meatballs), blachan (shrimp paste), ash plantain, and eggplant pahi. All wrapped in a banana leaf and baked to infuse the complex aromas.',
        region: 'Capital & Urban',
        location: 'Colombo',
        district: 'Colombo',
        coordinates: { lat: 6.9147, lng: 79.8650 },
        spiceLevel: 'Medium',
        tags: ['Colonial Heritage', 'Lunch', 'Special Occasion'],
        price: '$$'
    },
    {
        id: 'cuisine-crab-curry',
        slug: 'lagoon-crab-curry',
        category: 'cuisine',
        title: 'Lagoon Crab Curry',
        subtitle: 'The Northern Delicacy',
        image: '/images/cuisine/crab_curry.webp',
        shortDescription: 'Fresh mud crabs cooked in a fiery, aromatic Murunga leaf curry.',
        longDescription: 'Sri Lankan lagoon crabs are world-famous for their sweet, succulent meat. In the culinary tradition of the North and Colombo’s top restaurants, they are cooked in a thick, spicy gravy rich with toasted spices, drumstick leaves (murunga), and coconut milk. It’s a messy, hands-on feast that is absolutely worth the effort.',
        region: 'Capital & Urban', // Also popular in North, but putting in Colombo for 'Ministry of Crab' fame context for tourists or general
        location: 'Colombo & Northern Province',
        district: 'Colombo',
        coordinates: { lat: 6.9344, lng: 79.8428 },
        spiceLevel: 'Hot',
        tags: ['Seafood', 'Premium', 'Dinner'],
        price: '$$$'
    },
    {
        id: 'cuisine-polos',
        slug: 'polos-ambula',
        category: 'cuisine',
        title: 'Polos Ambula (Jackfruit Curry)',
        subtitle: 'The Meat Substitute of the Tropics',
        image: '/images/cuisine/Polos_Ambula.webp',
        shortDescription: 'Young jackfruit slow-cooked until tender and meaty.',
        longDescription: 'A favorite in the Kandyan hills and rural villages. Young, unripe jackfruit (polos) is cut into chunks and simmered for hours with spices and coconut milk until it turns dark brown and takes on a pulled-pork-like texture. It’s a hearty, savory vegetarian dish that convinces even the most ardent meat-eaters.',
        region: 'Hill Country',
        location: 'Kandy & Rural Villages',
        district: 'Kandy',
        coordinates: { lat: 7.2906, lng: 80.6337 },
        spiceLevel: 'Medium',
        tags: ['Vegetarian', 'Vegan', 'Traditional'],
        bestTime: 'Lunch'
    }

];
