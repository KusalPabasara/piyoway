'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Users, Gauge, Clock, DollarSign, Loader2, Check } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { updateItinerary, getItinerary } from '../../../services/trip.service';

type TravelPace = 'RELAXED' | 'MODERATE' | 'ACTIVE';
type BudgetRange = 'LOW' | 'MEDIUM' | 'HIGH';

interface TripPreferences {
    travelers: number;
    travelPace: TravelPace;
    startTime: string;
    budget: BudgetRange;
}

const TRAVELER_OPTIONS = [
    { value: 1, label: 'Solo', description: 'Just me' },
    { value: 2, label: 'Couple', description: '2 people' },
    { value: 4, label: 'Small Group', description: '3-5 people' },
    { value: 7, label: 'Large Group', description: '6+ people' },
];

const PACE_OPTIONS: { value: TravelPace; label: string; description: string; emoji: string }[] = [
    { value: 'RELAXED', label: 'Relaxed', description: '2-3 places per day, lots of free time', emoji: '🌴' },
    { value: 'MODERATE', label: 'Moderate', description: '3-4 places per day, balanced pace', emoji: '⚡' },
    { value: 'ACTIVE', label: 'Active', description: '5+ places per day, packed schedule', emoji: '🚀' },
];

const START_TIME_OPTIONS = [
    { value: '06:00', label: 'Early Bird', description: '6:00 AM - Catch sunrise' },
    { value: '08:00', label: 'Morning', description: '8:00 AM - Standard start' },
    { value: '10:00', label: 'Leisurely', description: '10:00 AM - Relaxed morning' },
];

const BUDGET_OPTIONS: { value: BudgetRange; label: string; description: string; icon: string }[] = [
    { value: 'LOW', label: 'Budget', description: 'Local eateries, hostels, public transport', icon: '$' },
    { value: 'MEDIUM', label: 'Mid-range', description: 'Nice restaurants, 3-star hotels, private car', icon: '$$' },
    { value: 'HIGH', label: 'Premium', description: 'Fine dining, luxury stays, exclusive experiences', icon: '$$$' },
];

