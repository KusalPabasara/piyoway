export interface DiscoverItem {
    id: string;
    category: 'culture' | 'cuisine' | 'experience' | 'event' | 'heritage' | 'nature' | 'beach';
    title: string;
    subtitle?: string;
    image: string;
    shortDescription: string;
    longDescription: string;
    highlights?: string[];
    tips?: string[];
    location?: string;
    bestTime?: string;
    tags: string[];
    // Cuisine specific
    spiceLevel?: 'Mild' | 'Medium' | 'Medium-Hot' | 'Hot' | 'Varies' | 'None';
    region?: string;
    // Event specific
    date?: string;
    month?: string;
    // Map specific
    coordinates?: { lat: number; lng: number };
    district?: string;
    // General optional props
    price?: string;
    rating?: number;
    duration?: string;
    highlighted?: boolean;
}
