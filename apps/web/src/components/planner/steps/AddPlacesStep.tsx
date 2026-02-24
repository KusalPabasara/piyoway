'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MapPin, Trash2, Plus, RefreshCw, Sparkles, ChevronRight, Star, Clock, Lightbulb, MessageCircle } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { getItinerary, deleteItineraryItem } from '../../../services/trip.service';
import { useChat } from '../../../context/ChatContext';
import { enrichItineraryItem, EnrichedPoiData } from '../../../lib/poiLookup';
import Link from 'next/link';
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
}

// Mock AI suggestions based on what's in the trip
const getMockSuggestions = (items: ItineraryItem[]): SuggestedPlace[] => {
    const categories = items.map(i => i.snapshotCategory).filter(Boolean);
    const hasBeach = categories.some(c => c?.toLowerCase().includes('beach'));
    const hasHistoric = categories.some(c => c?.toLowerCase().includes('historic') || c?.toLowerCase().includes('fort'));

    const suggestions: SuggestedPlace[] = [
        {
            id: 'sug-1',
            title: 'Jungle Beach',
            image: '/images/placeholder.svg',
            category: 'Beach',
            rating: 4.8,
            duration: '2-3 hours',
            reason: hasHistoric ? 'Perfect beach break after exploring historic sites' : 'Hidden gem loved by travelers'
        },
        {
            id: 'sug-2',
            title: 'Japanese Peace Pagoda',
            image: '/images/placeholder.svg',
            category: 'Landmark',
            rating: 4.6,
            duration: '1 hour',
            reason: 'Stunning sunset views over Galle'
        },
        {
            id: 'sug-3',
            title: 'Sea Turtle Hatchery',
            image: '/images/placeholder.svg',
            category: 'Wildlife',
            rating: 4.5,
            duration: '1-2 hours',
            reason: hasBeach ? 'Great addition near your beach visits' : 'Unique wildlife experience'
        },
    ];

    return suggestions;
};

