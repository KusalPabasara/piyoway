'use client';

import { useState, useRef, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, Autocomplete } from '@react-google-maps/api';
import { Search, MapPin, Maximize2, Minimize2, X, Loader2, LocateFixed } from 'lucide-react';
import { GOOGLE_MAPS_LOADER_OPTIONS } from '../../lib/google-maps';

interface MiniLocationPickerProps {
  lat: string;
  lng: string;
  onLocationChange: (lat: string, lng: string, locationName?: string, district?: string) => void;
  label?: string;
}

const mapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
};

export default function MiniLocationPicker({ lat, lng, onLocationChange, label }: MiniLocationPickerProps) {
  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

  const [searchQuery, setSearchQuery] = useState('');
  const [reverseLoading, setReverseLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const parsedLat = parseFloat(lat) || 0;
  const parsedLng = parseFloat(lng) || 0;
  const hasCoords = !!(parsedLat && parsedLng);

  const defaultCenter = { lat: 7.8731, lng: 80.7718 };
  const center = hasCoords ? { lat: parsedLat, lng: parsedLng } : defaultCenter;

  const onMapLoad = useCallback((map: google.maps.Map) => setMap(map), []);

  const onPlaceChanged = () => {
    if (!autocompleteRef.current) return;
    const place = autocompleteRef.current.getPlace();
    if (place?.geometry?.location) {
      const newLat = place.geometry.location.lat();
      const newLng = place.geometry.location.lng();
      let district = '';
      let locationName = place.name || '';
      if (place.address_components) {
        const adminArea2 = place.address_components.find(c => c.types.includes('administrative_area_level_2'));
        if (adminArea2) district = adminArea2.long_name;
      }
      onLocationChange(newLat.toFixed(6), newLng.toFixed(6), locationName, district);
      if (map) {
        map.panTo({ lat: newLat, lng: newLng });
        map.setZoom(16);
      }
    }
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    const clickLat = e.latLng.lat();
    const clickLng = e.latLng.lng();
    onLocationChange(clickLat.toFixed(6), clickLng.toFixed(6));
    reverseGeocode(clickLat, clickLng);
  };

  const reverseGeocode = (lat: number, lng: number) => {
    if (!window.google) return;
    setReverseLoading(true);
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results?.[0]) {
        const place = results[0];
        let district = '';
        let locationName = '';
        const locality = place.address_components.find(c =>
          c.types.includes('locality') || c.types.includes('sublocality')
        );
        if (locality) locationName = locality.long_name;
        const adminArea2 = place.address_components.find(c =>
          c.types.includes('administrative_area_level_2')
        );
        if (adminArea2) district = adminArea2.long_name;
        onLocationChange(lat.toFixed(6), lng.toFixed(6), locationName, district);
      }
      setReverseLoading(false);
    });
  };

  const onMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    const dragLat = e.latLng.lat();
    const dragLng = e.latLng.lng();
    onLocationChange(dragLat.toFixed(6), dragLng.toFixed(6));
    reverseGeocode(dragLat, dragLng);
  };

  if (!isLoaded) {
    return (
      <div className="w-full h-[120px] bg-base-200 rounded-lg animate-pulse flex items-center justify-center text-[10px] text-base-content/30">
        Loading Maps...
      </div>
    );
  }

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-primary/30 bg-primary/[0.03] text-[11px] font-semibold text-primary/60 hover:text-primary hover:border-primary/50 hover:bg-primary/[0.06] transition-all"
      >
        <MapPin className="w-3.5 h-3.5" />
        {hasCoords ? 'Change location on map' : 'Pick location on map'}
      </button>
    );
  }

  const searchBar = (
    <Autocomplete
      onLoad={(ac) => { autocompleteRef.current = ac; }}
      onPlaceChanged={onPlaceChanged}
      options={{ componentRestrictions: { country: 'lk' } }}
    >
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-base-content/40" />
        <input
          type="text"
          className="w-full rounded-lg border border-base-300/60 bg-base-100 pl-8 pr-8 py-2 text-xs text-base-content placeholder:text-base-content/35 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all shadow-sm"
          placeholder="Search place..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/35 hover:text-base-content/70"
            onClick={() => setSearchQuery('')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </Autocomplete>
  );

  const mapContent = (isFullscreen: boolean) => (
    <>
      <div className="relative rounded-lg overflow-hidden border border-base-300/40" style={{ height: isFullscreen ? 'calc(100% - 80px)' : 160 }}>
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={center}
          zoom={hasCoords ? 14 : 8}
          onLoad={onMapLoad}
          onClick={handleMapClick}
          options={mapOptions}
        >
          {hasCoords && (
            <MarkerF
              position={{ lat: parsedLat, lng: parsedLng }}
              draggable
              onDragEnd={onMarkerDragEnd}
            />
          )}
        </GoogleMap>
        {reverseLoading && (
          <div className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-base-100/95 border border-base-300/60 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-medium text-primary shadow-sm">
            <Loader2 className="w-3 h-3 animate-spin" />
            Locating...
          </div>
        )}
        {!hasCoords && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-black/60 text-white px-2.5 py-1 rounded-full text-[10px] font-medium">
            <LocateFixed className="w-3 h-3" />
            Click to place marker
          </div>
        )}
        <button
          type="button"
          onClick={() => setFullscreen(!fullscreen)}
          className="absolute top-2 right-2 z-10 flex items-center justify-center w-7 h-7 rounded-lg bg-base-100/90 backdrop-blur-sm border border-base-300/60 shadow-sm text-base-content/70 hover:text-base-content hover:bg-base-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>
      {hasCoords && (
        <div className="flex items-center gap-1.5 text-[10px] text-base-content/40 mt-2">
          <MapPin className="w-2.5 h-2.5" />
          <span className="font-mono">{parsedLat.toFixed(6)}, {parsedLng.toFixed(6)}</span>
        </div>
      )}
    </>
  );

  return (
    <>
      <div className="space-y-2 rounded-lg border border-primary/15 bg-primary/[0.02] p-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wide text-primary/60">
            {label || 'Map Picker'}
          </span>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="text-[10px] font-medium text-base-content/40 hover:text-base-content/60 transition-colors"
          >
            Collapse
          </button>
        </div>
        {searchBar}
        {mapContent(false)}
      </div>

      {/* Fullscreen overlay */}
      {fullscreen && (
        <div className="fixed inset-0 z-[300] bg-base-100 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-base-300/40 shrink-0">
            <span className="text-sm font-bold text-base-content">{label || 'Map Picker'}</span>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-base-200 text-xs font-semibold text-base-content/70 hover:bg-base-300 transition-colors"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Exit Fullscreen
            </button>
          </div>
          <div className="px-4 py-2 shrink-0">{searchBar}</div>
          <div className="flex-1 px-4 pb-4">
            {mapContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
