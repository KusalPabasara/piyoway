"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleF, GoogleMap, InfoWindowF, MarkerF, useJsApiLoader } from "@react-google-maps/api";

type Poi = {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  category?: string;
  image?: string;
  district?: string;
  location?: string;
  price?: string;
  duration?: string;
  isAdded?: boolean;
};

type FocusPoint = {
  latitude: number;
  longitude: number;
};

type Props = {
  pois: Poi[];
  selectedDistrict?: string | null;
  selectedRegionOverlay?: { lat: number; lng: number; radius: number } | null;
  regionFocusPoints?: FocusPoint[];
  districtFocusPoints?: FocusPoint[];
  onOpenDetail?: (poiId: string) => void;
  onAddToTrip?: (poiId: string) => void;
  highlightedPoiId?: string | null;
};

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  minHeight: "400px",
};

import { GOOGLE_MAPS_LOADER_OPTIONS } from "../../lib/google-maps";

const MIN_ZOOM = 6;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const latRad = (lat: number) => {
  const sin = Math.sin((lat * Math.PI) / 180);
  const radX2 = Math.log((1 + sin) / (1 - sin)) / 2;
  return Math.max(Math.min(radX2, Math.PI), -Math.PI) / 2;
};

export default function GoogleMapView({
  pois,
  selectedDistrict = null,
  selectedRegionOverlay = null,
  regionFocusPoints = [],
  districtFocusPoints = [],
  onOpenDetail,
  onAddToTrip,
  highlightedPoiId = null,
}: Props) {
  const [activePoiId, setActivePoiId] = useState<string | null>(null);
  const [regionHaloRadius, setRegionHaloRadius] = useState<number | null>(null);
  const [wavePhase, setWavePhase] = useState(0);
  const mapRef = useRef<google.maps.Map | null>(null);
  const cameraAnimationRef = useRef<number | null>(null);
  const haloAnimationRef = useRef<number | null>(null);
  const waveAnimationRef = useRef<number | null>(null);
  const regionHaloRadiusRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

  const clearHoverCloseTimer = useCallback(() => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const openPoiPopup = useCallback((poiId: string) => {
    clearHoverCloseTimer();
    setActivePoiId(poiId);
  }, [clearHoverCloseTimer]);

  const schedulePoiPopupClose = useCallback(() => {
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = setTimeout(() => {
      setActivePoiId(null);
      hoverCloseTimerRef.current = null;
    }, 140);
  }, [clearHoverCloseTimer]);

  const center = useMemo(() => {
    if (!pois.length) return { lat: 6.0535, lng: 80.2210 }; // fallback: Galle
    const lat = pois.reduce((s, p) => s + p.latitude, 0) / pois.length;
    const lng = pois.reduce((s, p) => s + p.longitude, 0) / pois.length;
    return { lat, lng };
  }, [pois]);

  const computeViewForPoints = useCallback((points: FocusPoint[], maxZoom: number) => {
    const map = mapRef.current;
    if (!map || points.length === 0) return null;

    let minLat = points[0].latitude;
    let maxLat = points[0].latitude;
    let minLng = points[0].longitude;
    let maxLng = points[0].longitude;

    points.forEach((p) => {
      if (p.latitude < minLat) minLat = p.latitude;
      if (p.latitude > maxLat) maxLat = p.latitude;
      if (p.longitude < minLng) minLng = p.longitude;
      if (p.longitude > maxLng) maxLng = p.longitude;
    });

    const latPad = Math.max((maxLat - minLat) * 0.2, 0.06);
    const lngPad = Math.max((maxLng - minLng) * 0.2, 0.06);

    minLat -= latPad;
    maxLat += latPad;
    minLng -= lngPad;
    maxLng += lngPad;

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;

    const mapDiv = map.getDiv();
    const mapWidth = Math.max(mapDiv.clientWidth, 320);
    const mapHeight = Math.max(mapDiv.clientHeight, 220);

    const latFraction = Math.max((latRad(maxLat) - latRad(minLat)) / Math.PI, 0.000001);
    const lngDiff = maxLng - minLng;
    const lngFraction = Math.max(((lngDiff < 0 ? lngDiff + 360 : lngDiff) / 360), 0.000001);

    const zoomLat = Math.log(mapHeight / 256 / latFraction) / Math.LN2;
    const zoomLng = Math.log(mapWidth / 256 / lngFraction) / Math.LN2;

    const zoom = Math.max(MIN_ZOOM, Math.min(maxZoom, Math.floor(Math.min(zoomLat, zoomLng))));

    return {
      center: { lat: centerLat, lng: centerLng },
      zoom,
    };
  }, []);

  const animateCameraTo = useCallback((targetCenter: { lat: number; lng: number }, targetZoom: number, duration = 550) => {
    const map = mapRef.current;
    if (!map || typeof google === "undefined") return;

    const startCenter = map.getCenter();
    const startZoom = map.getZoom() ?? targetZoom;
    const fromLat = startCenter?.lat() ?? targetCenter.lat;
    const fromLng = startCenter?.lng() ?? targetCenter.lng;

    if (cameraAnimationRef.current) {
      cancelAnimationFrame(cameraAnimationRef.current);
    }

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeInOutCubic(progress);

      map.setCenter({
        lat: fromLat + (targetCenter.lat - fromLat) * eased,
        lng: fromLng + (targetCenter.lng - fromLng) * eased,
      });
      map.setZoom(startZoom + (targetZoom - startZoom) * eased);

      if (progress < 1) {
        cameraAnimationRef.current = requestAnimationFrame(tick);
      } else {
        map.setCenter(targetCenter);
        map.setZoom(targetZoom);
        cameraAnimationRef.current = null;
      }
    };

    cameraAnimationRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!selectedRegionOverlay) {
      regionHaloRadiusRef.current = null;
      setRegionHaloRadius(null);
      return;
    }

    const start = regionHaloRadiusRef.current ?? selectedRegionOverlay.radius * 0.78;
    const end = selectedRegionOverlay.radius;

    if (haloAnimationRef.current) {
      cancelAnimationFrame(haloAnimationRef.current);
    }

    const startTime = performance.now();
    const duration = 520;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = easeInOutCubic(progress);
      const value = start + (end - start) * eased;
      regionHaloRadiusRef.current = value;
      setRegionHaloRadius(value);

      if (progress < 1) {
        haloAnimationRef.current = requestAnimationFrame(tick);
      } else {
        haloAnimationRef.current = null;
      }
    };

    haloAnimationRef.current = requestAnimationFrame(tick);
  }, [selectedRegionOverlay]);

  useEffect(() => {
    if (!selectedRegionOverlay) {
      setWavePhase(0);
      if (waveAnimationRef.current) {
        cancelAnimationFrame(waveAnimationRef.current);
        waveAnimationRef.current = null;
      }
      return;
    }

    const cycleMs = 1700;

    const tick = (now: number) => {
      const phase = (now % cycleMs) / cycleMs;
      setWavePhase(phase);
      waveAnimationRef.current = requestAnimationFrame(tick);
    };

    waveAnimationRef.current = requestAnimationFrame(tick);

    return () => {
      if (waveAnimationRef.current) {
        cancelAnimationFrame(waveAnimationRef.current);
        waveAnimationRef.current = null;
      }
    };
  }, [selectedRegionOverlay]);

  useEffect(() => {
    if (!mapRef.current) return;

    if (selectedDistrict && districtFocusPoints.length > 0) {
      const view = computeViewForPoints(districtFocusPoints, 10);
      if (view) animateCameraTo(view.center, view.zoom, 520);
      return;
    }

    if (selectedRegionOverlay && regionFocusPoints.length > 0) {
      const view = computeViewForPoints(regionFocusPoints, 9);
      if (view) animateCameraTo(view.center, view.zoom, 560);
      return;
    }

    if (pois.length > 0) {
      const view = computeViewForPoints(
        pois.map((p) => ({ latitude: p.latitude, longitude: p.longitude })),
        8,
      );
      if (view) animateCameraTo(view.center, view.zoom, 450);
    }
  }, [
    selectedDistrict,
    districtFocusPoints,
    selectedRegionOverlay,
    regionFocusPoints,
    pois,
    computeViewForPoints,
    animateCameraTo,
  ]);

  useEffect(() => {
    if (!highlightedPoiId || !mapRef.current || typeof google === "undefined") return;
    const poi = pois.find((p) => p.id === highlightedPoiId);
    if (!poi) return;
    const currentZoom = mapRef.current.getZoom() ?? 10;
    animateCameraTo({ lat: poi.latitude, lng: poi.longitude }, currentZoom, 350);
  }, [highlightedPoiId, pois, animateCameraTo]);

  useEffect(() => {
    return () => {
      if (cameraAnimationRef.current) cancelAnimationFrame(cameraAnimationRef.current);
      if (haloAnimationRef.current) cancelAnimationFrame(haloAnimationRef.current);
      if (waveAnimationRef.current) cancelAnimationFrame(waveAnimationRef.current);
      clearHoverCloseTimer();
    };
  }, [clearHoverCloseTimer]);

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
      onClick={() => {
        clearHoverCloseTimer();
        setActivePoiId(null);
      }}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        minZoom: 6,
        maxZoom: 16,
      }}
    >
      {selectedRegionOverlay && (
        <>
          {(() => {
            const baseRadius = regionHaloRadius ?? selectedRegionOverlay.radius;
            const wave1 = wavePhase;
            const wave2 = (wavePhase + 0.33) % 1;
            const wave3 = (wavePhase + 0.66) % 1;

            const mkWave = (wave: number) => ({
              radius: baseRadius * (1 + wave * 0.7),
              opacity: 0.22 * (1 - wave),
              strokeOpacity: 0.55 * (1 - wave),
            });

            const w1 = mkWave(wave1);
            const w2 = mkWave(wave2);
            const w3 = mkWave(wave3);

            return (
              <>
                <CircleF
                  center={{ lat: selectedRegionOverlay.lat, lng: selectedRegionOverlay.lng }}
                  radius={w1.radius}
                  options={{
                    fillColor: "#38bdf8",
                    fillOpacity: w1.opacity,
                    strokeColor: "#38bdf8",
                    strokeOpacity: w1.strokeOpacity,
                    strokeWeight: 1.2,
                    clickable: false,
                  }}
                />
                <CircleF
                  center={{ lat: selectedRegionOverlay.lat, lng: selectedRegionOverlay.lng }}
                  radius={w2.radius}
                  options={{
                    fillColor: "#22d3ee",
                    fillOpacity: w2.opacity,
                    strokeColor: "#22d3ee",
                    strokeOpacity: w2.strokeOpacity,
                    strokeWeight: 1.1,
                    clickable: false,
                  }}
                />
                <CircleF
                  center={{ lat: selectedRegionOverlay.lat, lng: selectedRegionOverlay.lng }}
                  radius={w3.radius}
                  options={{
                    fillColor: "#67e8f9",
                    fillOpacity: w3.opacity,
                    strokeColor: "#67e8f9",
                    strokeOpacity: w3.strokeOpacity,
                    strokeWeight: 1,
                    clickable: false,
                  }}
                />
              </>
            );
          })()}
          <CircleF
            center={{ lat: selectedRegionOverlay.lat, lng: selectedRegionOverlay.lng }}
            radius={(regionHaloRadius ?? selectedRegionOverlay.radius) * 1.05}
            options={{
              fillColor: "#22d3ee",
              fillOpacity: 0.06,
              strokeColor: "#67e8f9",
              strokeOpacity: 0.45,
              strokeWeight: 1.2,
              clickable: false,
            }}
          />
          <CircleF
            center={{ lat: selectedRegionOverlay.lat, lng: selectedRegionOverlay.lng }}
            radius={regionHaloRadius ?? selectedRegionOverlay.radius}
            options={{
              fillColor: "#0ea5e9",
              fillOpacity: 0.1,
              strokeColor: "#38bdf8",
              strokeOpacity: 0.75,
              strokeWeight: 2,
              clickable: false,
            }}
          />
        </>
      )}

      {pois.map((poi) => {
        const isActive = activePoiId === poi.id;
        const isHighlighted = highlightedPoiId === poi.id;
        const iconUrl = isActive || isHighlighted
          ? "http://maps.google.com/mapfiles/ms/icons/blue-dot.png"
          : poi.isAdded
            ? "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
            : "http://maps.google.com/mapfiles/ms/icons/red-dot.png";

        return (
          <MarkerF
            key={poi.id}
            position={{ lat: poi.latitude, lng: poi.longitude }}
            icon={{ url: iconUrl }}
            zIndex={isActive ? 20 : isHighlighted ? 15 : 1}
            onMouseOver={() => openPoiPopup(poi.id)}
            onMouseOut={schedulePoiPopupClose}
            onClick={() => openPoiPopup(poi.id)}
          />
        );
      })}

      {pois.map((poi) =>
        activePoiId === poi.id ? (
          <InfoWindowF
            key={`info-${poi.id}`}
            position={{ lat: poi.latitude, lng: poi.longitude }}
            onCloseClick={() => {
              clearHoverCloseTimer();
              setActivePoiId(null);
            }}
          >
            <div
              className="w-[280px] space-y-3 text-slate-900"
              onMouseEnter={clearHoverCloseTimer}
              onMouseLeave={schedulePoiPopupClose}
            >
              {poi.image && (
                <div className="h-28 w-full overflow-hidden rounded-lg border border-slate-200">
                  <img
                    src={poi.image}
                    alt={poi.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              <div className="space-y-1">
                <p className="text-base font-semibold leading-tight text-slate-800">{poi.title}</p>
                <p className="text-[11px] text-slate-600">
                  {[poi.location, poi.district].filter(Boolean).join(" • ") || "Sri Lanka"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] text-slate-700">
                {poi.duration && <span className="rounded-full bg-slate-100 px-2.5 py-1">{poi.duration}</span>}
                {poi.price && <span className="rounded-full bg-slate-100 px-2.5 py-1">{poi.price}</span>}
                {poi.category && <span className="rounded-full bg-slate-100 px-2.5 py-1 capitalize">{poi.category}</span>}
              </div>

              <div className="flex gap-2 pt-1">
                {onOpenDetail && (
                  <button
                    type="button"
                    className="rounded-full bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-700"
                    onClick={() => {
                      clearHoverCloseTimer();
                      setActivePoiId(null);
                      onOpenDetail(poi.id);
                    }}
                  >
                    Details
                  </button>
                )}
                {onAddToTrip && (
                  <button
                    type="button"
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold text-white transition-colors ${poi.isAdded ? 'bg-emerald-500 cursor-not-allowed' : 'bg-sky-700 hover:bg-sky-600'}`}
                    onClick={() => {
                      if (poi.isAdded) return;
                      clearHoverCloseTimer();
                      setActivePoiId(null);
                      onAddToTrip(poi.id);
                    }}
                    disabled={poi.isAdded}
                  >
                    {poi.isAdded ? 'Added' : 'Add to Cart'}
                  </button>
                )}
              </div>
            </div>
          </InfoWindowF>
        ) : null
      )}
    </GoogleMap>
  );
}