export const AddPlacesStep = () => {
    const { activeTripId, trips } = useTripCartStore();
    const { openChat } = useChat();
    const [tripData, setTripData] = useState<TripData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showSuggestions, setShowSuggestions] = useState(true);

    const localTrip = trips.find(t => t.id === activeTripId);

    const fetchTripData = useCallback(async () => {
        if (!activeTripId) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const data = await getItinerary(activeTripId);
            setTripData(data);
        } catch (err) {
            console.error('Failed to fetch trip:', err);
            setError('Failed to load trip details');
        } finally {
            setIsLoading(false);
        }
    }, [activeTripId]);

    useEffect(() => {
        fetchTripData();
    }, [fetchTripData]);

    const handleDeleteItem = async (itemId: string) => {
        if (!activeTripId || !tripData) return;

        if (deletingItemId === itemId) {
            try {
                await deleteItineraryItem(activeTripId, itemId);
                setTripData(prev => prev ? {
                    ...prev,
                    items: prev.items.filter(item => item.id !== itemId)
                } : null);
                useTripCartStore.getState().removeItem(itemId, activeTripId);
            } catch (err) {
                console.error('Failed to delete item:', err);
            }
            setDeletingItemId(null);
        } else {
            setDeletingItemId(itemId);
        }
    };

    const cancelDelete = () => setDeletingItemId(null);

    // Build context-aware message for the chatbot
    const buildTripContext = () => {
        const tripName = tripData?.title || localTrip?.name || 'my trip';
        const daysCount = tripData?.daysCount || localTrip?.durationDays || 3;
        const placeNames = items.map(i => i.snapshotTitle).filter(Boolean).join(', ');

        if (placeNames) {
            return `I'm planning a ${daysCount}-day trip to Galle called "${tripName}". I've already added: ${placeNames}.`;
        }
        return `I'm planning a ${daysCount}-day trip to Galle called "${tripName}".`;
    };

    // Quick prompts for AI assistant
    const askAI = (prompt: string) => {
        const context = buildTripContext();
        openChat(`${context} ${prompt}`);
    };

    const items = tripData?.items || [];
    const maxCapacity = (tripData?.daysCount || localTrip?.durationDays || 3) * 3;
    const usedCapacity = items.length;
    const suggestions = getMockSuggestions(items);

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
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary mb-2">
                    Build Your Itinerary
                </h2>
                <p className="text-sm sm:text-base text-base-content/60">
                    {tripData?.title || localTrip?.name || 'Your Trip'}
                </p>
            </div>

            {/* Capacity Bar */}
            <div className="mb-6 px-4 max-w-2xl mx-auto">
                <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-base-content/60">
                        {usedCapacity} of {maxCapacity} places added
                    </span>
                    <button onClick={fetchTripData} className="btn btn-ghost btn-xs gap-1">
                        <RefreshCw className="w-3 h-3" />
                        Refresh
                    </button>
                </div>
                <div className="w-full h-2 bg-base-200 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-300 ${usedCapacity >= maxCapacity ? 'bg-warning' : 'bg-primary'}`}
                        style={{ width: `${Math.min((usedCapacity / maxCapacity) * 100, 100)}%` }}
                    />
                </div>
            </div>

            {/* Main Content - Two Column Layout */}
            <div className="grid lg:grid-cols-5 gap-6 items-stretch">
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
                                Ask our AI assistant for suggestions, or browse all places
                            </p>
                            <div className="flex flex-wrap gap-2 justify-center">
                                <button
                                    onClick={() => askAI('What are the must-see places for a first-time visitor?')}
                                    className="btn btn-primary btn-sm rounded-full"
                                >
                                    <Sparkles className="w-4 h-4 mr-1" />
                                    Get AI Suggestions
                                </button>
                                <Link href="/explore" className="btn btn-outline btn-sm rounded-full">
                                    <Plus className="w-4 h-4 mr-1" />
                                    Browse Places
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Items List */}
                    {items.length > 0 && (
                        <div className="bg-base-100 rounded-2xl p-4 border border-base-200 shadow-sm flex-1">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-bold text-sm text-base-content/70">Your Places</h3>
                                <span className="text-xs text-base-content/50">
                                    {items.length} added
                                </span>
                            </div>

                            <div className="space-y-2">
                                {items.map(item => {
                                    const isDeleting = deletingItemId === item.id;
                                    // Get fresh POI data (auto-updates images when local data changes)
                                    const enriched = enrichItineraryItem(item);
                                    return (
                                        <div
                                            key={item.id}
                                            className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${isDeleting ? 'border-error bg-error/5' : 'border-base-200 hover:border-primary/30'}`}
                                        >
                                            <div className="w-14 h-14 rounded-lg overflow-hidden bg-base-200 flex-shrink-0">
                                                {enriched.image ? (
                                                    <Image
                                                        src={enriched.image}
                                                        alt={enriched.title}
                                                        width={56}
                                                        height={56}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <MapPin className="w-6 h-6 text-base-content/30" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm truncate">
                                                    {enriched.title}
                                                </h4>
                                                {(enriched.location || enriched.category) && (
                                                    <p className="text-[11px] text-base-content/50 truncate mt-0.5">
                                                        {enriched.location}{enriched.location && enriched.category ? ' • ' : ''}{enriched.category}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1">
                                                {isDeleting && (
                                                    <button onClick={cancelDelete} className="btn btn-ghost btn-xs">
                                                        Cancel
                                                    </button>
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

                    {/* Browse More Link */}
                    <Link
                        href="/explore"
                        className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-base-300 hover:border-primary/50 hover:bg-primary/5 transition-all text-base-content/60 hover:text-primary"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Browse all places to add</span>
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>

                {/* Right Column - AI Quick Actions & Suggestions */}
                <div className="lg:col-span-2 flex flex-col gap-4">
                    {/* Ask AI Card */}
                    <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border border-primary/20 p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                <Sparkles className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Need help?</h3>
                                <p className="text-[10px] text-base-content/50">Ask our AI assistant</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <button
                                onClick={() => askAI('What places should I add to complete my itinerary?')}
                                className="w-full btn btn-sm btn-ghost justify-start text-left h-auto py-2 px-3 rounded-lg border border-base-200 hover:border-primary/30 hover:bg-primary/5"
                            >
                                <MessageCircle className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                                <span className="text-xs">Suggest places to add</span>
                            </button>
                            <button
                                onClick={() => askAI('What are the best beaches near Galle for my trip?')}
                                className="w-full btn btn-sm btn-ghost justify-start text-left h-auto py-2 px-3 rounded-lg border border-base-200 hover:border-primary/30 hover:bg-primary/5"
                            >
                                <MessageCircle className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                                <span className="text-xs">Best beaches nearby?</span>
                            </button>
                            <button
                                onClick={() => askAI('Where should I eat during my trip? Any local food recommendations?')}
                                className="w-full btn btn-sm btn-ghost justify-start text-left h-auto py-2 px-3 rounded-lg border border-base-200 hover:border-primary/30 hover:bg-primary/5"
                            >
                                <MessageCircle className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                                <span className="text-xs">Food recommendations?</span>
                            </button>
                            <button
                                onClick={() => askAI('Review my current itinerary and suggest improvements or things I might be missing.')}
                                className="w-full btn btn-sm btn-ghost justify-start text-left h-auto py-2 px-3 rounded-lg border border-base-200 hover:border-primary/30 hover:bg-primary/5"
                            >
                                <MessageCircle className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                                <span className="text-xs">Review my itinerary</span>
                            </button>
                        </div>
                    </div>

                    {/* AI Suggestions */}
                    {showSuggestions && usedCapacity < maxCapacity && (
                        <div className="bg-base-100 rounded-2xl border border-base-200 p-4 flex-1">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Lightbulb className="w-4 h-4 text-warning" />
                                    <h3 className="font-bold text-sm">Suggested for you</h3>
                                </div>
                                <button
                                    onClick={() => setShowSuggestions(false)}
                                    className="text-xs text-base-content/40 hover:text-base-content"
                                >
                                    Hide
                                </button>
                            </div>

                            <div className="space-y-2">
                                {suggestions.slice(0, 3).map(place => (
                                    <Link
                                        key={place.id}
                                        href={`/explore?highlight=${place.id}`}
                                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-base-100 transition-colors group"
                                    >
                                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-base-200 flex-shrink-0">
                                            <Image
                                                src={place.image}
                                                alt={place.title}
                                                width={48}
                                                height={48}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = '/images/placeholder.svg';
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">
                                                {place.title}
                                            </h4>
                                            <div className="flex items-center gap-2 text-[10px] text-base-content/50">
                                                <span className="flex items-center gap-0.5">
                                                    <Star className="w-3 h-3 fill-warning text-warning" />
                                                    {place.rating}
                                                </span>
                                                <span className="flex items-center gap-0.5">
                                                    <Clock className="w-3 h-3" />
                                                    {place.duration}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-primary/70 mt-0.5 truncate">
                                                {place.reason}
                                            </p>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-base-content/30 group-hover:text-primary" />
                                    </Link>
                                ))}
                            </div>

                            <Link
                                href="/explore"
                                className="btn btn-ghost btn-sm w-full mt-2 text-primary"
                            >
                                View all places
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
