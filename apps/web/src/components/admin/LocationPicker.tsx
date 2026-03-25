'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { Search, Loader2, MapPin, LocateFixed, Maximize2, Minimize2, X } from 'lucide-react';

// Custom red draggable marker using SVG data URI (no external dependency)
const createMarkerIcon = () => new L.DivIcon({
  className: 'custom-location-marker',
  html: `<div style="position:relative;width:30px;height:42px;cursor:grab;">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="30" height="42">
      <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z" fill="#ef4444" stroke="#b91c1c" stroke-width="1"/>
      <circle cx="12" cy="12" r="5" fill="white"/>
    </svg>
    <div style="position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);width:10px;height:4px;background:rgba(0,0,0,0.2);border-radius:50%;filter:blur(1px);"></div>
  </div>`,
  iconSize: [30, 42],
  iconAnchor: [15, 42],
});

interface LocationPickerProps {
  lat: string;
  lng: string;
  onLocationChange: (lat: string, lng: string, locationName?: string, district?: string) => void;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state_district?: string;
    state?: string;
    country?: string;
  };
}

// Handles map click to place/move marker
function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Flies the map to a new location when coords change
function FlyToLocation({ lat, lng, zoom }: { lat: number; lng: number; zoom?: number }) {
  const map = useMap();
  const prevRef = useRef({ lat: 0, lng: 0 });
  useEffect(() => {
    if (lat && lng && (prevRef.current.lat !== lat || prevRef.current.lng !== lng)) {
      prevRef.current = { lat, lng };
      map.flyTo([lat, lng], zoom || 16, { duration: 1.2 });
    }
  }, [lat, lng, zoom, map]);
  return null;
}

// Invalidate map size when container resizes (fullscreen toggle)
function InvalidateOnResize({ trigger }: { trigger: boolean }) {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 300);
  }, [trigger, map]);
  return null;
}

// Draggable marker component
function DraggableMarker({ position, onDragEnd }: {
  position: [number, number];
  onDragEnd: (lat: number, lng: number) => void;
}) {
  const markerRef = useRef<L.Marker>(null);
  const icon = useMemo(() => createMarkerIcon(), []);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker) {
          const pos = marker.getLatLng();
          onDragEnd(pos.lat, pos.lng);
        }
      },
    }),
    [onDragEnd],
  );

  return (
    <Marker
      draggable
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
      icon={icon}
    />
  );
}

