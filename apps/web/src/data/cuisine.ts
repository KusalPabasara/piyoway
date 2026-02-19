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
        category: 'cuisine',
        title: 'Kottu Roti',
        subtitle: 'The Rhythm of Sri Lankan Street Food',
        image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&q=80',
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
        category: 'cuisine',
        title: 'Fish Ambul Thiyal',
        subtitle: 'Sour Fish Curry',
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&q=80',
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
        category: 'cuisine',
        title: 'Egg Hoppers (Appa)',
        subtitle: 'Bowl-shaped Rice Pancakes',
        image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&q=80',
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
        category: 'cuisine',
        title: 'Lamprais',
        subtitle: 'A Dutch-Burgher Legacy',
        image: 'https://images.unsplash.com/photo-1604152135912-04a022e23696?auto=format&fit=crop&q=80',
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
        category: 'cuisine',
        title: 'Lagoon Crab Curry',
        subtitle: 'The Northern Delicacy',
        image: 'https://images.unsplash.com/photo-1599020792689-9fdeefad7478?auto=format&fit=crop&q=80',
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
        category: 'cuisine',
        title: 'Polos Ambula (Jackfruit Curry)',
        subtitle: 'The Meat Substitute of the Tropics',
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80',
        shortDescription: 'Young jackfruit slow-cooked until tender and meaty.',
        longDescription: 'A favorite in the Kandyan hills and rural villages. Young, unripe jackfruit (polos) is cut into chunks and simmered for hours with spices and coconut milk until it turns dark brown and takes on a pulled-pork-like texture. It’s a hearty, savory vegetarian dish that convinces even the most ardent meat-eaters.',
        region: 'Hill Country',
        location: 'Kandy & Rural Villages',
        district: 'Kandy',
        coordinates: { lat: 7.2906, lng: 80.6337 },
        spiceLevel: 'Medium',
        tags: ['Vegetarian', 'Vegan', 'Traditional'],
        bestTime: 'Lunch'
    },
    {
        id: 'cuisine-watalappam',
        category: 'cuisine',
        title: 'Watalappam',
        subtitle: 'Spiced Coconut Custard',
        image: 'https://images.unsplash.com/photo-1616031036579-fc7d92cc97bd?auto=format&fit=crop&q=80',
        shortDescription: 'Steamed coconut custard sweetened with kithul jaggery.',
        longDescription: 'No Sri Lankan feast is complete without Watalappam. This rich, brown custard is made from coconut milk, eggs, kithul jaggery (palm sugar), and warming spices like cardamom, cloves, and nutmeg, garnished with chopped cashews. It has Malay origins and is renowned for its creamy texture and deep, caramel-like sweetness.',
        region: 'Capital & Urban',
        location: 'Western Province',
        district: 'Kalutara',
        coordinates: { lat: 6.5854, lng: 79.9607 },
        spiceLevel: 'None',
        tags: ['Dessert', 'Sweet', 'Vegetarian'],
    },
    {
        id: 'cuisine-kiribath',
        category: 'cuisine',
        title: 'Kiribath (Milk Rice)',
        subtitle: 'The Dish of Celebration',
        image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80',
        shortDescription: 'Rice cooked in thick coconut milk, served in diamond-shaped blocks.',
        longDescription: 'Kiribath is central to Sri Lankan culture, traditionally the first solid food eaten by a baby and the first meal of the New Year. White rice is cooked in coconut milk until creamy and sticky, then flattened and cut. It is mild and comforting, typically served with spicy lunu miris or sweet jaggery.',
        region: 'Cultural Triangle', // Symbolic placement, eaten everywhere
        location: 'Island-wide',
        coordinates: { lat: 7.9403, lng: 81.0188 }, // Center of island roughly
        spiceLevel: 'Mild',
        tags: ['Breakfast', 'Cultural', 'Vegetarian'],
    },
    {
        id: 'cuisine-curd',
        category: 'cuisine',
        title: 'Buffalo Curd & Treacle',
        subtitle: 'The Dessert of the South',
        image: 'https://images.unsplash.com/photo-1577907572620-6d43236eb594?auto=format&fit=crop&q=80',
        shortDescription: 'Creamy buffalo yogurt drizzled with sweet kithul palm syrup.',
        longDescription: 'Travel down to the deep south and you will see clay pots stacked by the roadside. These contain fresh curd made from water buffalo milk—richer and creamier than cow\'s milk yogurt. Served with a generous drizzle of "kithul treacle" (a smoky, honey-like syrup from the fishtail palm), it’s a simple yet divine dessert.',
        region: 'Southern Coast',
        location: 'Tissamaharama & Hambantota',
        district: 'Hambantota',
        coordinates: { lat: 6.1246, lng: 81.1011 },
        spiceLevel: 'None',
        tags: ['Dessert', 'Healthy', 'Vegetarian'],
    },
    {
        id: 'cuisine-string-hoppers',
        category: 'cuisine',
        title: 'String Hoppers (Indi Appa)',
        subtitle: 'Steamed Rice Noodles',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80',
        shortDescription: 'Delicate nests of steamed rice flour noodles.',
        longDescription: 'A lighter alternative to rice, string hoppers are made by pressing rice flour dough through a sieve into small woven trays and steaming them. These soft, airy noodle nests are the perfect vehicle for soaking up mild potato curry (kiri hodi) and spicy coconut sambol (pol sambol).',
        region: 'Hill Country', // Popular breakfast everywhere, associating with cool hills breakfast
        location: 'Nuwara Eliya & Island-wide',
        district: 'Nuwara Eliya',
        coordinates: { lat: 6.9497, lng: 80.7891 },
        spiceLevel: 'Mild',
        tags: ['Breakfast', 'Dinner', 'Vegan'],
    }
];
