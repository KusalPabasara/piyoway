'use client';
import React, { useState, useEffect } from 'react';
import { Minus, Plus, Calendar, MapPin, CheckCircle2, Navigation } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { getUserItineraries } from '../../../services/trip.service';
import { StoreTripData } from '../../../store/tripCartStore';

const STYLES = ['Beaches', 'Culture', 'Wildlife', 'Adventure', 'Food'];

interface TripSetupStepProps {
    initialName?: string;
    initialDays?: number;
    initialStyles?: string[];
    onUpdate: (name: string, days: number, styles: string[]) => void;
    // New prop to pass back a selected existing ID
    onSelectExisting?: (tripId: string) => void;
    // New prop to let parent know if we are creating new vs selecting
    isCreatingNewProp?: boolean;
    // New prop for creating a trip directly from the form
    onCreateSubmit?: () => void;
}

export const TripSetupStep = ({
    initialName = '',
    initialDays = 3,
    initialStyles = [],
    onUpdate,
    onSelectExisting,
    onCreateSubmit
}: TripSetupStepProps) => {
    const { isAuthenticated } = useAuth();

    // Form State
    const [name, setName] = useState(initialName);
    const [days, setDays] = useState(initialDays);
    const [styles, setStyles] = useState<string[]>(initialStyles);

    // Dashboard State
    const [backendTrips, setBackendTrips] = useState<StoreTripData[]>([]);
    const [isLoadingTrips, setIsLoadingTrips] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'create'>('list');
    const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

    // Fetch Trips on Mount
    useEffect(() => {
        if (isAuthenticated) {
            setIsLoadingTrips(true);
            getUserItineraries().then((responsePayload: any) => {
                // Ensure it's an array to prevent crash. Sometimes API throws a single object or {data: []} based on unwrapping
                const tripsFromApi: any[] = Array.isArray(responsePayload) ? responsePayload : (Array.isArray(responsePayload?.data) ? responsePayload.data : []);
                const mappedTrips: StoreTripData[] = tripsFromApi.map(t => ({
                    id: t.id,
                    name: t.title,
                    durationDays: t.daysCount,
                    travelers: 2,
                    maxItemsCapacity: t.daysCount * 3,
                    currentStep: 2,
                    tripStyle: t.preferencesSnapshot?.travelStyle ? [t.preferencesSnapshot.travelStyle] : [],
                    items: t.items?.map((item: any) => ({
                        id: item.poiId || item.id,
                        type: 'destination',
                        title: item.notes || "Item",
                        location: 'Sri Lanka',
                        day: item.dayNumber,
                        time: item.timeBlock
                    })) || []
                }));
                setBackendTrips(mappedTrips);

                // Default to list mode
            }).catch(console.error).finally(() => setIsLoadingTrips(false));
        } else {
            setIsLoadingTrips(false);
            // Default to list mode
        }
    }, [isAuthenticated]);

    // Handle standard creation updates
    const toggleStyle = (style: string) => {
        const newStyles = styles.includes(style) ? styles.filter(s => s !== style) : [...styles, style];
        setStyles(newStyles);
        onUpdate(name, days, newStyles);
    };

    const handleNameChange = (newName: string) => {
        setName(newName);
        onUpdate(newName, days, styles);
    };

    const handleDaysChange = (newDays: number) => {
        setDays(newDays);
        onUpdate(name, newDays, styles);
    };

    // Handle existing selection
    const handleSelectClick = (tripId: string) => {
        if (selectedTripId === tripId) {
            // Deselect
            setSelectedTripId(null);
            if (onSelectExisting) onSelectExisting("");
        } else {
            setSelectedTripId(tripId);
            if (onSelectExisting) onSelectExisting(tripId);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto pb-24">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold font-display text-primary mb-2">Let&apos;s craft your journey</h2>
                <p className="text-base-content/60">
                    {viewMode === 'list' ? 'Select an active trip to continue organizing.' : "Tell us what you're looking for, and we'll help you organize it perfectly."}
                </p>
            </div>

            {/* View Toggles */}
            <div className="flex justify-center mb-8">
                <div className="inline-flex bg-base-200/50 p-1 rounded-2xl">
                    <button
                        onClick={() => { setViewMode('list'); onUpdate("", 3, []); if (onSelectExisting) onSelectExisting(selectedTripId || ""); }}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-base-content/60 hover:text-base-content'}`}
                    >
                        My Trips ({backendTrips.length})
                    </button>
                    <button
                        onClick={() => { setViewMode('create'); setSelectedTripId(null); if (onSelectExisting) onSelectExisting(""); onUpdate(name, days, styles); }}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${viewMode === 'create' ? 'bg-white shadow-sm text-primary' : 'text-base-content/60 hover:text-base-content'}`}
                    >
                        Create New Trip
                    </button>
                </div>
            </div>

            {/* DASHBOARD: LIST VIEW */}
            {viewMode === 'list' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {isLoadingTrips && (
                        <div className="col-span-1 md:col-span-2 py-12 flex justify-center">
                            <span className="loading loading-spinner text-primary loading-lg"></span>
                        </div>
                    )}

                    {!isLoadingTrips && backendTrips.map(trip => {
                        const isSelected = selectedTripId === trip.id;
                        return (
                            <div
                                key={trip.id}
                                onClick={() => handleSelectClick(trip.id)}
                                className={`cursor-pointer group relative bg-white rounded-3xl p-6 border-2 transition-all duration-300 ${isSelected ? 'border-primary shadow-md shadow-primary/10 bg-primary/5 scale-[1.02]' : 'border-base-200 hover:border-primary/30 hover:shadow-sm'}`}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isSelected ? 'bg-primary text-white' : 'bg-primary/10 text-primary group-hover:bg-primary/20'}`}>
                                            <Navigation className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-base-content">{trip.name}</h3>
                                            <div className="text-xs font-semibold text-base-content/50 uppercase tracking-wider mt-0.5">Sri Lanka</div>
                                        </div>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary' : 'border-base-300'}`}>
                                        {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 mt-6">
                                    <div className="flex items-center gap-2 text-base-content/60 text-sm">
                                        <Calendar className="w-4 h-4 text-primary/60" />
                                        <span className="font-medium">{trip.durationDays} Days</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-base-content/60 text-sm">
                                        <MapPin className="w-4 h-4 text-primary/60" />
                                        <span className="font-medium">{trip.items.length} Places Added</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {!isLoadingTrips && (
                        <div
                            onClick={() => { setViewMode('create'); setSelectedTripId(null); if (onSelectExisting) onSelectExisting(""); onUpdate(name, days, styles); }}
                            className="cursor-pointer group bg-base-200/50 rounded-3xl p-6 border-2 border-dashed border-base-300 hover:border-primary/50 hover:bg-base-200 transition-all duration-300 flex flex-col items-center justify-center text-center min-h-[140px]"
                        >
                            <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <Plus className="w-6 h-6 text-primary" />
                            </div>
                            <h3 className="font-bold text-base-content group-hover:text-primary transition-colors">Start a New Journey</h3>
                        </div>
                    )}
                </div>
            )}

            {/* OLD FORM: CREATE VIEW */}
            {viewMode === 'create' && (
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-base-200 animate-in fade-in zoom-in-95 duration-300">
                    <div className="space-y-8">
                        <div>
                            <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-3 block">
                                Trip Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                className="w-full bg-base-100/50 border-0 rounded-xl px-4 py-3.5 text-base-content font-semibold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-base-content/30"
                                placeholder="e.g. Summer Vacation, Honeymoon..."
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-3 block">
                                How Many Days?
                            </label>
                            <div className="flex items-center gap-6">
                                <button
                                    onClick={() => handleDaysChange(Math.max(1, days - 1))}
                                    className="w-10 h-10 rounded-xl bg-base-100 flex items-center justify-center text-base-content/60 hover:text-primary transition-colors"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <div className="text-xl font-bold w-20 text-center">
                                    {days} Days
                                </div>
                                <button
                                    onClick={() => handleDaysChange(Math.min(30, days + 1))}
                                    className="w-10 h-10 rounded-xl bg-base-100 flex items-center justify-center text-base-content/60 hover:text-primary transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-3 block">
                                Trip Style
                            </label>
                            <div className="flex flex-wrap gap-3">
                                {STYLES.map((style) => (
                                    <button
                                        key={style}
                                        onClick={() => toggleStyle(style)}
                                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${styles.includes(style)
                                            ? 'bg-primary text-white shadow-md shadow-primary/20'
                                            : 'bg-base-100 text-base-content/60 hover:bg-base-200'
                                            }`}
                                    >
                                        {style}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Local Create Button */}
                        <div className="pt-4 flex justify-end">
                            <button
                                onClick={onCreateSubmit}
                                disabled={!name.trim()}
                                className="btn btn-primary px-8 rounded-xl shadow-md shadow-primary/20"
                            >
                                <span className="font-bold">Create Trip</span>
                                <Navigation className="w-4 h-4 ml-2" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
