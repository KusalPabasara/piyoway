'use client';

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, Marker, Popup, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import PROVINCES from '../../data/geo/provinces.json';
import DISTRICTS from '../../data/geo/districts.json';
import { DISTRICTS_BY_PROVINCE } from '../../data/geo/provinceDistricts';
import L from 'leaflet';
import { DiscoverItem } from '../../data/types';
import Link from 'next/link';
import { Maximize2, Minimize2, Landmark, TreePine, Sparkles, Utensils, PartyPopper, MapPin } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

// Fix for default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Category-specific Div Icons with lucide-react SVGs
const createCategoryIcon = (iconElement: React.ReactElement, color: string) => L.divIcon({
    html: `<div style="
        background: ${color};
        width: 36px;
        height: 36px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    ">
        <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center; color: white;">
            ${renderToStaticMarkup(iconElement)}
        </div>
    </div>`,
    className: 'custom-category-marker',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
});

const categoryIcons: Record<string, L.DivIcon> = {
    heritage: createCategoryIcon(<Landmark size={18} strokeWidth={2.5} />, '#8B5CF6'),
    nature: createCategoryIcon(<TreePine size={18} strokeWidth={2.5} />, '#10B981'),
    experience: createCategoryIcon(<Sparkles size={18} strokeWidth={2.5} />, '#F59E0B'),
    cuisine: createCategoryIcon(<Utensils size={18} strokeWidth={2.5} />, '#EF4444'),
    culture: createCategoryIcon(<Landmark size={18} strokeWidth={2.5} />, '#8B5CF6'),
    event: createCategoryIcon(<PartyPopper size={18} strokeWidth={2.5} />, '#EC4899'),
};

const defaultIcon = createCategoryIcon(<MapPin size={18} strokeWidth={2.5} />, '#3B82F6');

// Map region filter ID to province name
const REGION_TO_PROVINCE: Record<string, string> = {
    'south': 'Southern Province',
    'triangle': 'North Central Province',
    'hills': 'Central Province',
    'east': 'Eastern Province',
    'wildlife': 'Uva Province',
    'urban': 'Western Province',
};

interface MapProps {
    selectedProvince: string | null;
    selectedRegion?: string | null;
    onProvinceSelect: (provinceName: string | null) => void;
    pois?: DiscoverItem[];
    onAddToTrip?: (poi: DiscoverItem) => void;
    onDistrictSelect?: (districtName: string | null) => void;
}

// Province center coordinates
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

// Capture map instance via useMap() instead of ref on MapContainer
function MapRefCapture({ mapRef }: { mapRef: React.MutableRefObject<L.Map | null> }) {
    const map = useMap();
    useEffect(() => {
        mapRef.current = map;
        return () => { mapRef.current = null; };
    }, [map, mapRef]);
    return null;
}



