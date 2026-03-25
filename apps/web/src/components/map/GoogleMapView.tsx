"use client";
import { useMemo, useState } from "react";
import { GoogleMap, MarkerF, InfoWindowF, useJsApiLoader } from "@react-google-maps/api";

type Poi = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  category?: string;
  icon?: string | google.maps.Icon | google.maps.Symbol;
};

type Props = {
  pois: Poi[];
};

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  minHeight: "400px",
};

import { GOOGLE_MAPS_LOADER_OPTIONS } from "../../lib/google-maps";

export default function GoogleMapView({ pois }: Props) {
  const [activePoiId, setActivePoiId] = useState<string | null>(null);

  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

  const center = useMemo(() => {
    if (!pois.length) return { lat: 6.0535, lng: 80.2210 }; // fallback: Galle
    const lat = pois.reduce((s, p) => s + p.latitude, 0) / pois.length;
    const lng = pois.reduce((s, p) => s + p.longitude, 0) / pois.length;
    return { lat, lng };
  }, [pois]);

  if (!isLoaded) {
    return <div className="w-full h-full min-h-[400px] rounded-xl bg-base-200 animate-pulse" />;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={8}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
      }}
    >
      {pois.map((poi) => (
        <MarkerF
          key={poi.id}
          position={{ lat: poi.latitude, lng: poi.longitude }}
          icon={poi.icon}
          onClick={() => setActivePoiId(poi.id)}
        />
      ))}
      {pois.map((poi) =>
        activePoiId === poi.id ? (
          <InfoWindowF
            key={`info-${poi.id}`}
            position={{ lat: poi.latitude, lng: poi.longitude }}
            onCloseClick={() => setActivePoiId(null)}
          >
            <div className="text-sm font-medium">{poi.title}</div>
          </InfoWindowF>
        ) : null
      )}
    </GoogleMap>
  );
}
