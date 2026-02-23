'use client';
import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Clock, Ruler } from 'lucide-react';

import 'leaflet/dist/leaflet.css';

interface TripMapProps {
    markers: { lat: number; lng: number; label: string; day?: number }[];
    collapsed?: boolean;
    onToggleCollapse?: () => void;
    fullHeight?: boolean;
}

// Fix default marker icon
const defaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const dayIcon = (day: number) =>
    L.divIcon({
        html: `<div style="background:#0e4d64;color:white;width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;box-shadow:0 2px 8px rgba(0,0,0,0.2);border:2px solid white;">D${day}</div>`,
        className: 'custom-category-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
    });

function FitBounds({ markers }: { markers: { lat: number; lng: number }[] }) {
    const map = useMap();
    React.useEffect(() => {
        if (markers.length > 0) {
            const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
            map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
        }
    }, [markers, map]);
    return null;
}

// Estimate route distance and time
function estimateRoute(markers: { lat: number; lng: number }[]) {
    if (markers.length < 2) return { distance: 0, time: 0 };
    let total = 0;
    for (let i = 1; i < markers.length; i++) {
        const from = L.latLng(markers[i - 1].lat, markers[i - 1].lng);
        const to = L.latLng(markers[i].lat, markers[i].lng);
        total += from.distanceTo(to);
    }
    const distanceKm = Math.round(total / 1000);
    const timeHrs = Math.round((distanceKm / 40) * 10) / 10; // ~40km/h avg
    return { distance: distanceKm, time: timeHrs };
}

export const TripMap = ({ markers, collapsed = false, onToggleCollapse, fullHeight = false }: TripMapProps) => {
    const center: [number, number] = useMemo(() => {
        if (markers.length === 0) return [6.9271, 79.8612]; // Colombo default
        const avgLat = markers.reduce((s, m) => s + m.lat, 0) / markers.length;
        const avgLng = markers.reduce((s, m) => s + m.lng, 0) / markers.length;
        return [avgLat, avgLng];
    }, [markers]);

    const routePositions = useMemo(
        () => markers.map((m) => [m.lat, m.lng] as [number, number]),
        [markers]
    );

    const { distance, time } = useMemo(() => estimateRoute(markers), [markers]);

    return (
        <div className={`bg-white rounded-2xl border border-base-200 overflow-hidden flex flex-col ${fullHeight ? 'h-full w-full border-none rounded-none' : ''}`}>
            {/* Map Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-base-200">
                <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-primary" />
                    <h4 className="text-sm font-bold text-base-content">Trip Route</h4>
                    {markers.length > 1 && (
                        <div className="flex items-center gap-3 ml-3">
                            <span className="flex items-center gap-1 text-[10px] text-base-content/50 bg-base-100 px-2 py-0.5 rounded-full">
                                <Ruler className="w-3 h-3" /> {distance} km
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-base-content/50 bg-base-100 px-2 py-0.5 rounded-full">
                                <Clock className="w-3 h-3" /> ~{time} hrs
                            </span>
                        </div>
                    )}
                </div>
                {onToggleCollapse && (
                    <button
                        onClick={onToggleCollapse}
                        className="text-xs font-bold text-primary hover:text-primary/70 transition-colors"
                    >
                        {collapsed ? 'Show Map' : 'Hide'}
                    </button>
                )}
            </div>

            {/* Map Container */}
            {!collapsed && (
                <div className={`relative ${fullHeight ? 'flex-1 w-full h-full min-h-0' : 'h-[280px] lg:h-[320px]'}`}>
                    <MapContainer
                        center={center}
                        zoom={markers.length === 0 ? 8 : 11}
                        scrollWheelZoom={false}
                        className="h-full w-full z-0"
                        attributionControl={false}
                    >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {markers.length > 0 && <FitBounds markers={markers} />}

                        {markers.map((m, i) => (
                            <Marker
                                key={`${m.lat}-${m.lng}-${i}`}
                                position={[m.lat, m.lng]}
                                icon={m.day ? dayIcon(m.day) : defaultIcon}
                            >
                                <Popup>
                                    <div className="text-sm font-sans">
                                        <p className="font-bold">{m.label}</p>
                                        {m.day && <p className="text-xs text-gray-500">Day {m.day}</p>}
                                    </div>
                                </Popup>
                            </Marker>
                        ))}

                        {/* Primary route */}
                        {routePositions.length > 1 && (
                            <Polyline
                                positions={routePositions}
                                pathOptions={{ color: '#0e4d64', weight: 3, opacity: 0.8 }}
                            />
                        )}

                        {/* Secondary/alternative dashed route */}
                        {routePositions.length > 2 && (
                            <Polyline
                                positions={[routePositions[0], routePositions[routePositions.length - 1]]}
                                pathOptions={{ color: '#f4a261', weight: 2, opacity: 0.5, dashArray: '8,8' }}
                            />
                        )}
                    </MapContainer>
                </div>
            )}

            {/* No markers state */}
            {markers.length === 0 && !collapsed && (
                <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-base-100/50 backdrop-blur-sm pointer-events-none" style={{ top: '48px' }}>
                    <p className="text-xs text-base-content/40 font-bold">Add destinations to see your route</p>
                </div>
            )}
        </div>
    );
};
