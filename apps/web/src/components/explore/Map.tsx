
import dynamic from 'next/dynamic';
import { REGIONS } from '../../data';

interface MapProps {
    pois?: any[];
    allPois?: any[];
    selectedRegion?: string | null;
    selectedDistrict?: string | null;
    onDistrictSelect?: (district: string | null) => void;
    onOpenDetail?: (poiId: string) => void;
    onAddToTrip?: (poiId: string) => void;
}

const GoogleMapView = dynamic(() => import("../map/GoogleMapView"), { ssr: false });

const toLatLng = (poi: any) => {
    const lat = poi.latitude ?? poi.coordinates?.lat;
    const lng = poi.longitude ?? poi.coordinates?.lng;
    if (typeof lat !== 'number' || typeof lng !== 'number') return null;
    return { lat, lng };
};

const matchesRegion = (poi: any, regionId: string | null | undefined) => {
    if (!regionId) return true;
    const regionMeta = REGIONS.find((r) => r.id === regionId);
    if (!regionMeta) return true;

    const regName = regionMeta.name.toLowerCase();
    const subRegs = regionMeta.subRegions.map((s) => s.toLowerCase());
    const loc = String(poi.location || '').toLowerCase();
    const itemRegion = String(poi.region || '').toLowerCase();

    return loc.includes(regName) || subRegs.some((s) => loc.includes(s)) || itemRegion.includes(regName);
};

const getCentroid = (points: Array<{ latitude: number; longitude: number }>) => {
    const lat = points.reduce((sum, p) => sum + p.latitude, 0) / points.length;
    const lng = points.reduce((sum, p) => sum + p.longitude, 0) / points.length;
    return { lat, lng };
};

const getDistanceMeters = (aLat: number, aLng: number, bLat: number, bLng: number) => {
    const R = 6371000;
    const toRad = (v: number) => (v * Math.PI) / 180;
    const dLat = toRad(bLat - aLat);
    const dLng = toRad(bLng - aLng);
    const p1 = toRad(aLat);
    const p2 = toRad(bLat);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
};

const ExploreMap = ({
    pois = [],
    allPois,
    selectedRegion = null,
    selectedDistrict = null,
    onDistrictSelect,
    onOpenDetail,
    onAddToTrip,
}: MapProps) => {
    const mapPois = pois
        .map((poi: any) => {
            const latLng = toLatLng(poi);
            if (!latLng) return null;
            return {
                id: poi.id,
                title: poi.title,
                latitude: latLng.lat,
                longitude: latLng.lng,
                category: poi.category,
                price: poi.price,
                duration: poi.duration,
                district: poi.district,
                location: poi.location,
                isAdded: Boolean(poi.isAdded),
            };
        })
        .filter(Boolean);

    const source = (allPois && allPois.length > 0 ? allPois : pois)
        .map((poi: any) => {
            const latLng = toLatLng(poi);
            if (!latLng) return null;
            return {
                id: poi.id,
                title: poi.title,
                latitude: latLng.lat,
                longitude: latLng.lng,
                district: poi.district,
                location: poi.location,
                region: poi.region,
            };
        })
        .filter(Boolean)
        .filter((poi: any) => matchesRegion(poi, selectedRegion));

    const districtBuckets = source.reduce((acc: Record<string, Array<{ latitude: number; longitude: number }>>, poi: any) => {
        const key = String(poi.district || '').trim();
        if (!key) return acc;
        if (!acc[key]) acc[key] = [];
        acc[key].push({ latitude: poi.latitude, longitude: poi.longitude });
        return acc;
    }, {});

    const districtOverlays = Object.entries(districtBuckets).map(([district, points]) => {
        const center = getCentroid(points);
        return {
            district,
            lat: center.lat,
            lng: center.lng,
            count: points.length,
        };
    });

    const regionFocusPoints = source.map((poi: any) => ({ latitude: poi.latitude, longitude: poi.longitude }));
    const districtFocusPoints = selectedDistrict
        ? source
            .filter((poi: any) => String(poi.district || '').trim().toLowerCase() === selectedDistrict.toLowerCase())
            .map((poi: any) => ({ latitude: poi.latitude, longitude: poi.longitude }))
        : [];

    const selectedRegionOverlay = selectedRegion && regionFocusPoints.length > 0
        ? (() => {
            const center = getCentroid(regionFocusPoints);
            const radius = Math.max(
                12000,
                Math.min(
                    130000,
                    Math.max(
                        ...regionFocusPoints.map((p) => getDistanceMeters(center.lat, center.lng, p.latitude, p.longitude)),
                    ) * 1.25,
                ),
            );
            return { lat: center.lat, lng: center.lng, radius };
        })()
        : null;

    return (
        <div className="relative w-full h-full">
            <GoogleMapView
                pois={mapPois as any[]}
                districtOverlays={districtOverlays}
                selectedDistrict={selectedDistrict}
                onDistrictSelect={onDistrictSelect}
                selectedRegionOverlay={selectedRegionOverlay}
                regionFocusPoints={regionFocusPoints}
                districtFocusPoints={districtFocusPoints}
                onOpenDetail={onOpenDetail}
                onAddToTrip={onAddToTrip}
            />
        </div>
    );
};

export { ExploreMap };
export default ExploreMap;
