
import dynamic from 'next/dynamic';
import { PoiItem } from '../../services/content.service';
import { Landmark, TreePine, Sparkles, Utensils } from 'lucide-react';

interface MapProps {
    pois?: any[];
}

const GoogleMapView = dynamic(() => import("../map/GoogleMapView"), { ssr: false });

const ExploreMap = ({ pois = [] }: MapProps) => {
    // Convert POI data to GoogleMapView format
    const googlePois = pois
        .filter((poi: any) => {
            const hasLat = typeof poi.latitude === 'number' || (poi.coordinates && typeof poi.coordinates.lat === 'number');
            const hasLng = typeof poi.longitude === 'number' || (poi.coordinates && typeof poi.coordinates.lng === 'number');
            return hasLat && hasLng;
        })
        .map((poi: any) => ({
            id: poi.id,
            title: poi.title,
            latitude: poi.latitude ?? poi.coordinates!.lat,
            longitude: poi.longitude ?? poi.coordinates!.lng,
            category: poi.category,
            icon: poi.isAdded ? {
                url: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
            } : undefined
        }));

    return (
        <div className="relative w-full h-full">
            <GoogleMapView pois={googlePois} />
        </div>
    );
};

export { ExploreMap };
export default ExploreMap;
