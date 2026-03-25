"use client";

import { useCallback, useState } from "react";
import { GoogleMap, useJsApiLoader, MarkerF } from "@react-google-maps/api";

import { GOOGLE_MAPS_LOADER_OPTIONS } from "../../../lib/google-maps";

interface DetailMapProps {
    markers: { lat: number; lng: number; name: string }[];
}

const mapContainerStyle = {
    width: "100%",
    height: "350px",
    borderRadius: "1rem",
};

export default function DetailMap({ markers }: DetailMapProps) {
    const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

    const [map, setMap] = useState<google.maps.Map | null>(null);

    const onLoad = useCallback(function callback(map: google.maps.Map) {
        if (markers.length > 0) {
            const bounds = new window.google.maps.LatLngBounds();
            markers.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
            map.fitBounds(bounds);
            
            // If only one marker, zoom in a bit more
            if (markers.length === 1) {
                const listener = window.google.maps.event.addListener(map, 'idle', () => {
                    if (map.getZoom()! > 14) map.setZoom(14);
                    window.google.maps.event.removeListener(listener);
                });
            }
        }
        setMap(map);
    }, [markers]);

    const onUnmount = useCallback(function callback(map: google.maps.Map) {
        setMap(null);
    }, []);

    if (!isLoaded) return (
        <div className="w-full h-[350px] bg-base-200 rounded-2xl animate-pulse flex items-center justify-center text-xs text-base-content/30">
            Loading Google Maps...
        </div>
    );

    if (markers.length === 0) return null;

    const center = {
        lat: markers[0].lat,
        lng: markers[0].lng,
    };

    return (
        <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={center}
            zoom={14}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={{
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
            }}
        >
            {markers.map((m, i) => (
                <MarkerF
                    key={i}
                    position={{ lat: m.lat, lng: m.lng }}
                    title={m.name}
                />
            ))}
        </GoogleMap>
    );
}
