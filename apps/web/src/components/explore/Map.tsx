'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import PROVINCES from '../../data/geo/provinces.json';
import L from 'leaflet';

// Fix for default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
    selectedProvince: string | null;
    onProvinceSelect: (provinceName: string) => void;
}

const PROVINCE_CENTERS: Record<string, { lat: number, lng: number, zoom: number }> = {
    "Southern": { lat: 6.2, lng: 80.4, zoom: 9 },
    // Add other provinces as needed or calculate centroid dynamically
};

function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom, { animate: true });
    }, [center, zoom, map]);
    return null;
}

const Map = ({ selectedProvince, onProvinceSelect }: MapProps) => {

    // Default view
    let center: [number, number] = [7.8731, 80.7718];
    let zoom = 7;

    if (selectedProvince && PROVINCE_CENTERS[selectedProvince]) {
        const p = PROVINCE_CENTERS[selectedProvince];
        center = [p.lat, p.lng];
        zoom = p.zoom;
    }

    const provinceStyle = (feature: any) => {
        const isSelected = selectedProvince === feature.properties.shapeName;
        return {
            fillColor: isSelected ? '#3b82f6' : '#10b981', // Primary vs Secondary colors
            weight: isSelected ? 2 : 1,
            opacity: 1,
            color: 'white',
            dashArray: '3',
            fillOpacity: isSelected ? 0.4 : 0.2
        };
    };

    const onEachProvince = (feature: any, layer: L.Layer) => {
        const provinceName = feature.properties.shapeName;

        layer.on({
            mouseover: (e) => {
                const layer = e.target;
                layer.setStyle({
                    weight: 3,
                    color: '#666',
                    dashArray: '',
                    fillOpacity: 0.5
                });
                layer.bringToFront();
            },
            mouseout: (e) => {
                const layer = e.target;
                // Reset style
                // Note: ideally we use a ref or state to reset to exact previous style, 
                // but for now simple reset is okay.
                // React-leaflet's style prop usually handles updates, but direct layer manipulation bypasses it.
                // We'll trust the re-render style function to fix it on selection change, 
                // but for mouseout we might need to manually reset.
                // A simpler way with GeoJSON component is to let style prop handle it, 
                // but hover effects often need direct events.
                (layer as L.Path).setStyle({
                    weight: selectedProvince === provinceName ? 2 : 1,
                    color: 'white',
                    dashArray: '3',
                    fillOpacity: selectedProvince === provinceName ? 0.4 : 0.2
                });
            },
            click: () => {
                onProvinceSelect(provinceName);
            }
        });
    };

    return (
        <MapContainer
            center={center}
            zoom={zoom}
            scrollWheelZoom={true}
            className="w-full h-full min-h-[400px] rounded-xl z-0 bg-base-100"
            style={{ width: '100%', height: '100%' }}
        >
            <MapUpdater center={center} zoom={zoom} />
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <GeoJSON
                data={PROVINCES as any}
                style={provinceStyle}
                onEachFeature={onEachProvince}
            />
        </MapContainer>
    );
};

export const ExploreMap = Map;
export default ExploreMap;
