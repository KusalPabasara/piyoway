"use client";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleF, GoogleMap, InfoWindowF, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { useTheme } from "next-themes";
import districtGeoJson from "../../data/geo/districts.json";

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
  onSelectDistrict?: (districtName: string | null) => void;
  highlightedPoiId?: string | null;
  compactMode?: boolean;
};

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
};

import { GOOGLE_MAPS_LOADER_OPTIONS } from "../../lib/google-maps";

const MIN_ZOOM = 6;

const MAX_LABEL_CHARS = 10;

const truncateLabel = (value: string) => {
  const text = value.trim();
  if (text.length <= MAX_LABEL_CHARS) return text;
  return `${text.slice(0, MAX_LABEL_CHARS - 1)}…`;
};

const getPillLabelIcon = (title: string) => {
  const text = truncateLabel(title);
  const charWidth = 4.6;
  const horizontalPadding = 8;
  const width = Math.max(48, Math.min(100, Math.round(text.length * charWidth + horizontalPadding)));
  const height = 20;
  const radius = 10;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="piyowayLabelGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#016e36"/>
          <stop offset="100%" stop-color="#2b6b5b"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="url(#piyowayLabelGradient)"/>
      <text x="${width / 2}" y="${height / 2 + 0.5}" text-anchor="middle" dominant-baseline="middle" fill="#f8fafc" font-size="8" font-weight="400" font-family="Inter, Segoe UI, Arial, sans-serif" letter-spacing="0.2">${text}</text>
    </svg>
  `;

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    size: new google.maps.Size(width, height),
    scaledSize: new google.maps.Size(width, height),
    anchor: new google.maps.Point(width / 2, height + 40),
  };
};

const getGlowRingIcon = (isActive: boolean) => {
  const size = isActive ? 108 : 92;
  const radius = isActive ? 34 : 28;
  const coreRadius = isActive ? 12 : 10;
  const glowOpacity = isActive ? 0.42 : 0.34;
  const ringOpacity = isActive ? 0.95 : 0.82;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="piyowayMapGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(34,211,238,${glowOpacity})"/>
          <stop offset="60%" stop-color="rgba(56,189,248,0.22)"/>
          <stop offset="100%" stop-color="rgba(56,189,248,0)"/>
        </radialGradient>
      </defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="url(#piyowayMapGlow)"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${coreRadius}" fill="rgba(14,165,233,0.36)"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${coreRadius + 6}" fill="none" stroke="rgba(103,232,249,${ringOpacity})" stroke-width="2.6"/>
    </svg>
  `;

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    size: new google.maps.Size(size, size),
    scaledSize: new google.maps.Size(size, size),
    anchor: new google.maps.Point(size / 2, size / 2),
  };
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const latRad = (lat: number) => {
  const sin = Math.sin((lat * Math.PI) / 180);
  const radX2 = Math.log((1 + sin) / (1 - sin)) / 2;
  return Math.max(Math.min(radX2, Math.PI), -Math.PI) / 2;
};

const normalizeDistrictName = (value: string | null | undefined) =>
  String(value || "").replace(/\s+District$/i, "").trim().toLowerCase();

const hashString = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const getDistrictStrokeColor = (
  districtName: string | null | undefined,
  isDarkTheme: boolean,
  variant: "base" | "selected" | "hover",
) => {
  const normalized = normalizeDistrictName(districtName);
  if (!normalized) {
    return isDarkTheme ? "#94a3b8" : "#2563eb";
  }

  const hue = hashString(normalized) % 360;
  const saturation = isDarkTheme ? 72 : 78;

  let lightness = isDarkTheme ? 58 : 44;
  if (variant === "selected") {
    lightness = isDarkTheme ? 68 : 36;
  } else if (variant === "hover") {
    lightness = isDarkTheme ? 76 : 52;
  }

  return `hsl(${hue} ${saturation}% ${lightness}%)`;
};

