'use client';

import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF } from '@react-google-maps/api';
import { Navigation, Clock, Ruler, ExternalLink } from 'lucide-react';

interface TripMapProps {
    markers: { lat: number; lng: number; label: string; day?: number; stopNumber?: number }[];
    collapsed?: boolean;
    onToggleCollapse?: () => void;
    fullHeight?: boolean;
}

import { GOOGLE_MAPS_LOADER_OPTIONS } from '../../lib/google-maps';
import { logger } from '../../lib/logger';

const mapContainerStyle = {
    width: '100%',
    height: '100%',
};

const options = {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true,
    styles: [
        {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
        },
    ],
};

export const TripMap = ({ markers, collapsed = false, onToggleCollapse, fullHeight = false }: TripMapProps) => {
    const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

    const [selectedMarker, setSelectedMarker] = useState<number | null>(null);
    // Directions removed to simplify and troubleshoot loading error
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const onLoad = useCallback((m: google.maps.Map) => setMap(m), []);

    // Stable Fit bounds - Reactive to both Map instance and Markers
    useEffect(() => {
        if (map && markers.length > 0 && isLoaded) {
            try {
                const bounds = new window.google.maps.LatLngBounds();
                markers.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
                map.fitBounds(bounds);
                
                const listener = window.google.maps.event.addListenerOnce(map, 'idle', () => {
                    if (map.getZoom()! > 14) map.setZoom(14);
                });
            } catch (err) {
                logger.error(err, { context: 'FitBounds failed' });
            }
        }
    }, [map, markers, isLoaded]);

    const center = useMemo(() => {
        if (markers.length === 0) return { lat: 6.9271, lng: 79.8612 }; // Colombo
        const avgLat = markers.reduce((s, m) => s + m.lat, 0) / markers.length;
        const avgLng = markers.reduce((s, m) => s + m.lng, 0) / markers.length;
        return { lat: avgLat, lng: avgLng };
    }, [markers]);

    if (!isLoaded) return (
        <div className="w-full h-full bg-base-200 animate-pulse flex items-center justify-center text-xs text-base-content/30 min-h-[280px]">
            Loading Map...
        </div>
    );

    return (
        <div className={`bg-white rounded-2xl border border-base-200 overflow-hidden flex flex-col ${fullHeight ? 'h-full w-full border-none rounded-none' : ''}`}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-base-200">
                <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-primary" />
                    <h4 className="text-sm font-bold text-base-content">Trip Route</h4>
                    {markers.length > 1 && (
                        <div className="flex items-center gap-3 ml-3">
                            <a
                                href={`https://www.google.com/maps/dir/?api=1&origin=${markers[0].lat},${markers[0].lng}&destination=${markers[markers.length - 1].lat},${markers[markers.length - 1].lng}${markers.length > 2 ? `&waypoints=${markers.slice(1, -1).map(m => `${m.lat},${m.lng}`).join('|')}` : ''}&travelmode=driving`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-[10px] text-primary bg-primary/10 hover:bg-primary/20 px-3 py-1 rounded-full transition-colors font-bold group shadow-sm"
                                title="Open entire route in Google Maps"
                            >
                                <ExternalLink className="w-2.5 h-2.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                View in Google Maps
                            </a>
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

            {!collapsed && (
                <div className={`relative ${fullHeight ? 'flex-1 w-full h-full min-h-0' : 'h-[280px] lg:h-[320px]'}`}>
                    <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={center}
                        zoom={markers.length === 0 ? 8 : 11}
                        onLoad={onLoad}
                        options={options}
                    >
                        {markers.map((m, i) => (
                            <MarkerF
                                key={`${m.lat}-${m.lng}-${i}`}
                                position={{ lat: m.lat, lng: m.lng }}
                                label={m.stopNumber ? {
                                    text: m.stopNumber.toString(),
                                    color: 'white',
                                    fontSize: '11px',
                                    fontWeight: '700'
                                } : undefined}
                                onClick={() => setSelectedMarker(i)}
                            >
                                {selectedMarker === i && (
                                    <InfoWindowF onCloseClick={() => setSelectedMarker(null)}>
                                        <div className="text-sm p-1">
                                            <p className="font-bold text-gray-900">{m.label}</p>
                                            <p className="text-xs text-gray-500">
                                                {m.stopNumber ? `Stop ${m.stopNumber} ` : ''}
                                                {m.day ? `(Day ${m.day})` : '(Unscheduled)'}
                                            </p>
                                        </div>
                                    </InfoWindowF>
                                )}
                            </MarkerF>
                        ))}

                        {/* Routing lines removed as requested */}
                    </GoogleMap>

                    {markers.length === 0 && (
                        <div className="absolute inset-0 z-[10] flex items-center justify-center bg-base-100/50 backdrop-blur-sm pointer-events-none">
                            <p className="text-xs text-base-content/40 font-bold">Add destinations to see your route</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
