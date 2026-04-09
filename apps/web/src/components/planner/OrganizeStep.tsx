'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Users, Gauge, Clock, DollarSign, UserCheck, ChevronDown, ChevronUp, X, Loader2, MapPin, Star } from 'lucide-react';
import { useTripCartStore } from '../../store/tripCartStore';
import { TripCartItem, CART_ITEM_CONFIG } from './tripCartTypes';
import { updateItinerary, getGuides, Guide, updateItineraryItem, getItinerary } from '../../services/trip.service';
import { logger } from '../../lib/logger';

type TravelPace = 'RELAXED' | 'MODERATE' | 'ACTIVE';
type BudgetRange = 'LOW' | 'MEDIUM' | 'HIGH';

interface TripPreferences {
    travelers: number;
    travelPace: TravelPace;
    startTime: string;
    budget: BudgetRange;
    guideId: string | null;
}

const PACE_OPTIONS: { value: TravelPace; label: string; description: string }[] = [
    { value: 'RELAXED', label: 'Relaxed', description: '2-3 places per day' },
    { value: 'MODERATE', label: 'Moderate', description: '4-5 places per day' },
    { value: 'ACTIVE', label: 'Active', description: '6+ places per day' },
];

const BUDGET_OPTIONS: { value: BudgetRange; label: string; icon: string }[] = [
    { value: 'LOW', label: 'Budget', icon: '$' },
    { value: 'MEDIUM', label: 'Mid-range', icon: '$$' },
    { value: 'HIGH', label: 'Premium', icon: '$$$' },
];

const START_TIME_OPTIONS = ['07:00', '08:00', '09:00', '10:00', '11:00'];

