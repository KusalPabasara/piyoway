export type CartItemType = 'destination' | 'restaurant' | 'experience' | 'food' | 'activity' | 'accommodation';

export interface TripCartItem {
    id: string;
    poiId?: string; // Reference to original POI for duplicate detection
    backendItemId?: string; // Backend itinerary item ID
    type: CartItemType;
    title: string;
    location: string;
    notes?: string;
    day?: number;
    duration?: string;
    image?: string;
    rating?: number;
    price?: string;
    priceLevel?: string; // POI price level: FREE | LOW | MEDIUM | HIGH
    category?: string;
    time?: string; // timeBlock from backend
    latitude?: number;
    longitude?: number;
}

export interface TripCartData {
    name: string;
    items: TripCartItem[];
}

export const CART_ITEM_CONFIG: Record<CartItemType, { icon: string; label: string; color: string; bgColor: string }> = {
    destination: { icon: '🏛', label: 'Destination', color: 'text-blue-600', bgColor: 'bg-blue-50 border-blue-200' },
    restaurant: { icon: '🍽', label: 'Restaurant', color: 'text-orange-600', bgColor: 'bg-orange-50 border-orange-200' },
    experience: { icon: '🎯', label: 'Experience', color: 'text-purple-600', bgColor: 'bg-purple-50 border-purple-200' },
    food: { icon: '🍜', label: 'Must-Try Food', color: 'text-red-600', bgColor: 'bg-red-50 border-red-200' },
    activity: { icon: '🏄', label: 'Activity', color: 'text-teal-600', bgColor: 'bg-teal-50 border-teal-200' },
    accommodation: { icon: '🏨', label: 'Stay', color: 'text-indigo-600', bgColor: 'bg-indigo-50 border-indigo-200' },
};
