'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, Autocomplete } from '@react-google-maps/api';
import { Search, Loader2, MapPin, LocateFixed, Maximize2, Minimize2, X } from 'lucide-react';

interface LocationPickerProps {
  lat: string;
  lng: string;
  onLocationChange: (lat: string, lng: string, locationName?: string, district?: string) => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
};

import { GOOGLE_MAPS_LOADER_OPTIONS } from '../../lib/google-maps';

export default function LocationPicker({ lat, lng, onLocationChange }: LocationPickerProps) {
  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);

  const [searchQuery, setSearchQuery] = useState('');
  const [reverseLoading, setReverseLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const parsedLat = parseFloat(lat) || 0;
  const parsedLng = parseFloat(lng) || 0;
  const hasCoords = !!(parsedLat && parsedLng);

  const defaultCenter = { lat: 7.8731, lng: 80.7718 }; // Sri Lanka
  const center = hasCoords ? { lat: parsedLat, lng: parsedLng } : defaultCenter;

  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onAutocompleteLoad = (autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete;
  };

  const onPlaceChanged = () => {
    if (autocompleteRef.current !== null) {
      const place = autocompleteRef.current.getPlace();
      if (place && place.geometry && place.geometry.location) {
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
    }
  };

  const handleMapClick = async (e: google.maps.MapMouseEvent) => {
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
      if (status === 'OK' && results && results[0]) {
        const place = results[0];
        let district = '';
        let locationName = '';
        
        // Find locality or neighborhood
        const locality = place.address_components.find(c => c.types.includes('locality') || c.types.includes('sublocality'));
        if (locality) locationName = locality.long_name;
        
        // Find district (admin area level 2 in SL)
        const adminArea2 = place.address_components.find(c => c.types.includes('administrative_area_level_2'));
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

  if (!isLoaded) return (
    <div className="w-full h-[220px] bg-base-200 rounded-xl animate-pulse flex items-center justify-center text-xs text-base-content/30">
      Loading Maps...
    </div>
  );

  const searchBar = (
    <div className="relative">
      <Autocomplete
        onLoad={onAutocompleteLoad}
        onPlaceChanged={onPlaceChanged}
        options={{
          componentRestrictions: { country: "lk" }
        }}
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
          <input
            type="text"
            className="w-full rounded-xl border border-base-300/60 bg-base-100 pl-10 pr-10 py-2.5 text-sm text-base-content placeholder:text-base-content/35 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all shadow-sm"
            placeholder="Search a place in Sri Lanka..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/35 hover:text-base-content/70"
              onClick={() => setSearchQuery('')}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </Autocomplete>
    </div>
  );

  const mapContent = (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={hasCoords ? 14 : 8}
      onLoad={onMapLoad}
      onClick={handleMapClick}
      options={mapOptions}
    >
      {hasCoords && (
        <MarkerF
          position={{ lat: parsedLat, lng: parsedLng }}
          draggable={true}
          onDragEnd={onMarkerDragEnd}
        />
      )}
    </GoogleMap>
  );

  if (isFullscreen) {
    return (
      <>
        <div className="rounded-xl border border-base-300/60 bg-base-100 flex items-center justify-center" style={{ height: 220 }}>
          <span className="text-xs text-base-content/40">Map expanded — click Minimize to return</span>
        </div>
        <div className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-[2px]" onClick={() => setIsFullscreen(false)} />
        <div className="fixed inset-4 z-[301] bg-base-100 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-base-300/60 bg-base-100 shrink-0">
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
          <div className="flex-1 relative">
            {mapContent}
            {reverseLoading && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-base-100/95 border border-base-300/60 backdrop-blur-sm px-3 py-2 rounded-lg text-xs font-medium text-primary shadow-md z-[400]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Getting location info...
              </div>
            )}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-medium shadow-lg z-[400]">
              <LocateFixed className="w-3.5 h-3.5" />
              {hasCoords ? 'Drag the marker or click to reposition' : 'Click on the map to place a marker'}
            </div>
            {hasCoords && (
              <div className="absolute top-3 right-3 bg-base-100/95 border border-base-300/60 backdrop-blur-sm px-3 py-2 rounded-lg text-xs font-mono text-base-content/70 shadow-md z-[400]">
                {parsedLat.toFixed(6)}, {parsedLng.toFixed(6)}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-2.5">
      {searchBar}
      <div className="relative rounded-xl overflow-hidden border border-base-300/60" style={{ height: 220 }}>
        {mapContent}
        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          className="absolute top-2 right-2 z-[10] flex items-center gap-1.5 bg-base-100/90 border border-base-300/60 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-base-content/80 hover:bg-base-100 hover:text-base-content hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all shadow-sm"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          Expand
        </button>
        {reverseLoading && (
          <div className="absolute top-2 left-2 z-[10] flex items-center gap-1.5 bg-base-100/95 border border-base-300/60 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-xs font-medium text-primary shadow-sm">
            <Loader2 className="w-3 h-3 animate-spin" />
            Locating...
          </div>
        )}
        {!hasCoords && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[10] flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[11px] font-medium">
            <LocateFixed className="w-3 h-3" />
            Click map or search to set location
          </div>
        )}
        {hasCoords && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[10] flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white/90 px-2.5 py-1 rounded-full text-[10px] font-medium">
            Drag marker to adjust
          </div>
        )}
      </div>
      {hasCoords && (
        <div className="flex items-center gap-2 text-[11px] text-base-content/40">
          <MapPin className="w-3 h-3" />
          <span className="font-mono">{parsedLat.toFixed(6)}, {parsedLng.toFixed(6)}</span>
        </div>
      )}
    </div>
  );
}