export function OrganizeStep() {
    const { activeTripId, trips } = useTripCartStore();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const duration = activeTrip?.durationDays || 3;
    // Fallback to trip ID if backendItineraryId not stored (for trips created before this field existed)
    const backendItineraryId = activeTrip?.backendItineraryId || activeTrip?.id;

    // Backend items state - fetched from API
    const [backendItems, setBackendItems] = useState<any[]>([]);
    const [isLoadingItems, setIsLoadingItems] = useState(true);

    // Preferences state
    const [preferences, setPreferences] = useState<TripPreferences>({
        travelers: 2,
        travelPace: 'MODERATE',
        startTime: '09:00',
        budget: 'MEDIUM',
        guideId: null,
    });

    // Guide selection state
    const [guides, setGuides] = useState<Guide[]>([]);
    const [loadingGuides, setLoadingGuides] = useState(false);
    const [showGuideSelection, setShowGuideSelection] = useState(false);
    const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null);

    // Preferences panel expanded state
    const [preferencesExpanded, setPreferencesExpanded] = useState(true);

    // Saving state
    const [isSaving, setIsSaving] = useState(false);

    // Fetch itinerary items from backend
    useEffect(() => {
        async function fetchItineraryItems() {
            if (!backendItineraryId) {
                setIsLoadingItems(false);
                return;
            }

            setIsLoadingItems(true);
            try {
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary) {
                    // Set items from backend
                    setBackendItems(itinerary.items || []);

                    // Set preferences from backend if available
                    setPreferences({
                        travelers: itinerary.travelers || 2,
                        travelPace: itinerary.travelPace || 'MODERATE',
                        startTime: itinerary.startTime || '09:00',
                        budget: itinerary.budget || 'MEDIUM',
                        guideId: itinerary.guideId || null,
                    });

                    // Set selected guide if exists
                    if (itinerary.guide) {
                        setSelectedGuide(itinerary.guide);
                    }
                }
            } catch (err) {
                logger.error(err, { context: 'Failed to load itinerary' });
            } finally {
                setIsLoadingItems(false);
            }
        }
        fetchItineraryItems();
    }, [backendItineraryId]);

    // Convert backend items to display format
    const items: TripCartItem[] = backendItems.map(item => ({
        id: item.id,
        backendItemId: item.id,
        type: (item.snapshotCategory === 'experience' ? 'experience' : 'destination') as any,
        title: item.snapshotTitle || 'Untitled',
        location: item.snapshotLocation || 'Sri Lanka',
        image: item.snapshotImageUrl || undefined,
        day: item.dayNumber || undefined,
        time: item.timeBlock || undefined,
    }));

    // Fetch guides on mount
    useEffect(() => {
        async function fetchGuides() {
            setLoadingGuides(true);
            try {
                const data = await getGuides('galle');
                setGuides(data);
            } catch (err) {
                logger.error(err, { context: 'Failed to load guides' });
            } finally {
                setLoadingGuides(false);
            }
        }
        fetchGuides();
    }, []);

    // Save preferences to backend
    const savePreferences = useCallback(async (newPrefs: Partial<TripPreferences>) => {
        if (!backendItineraryId) return;

        setIsSaving(true);
        try {
            await updateItinerary(backendItineraryId, {
                travelers: newPrefs.travelers ?? preferences.travelers,
                travelPace: newPrefs.travelPace ?? preferences.travelPace,
                startTime: newPrefs.startTime ?? preferences.startTime,
                budget: newPrefs.budget ?? preferences.budget,
                guideId: newPrefs.guideId !== undefined ? newPrefs.guideId : preferences.guideId,
            });
        } catch (err) {
            logger.error(err, { context: 'Failed to save preferences' });
        } finally {
            setIsSaving(false);
        }
    }, [backendItineraryId, preferences]);

    // Update preference and save
    const handlePreferenceChange = <K extends keyof TripPreferences>(key: K, value: TripPreferences[K]) => {
        const newPrefs = { ...preferences, [key]: value };
        setPreferences(newPrefs);
        savePreferences({ [key]: value });
    };

    // Select guide
    const handleSelectGuide = (guide: Guide | null) => {
        setSelectedGuide(guide);
        setShowGuideSelection(false);
        handlePreferenceChange('guideId', guide?.id ?? null);
    };

    // Update item day assignment
    const handleAssignDay = async (item: TripCartItem, dayNum: number) => {
        // Update local state immediately for UI responsiveness
        setBackendItems(prev => prev.map(i =>
            i.id === item.backendItemId ? { ...i, dayNumber: dayNum } : i
        ));

        // Update backend
        if (backendItineraryId && item.backendItemId) {
            try {
                await updateItineraryItem(backendItineraryId, item.backendItemId, {
                    dayNumber: dayNum,
                });
            } catch (err) {
                logger.error(err, { context: 'Failed to update item day' });
                // Revert on error
                setBackendItems(prev => prev.map(i =>
                    i.id === item.backendItemId ? { ...i, dayNumber: item.day } : i
                ));
            }
        }
    };

    // Unassign item from day
    const handleUnassignDay = async (item: TripCartItem) => {
        // Update local state immediately
        setBackendItems(prev => prev.map(i =>
            i.id === item.backendItemId ? { ...i, dayNumber: null } : i
        ));

        // Update backend - set dayNumber to 0 (unassigned)
        if (backendItineraryId && item.backendItemId) {
            try {
                await updateItineraryItem(backendItineraryId, item.backendItemId, {
                    dayNumber: 0,
                });
            } catch (err) {
                logger.error(err, { context: 'Failed to unassign item' });
            }
        }
    };

    // Show loading state while items are being fetched
    if (isLoadingItems) {
        return (
            <div className="max-w-6xl mx-auto flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-base-content/60">Loading your trip...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Trip Preferences Panel */}
            <div className="bg-white rounded-2xl border border-base-200 shadow-sm overflow-hidden">
                <button
                    className="w-full flex items-center justify-between p-4 hover:bg-base-50 transition-colors"
                    onClick={() => setPreferencesExpanded(!preferencesExpanded)}
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold text-base">Trip Preferences</h3>
                            <p className="text-xs text-base-content/60">
                                {preferences.travelers} travelers • {PACE_OPTIONS.find(p => p.value === preferences.travelPace)?.label} pace • {preferences.startTime} start
                            </p>
                        </div>
                    </div>
                    {preferencesExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>

                {preferencesExpanded && (
                    <div className="p-4 pt-0 border-t border-base-200 mt-2 space-y-6">
                        {/* Travelers Count */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-base-content/80">
                                <Users className="w-4 h-4" /> Number of Travelers
                            </label>
                            <div className="flex items-center gap-3">
                                <button
                                    className="btn btn-circle btn-sm btn-ghost border border-base-200"
                                    onClick={() => preferences.travelers > 1 && handlePreferenceChange('travelers', preferences.travelers - 1)}
                                    disabled={preferences.travelers <= 1}
                                >-</button>
                                <span className="font-bold text-lg w-8 text-center">{preferences.travelers}</span>
                                <button
                                    className="btn btn-circle btn-sm btn-ghost border border-base-200"
                                    onClick={() => preferences.travelers < 20 && handlePreferenceChange('travelers', preferences.travelers + 1)}
                                    disabled={preferences.travelers >= 20}
                                >+</button>
                            </div>
                        </div>

                        {/* Travel Pace */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-base-content/80">
                                <Gauge className="w-4 h-4" /> Travel Pace
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {PACE_OPTIONS.map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handlePreferenceChange('travelPace', opt.value)}
                                        className={`p-3 rounded-xl border-2 transition-all text-center ${preferences.travelPace === opt.value
                                            ? 'border-primary bg-primary/5'
                                            : 'border-base-200 hover:border-primary/30'
                                            }`}
                                    >
                                        <span className="font-semibold text-sm">{opt.label}</span>
                                        <p className="text-xs text-base-content/50 mt-0.5">{opt.description}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Start Time */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-base-content/80">
                                <Clock className="w-4 h-4" /> Daily Start Time
                            </label>
                            <select
                                className="select select-bordered w-full max-w-xs rounded-xl"
                                value={preferences.startTime}
                                onChange={(e) => handlePreferenceChange('startTime', e.target.value)}
                            >
                                {START_TIME_OPTIONS.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {/* Budget */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-base-content/80">
                                <DollarSign className="w-4 h-4" /> Budget Level
                            </label>
                            <div className="flex gap-2">
                                {BUDGET_OPTIONS.map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handlePreferenceChange('budget', opt.value)}
                                        className={`flex-1 p-3 rounded-xl border-2 transition-all text-center ${preferences.budget === opt.value
                                            ? 'border-primary bg-primary/5'
                                            : 'border-base-200 hover:border-primary/30'
                                            }`}
                                    >
                                        <span className="font-bold">{opt.icon}</span>
                                        <p className="text-xs text-base-content/60 mt-0.5">{opt.label}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Guide Selection (Optional) */}
            <div className="bg-white rounded-2xl border border-base-200 shadow-sm p-4">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                            <UserCheck className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                            <h3 className="font-bold text-base">Local Guide</h3>
                            <p className="text-xs text-base-content/60">Optional - Enhance your experience</p>
                        </div>
                    </div>
                    {selectedGuide && (
                        <button
                            onClick={() => handleSelectGuide(null)}
                            className="btn btn-ghost btn-sm text-error"
                        >
                            <X className="w-4 h-4" /> Remove
                        </button>
                    )}
                </div>

                {selectedGuide ? (
                    <div className="flex items-center gap-4 p-3 bg-accent/5 rounded-xl border border-accent/20">
                        <img
                            src={selectedGuide.image}
                            alt={selectedGuide.name}
                            className="w-14 h-14 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="font-bold">{selectedGuide.name}</p>
                            <p className="text-sm text-base-content/60">{selectedGuide.specialization} • {selectedGuide.experience}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs bg-warning/10 text-warning px-2 py-0.5 rounded-full flex items-center gap-0.5"><Star className="w-3 h-3 fill-current" /> {selectedGuide.rating}</span>
                                <span className="text-xs text-base-content/50">{selectedGuide.pricingRange}</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setShowGuideSelection(!showGuideSelection)}
                        className="w-full p-4 border-2 border-dashed border-base-200 rounded-xl text-center hover:border-accent/50 transition-colors"
                    >
                        <span className="text-sm text-base-content/60">
                            {showGuideSelection ? 'Hide guides' : 'Browse local guides'}
                        </span>
                    </button>
                )}

                {showGuideSelection && !selectedGuide && (
                    <div className="mt-4 space-y-3 max-h-[300px] overflow-y-auto">
                        {loadingGuides ? (
                            <div className="text-center py-8">
                                <span className="loading loading-spinner loading-md text-primary"></span>
                            </div>
                        ) : guides.length === 0 ? (
                            <p className="text-center text-sm text-base-content/50 py-4">No guides available</p>
                        ) : (
                            guides.map(guide => (
                                <button
                                    key={guide.id}
                                    onClick={() => handleSelectGuide(guide)}
                                    className="w-full flex items-center gap-4 p-3 bg-base-50 rounded-xl border border-base-200 hover:border-accent/50 transition-all text-left"
                                >
                                    <img
                                        src={guide.image}
                                        alt={guide.name}
                                        className="w-12 h-12 rounded-full object-cover"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm">{guide.name}</p>
                                        <p className="text-xs text-base-content/60">{guide.specialization}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-warning flex items-center gap-0.5"><Star className="w-3 h-3 fill-current" /> {guide.rating}</span>
                                            <span className="text-xs text-base-content/40">{guide.languages?.join(', ')}</span>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-xs font-semibold text-primary">{guide.pricingRange}</p>
                                        <p className="text-xs text-base-content/50">{guide.experience}</p>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Day Timeline Builder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Unassigned Items */}
                <div className="space-y-4">
                    <h3 className="font-bold text-lg flex items-center justify-between">
                        <span>Added Places</span>
                        <span className="text-xs bg-base-200 px-2 py-1 rounded-full">
                            {items.filter(i => !i.day).length} unscheduled
                        </span>
                    </h3>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                        {items.filter(i => !i.day).length === 0 ? (
                            <div className="p-6 text-center border-2 border-dashed border-base-200 rounded-2xl text-base-content/50 text-sm">
                                All items have been scheduled!
                            </div>
                        ) : (
                            items.filter(i => !i.day).map(item => {
                                const config = CART_ITEM_CONFIG[item.type];
                                return (
                                    <div key={item.id} className="bg-white p-4 rounded-2xl border border-base-200 shadow-sm flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="text-xl"><MapPin className="w-5 h-5 text-primary/60" /></span>
                                            <div className="min-w-0">
                                                <p className="font-bold text-sm truncate">{item.title}</p>
                                                <p className="text-xs text-base-content/50 truncate">{item.location}</p>
                                            </div>
                                        </div>
                                        <select
                                            className="select select-bordered select-sm rounded-xl focus:border-primary shrink-0 bg-base-100"
                                            onChange={(e) => {
                                                const dayNum = parseInt(e.target.value);
                                                if (dayNum) handleAssignDay(item, dayNum);
                                            }}
                                            value=""
                                        >
                                            <option value="" disabled>Schedule</option>
                                            {Array.from({ length: duration }).map((_, i) => (
                                                <option key={i + 1} value={i + 1}>Day {i + 1}</option>
                                            ))}
                                        </select>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right: Day Buckets */}
                <div className="space-y-4">
                    <h3 className="font-bold text-lg">Your Itinerary</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                        {Array.from({ length: duration }).map((_, idx) => {
                            const dayNum = idx + 1;
                            const dayItems = items.filter(i => i.day === dayNum);
                            return (
                                <div key={dayNum} className="bg-base-100 rounded-2xl border border-base-200 p-4">
                                    <div className="flex items-center justify-between mb-3 border-b border-base-200 pb-2">
                                        <h4 className="font-bold text-sm text-primary">Day {dayNum}</h4>
                                        <span className="text-xs text-base-content/50 font-bold">{dayItems.length} items</span>
                                    </div>
                                    {dayItems.length === 0 ? (
                                        <div className="text-center py-4 text-xs text-base-content/40 border-2 border-dashed border-base-200 rounded-xl">
                                            No places scheduled yet
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {dayItems.map(item => {
                                                const config = CART_ITEM_CONFIG[item.type];
                                                return (
                                                    <div key={item.id} className="bg-white px-3 py-2 rounded-xl flex items-center justify-between group shadow-sm border border-base-200">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <span className="text-base"><MapPin className="w-4 h-4 text-primary/60" /></span>
                                                            <span className="text-xs font-bold truncate pr-2">{item.title}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => handleUnassignDay(item)}
                                                            className="opacity-0 group-hover:opacity-100 transition-opacity btn btn-ghost btn-xs text-error"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Saving indicator */}
            {isSaving && (
                <div className="fixed bottom-24 right-4 bg-primary text-primary-content px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm">
                    <span className="loading loading-spinner loading-xs"></span>
                    Saving...
                </div>
            )}
        </div>
    );
}
