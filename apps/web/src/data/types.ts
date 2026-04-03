export interface DiscoverItem {
    id: string;
    slug?: string;
    category: 'culture' | 'cuisine' | 'experience' | 'event';
    title: string;
    subtitle?: string;
    image: string;
    shortDescription: string;
    longDescription: string;
    highlights?: string[];
    tips?: string[];
    warnings?: string[];
    location?: string;
    bestTime?: string;
    tags: string[];
    // Cuisine specific
    spiceLevel?: 'Mild' | 'Medium' | 'Medium-Hot' | 'Hot' | 'Varies' | 'None';
    region?: string;
    // Event specific
    date?: string;
    month?: string;
    startDate?: string;
    endDate?: string;
    // Map specific
    coordinates?: { lat: number; lng: number };
    district?: string;
    // General optional props
    price?: string;
    rating?: number;
    duration?: string;
    highlighted?: boolean;
    // Transport & logistics
    transportModes?: ('PICKME' | 'UBER' | 'LOCAL_BUS' | 'TRAIN')[];
    transportTips?: string[];
    transportOptions?: {
        pickMe: boolean;
        uber: boolean;
        localBus: boolean;
        train: boolean;
        tips: string[];
    };
    gettingThere?: string;
    // Structured related places
    recommendations?: {
        id?: string;
        kind: 'WHERE_TO_TRY' | 'WHERE_TO_STAY' | 'RELATED_PLACE';
        type: 'HOTEL' | 'GUESTHOUSE' | 'HOSTEL' | 'RESTAURANT' | 'CAFE' | 'FOOD_STALL' | 'VENUE' | 'LANDMARK' | 'MUSEUM' | 'OTHER';
        name: string;
        priceLevel?: 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH';
        distance?: string;
        notes?: string;
        lat?: number;
        lng?: number;
        location?: string;
        district?: string;
    }[];
    stayRecommendations?: DiscoverItem['recommendations'];
    // Important nearby places
    nearbyPlaces?: {
        id?: string;
        name: string;
        type: string;
        distance?: string;
        description?: string;
        lat?: number;
        lng?: number;
    }[];
    importantPlaces?: DiscoverItem['nearbyPlaces'];
    // Safety
    safety?: string;
    status?: 'DRAFT' | 'PUBLISHED';
    regionId?: string;
    discoverCategory?: 'CULTURE' | 'CUISINE' | 'EXPERIENCE' | 'EVENT';
    primaryImage?: string;
    images?: string[];
    priceLevel?: 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH';
    eventMonth?: string;
    eventDate?: string;
}
