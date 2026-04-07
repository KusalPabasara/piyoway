"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleF, GoogleMap, InfoWindowF, MarkerF, useJsApiLoader } from "@react-google-maps/api";

type Poi = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  category?: string;
  district?: string;
  location?: string;
  price?: string;
  duration?: string;
  isAdded?: boolean;
};

type DistrictOverlay = {
  district: string;
  lat: number;
  lng: number;
  count: number;
};

type FocusPoint = {
  latitude: number;
  longitude: number;
};

type Props = {
  pois: Poi[];
  districtOverlays?: DistrictOverlay[];
  selectedDistrict?: string | null;
  onDistrictSelect?: (district: string | null) => void;
  selectedRegionOverlay?: { lat: number; lng: number; radius: number } | null;
  regionFocusPoints?: FocusPoint[];
  districtFocusPoints?: FocusPoint[];
  onOpenDetail?: (poiId: string) => void;
  onAddToTrip?: (poiId: string) => void;
};

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  minHeight: "400px",
};

import { GOOGLE_MAPS_LOADER_OPTIONS } from "../../lib/google-maps";

export default function GoogleMapView({
  pois,
  districtOverlays = [],
  selectedDistrict = null,
  onDistrictSelect,
  selectedRegionOverlay = null,
  regionFocusPoints = [],
  districtFocusPoints = [],
  onOpenDetail,
  onAddToTrip,
}: Props) {
  const [activePoiId, setActivePoiId] = useState<string | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const didInitialFit = useRef(false);

  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

  const center = useMemo(() => {
    if (!pois.length) return { lat: 6.0535, lng: 80.2210 }; // fallback: Galle
    const lat = pois.reduce((s, p) => s + p.latitude, 0) / pois.length;
    const lng = pois.reduce((s, p) => s + p.longitude, 0) / pois.length;
    return { lat, lng };
  }, [pois]);

  const fitToPoints = useCallback((points: FocusPoint[], padding = 80) => {
    if (!mapRef.current || points.length === 0 || typeof google === "undefined") return;
    const bounds = new google.maps.LatLngBounds();
    points.forEach((p) => bounds.extend({ lat: p.latitude, lng: p.longitude }));
    mapRef.current.fitBounds(bounds, padding);
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    if (selectedDistrict && districtFocusPoints.length > 0) {
      fitToPoints(districtFocusPoints, 110);
      return;
    }

    if (selectedRegionOverlay && regionFocusPoints.length > 0) {
      fitToPoints(regionFocusPoints, 100);
      return;
    }

    if (!didInitialFit.current && pois.length > 0) {
      fitToPoints(pois.map((p) => ({ latitude: p.latitude, longitude: p.longitude })), 90);
      didInitialFit.current = true;
    }
  }, [
    selectedDistrict,
    districtFocusPoints,
    selectedRegionOverlay,
    regionFocusPoints,
    pois,
    fitToPoints,
  ]);

  if (!isLoaded) {
    return <div className="w-full h-full min-h-[400px] rounded-xl bg-base-200 animate-pulse" />;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={8}
      onLoad={(map) => {
        mapRef.current = map;
      }}
      onClick={() => setActivePoiId(null)}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
      }}
    >
      {selectedRegionOverlay && (
        <CircleF
          center={{ lat: selectedRegionOverlay.lat, lng: selectedRegionOverlay.lng }}
          radius={selectedRegionOverlay.radius}
          options={{
            fillColor: "#0ea5e9",
            fillOpacity: 0.08,
            strokeColor: "#38bdf8",
            strokeOpacity: 0.65,
            strokeWeight: 1.5,
            clickable: false,
          }}
        />
      )}

      {districtOverlays.map((district) => {
        const isActive = (selectedDistrict || "").toLowerCase() === district.district.toLowerCase();
        return (
          <CircleF
            key={`district-${district.district}`}
            center={{ lat: district.lat, lng: district.lng }}
            radius={isActive ? 15000 : 11000}
            onClick={() => onDistrictSelect?.(isActive ? null : district.district)}
            options={{
              fillColor: isActive ? "#0ea5e9" : "#334155",
              fillOpacity: isActive ? 0.18 : 0.08,
              strokeColor: isActive ? "#38bdf8" : "#64748b",
              strokeOpacity: 0.8,
              strokeWeight: isActive ? 2 : 1,
              clickable: true,
            }}
          />
        );
      })}

      {pois.map((poi) => (
        <MarkerF
          key={poi.id}
          position={{ lat: poi.latitude, lng: poi.longitude }}
          icon={{
            url: poi.isAdded
              ? "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
              : "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
          }}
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
            <div className="w-[220px] space-y-2">
              <p className="text-sm font-semibold leading-tight">{poi.title}</p>
              <p className="text-[11px] text-gray-600">
                {[poi.location, poi.district].filter(Boolean).join(" • ") || "Sri Lanka"}
              </p>
              <div className="flex gap-2 text-[11px] text-gray-700">
                {poi.duration && <span className="rounded bg-gray-100 px-2 py-0.5">{poi.duration}</span>}
                {poi.price && <span className="rounded bg-gray-100 px-2 py-0.5">{poi.price}</span>}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  className="rounded bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-700"
                  onClick={() => onOpenDetail?.(poi.id)}
                >
                  Details
                </button>
                <button
                  type="button"
                  className="rounded bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-600"
                  onClick={() => onAddToTrip?.(poi.id)}
                >
                  Add to Trip
                </button>
              </div>
            </div>
          </InfoWindowF>
        ) : null
      )}
    </GoogleMap>
  );
}
