'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Users, User, UserCheck, UsersRound, Gauge, Clock, Loader2, Check, Zap, Rocket, TreePalm, Sun, Sunrise, CloudSun, Coins, Wallet, Crown, Gem, Baby } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { updateItinerary, getItinerary } from '../../../services/trip.service';
import { logger } from '../../../lib/logger';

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
    { value: 3, label: 'Family', description: 'With kids' },
    { value: 4, label: 'Small Group', description: '3-5 people' },
    { value: 7, label: 'Large Group', description: '6+ people' },
];

const PACE_OPTIONS: { value: TravelPace; label: string; description: string }[] = [
    { value: 'RELAXED', label: 'Relaxed', description: '2-3 places per day, lots of free time' },
    { value: 'MODERATE', label: 'Moderate', description: '3-4 places per day, balanced pace' },
    { value: 'ACTIVE', label: 'Active', description: '5+ places per day, packed schedule' },
];

const START_TIME_OPTIONS = [
    { value: '06:00', label: 'Early Bird', description: '6:00 AM - Catch sunrise' },
    { value: '08:00', label: 'Morning', description: '8:00 AM - Standard start' },
    { value: '10:00', label: 'Leisurely', description: '10:00 AM - Relaxed morning' },
];

const BUDGET_OPTIONS: { value: BudgetRange; label: string; description: string }[] = [
    { value: 'LOW', label: 'Budget-Friendly', description: 'Local eateries, hostels, public transport' },
    { value: 'MEDIUM', label: 'Mid-Range', description: 'Nice restaurants, 3-star hotels, private car' },
    { value: 'HIGH', label: 'Premium', description: 'Fine dining, luxury stays, exclusive experiences' },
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
            } catch (err: any) {
                logger.error(err, { context: 'Failed to load preferences' });
                // We do not delete the trip here anymore because "Failed to fetch itinerary" 
                // is thrown on ANY !response.ok and it breaks the creation stream 
                // if there is a transient backend issue or missing offline sync.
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
            logger.error(err, { context: 'Failed to save preference' });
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
            <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-base-content/60">Loading your preferences...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 sm:space-y-6">
            <div className="bg-base-100 rounded-2xl sm:rounded-3xl border border-base-200 shadow-sm overflow-hidden">
                <div className="p-5 sm:p-7">
                    <div className="flex items-center gap-3 mb-5 sm:mb-6">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-base sm:text-lg">How many travelers?</h3>
                            <p className="text-xs sm:text-sm text-base-content/50">This helps us suggest group-friendly activities</p>
                        </div>
                        {savedField === 'travelers' && (
                            <span className="text-success flex items-center gap-1 text-xs sm:text-sm font-medium flex-shrink-0">
                                <Check className="w-4 h-4" /> Saved
                            </span>
                        )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
                        {TRAVELER_OPTIONS.map(opt => (
                            <button
                                key={opt.value}
                                onClick={() => handleChange('travelers', opt.value)}
                                className={`p-4 sm:p-5 rounded-xl sm:rounded-2xl border-2 transition-all text-center ${preferences.travelers === opt.value
                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-base-100'
                                    }`}
                            >
                                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full mx-auto mb-2.5 flex items-center justify-center ${preferences.travelers === opt.value ? 'bg-primary/15' : 'bg-base-200/60'}`}>
                                    {opt.value === 1 ? <User className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                        : opt.value === 2 ? <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                            : opt.value === 3 ? <Baby className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                                : opt.value === 4 ? <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                                    : <UsersRound className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />}
                                </div>
                                <span className="font-bold block text-sm sm:text-base">{opt.label}</span>
                                <span className="text-[10px] sm:text-xs text-base-content/50 mt-0.5 block">{opt.description}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-base-100 rounded-2xl sm:rounded-3xl border border-base-200 shadow-sm overflow-hidden">
                <div className="p-5 sm:p-7">
                    <div className="flex items-center gap-3 mb-5 sm:mb-6">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Gauge className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-base sm:text-lg">What&apos;s your travel pace?</h3>
                            <p className="text-xs sm:text-sm text-base-content/50">How much do you want to pack into each day?</p>
                        </div>
                        {savedField === 'travelPace' && (
                            <span className="text-success flex items-center gap-1 text-xs sm:text-sm font-medium flex-shrink-0">
                                <Check className="w-4 h-4" /> Saved
                            </span>
                        )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                        {PACE_OPTIONS.map(opt => (
                            <button
                                key={opt.value}
                                onClick={() => handleChange('travelPace', opt.value)}
                                className={`p-4 sm:p-5 rounded-xl sm:rounded-2xl border-2 transition-all text-left flex items-start gap-3.5 ${preferences.travelPace === opt.value
                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-base-100'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${opt.value === 'RELAXED' ? 'bg-accent/10' : opt.value === 'MODERATE' ? 'bg-secondary/10' : 'bg-primary/10'
                                    }`}>
                                    {opt.value === 'RELAXED' ? <TreePalm className="w-5 h-5 text-accent" /> : opt.value === 'MODERATE' ? <Zap className="w-5 h-5 text-secondary" /> : <Rocket className="w-5 h-5 text-primary" />}
                                </div>
                                <div className="min-w-0">
                                    <span className="font-bold block text-sm sm:text-base">{opt.label}</span>
                                    <span className="text-xs sm:text-sm text-base-content/50 leading-snug block mt-0.5">{opt.description}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-base-100 rounded-2xl sm:rounded-3xl border border-base-200 shadow-sm overflow-hidden">
                <div className="p-5 sm:p-7">
                    <div className="flex items-center gap-3 mb-5 sm:mb-6">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 bg-warning/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Clock className="w-5 h-5 text-warning" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-base sm:text-lg">When do you like to start?</h3>
                            <p className="text-xs sm:text-sm text-base-content/50">Your preferred morning start time</p>
                        </div>
                        {savedField === 'startTime' && (
                            <span className="text-success flex items-center gap-1 text-xs sm:text-sm font-medium flex-shrink-0">
                                <Check className="w-4 h-4" /> Saved
                            </span>
                        )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                        {START_TIME_OPTIONS.map(opt => (
                            <button
                                key={opt.value}
                                onClick={() => handleChange('startTime', opt.value)}
                                className={`p-4 sm:p-5 rounded-xl sm:rounded-2xl border-2 transition-all text-left flex items-start gap-3.5 ${preferences.startTime === opt.value
                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-base-100'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${opt.value === '06:00' ? 'bg-secondary/10' : opt.value === '08:00' ? 'bg-warning/10' : 'bg-accent/10'
                                    }`}>
                                    {opt.value === '06:00' ? <Sunrise className="w-5 h-5 text-secondary" /> : opt.value === '08:00' ? <Sun className="w-5 h-5 text-warning" /> : <CloudSun className="w-5 h-5 text-accent" />}
                                </div>
                                <div className="min-w-0">
                                    <span className="font-bold block text-sm sm:text-base">{opt.label}</span>
                                    <span className="text-xs sm:text-sm text-base-content/50 leading-snug block mt-0.5">{opt.description}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-base-100 rounded-2xl sm:rounded-3xl border border-base-200 shadow-sm overflow-hidden">
                <div className="p-5 sm:p-7">
                    <div className="flex items-center gap-3 mb-5 sm:mb-6">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 bg-success/10 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Wallet className="w-5 h-5 text-success" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-base sm:text-lg">What&apos;s your budget style?</h3>
                            <p className="text-xs sm:text-sm text-base-content/50">This helps us recommend suitable options</p>
                        </div>
                        {savedField === 'budget' && (
                            <span className="text-success flex items-center gap-1 text-xs sm:text-sm font-medium flex-shrink-0">
                                <Check className="w-4 h-4" /> Saved
                            </span>
                        )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                        {BUDGET_OPTIONS.map(opt => (
                            <button
                                key={opt.value}
                                onClick={() => handleChange('budget', opt.value)}
                                className={`p-4 sm:p-5 rounded-xl sm:rounded-2xl border-2 transition-all text-left flex items-start gap-3.5 ${preferences.budget === opt.value
                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                                    : 'border-base-200 hover:border-primary/30 bg-base-100'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${opt.value === 'LOW' ? 'bg-success/10' : opt.value === 'MEDIUM' ? 'bg-info/10' : 'bg-warning/10'
                                    }`}>
                                    {opt.value === 'LOW' ? <Coins className="w-5 h-5 text-success" /> : opt.value === 'MEDIUM' ? <Gem className="w-5 h-5 text-info" /> : <Crown className="w-5 h-5 text-warning" />}
                                </div>
                                <div className="min-w-0">
                                    <span className="font-bold block text-sm sm:text-base">{opt.label}</span>
                                    <span className="text-xs sm:text-sm text-base-content/50 leading-snug block mt-0.5">{opt.description}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {isSaving && (
                <div className="fixed bottom-24 right-4 bg-primary text-primary-content px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                </div>
            )}
        </div>
    );
}