export default function GoogleMapView({
  pois,
  selectedDistrict = null,
  selectedRegionOverlay = null,
  regionFocusPoints = [],
  districtFocusPoints = [],
  onOpenDetail,
  onAddToTrip,
  onSelectDistrict,
  highlightedPoiId = null,
  compactMode = false,
}: Props) {
  const { theme, resolvedTheme } = useTheme();
  const [activePoiId, setActivePoiId] = useState<string | null>(null);
  const [regionHaloRadius, setRegionHaloRadius] = useState<number | null>(null);
  const [wavePhase, setWavePhase] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<google.maps.Map | null>(null);
  const cameraAnimationRef = useRef<number | null>(null);
  const haloAnimationRef = useRef<number | null>(null);
  const waveAnimationRef = useRef<number | null>(null);
  const regionHaloRadiusRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);
  const activeTheme = resolvedTheme || theme;
  const isDarkTheme = activeTheme === "sltour-dark" || activeTheme === "dark";

  const popupCardClass = isDarkTheme
    ? "poi-popup-card max-w-[90vw] md:max-w-[340px] space-y-2.5 rounded-2xl border border-slate-700/90 bg-gradient-to-b from-slate-900 to-slate-950 p-3 md:p-3.5 text-slate-100 shadow-[0_18px_44px_rgba(2,6,23,0.65)]"
    : "poi-popup-card max-w-[90vw] md:max-w-[340px] space-y-2.5 rounded-2xl border border-sky-100/80 bg-gradient-to-b from-white to-slate-50 p-3 md:p-3.5 text-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.18)]";

  const imageWrapClass = isDarkTheme
    ? "relative h-24 md:h-28 w-full overflow-hidden rounded-xl border border-slate-700/80"
    : "relative h-24 md:h-28 w-full overflow-hidden rounded-xl border border-slate-200/90";

  const chipClass = isDarkTheme
    ? "rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] md:text-[11px]"
    : "rounded-full border border-sky-100 bg-sky-50 px-2 py-0.5 text-[10px] md:text-[11px]";

  const detailBtnClass = isDarkTheme
    ? "flex-1 rounded-xl border border-slate-500 bg-slate-800 px-3 py-2 text-[11px] md:text-[11px] font-semibold text-slate-100 text-center shadow-sm transition-colors hover:bg-slate-700"
    : "flex-1 rounded-xl border border-slate-400 bg-white px-3 py-2 text-[11px] md:text-[11px] font-semibold text-slate-800 text-center shadow-sm transition-colors hover:bg-slate-100";

  const addBtnClass = isDarkTheme
    ? "flex-1 rounded-xl px-3 py-2 text-[11px] font-semibold text-white text-center shadow-sm transition-colors bg-blue-600 hover:bg-blue-500"
    : "flex-1 rounded-xl px-3 py-2 text-[11px] font-semibold text-white text-center shadow-sm transition-colors bg-blue-700 hover:bg-blue-600";

  const clearHoverCloseTimer = useCallback(() => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const openPoiPopup = useCallback((poiId: string) => {
    clearHoverCloseTimer();
    setActivePoiId((prev) => (prev === poiId ? prev : poiId));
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
    const poi = pois.find((p) => String(p.id) === String(highlightedPoiId));
    if (!poi) return;
    const currentZoom = mapRef.current.getZoom() ?? 10;
    const targetZoom = compactMode ? Math.min(14, Math.max(11, currentZoom + 2)) : currentZoom;
    const animationDuration = compactMode ? 220 : 350;
    animateCameraTo({ lat: poi.latitude, lng: poi.longitude }, targetZoom, animationDuration);
  }, [highlightedPoiId, pois, compactMode, animateCameraTo]);

  useEffect(() => {
    return () => {
      if (cameraAnimationRef.current) cancelAnimationFrame(cameraAnimationRef.current);
      if (haloAnimationRef.current) cancelAnimationFrame(haloAnimationRef.current);
      if (waveAnimationRef.current) cancelAnimationFrame(waveAnimationRef.current);
      clearHoverCloseTimer();
    };
  }, [clearHoverCloseTimer]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !mapReady || !map || typeof google === "undefined") return;

    map.data.forEach((feature) => {
      map.data.remove(feature);
    });

    map.data.addGeoJson(districtGeoJson as Parameters<typeof map.data.addGeoJson>[0]);
    const selectedDistrictNormalized = normalizeDistrictName(selectedDistrict);

    map.data.setStyle((feature) => {
      const districtName = feature.getProperty("shapeName") as string | undefined;
      const districtNormalized = normalizeDistrictName(districtName);
      const isSelectedDistrict =
        selectedDistrictNormalized.length > 0 && districtNormalized === selectedDistrictNormalized;
      const strokeColor = getDistrictStrokeColor(
        districtName,
        isDarkTheme,
        isSelectedDistrict ? "selected" : "base",
      );

      return {
        fillColor: "transparent",
        fillOpacity: 0,
        strokeColor,
        strokeOpacity: isSelectedDistrict ? 0.95 : (isDarkTheme ? 0.55 : 0.42),
        strokeWeight: isSelectedDistrict ? 2 : 1,
        clickable: true,
        zIndex: isSelectedDistrict ? 2 : 1,
      };
    });

    const hoverInListener = map.data.addListener("mouseover", (event: google.maps.Data.MouseEvent) => {
      const districtName = event.feature?.getProperty("shapeName") as string | undefined;
      const hoverColor = getDistrictStrokeColor(districtName, isDarkTheme, "hover");

      map.data.overrideStyle(event.feature, {
        strokeColor: hoverColor,
        strokeOpacity: 1,
        strokeWeight: 4,
        fillColor: hoverColor,
        fillOpacity: 0.12,
        zIndex: 4,
      });
      map.getDiv().style.cursor = "pointer";
    });

    const hoverOutListener = map.data.addListener("mouseout", (event: google.maps.Data.MouseEvent) => {
      map.data.revertStyle(event.feature);
      map.getDiv().style.cursor = "";
    });

    return () => {
      google.maps.event.removeListener(hoverInListener);
      google.maps.event.removeListener(hoverOutListener);
      map.getDiv().style.cursor = "";
      map.data.forEach((feature) => {
        map.data.remove(feature);
      });
    };
  }, [isLoaded, mapReady, selectedDistrict, isDarkTheme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !mapReady || !map || typeof google === "undefined" || !onSelectDistrict) return;

    const clickListener = map.data.addListener("click", (event: google.maps.Data.MouseEvent) => {
      const districtName = event.feature?.getProperty("shapeName");
      if (typeof districtName === "string" && districtName.trim()) {
        onSelectDistrict(districtName);
      }
    });

    return () => {
      google.maps.event.removeListener(clickListener);
    };
  }, [isLoaded, mapReady, onSelectDistrict]);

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
        setMapReady(true);
      }}
      onClick={() => {
        clearHoverCloseTimer();
        setActivePoiId(null);
      }}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        fullscreenControlOptions: {
          position: google.maps.ControlPosition.TOP_LEFT,
        },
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
        const isActive = String(activePoiId) === String(poi.id);
        const isHighlighted = String(highlightedPoiId) === String(poi.id);
        const showGlow = isActive || isHighlighted;

        return (
          <Fragment key={poi.id}>
            {showGlow && (
              <MarkerF
                position={{ lat: poi.latitude, lng: poi.longitude }}
                clickable={false}
                zIndex={isActive ? 14 : 10}
                icon={getGlowRingIcon(isActive)}
              />
            )}

            <MarkerF
              position={{ lat: poi.latitude, lng: poi.longitude }}
              title={poi.title}
              zIndex={isActive ? 20 : isHighlighted ? 15 : 1}
              onMouseOver={() => openPoiPopup(poi.id)}
              onClick={() => openPoiPopup(poi.id)}
            />

            {isHighlighted && (
              <MarkerF
                position={{ lat: poi.latitude, lng: poi.longitude }}
                zIndex={28}
                clickable={false}
                icon={getPillLabelIcon(poi.title)}
              />
            )}
          </Fragment>
        );
      })}

      {pois.map((poi) =>
        String(activePoiId) === String(poi.id) ? (
          <InfoWindowF
            key={`info-${poi.id}`}
            position={{ lat: poi.latitude, lng: poi.longitude }}
            options={{
              maxWidth: 360,
              pixelOffset: new google.maps.Size(0, -18),
            }}
            onCloseClick={() => {
              clearHoverCloseTimer();
              setActivePoiId(null);
            }}
          >
            <div
              className={popupCardClass}
              onMouseEnter={clearHoverCloseTimer}
              onMouseLeave={() => {
                clearHoverCloseTimer();
                setActivePoiId(null);
              }}
            >
              {poi.image && (
                <div className={imageWrapClass}>
                  <img
                    src={poi.image}
                    alt={poi.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className={`absolute inset-0 ${isDarkTheme ? 'bg-gradient-to-t from-slate-950/60 via-slate-900/20 to-transparent' : 'bg-gradient-to-t from-slate-900/40 via-slate-900/10 to-transparent'}`} />
                  {poi.category && (
                    <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize shadow-sm backdrop-blur-sm ${isDarkTheme ? 'border border-slate-700 bg-slate-900/85 text-slate-100' : 'border border-white/70 bg-white/90 text-slate-700'}`}>
                      {poi.category}
                    </span>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <p className={`text-base font-semibold leading-tight ${isDarkTheme ? 'text-slate-100' : 'text-slate-800'}`}>{poi.title}</p>
                <p className={`text-[11px] ${isDarkTheme ? 'text-slate-300' : 'text-slate-600'}`}>
                  {[poi.location, poi.district].filter(Boolean).join(" • ") || "Sri Lanka"}
                </p>
              </div>

              <div className={`flex flex-wrap gap-1.5 text-[11px] ${isDarkTheme ? 'text-slate-200' : 'text-slate-700'}`}>
                {poi.duration && <span className={chipClass}>{poi.duration}</span>}
                {poi.price && <span className={chipClass}>{poi.price}</span>}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {onOpenDetail && (
                  <button
                    type="button"
                    className={detailBtnClass}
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
                    className={poi.isAdded ? 'flex-1 rounded-xl px-3 py-2 text-[11px] font-semibold text-white text-center shadow-sm transition-colors bg-emerald-600 cursor-not-allowed' : addBtnClass}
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

// Remove default Google Maps InfoWindow white shell and padding.
// This makes the custom card the only visible popup container.
if (typeof document !== "undefined") {
  const styleId = "piyoway-map-infowindow-reset";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      .gm-style .gm-style-iw-c {
        padding: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        max-height: none !important;
      }
      .gm-style .gm-style-iw-d {
        overflow: visible !important;
        max-height: none !important;
      }
      .gm-style .gm-style-iw-tc::after {
        background: transparent !important;
        box-shadow: none !important;
      }
      .gm-style .gm-ui-hover-effect {
        top: 6px !important;
        right: 6px !important;
      }
      .gm-style .gm-ui-hover-effect > span {
        background-color: #64748b;
      }
      [data-theme="sltour-dark"] .gm-style .gm-ui-hover-effect > span,
      [data-theme="dark"] .gm-style .gm-ui-hover-effect > span {
        background-color: #cbd5e1;
      }
    `;
    document.head.appendChild(style);
  }
}
