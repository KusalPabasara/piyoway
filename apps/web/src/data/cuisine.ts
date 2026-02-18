import { DiscoverItem } from './types';

export const CUISINE_ITEMS: DiscoverItem[] = [
    {
        id: 'pol-sambol',
        category: 'cuisine',
        title: 'Pol Sambol (Coconut Relish)',
        subtitle: 'The Fiery Staple',
        image: 'https://images.unsplash.com/photo-1606446543888-9d99723522ba?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'A vibrant mix of fresh coconut, lime, chili, and red onions. The heart of a Sri Lankan meal.',
        longDescription: 'Pol Sambol is the most iconic Sri Lankan condiment. It is made by grinding fresh grated coconut, dried red chilies, red onions, lime juice, and salt (often with Maldive fish) in a stone mortar ("miris gala"). The result is a zesty, spicy, and textural explosion that pairs perfectly with rice, bread, or hoppers.',
        highlights: ['Spicy', 'Vegan option available', ' eaten with everything'],
        tags: ['Food', 'Spicy', 'Essential'],
        spiceLevel: 'Hot',
        region: 'Island-wide'
    },
    {
        id: 'watalappan',
        category: 'cuisine',
        title: 'Watalappan',
        subtitle: 'A Creamy Spiced Custard',
        image: 'https://images.unsplash.com/photo-1600869383688-692556ee7762?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'A rich steamed pudding made with coconut milk, kithul jaggery, eggs, and cardamom.',
        longDescription: 'Introduced by Malay immigrants in the 18th century, Watalappan has become Sri Lanka\'s favorite dessert. Its unique flavor comes from "Kithul Jaggery" (solidified palm syrup) and spices like cardamom, nutmeg, and cloves. It has a silky texture with a honeycomb-like interior, often topped with crunchy cashews.',
        tags: ['Dessert', 'Sweet', 'Malay Heritage'],
        spiceLevel: 'None',
        region: 'Island-wide'
    },
    {
        id: 'hoppers',
        category: 'cuisine',
        title: 'Hoppers (Appa)',
        subtitle: 'Breakfast of Champions',
        image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&q=80&w=600',
        shortDescription: 'Bowl-shaped fermented rice flour pancakes with crispy edges and soft centers.',
        longDescription: 'Hoppers are made from a fermented batter of rice flour and coconut milk, swirled in a small wok (appaachchi). The edges become paper-thin and crispy, while the center remains soft and spongy. An "Egg Hopper" has a whole egg baked into the center. Best eaten with Lunu Miris (chili paste) or Seeni Sambol (sweet onion relish).',
        tags: ['Breakfast', 'Street Food'],
        spiceLevel: 'Mild',
        region: 'Island-wide'
    },
    {
        id: 'kottu',
        category: 'cuisine',
        title: 'Kottu Roti',
        subtitle: 'The Beat of the Street',
        image: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?auto=format&fit=crop&q=80&w=600',
        shortDescription: 'Chopped flatbread stir-fried with vegetables, egg, and meat to a rhythmic beat.',
        longDescription: 'You hear Kottu before you see it. The rhythmic clanging of metal blades on a hot griddle is the soundtrack of Sri Lankan nights. It consists of shredded "Godamba Roti" stir-fried with vegetables, eggs, meat (chicken/beef), and spicy curry gravy. It\'s the ultimate comfort food.',
        tags: ['Dinner', 'Street Food', 'Spicy'],
        spiceLevel: 'Medium-Hot',
        region: 'Island-wide'
    },
    {
        id: 'lamprais',
        category: 'cuisine',
        title: 'Lamprais',
        subtitle: 'Dutch-Burgher Legacy',
        image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'Rice, mixed meat curry, frikkadels, and blachan baked in a banana leaf.',
        longDescription: 'A complex dish of Dutch-Burgher origin. Short-grain rice is cooked in stock and wrapped in a banana leaf with mixed meat curry (lampara), frikkadels (meatballs), blachan (shrimp paste), and ash plantain. The packet is then baked to infuse the aromas.',
        tags: ['Lunch', 'Heritage', 'Dutch'],
        spiceLevel: 'Medium',
        region: 'Colombo'
    },
    {
        id: 'ambul-thiyal',
        category: 'cuisine',
        title: 'Ambul Thiyal (Sour Fish)',
        subtitle: 'Preserved to Perfection',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=800',
        shortDescription: 'A dry fish curry made with goraka (dried garcinia) that gives it a unique sour flavor.',
        longDescription: 'Originally a method to preserve fish without refrigeration, Ambul Thiyal is now a beloved delicacy. Cubes of tuna or sailfish are simmered with black pepper, cinnamon, and plenty of goraka, which turns the curry a deep black color and provides a tart sourness.',
        tags: ['Curry', 'Seafood', 'Unique'],
        spiceLevel: 'Medium',
        region: 'Southern Coast'
    }
];
