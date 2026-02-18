'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import PROVINCES from '../../data/geo/provinces.json';
import DISTRICTS from '../../data/geo/districts.json';
import { DISTRICTS_BY_PROVINCE } from '../../data/geo/provinceDistricts';
import L from 'leaflet';
import { DiscoverItem } from '../../data/types'; // Import DiscoverItem type
import Link from 'next/link';

// Fix for default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const createCustomIcon = (color: string) => new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const icons = {
    culture: createCustomIcon('violet'),
    cuisine: createCustomIcon('orange'),
    experience: createCustomIcon('green'),
    event: createCustomIcon('red'),
    default: createCustomIcon('blue')
};

interface MapProps {
    selectedProvince: string | null;
    onProvinceSelect: (provinceName: string | null) => void;
    pois?: DiscoverItem[]; // Add POIs prop
    onAddToTrip?: (poi: DiscoverItem) => void;
    onDistrictSelect?: (districtName: string | null) => void;
}

// Coordinates for all 9 provinces (Keys must match shapeName in provinces.json)
const PROVINCE_CENTERS: Record<string, { lat: number, lng: number, zoom: number }> = {
    "Central Province": { lat: 7.2, lng: 80.6, zoom: 9 },
    "Eastern Province": { lat: 7.8, lng: 81.5, zoom: 9 },
    "North Central Province": { lat: 8.2, lng: 80.5, zoom: 9 },
    "Northern Province": { lat: 9.0, lng: 80.4, zoom: 9 },
    "North Western Province": { lat: 7.8, lng: 80.0, zoom: 9 },
    "Sabaragamuwa Province": { lat: 6.7, lng: 80.4, zoom: 9 },
    "Southern Province": { lat: 6.1, lng: 80.6, zoom: 10 },
    "Uva Province": { lat: 6.8, lng: 81.2, zoom: 9 },
    "Western Province": { lat: 6.9, lng: 80.1, zoom: 10 },
};

function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo(center, zoom, { duration: 1.5 });
    }, [center, zoom, map]);
    return null;
}