const Map = ({ selectedProvince, selectedRegion, onProvinceSelect, pois = [], onAddToTrip, onDistrictSelect }: MapProps) => {
    const mapRef = useRef<L.Map | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);


    // Sync region filter → province on map (zoom in on select, zoom out on deselect)
    useEffect(() => {
        if (selectedRegion) {
            const provinceName = REGION_TO_PROVINCE[selectedRegion];
            if (provinceName) {
                onProvinceSelect(provinceName);
            }
        } else {
            // Region deselected → reset province to show full Sri Lanka
            onProvinceSelect(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedRegion]);

    // Handle fullscreen change (e.g. user presses Escape)
    useEffect(() => {
        const handleFSChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFSChange);
        return () => document.removeEventListener('fullscreenchange', handleFSChange);
    }, []);

    const toggleFullscreen = () => {
        if (!containerRef.current) return;
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    };

    // Map invalidateSize after fullscreen toggle
    useEffect(() => {
        if (mapRef.current) {
            setTimeout(() => mapRef.current?.invalidateSize(), 300);
        }
    }, [isFullscreen]);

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
        const isOthersDimmed = selectedProvince && !isSelected;

        return {
            fillColor: isSelected ? '#10b981' : isOthersDimmed ? '#9ca3af' : '#3b82f6',
            weight: isSelected ? 2 : 1,
            opacity: 1,
            color: 'white',
            dashArray: '3',
            fillOpacity: isSelected ? 0.4 : isOthersDimmed ? 0.3 : 0.2
        };
    };

    const districtStyle = () => ({
        fillColor: '#10b981',
        weight: 2,
        opacity: 1,
        color: 'white',
        dashArray: '3',
        fillOpacity: 0.4
    });

    const onEachProvince = (feature: any, layer: L.Layer) => {
        const provinceName = feature.properties.shapeName;

        layer.on({
            mouseover: (e) => {
                const target = e.target;
                if (selectedProvince !== provinceName) {
                    target.setStyle({
                        weight: 3,
                        color: '#666',
                        fillOpacity: 0.5
                    });
                    target.bringToFront();
                }
            },
            mouseout: (e) => {
                const target = e.target;
                const isSelected = selectedProvince === provinceName;
                const isOthersDimmed = selectedProvince && !isSelected;

                (target as L.Path).setStyle({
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
        layer.bindTooltip(provinceName.replace(' Province', ''), { sticky: true, direction: 'center', className: 'province-tooltip' });
    };

    const onEachDistrict = (feature: any, layer: L.Layer) => {
        const districtName = feature.properties.shapeName;
        layer.on({
            mouseover: (e) => {
                e.target.setStyle({ weight: 3, color: '#333', fillOpacity: 0.7 });
            },
            mouseout: (e) => {
                (e.target as L.Path).setStyle({ weight: 2, color: 'white', fillOpacity: 0.4 });
            },
            click: (e) => {
                L.DomEvent.stopPropagation(e.originalEvent);
                if (onDistrictSelect) onDistrictSelect(districtName);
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

    const getPoiIcon = (category: string) => categoryIcons[category] || defaultIcon;

    return (
        <div ref={containerRef} className={`relative w-full h-full ${isFullscreen ? 'bg-base-100' : ''}`}>
            {/* Controls overlay */}
            <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
                {selectedProvince && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onProvinceSelect(null);
                        }}
                        className="px-3 py-2 bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-medium rounded-lg shadow-lg hover:bg-white transition-all flex items-center gap-1.5"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12" /><path d="M3 3v9h9" /></svg>
                        Reset
                    </button>
                )}
                <button
                    onClick={toggleFullscreen}
                    className="p-2 bg-white/90 backdrop-blur-sm text-slate-800 rounded-lg shadow-lg hover:bg-white transition-all"
                    title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
            </div>

            {/* Map Legend */}
            <div className="absolute bottom-3 left-3 z-[1000] bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg text-xs">
                <div className="font-semibold mb-1.5 text-slate-700">Legend</div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                    <span className="flex items-center gap-1.5 text-slate-700"><Landmark size={14} className="text-[#8B5CF6]" /> Heritage</span>
                    <span className="flex items-center gap-1.5 text-slate-700"><TreePine size={14} className="text-[#10B981]" /> Nature</span>
                    <span className="flex items-center gap-1.5 text-slate-700"><Sparkles size={14} className="text-[#F59E0B]" /> Experience</span>
                    <span className="flex items-center gap-1.5 text-slate-700"><Utensils size={14} className="text-[#EF4444]" /> Food</span>
                </div>
            </div>

            <MapContainer
                center={center}
                zoom={zoom}
                scrollWheelZoom={true}
                doubleClickZoom={true}
                dragging={true}
                zoomControl={false}
                touchZoom={true}
                attributionControl={false}
                maxBounds={[[4.5, 78.0], [11.0, 83.5]]}
                maxBoundsViscosity={0.8}
                minZoom={7}
                maxZoom={16}
                className="w-full h-full min-h-[400px] rounded-xl z-0 bg-base-100"
                style={{ width: '100%', height: '100%' }}
            >
                <MapRefCapture mapRef={mapRef} />
                <MapUpdater center={center} zoom={zoom} />
                <ZoomControl position="bottomright" />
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
                            icon={getPoiIcon(poi.category)}
                        >
                            <Popup className="custom-popup" maxWidth={260}>
                                <div className="p-1 min-w-[220px]">
                                    <div className="relative h-28 w-full mb-2 rounded-lg overflow-hidden">
                                        <img src={poi.image} alt={poi.title} className="w-full h-full object-cover" />
                                        <div className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-white/90 backdrop-blur rounded text-[10px] font-bold uppercase tracking-wider text-slate-800">
                                            {poi.category}
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-sm leading-tight mb-0.5 text-slate-800">{poi.title}</h3>
                                    {poi.location && <p className="text-[10px] text-slate-500 mb-1">📍 {poi.location}</p>}
                                    <p className="text-xs text-slate-500 mb-2 line-clamp-2">{poi.shortDescription}</p>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/explore/${poi.id}`}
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