// Reverse geocode using Nominatim
async function reverseGeocode(lat: number, lng: number): Promise<{ locationName: string; district: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=en`,
      {
        headers: {
          'User-Agent': 'Piyoway/1.0 (admin location picker)',
        },
      }
    );
    if (!res.ok) return null;
    const data: NominatimResult = await res.json();
    return {
      district: data.address?.state_district || data.address?.county || data.address?.state || '',
      locationName: data.address?.city || data.address?.town || data.address?.village || '',
    };
  } catch {
    return null;
  }
}

export default function LocationPicker({ lat, lng, onLocationChange }: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [reverseLoading, setReverseLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const parsedLat = parseFloat(lat) || 0;
  const parsedLng = parseFloat(lng) || 0;
  const hasCoords = !!(parsedLat && parsedLng);

  // Sri Lanka center as default
  const defaultCenter: [number, number] = [7.8731, 80.7718];
  const mapCenter: [number, number] = hasCoords ? [parsedLat, parsedLng] : defaultCenter;

  useEffect(() => {
    if (hasCoords) {
      setFlyTarget({ lat: parsedLat, lng: parsedLng, zoom: 16 });
    }
  }, [hasCoords, parsedLat, parsedLng]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close fullscreen on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isFullscreen]);

  // Search Nominatim
  const searchNominatim = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      // Search globally but bias toward Sri Lanka with viewbox
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=6&addressdetails=1&viewbox=79.5,5.9,82.0,10.0&bounded=0&accept-language=en`,
        {
          headers: {
            'User-Agent': 'Piyoway/1.0 (admin location picker)',
          },
        }
      );
      if (!res.ok) throw new Error('Search failed');
      const data: NominatimResult[] = await res.json();
      setSearchResults(data);
      setShowResults(data.length > 0);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchNominatim(value), 500);
  };

  // Handle Enter key to search immediately
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      searchNominatim(searchQuery);
    }
  };

  const handleSelectResult = (result: NominatimResult) => {
    const district = result.address?.state_district || result.address?.county || result.address?.state || '';
    const locationName = result.address?.city || result.address?.town || result.address?.village || '';
    onLocationChange(result.lat, result.lon, locationName, district);
    setSearchQuery(result.display_name.split(',').slice(0, 2).join(', '));
    setShowResults(false);
    setFlyTarget({ lat: parseFloat(result.lat), lng: parseFloat(result.lon), zoom: 16 });
  };

  const handleMapClick = async (clickLat: number, clickLng: number) => {
    onLocationChange(clickLat.toFixed(6), clickLng.toFixed(6));
    // Reverse geocode
    setReverseLoading(true);
    const geo = await reverseGeocode(clickLat, clickLng);
    if (geo && (geo.locationName || geo.district)) {
      onLocationChange(clickLat.toFixed(6), clickLng.toFixed(6), geo.locationName, geo.district);
    }
    setReverseLoading(false);
  };

  const handleMarkerDrag = async (dragLat: number, dragLng: number) => {
    onLocationChange(dragLat.toFixed(6), dragLng.toFixed(6));
    setReverseLoading(true);
    const geo = await reverseGeocode(dragLat, dragLng);
    if (geo && (geo.locationName || geo.district)) {
      onLocationChange(dragLat.toFixed(6), dragLng.toFixed(6), geo.locationName, geo.district);
    }
    setReverseLoading(false);
  };

  // Search bar component (shared between inline and fullscreen)
  const searchBar = (
    <div ref={searchRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
        <input
          type="text"
          className="w-full rounded-xl border border-black/[0.08] bg-white pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all shadow-sm"
          placeholder="Search a place... (e.g. Sigiriya, Galle Fort, Kandy)"
          value={searchQuery}
          onChange={(e) => handleSearchInput(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          onFocus={() => searchResults.length > 0 && setShowResults(true)}
        />
        {searching ? (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" />
        ) : searchQuery && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/30 hover:text-base-content/60"
            onClick={() => { setSearchQuery(''); setSearchResults([]); setShowResults(false); }}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Search results dropdown */}
      {showResults && searchResults.length > 0 && (
        <div className="absolute z-[9999] w-full mt-1 bg-white rounded-xl border border-black/[0.08] shadow-xl overflow-hidden max-h-52 overflow-y-auto">
          {searchResults.map((result, idx) => (
            <button
              key={`${result.lat}-${result.lon}-${idx}`}
              type="button"
              className="w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-primary/5 transition-colors border-b border-black/[0.03] last:border-0"
              onClick={() => handleSelectResult(result)}
            >
              <MapPin className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <span className="text-xs font-medium text-base-content/80 line-clamp-1 block">
                  {result.display_name.split(',')[0]}
                </span>
                <span className="text-[10px] text-base-content/40 line-clamp-1 block">
                  {result.display_name.split(',').slice(1).join(',').trim()}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // Map content (shared between inline and fullscreen)
  const mapContent = (
    <MapContainer
      center={mapCenter}
      zoom={hasCoords ? 14 : 8}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org">OSM</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoomControl position="bottomright" />
      <MapClickHandler onMapClick={handleMapClick} />
      <InvalidateOnResize trigger={isFullscreen} />
      {flyTarget && <FlyToLocation lat={flyTarget.lat} lng={flyTarget.lng} zoom={flyTarget.zoom} />}
      {hasCoords && (
        <DraggableMarker
          position={[parsedLat, parsedLng]}
          onDragEnd={handleMarkerDrag}
        />
      )}
    </MapContainer>
  );

  // FULLSCREEN OVERLAY
  if (isFullscreen) {
    return (
      <>
        {/* Inline placeholder so the form doesn't jump */}
        <div className="rounded-xl border border-black/[0.08] bg-base-100 flex items-center justify-center" style={{ height: 220 }}>
          <span className="text-xs text-base-content/40">Map expanded — click Minimize to return</span>
        </div>

        {/* Fullscreen overlay */}
        <div className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-[2px]" onClick={() => setIsFullscreen(false)} />
        <div className="fixed inset-4 z-[301] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Fullscreen header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-black/[0.06] bg-white shrink-0">
            <MapPin className="w-5 h-5 text-red-500" />
            <span className="text-sm font-semibold text-base-content flex-1">Pick Location</span>
            <div className="flex-1 max-w-md">
              {searchBar}
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-base-200/60 text-xs font-medium text-base-content/60 hover:bg-base-200 transition-all"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Minimize
            </button>
          </div>

          {/* Fullscreen map */}
          <div className="flex-1 relative">
            {mapContent}

            {/* Reverse geocode indicator */}
            {reverseLoading && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg text-xs font-medium text-primary shadow-md z-[400]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Getting location info...
              </div>
            )}

            {/* Instructions */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-medium shadow-lg z-[400]">
              <LocateFixed className="w-3.5 h-3.5" />
              {hasCoords ? 'Drag the marker or click to reposition' : 'Click on the map to place a marker'}
            </div>

            {/* Coordinates display */}
            {hasCoords && (
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg text-xs font-mono text-base-content/60 shadow-md z-[400]">
                {parsedLat.toFixed(6)}, {parsedLng.toFixed(6)}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // INLINE (default) view
  return (
    <div className="space-y-2.5">
      {/* Search bar */}
      {searchBar}

      {/* Map */}
      <div className="relative rounded-xl overflow-hidden border border-black/[0.08]" style={{ height: 220 }}>
        {mapContent}

        {/* Maximize button */}
        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          className="absolute top-2 right-2 z-[400] flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-base-content/60 hover:bg-white hover:text-base-content hover:shadow-md transition-all shadow-sm"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          Expand
        </button>

        {/* Reverse geocode loading indicator */}
        {reverseLoading && (
          <div className="absolute top-2 left-2 z-[400] flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-xs font-medium text-primary shadow-sm">
            <Loader2 className="w-3 h-3 animate-spin" />
            Locating...
          </div>
        )}

        {/* Hint when no coords */}
        {!hasCoords && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[400] flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[11px] font-medium">
            <LocateFixed className="w-3 h-3" />
            Click map or search to set location
          </div>
        )}

        {/* Drag hint when coords exist */}
        {hasCoords && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[400] flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white/90 px-2.5 py-1 rounded-full text-[10px] font-medium">
            Drag marker to adjust
          </div>
        )}
      </div>

      {/* Coordinate display */}
      {hasCoords && (
        <div className="flex items-center gap-2 text-[11px] text-base-content/40">
          <MapPin className="w-3 h-3" />
          <span className="font-mono">{parsedLat.toFixed(6)}, {parsedLng.toFixed(6)}</span>
        </div>
      )}
    </div>
  );
}
