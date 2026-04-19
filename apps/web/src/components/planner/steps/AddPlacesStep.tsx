'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Trash2, Plus, RefreshCw, Sparkles, Star, Clock, Lightbulb, MessageCircle, Bot, Loader2, Check, X, Search } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { getItinerary, deleteItineraryItem, getTripSuggestions, addItineraryItem } from '../../../services/trip.service';
import { useChat } from '../../../context/ChatContext';
import { logger } from '../../../lib/logger';
import { enrichItineraryItem } from '../../../lib/poiLookup';
import { usePois } from '../../../hooks/usePois';
import Image from 'next/image';

interface ItineraryItem {
    id: string;
    dayNumber: number;
    timeBlock: 'MORNING' | 'AFTERNOON' | 'EVENING';
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
    notes?: string;
}

interface TripData {
    id: string;
    title: string;
    daysCount: number;
    items: ItineraryItem[];
}

interface SuggestedPlace {
    id: string;
    title: string;
    image: string;
    category: string;
    rating: number;
    duration: string;
    reason: string;
    poiId?: string;
    lat?: number;
    lng?: number;
}

export const AddPlacesStep = () => {
    const { activeTripId, trips } = useTripCartStore();
    const { openChat } = useChat();
    const { pois: POIS } = usePois();
    const [tripData, setTripData] = useState<TripData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<SuggestedPlace[]>([]);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);
    const [suggestionsLoaded, setSuggestionsLoaded] = useState(false);
    const [addingId, setAddingId] = useState<string | null>(null);
    const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
    const [showBrowse, setShowBrowse] = useState(false);
    const [browseSearch, setBrowseSearch] = useState('');
    const [browseCategory, setBrowseCategory] = useState<string>('all');
    const [browseAddingId, setBrowseAddingId] = useState<string | null>(null);

    const localTrip = trips.find(t => t.id === activeTripId);

    const fetchTripData = useCallback(async () => {
        if (!activeTripId) { setIsLoading(false); return; }
        setIsLoading(true);
        setError(null);
        try {
            const data = await getItinerary(activeTripId);
            setTripData(data);
        } catch (err: any) {
            logger.error(err, { context: 'Failed to fetch trip' });
            // We ignore the error and DO NOT delete the trip, so the user can continue with local data.
            // If we throw/set error here, the AddPlacesStep goes into an error view, blocking the UI.
            // setError('Failed to load trip details'); 
        } finally {
            setIsLoading(false);
        }
    }, [activeTripId]);

    useEffect(() => { fetchTripData(); }, [fetchTripData]);

    // Fetch AI suggestions — filters out already-added places
    const fetchSuggestions = useCallback(async () => {
        if (!activeTripId) return;
        setSuggestionsLoading(true);
        try {
            const results = await getTripSuggestions(activeTripId, 8);
            const existingTitles = new Set(
                (tripData?.items || []).map(i => (i.snapshotTitle || '').toLowerCase())
            );
            const mapped: SuggestedPlace[] = results
                .map((s: any) => ({
                    id: s.id,
                    poiId: s.id,
                    title: s.title || s.name,
                    image: s.images?.[0] || '/images/placeholder.svg',
                    category: s.categorySlug || 'Place',
                    // Keep rating compact (e.g. 4.6) to avoid mobile card overflow.
                    rating: s.score ? Math.round(Math.min(s.score / 20, 5) * 10) / 10 : 4.5,
                    duration: s.durationMin
                        ? (s.durationMin >= 60 ? `${Math.round(s.durationMin / 60)} hours` : `${s.durationMin} min`)
                        : '1-2 hours',
                    reason: s.reason || s.complementsExisting || 'Great addition to your trip',
                    lat: s.lat ?? POIS.find(p => p.id === s.id)?.coordinates?.lat,
                    lng: s.lng ?? POIS.find(p => p.id === s.id)?.coordinates?.lng,
                }))
                .filter((s: SuggestedPlace) => !existingTitles.has(s.title.toLowerCase()));
            setSuggestions(mapped);
            setSuggestionsLoaded(true);
        } catch {
            setSuggestions([]);
            setSuggestionsLoaded(true);
        } finally {
            setSuggestionsLoading(false);
        }
    }, [activeTripId, tripData?.items]);

    // Add a suggested place to the trip
    const handleAddSuggestion = async (place: SuggestedPlace) => {
        if (!activeTripId) return;
        setAddingId(place.id);
        try {
            // Look up coordinates from POIS if not already available
            const coords = place.lat && place.lng
                ? { lat: place.lat, lng: place.lng }
                : POIS.find(p => p.id === place.id || p.title.toLowerCase() === place.title.toLowerCase())?.coordinates;
            await addItineraryItem(activeTripId, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                poiId: place.poiId,
                snapshotTitle: place.title,
                snapshotImageUrl: place.image !== '/images/placeholder.svg' ? place.image : undefined,
                snapshotCategory: place.category,
                snapshotLat: coords?.lat,
                snapshotLng: coords?.lng,
                notes: `AI Suggested: ${place.reason}`,
            });
            setAddedIds(prev => new Set(prev).add(place.id));
            // Remove from suggestions list
            setSuggestions(prev => prev.filter(s => s.id !== place.id));
            // Refresh trip data to show the new item
            const data = await getItinerary(activeTripId);
            setTripData(data);
        } catch (err) {
            logger.error(err, { context: 'Failed to add suggestion' });
        } finally {
            setAddingId(null);
        }
    };

    const handleDeleteItem = async (itemId: string) => {
        if (!activeTripId || !tripData) return;
        if (deletingItemId === itemId) {
            try {
                await deleteItineraryItem(activeTripId, itemId);
                setTripData(prev => prev ? { ...prev, items: prev.items.filter(item => item.id !== itemId) } : null);
                useTripCartStore.getState().removeItem(itemId, activeTripId);
            } catch (err) { logger.error(err, { context: 'Failed to delete item' }); }
            setDeletingItemId(null);
        } else {
            setDeletingItemId(itemId);
        }
    };

    const cancelDelete = () => setDeletingItemId(null);

    // Add a place from the browse overlay
    const handleAddFromBrowse = async (poi: typeof POIS[0]) => {
        if (!activeTripId) return;
        setBrowseAddingId(poi.id);
        try {
            await addItineraryItem(activeTripId, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                poiId: poi.id,
                snapshotTitle: poi.title,
                snapshotImageUrl: poi.image,
                snapshotLocation: poi.region,
                snapshotCategory: poi.category,
                snapshotLat: poi.coordinates?.lat,
                snapshotLng: poi.coordinates?.lng,
                notes: `Added from browse`,
            });
            const data = await getItinerary(activeTripId);
            setTripData(data);
        } catch (err) {
            logger.error(err, { context: 'Failed to add place' });
        } finally {
            setBrowseAddingId(null);
        }
    };

    const items = tripData?.items || [];
    const maxCapacity = (tripData?.daysCount || localTrip?.durationDays || 3) * 3;

    // Compute which POI titles are already in the trip
    const addedTitles = new Set(items.map(i => (i.snapshotTitle || '').toLowerCase()));

    // Filter POIs for browse overlay
    const browseCategories = Array.from(new Set(POIS.map(p => p.category)));
    const filteredPois = POIS.filter(poi => {
        const matchesSearch = !browseSearch || poi.title.toLowerCase().includes(browseSearch.toLowerCase()) || poi.tags?.some(t => t.toLowerCase().includes(browseSearch.toLowerCase()));
        const matchesCategory = browseCategory === 'all' || poi.category === browseCategory;
        return matchesSearch && matchesCategory;
    });

    // Build context-aware message for the chatbot
    const buildTripContext = () => {
        const tripName = tripData?.title || localTrip?.name || 'my trip';
        const daysCount = tripData?.daysCount || localTrip?.durationDays || 3;
        const placeNames = items.map(i => i.snapshotTitle).filter(Boolean).join(', ');
        if (placeNames) return `I'm planning a ${daysCount}-day trip to Galle called "${tripName}". I've already added: ${placeNames}.`;
        return `I'm planning a ${daysCount}-day trip to Galle called "${tripName}".`;
    };

    const askAI = (prompt: string) => {
        const context = buildTripContext();
        openChat(`${context} ${prompt}`);
    };
    const usedCapacity = items.length;

    if (isLoading) {
        return (
            <div className="w-full max-w-6xl mx-auto text-center py-20">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="mt-4 text-base-content/60">Loading your places...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full max-w-6xl mx-auto text-center py-20">
                <p className="text-error mb-4">{error}</p>
                <button onClick={fetchTripData} className="btn btn-primary btn-sm">
                    <RefreshCw className="w-4 h-4 mr-2" /> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-5 sm:mb-6 px-2">
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary mb-2">
                    Build Your Itinerary
                </h2>
                <p className="text-sm sm:text-base text-base-content/60">
                    {tripData?.title || localTrip?.name || 'Your Trip'}
                </p>
            </div>

            {/* Capacity Bar */}
            <div className="mb-5 sm:mb-6 px-2 sm:px-4 max-w-2xl mx-auto">
                <div className="flex items-center justify-between text-sm mb-2 gap-2">
                    <span className="text-base-content/60 text-sm">{usedCapacity} of {maxCapacity} places added</span>
                    <button onClick={fetchTripData} className="btn btn-ghost btn-xs gap-1 shrink-0">
                        <RefreshCw className="w-3 h-3" /> Refresh
                    </button>
                </div>
                <div className="w-full h-2 bg-base-200 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-300 ${usedCapacity >= maxCapacity ? 'bg-warning' : 'bg-primary'}`}
                        style={{ width: `${Math.min((usedCapacity / maxCapacity) * 100, 100)}%` }}
                    />
                </div>
            </div>

            {/* AI Suggest Button — Prominent */}
            <div className="mb-6 max-w-2xl mx-auto px-2 sm:px-4">
                <button
                    onClick={fetchSuggestions}
                    disabled={suggestionsLoading}
                    className="w-full btn btn-primary rounded-xl gap-2 min-h-[3rem] h-auto py-2.5 sm:h-12 sm:py-0 text-sm sm:text-base shadow-md hover:shadow-lg transition-all"
                >
                    {suggestionsLoading ? (
                        <span className="inline-flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                            <span className="sm:hidden">Getting Suggestions...</span>
                            <span className="hidden sm:inline">Getting AI Suggestions...</span>
                        </span>
                    ) : (
                        <span className="inline-flex items-center justify-center gap-2">
                            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span className="sm:hidden">Get AI Suggestions</span>
                            <span className="hidden sm:inline">Get AI Suggestions Based on Your Preferences</span>
                        </span>
                    )}
                </button>
            </div>

            {/* AI Suggestions Results */}
            {suggestionsLoaded && suggestions.length > 0 && (
                <div className="mb-6 max-w-4xl mx-auto px-2 sm:px-4">
                    <div className="bg-gradient-to-br from-accent/5 to-primary/5 rounded-2xl border border-accent/20 p-3 sm:p-5">
                        <div className="flex items-center gap-2 mb-4">
                            <Bot className="w-5 h-5 text-accent" />
                            <h3 className="font-bold text-sm text-accent">AI Suggestions</h3>
                            <span className="text-xs text-accent/60 ml-auto">{suggestions.length} places found</span>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                            {suggestions.map(place => (
                                <div key={place.id} className="bg-base-100 rounded-xl p-3 border border-base-200 flex items-start gap-3 group hover:border-primary/30 transition-all w-full min-w-0 overflow-hidden">
                                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-base-200 flex-shrink-0">
                                        <img
                                            src={place.image}
                                            alt={place.title}
                                            className="w-full h-full object-cover"
                                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/placeholder.svg'; }}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-semibold text-sm leading-snug line-clamp-2 sm:line-clamp-1 break-words">{place.title}</h4>
                                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-base-content/50 mt-0.5">
                                            <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-warning text-warning" /> {place.rating.toFixed(1)}</span>
                                            <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {place.duration}</span>
                                        </div>
                                        <p className="text-[10px] text-primary/70 mt-0.5 line-clamp-2">{place.reason}</p>
                                    </div>
                                    <button
                                        onClick={() => handleAddSuggestion(place)}
                                        disabled={addingId === place.id || addedIds.has(place.id)}
                                        className="btn btn-primary btn-sm btn-circle flex-shrink-0 mt-1"
                                        title="Add to trip"
                                    >
                                        {addingId === place.id ? <Loader2 className="w-4 h-4 animate-spin" /> :
                                            addedIds.has(place.id) ? <Check className="w-4 h-4" /> :
                                                <Plus className="w-4 h-4" />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            {suggestionsLoaded && suggestions.length === 0 && !suggestionsLoading && (
                <div className="mb-6 max-w-2xl mx-auto px-4 text-center text-sm text-base-content/50">
                    No new suggestions available — you may have already added the best places!
                </div>
            )}

            {/* Main Content - Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-6 items-stretch">
                {/* Left Column - Places List */}
                <div className="lg:col-span-3 flex flex-col gap-4">
                    {/* Empty State */}
                    {items.length === 0 && (
                        <div className="text-center py-12 bg-base-100 rounded-2xl border-2 border-dashed border-base-300">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                                <MapPin className="w-8 h-8 text-primary/60" />
                            </div>
                            <h3 className="text-lg font-bold mb-2">No places yet</h3>
                            <p className="text-base-content/60 mb-4 text-sm max-w-sm mx-auto">
                                Click &ldquo;Get AI Suggestions&rdquo; above, ask our AI assistant, or browse places
                            </p>
                            <div className="flex flex-wrap gap-2 justify-center">
                                <button onClick={fetchSuggestions} disabled={suggestionsLoading} className="btn btn-primary btn-sm rounded-full">
                                    <Sparkles className="w-4 h-4 mr-1" /> Get AI Suggestions
                                </button>
                                <button onClick={() => askAI('What are the must-see places in Galle?')} className="btn btn-outline btn-sm rounded-full">
                                    <MessageCircle className="w-4 h-4 mr-1" /> Ask AI
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Items List */}
                    {items.length > 0 && (
                        <div className="bg-base-100 rounded-2xl p-3 sm:p-4 border border-base-200 shadow-sm flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-bold text-sm text-base-content/70">Your Places</h3>
                                <span className="text-xs text-base-content/50">{items.length} added</span>
                            </div>

                            <div className="space-y-2">
                                {items.map(item => {
                                    const isDeleting = deletingItemId === item.id;
                                    const enriched = enrichItineraryItem(item);
                                    const isAiSuggested = item.notes?.startsWith('AI Suggested:');
                                    return (
                                        <div
                                            key={item.id}
                                            className={`flex items-start sm:items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl border-2 transition-all min-w-0 ${isDeleting ? 'border-error bg-error/5' : isAiSuggested ? 'border-info/30 bg-info/5' : 'border-base-200 hover:border-primary/30'}`}
                                        >
                                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-base-200 flex-shrink-0 relative">
                                                {enriched.image ? (
                                                    <Image src={enriched.image} alt={enriched.title} fill sizes="56px" className="object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <MapPin className="w-6 h-6 text-base-content/30" />
                                                    </div>
                                                )}
                                                {isAiSuggested && (
                                                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-info text-white rounded-full flex items-center justify-center">
                                                        <Bot className="w-3 h-3" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm leading-snug break-words">{enriched.title}</h4>
                                                {(enriched.location || enriched.category) && (
                                                    <p className="text-[11px] text-base-content/50 mt-0.5 break-words">
                                                        {enriched.location}{enriched.location && enriched.category ? ' \u2022 ' : ''}{enriched.category}
                                                        {isAiSuggested && <span className="ml-1 text-info font-medium">• AI Suggested</span>}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                {isDeleting && (
                                                    <button onClick={cancelDelete} className="btn btn-ghost btn-xs">Cancel</button>
                                                )}
                                                <button
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    className={`btn btn-xs ${isDeleting ? 'btn-error text-white' : 'btn-ghost text-base-content/40 hover:text-error'}`}
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Browse More — inline overlay */}
                    <button
                        onClick={() => setShowBrowse(true)}
                        className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-base-300 hover:border-primary/50 hover:bg-primary/5 transition-all text-base-content/60 hover:text-primary w-full"
                    >
                        <Search className="w-5 h-5" />
                        <span>Browse all places to add</span>
                    </button>

                    {/* Browse Overlay Modal */}
                    {showBrowse && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowBrowse(false)}>
                            <div className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
                                {/* Modal Header */}
                                <div className="flex items-center justify-between p-4 border-b border-base-200">
                                    <div>
                                        <h3 className="text-lg font-bold">Browse Places</h3>
                                        <p className="text-xs text-base-content/50">Find and add places to your itinerary</p>
                                    </div>
                                    <button onClick={() => setShowBrowse(false)} className="btn btn-ghost btn-sm btn-circle">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Search & Filter Bar */}
                                <div className="flex flex-wrap gap-2 p-4 border-b border-base-200">
                                    <div className="relative flex-1 min-w-[200px]">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/40" />
                                        <input
                                            type="text"
                                            placeholder="Search places, tags..."
                                            value={browseSearch}
                                            onChange={e => setBrowseSearch(e.target.value)}
                                            className="input input-bordered input-sm w-full pl-9"
                                            autoFocus
                                        />
                                    </div>
                                    <select
                                        className="select select-bordered select-sm"
                                        value={browseCategory}
                                        onChange={e => setBrowseCategory(e.target.value)}
                                    >
                                        <option value="all">All Categories</option>
                                        {browseCategories.map(cat => (
                                            <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Places Grid */}
                                <div className="flex-1 overflow-y-auto p-4">
                                    {filteredPois.length === 0 ? (
                                        <div className="text-center py-12 text-base-content/50">
                                            <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                                            <p className="text-sm">No places found matching your search</p>
                                        </div>
                                    ) : (
                                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {filteredPois.map(poi => {
                                                const alreadyAdded = addedTitles.has(poi.title.toLowerCase());
                                                const isAdding = browseAddingId === poi.id;
                                                return (
                                                    <div key={poi.id} className={`rounded-xl border overflow-hidden transition-all ${alreadyAdded ? 'border-success/30 bg-success/5' : 'border-base-200 hover:border-primary/40 hover:shadow-md'}`}>
                                                        <div className="relative h-32 bg-base-200">
                                                            <img
                                                                src={poi.image}
                                                                alt={poi.title}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => { (e.target as HTMLImageElement).src = '/images/placeholder.svg'; }}
                                                            />
                                                            {alreadyAdded && (
                                                                <div className="absolute top-2 right-2 bg-success text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                                                                    <Check className="w-3 h-3" /> Added
                                                                </div>
                                                            )}
                                                            <div className="absolute bottom-2 left-2">
                                                                <span className="bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full capitalize">{poi.category}</span>
                                                            </div>
                                                        </div>
                                                        <div className="p-3">
                                                            <h4 className="font-semibold text-sm truncate">{poi.title}</h4>
                                                            <div className="flex items-center gap-2 text-[10px] text-base-content/50 mt-1">
                                                                <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-warning text-warning" /> {poi.rating}</span>
                                                                <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {poi.duration}</span>
                                                                <span>{poi.price}</span>
                                                            </div>
                                                            <p className="text-[10px] text-base-content/50 mt-1 line-clamp-2">{poi.shortDescription}</p>
                                                            <button
                                                                onClick={() => handleAddFromBrowse(poi)}
                                                                disabled={alreadyAdded || isAdding}
                                                                className={`btn btn-sm w-full mt-2 ${alreadyAdded ? 'btn-disabled bg-success/10 text-success' : 'btn-primary'}`}
                                                            >
                                                                {isAdding ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Adding...</> :
                                                                    alreadyAdded ? <><Check className="w-3.5 h-3.5" /> Already Added</> :
                                                                        <><Plus className="w-3.5 h-3.5" /> Add to Trip</>}
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                {/* Modal Footer */}
                                <div className="flex items-center justify-between p-4 border-t border-base-200">
                                    <p className="text-xs text-base-content/50">
                                        {filteredPois.length} places · {items.length} added to trip
                                    </p>
                                    <button onClick={() => setShowBrowse(false)} className="btn btn-primary btn-sm">
                                        Done
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - AI Quick Actions */}
                <div className="lg:col-span-2 flex flex-col gap-4">
                    {/* Ask AI Card */}
                    <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border border-primary/20 p-3 sm:p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Need help?</h3>
                                <p className="text-[10px] text-base-content/50">Ask our AI — it can suggest places you can add directly!</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {[
                                { prompt: 'What places should I add to complete my itinerary?', label: 'Suggest places to add' },
                                { prompt: 'What are the best beaches near Galle for my trip?', label: 'Best beaches nearby?' },
                                { prompt: 'Where should I eat during my trip? Any local food recommendations?', label: 'Food recommendations?' },
                                { prompt: 'Review my current itinerary and suggest improvements or things I might be missing.', label: 'Review my itinerary' },
                            ].map(({ prompt, label }) => (
                                <button
                                    key={label}
                                    onClick={() => askAI(prompt)}
                                    className="w-full btn btn-sm btn-ghost justify-start text-left h-auto py-2 px-3 rounded-lg border border-base-200 hover:border-primary/30 hover:bg-primary/5 min-h-0"
                                >
                                    <MessageCircle className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                                    <span className="text-xs whitespace-normal break-words leading-snug">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Trip Summary */}
                    {items.length > 0 && (
                        <div className="bg-base-100 rounded-2xl border border-base-200 p-3 sm:p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <Lightbulb className="w-4 h-4 text-warning" />
                                <h3 className="font-bold text-sm">Trip Summary</h3>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 text-center">
                                <div className="bg-base-200/50 rounded-xl p-2.5 sm:p-3">
                                    <div className="text-2xl font-bold text-primary">{items.length}</div>
                                    <div className="text-[10px] text-base-content/50">Places</div>
                                </div>
                                <div className="bg-info/10 rounded-xl p-2.5 sm:p-3">
                                    <div className="text-2xl font-bold text-info">{items.filter(i => i.notes?.startsWith('AI Suggested:')).length}</div>
                                    <div className="text-[10px] text-base-content/50">AI Suggested</div>
                                </div>
                                <div className="bg-base-200/50 rounded-xl p-2.5 sm:p-3 col-span-2 sm:col-span-1">
                                    <div className="text-2xl font-bold text-base-content/70">{maxCapacity - items.length}</div>
                                    <div className="text-[10px] text-base-content/50">Remaining</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