export function PreferencesStep() {
    const { activeTripId, trips } = useTripCartStore();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const backendItineraryId = activeTrip?.backendItineraryId || activeTrip?.id;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [savedField, setSavedField] = useState<string | null>(null);

    const [preferences, setPreferences] = useState<TripPreferences>({
        travelers: 2,
        travelPace: 'MODERATE',
        startTime: '08:00',
        budget: 'MEDIUM',
    });

    // Fetch existing preferences from backend
    useEffect(() => {
        async function fetchPreferences() {
            if (!backendItineraryId) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const itinerary = await getItinerary(backendItineraryId);
                if (itinerary) {
                    setPreferences({
                        travelers: itinerary.travelers || 2,
                        travelPace: itinerary.travelPace || 'MODERATE',
                        startTime: itinerary.startTime || '08:00',
                        budget: itinerary.budget || 'MEDIUM',
                    });
                }
            } catch (err) {
                console.error('Failed to load preferences:', err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchPreferences();
    }, [backendItineraryId]);

    // Save preferences to backend
    const savePreference = useCallback(async <K extends keyof TripPreferences>(key: K, value: TripPreferences[K]) => {
        if (!backendItineraryId) return;

        setIsSaving(true);
        setSavedField(null);
        try {
            await updateItinerary(backendItineraryId, { [key]: value });
            setSavedField(key);
            setTimeout(() => setSavedField(null), 1500);
        } catch (err) {
            console.error('Failed to save preference:', err);
        } finally {
            setIsSaving(false);
        }
    }, [backendItineraryId]);

    const handleChange = <K extends keyof TripPreferences>(key: K, value: TripPreferences[K]) => {
        setPreferences(prev => ({ ...prev, [key]: value }));
        savePreference(key, value);
    };

    if (isLoading) {
        return (
            <div className="max-w-3xl mx-auto flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-base-content/60">Loading your preferences...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto px-4 space-y-10">
            {/* Header */}
            <div className="text-center">
                <h2 className="text-3xl font-bold font-display text-primary mb-2">
                    Tell us about your trip
                </h2>
                <p className="text-base-content/60">
                    We'll use this to give you better suggestions
                </p>
            </div>

            {/* Travelers */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">How many travelers?</h3>
                        <p className="text-sm text-base-content/50">This helps us suggest group-friendly activities</p>
                    </div>
                    {savedField === 'travelers' && (
                        <span className="ml-auto text-success flex items-center gap-1 text-sm">
                            <Check className="w-4 h-4" /> Saved
                        </span>
                    )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {TRAVELER_OPTIONS.map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => handleChange('travelers', opt.value)}
                            className={`p-4 rounded-2xl border-2 transition-all text-center ${preferences.travelers === opt.value
                                    ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-white'
                                }`}
                        >
                            <span className="text-2xl block mb-1">
                                {opt.value === 1 ? '👤' : opt.value === 2 ? '👫' : opt.value === 4 ? '👨‍👩‍👧' : '👥'}
                            </span>
                            <span className="font-bold block">{opt.label}</span>
                            <span className="text-xs text-base-content/50">{opt.description}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Travel Pace */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                        <Gauge className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">What's your travel pace?</h3>
                        <p className="text-sm text-base-content/50">How much do you want to pack into each day?</p>
                    </div>
                    {savedField === 'travelPace' && (
                        <span className="ml-auto text-success flex items-center gap-1 text-sm">
                            <Check className="w-4 h-4" /> Saved
                        </span>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {PACE_OPTIONS.map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => handleChange('travelPace', opt.value)}
                            className={`p-5 rounded-2xl border-2 transition-all text-left ${preferences.travelPace === opt.value
                                    ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-white'
                                }`}
                        >
                            <span className="text-2xl mb-2 block">{opt.emoji}</span>
                            <span className="font-bold block text-lg">{opt.label}</span>
                            <span className="text-sm text-base-content/60">{opt.description}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Start Time */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center">
                        <Clock className="w-5 h-5 text-warning" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">When do you like to start?</h3>
                        <p className="text-sm text-base-content/50">Your preferred morning start time</p>
                    </div>
                    {savedField === 'startTime' && (
                        <span className="ml-auto text-success flex items-center gap-1 text-sm">
                            <Check className="w-4 h-4" /> Saved
                        </span>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {START_TIME_OPTIONS.map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => handleChange('startTime', opt.value)}
                            className={`p-5 rounded-2xl border-2 transition-all text-left ${preferences.startTime === opt.value
                                    ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-white'
                                }`}
                        >
                            <span className="text-2xl mb-2 block">
                                {opt.value === '06:00' ? '🌅' : opt.value === '08:00' ? '☀️' : '🌤️'}
                            </span>
                            <span className="font-bold block text-lg">{opt.label}</span>
                            <span className="text-sm text-base-content/60">{opt.description}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Budget */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-success" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">What's your budget style?</h3>
                        <p className="text-sm text-base-content/50">This helps us recommend suitable options</p>
                    </div>
                    {savedField === 'budget' && (
                        <span className="ml-auto text-success flex items-center gap-1 text-sm">
                            <Check className="w-4 h-4" /> Saved
                        </span>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {BUDGET_OPTIONS.map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => handleChange('budget', opt.value)}
                            className={`p-5 rounded-2xl border-2 transition-all text-left ${preferences.budget === opt.value
                                    ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-white'
                                }`}
                        >
                            <span className="text-3xl font-bold mb-2 block text-primary">{opt.icon}</span>
                            <span className="font-bold block text-lg">{opt.label}</span>
                            <span className="text-sm text-base-content/60">{opt.description}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Auto-save indicator */}
            {isSaving && (
                <div className="fixed bottom-24 right-4 bg-primary text-primary-content px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                </div>
            )}
        </div>
    );
}
