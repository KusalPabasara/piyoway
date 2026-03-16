"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface DetailMapProps {
    markers: { lat: number; lng: number; name: string }[];
}

// Auto-fit bounds when multiple markers exist
function FitBounds({ markers }: { markers: { lat: number; lng: number }[] }) {
    const map = useMap();

    useEffect(() => {
        if (markers.length > 1) {
            const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
            map.fitBounds(bounds, { padding: [40, 40] });
        }
    }, [map, markers]);

    return null;
}

export default function DetailMap({ markers }: DetailMapProps) {
    if (markers.length === 0) return null;

    const center: [number, number] = [markers[0].lat, markers[0].lng];
    const zoom = markers.length > 1 ? 12 : 14;

    return (
        <MapContainer
            center={center}
            zoom={zoom}
            scrollWheelZoom={false}
            className="w-full h-[350px]"
            style={{ zIndex: 0 }}
        >
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            {markers.map((m, i) => (
                <Marker key={i} position={[m.lat, m.lng]}>
                    <Popup>
                        <span className="font-bold text-sm">{m.name}</span>
                    </Popup>
                </Marker>
            ))}
            <FitBounds markers={markers} />
        </MapContainer>
    );
}