const Map = ({ selectedProvince, onProvinceSelect, pois = [], onAddToTrip, onDistrictSelect }: MapProps) => {
    const mapRef = useRef<L.Map | null>(null);

    useEffect(() => {
        return () => {
            // Cleanup map instance on unmount to prevent "Map container is already initialized" error
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // Default view (Sri Lanka Center)
    let center: [number, number] = [7.8731, 80.7718];
    let zoom = 8;

    if (selectedProvince && PROVINCE_CENTERS[selectedProvince]) {
        const p = PROVINCE_CENTERS[selectedProvince];
        center = [p.lat, p.lng];
        zoom = p.zoom;
    }

    const provinceStyle = (feature: any) => {
        const isSelected = selectedProvince === feature.properties.shapeName;
        // If a province is selected, others are dimmed. If none selected, all are default blue.
        const isOthersDimmed = selectedProvince && !isSelected;

        return {
            fillColor: isSelected ? '#10b981' : isOthersDimmed ? '#9ca3af' : '#3b82f6', // Emerald if selected, Gray if inactive, Blue default
            weight: isSelected ? 2 : 1,
            opacity: 1,
            color: 'white',
            dashArray: '3',
            fillOpacity: isSelected ? 0.4 : isOthersDimmed ? 0.3 : 0.2
        };
    };

    const districtStyle = (feature: any) => {
        return {
            fillColor: '#10b981', // Emerald-500
            weight: 2,
            opacity: 1,
            color: 'white',
            dashArray: '3',
            fillOpacity: 0.4
        };
    };

    const onEachProvince = (feature: any, layer: L.Layer) => {
        const provinceName = feature.properties.shapeName;

        layer.on({
            mouseover: (e) => {
                const layer = e.target;
                if (selectedProvince !== provinceName) { // Only highlight if not the currently selected one (optional)
                    layer.setStyle({
                        weight: 3,
                        color: '#666',
                        fillOpacity: 0.5
                    });
                    layer.bringToFront();
                }
            },
            mouseout: (e) => {
                const layer = e.target;
                // Reset style based on selection state
                const isSelected = selectedProvince === provinceName;
                const isOthersDimmed = selectedProvince && !isSelected;

                (layer as L.Path).setStyle({
                    weight: isSelected ? 2 : 1,
                    color: 'white',
                    fillOpacity: isSelected ? 0.4 : isOthersDimmed ? 0.3 : 0.2,
                    fillColor: isSelected ? '#10b981' : isOthersDimmed ? '#9ca3af' : '#3b82f6'
                });
            },
            click: () => {
                onProvinceSelect(provinceName);
            }
        });
    };

    const onEachDistrict = (feature: any, layer: L.Layer) => {
        const districtName = feature.properties.shapeName;
        layer.on({
            mouseover: (e) => {
                const layer = e.target;
                layer.setStyle({
                    weight: 3,
                    color: '#333',
                    fillOpacity: 0.7
                });
            },
            mouseout: (e) => {
                const layer = e.target;
                (layer as L.Path).setStyle({
                    weight: 2,
                    color: 'white',
                    fillOpacity: 0.4
                });
            },
            click: (e) => {
                L.DomEvent.stopPropagation(e.originalEvent);
                if (onDistrictSelect) {
                    onDistrictSelect(districtName);
                }
            }
        });
        layer.bindTooltip(districtName, { sticky: true, direction: 'center' });
    };

    const geoJsonData = selectedProvince
        ? {
            type: "FeatureCollection",
            features: (DISTRICTS as any).features.filter((f: any) =>
                DISTRICTS_BY_PROVINCE[selectedProvince]?.includes(f.properties.shapeName)
            )
        }
        : PROVINCES;

    return (
        <div className="relative w-full h-full">
            {selectedProvince && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onProvinceSelect(null);
                    }}
                    className="absolute top-4 right-4 z-[1000] px-4 py-2 bg-white/90 backdrop-blur-sm text-slate-800 text-sm font-medium rounded-full shadow-lg hover:bg-white transition-all flex items-center gap-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12" /><path d="M3 3v9h9" /></svg>
                    Reset View
                </button>
            )}
            <MapContainer
                ref={mapRef}
                center={center}
                zoom={zoom}
                scrollWheelZoom={false}
                doubleClickZoom={false}
                dragging={false}
                zoomControl={false}
                touchZoom={false}
                attributionControl={false}
                maxBounds={[[5.5, 79.0], [10.0, 82.5]]} // Restrict to Sri Lanka
                maxBoundsViscosity={1.0}
                className="w-full h-full min-h-[400px] rounded-xl z-0 bg-base-100"
                style={{ width: '100%', height: '100%' }}
            >
                <MapUpdater center={center} zoom={zoom} />
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                <GeoJSON
                    key={selectedProvince || 'all-provinces'}
                    data={geoJsonData as any}
                    style={selectedProvince ? districtStyle : provinceStyle}
                    onEachFeature={selectedProvince ? onEachDistrict : onEachProvince}
                />

                {/* Render POI Markers */}
                {pois.map((poi) => (
                    poi.coordinates && (
                        <Marker
                            key={poi.id}
                            position={[poi.coordinates.lat, poi.coordinates.lng]}
                            icon={icons[poi.category as keyof typeof icons] || icons.default}
                        >
                            <Popup className="custom-popup">
                                <div className="p-2 min-w-[200px]">
                                    <div className="relative h-32 w-full mb-3 rounded-lg overflow-hidden">
                                        <img src={poi.image} alt={poi.title} className="w-full h-full object-cover" />
                                        <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 backdrop-blur rounded text-xs font-bold uppercase tracking-wider text-slate-800">
                                            {poi.category}
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-lg leading-tight mb-1 text-slate-800">{poi.title}</h3>
                                    <p className="text-xs text-slate-500 mb-3 line-clamp-2">{poi.shortDescription}</p>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/discover?${poi.category}=${poi.id}`}
                                            className="btn btn-sm btn-outline btn-primary flex-1 text-xs"
                                        >
                                            Details
                                        </Link>
                                        {onAddToTrip && (
                                            <button
                                                onClick={() => onAddToTrip(poi)}
                                                className="btn btn-sm btn-primary flex-1 text-xs"
                                            >
                                                Add
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>
        </div>
    );
};

export const ExploreMap = Map;
export default ExploreMap;
