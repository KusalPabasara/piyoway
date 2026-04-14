'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { UserCheck, Star, MapPin, Languages, Clock, DollarSign, Loader2, Check, X, Info, ChevronDown, ChevronUp, Map, MessageCircle, BookOpen, Car, User } from 'lucide-react';
import { useTripCartStore } from '../../../store/tripCartStore';
import { getGuides, Guide, updateItinerary, getItinerary } from '../../../services/trip.service';
import Image from 'next/image';
import { ImageWithFallback } from '../../common/ImageWithFallback';
import { logger } from '../../../lib/logger';

export function GuideSelectionStep() {
    const { activeTripId, trips } = useTripCartStore();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const backendItineraryId = activeTrip?.backendItineraryId || activeTrip?.id;

    const [guides, setGuides] = useState<Guide[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
    const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);

    // Fetch guides and current selection
    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            try {
                // Fetch guides
                const guidesData = await getGuides('galle');
                setGuides(guidesData);

                // Fetch current selection from itinerary
                if (backendItineraryId) {
                    try {
                        const itinerary = await getItinerary(backendItineraryId);
                        if (itinerary?.guideId) {
                            setSelectedGuideId(itinerary.guideId);
                            const guide = guidesData.find(g => g.id === itinerary.guideId);
                            if (guide) setSelectedGuide(guide);
                        }
                        if (itinerary?.guide) {
                            setSelectedGuide(itinerary.guide);
                        }
                    } catch (err: any) {
                        logger.error(err, { context: 'Failed to load itinerary for guide selection' });
                    }
                }
            } catch (err) {
                logger.error(err, { context: 'Failed to load guides' });
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [backendItineraryId]);

    // Save guide selection
    const saveGuideSelection = useCallback(async (guideId: string | null) => {
        if (!backendItineraryId) return;

        setIsSaving(true);
        try {
            await updateItinerary(backendItineraryId, { guideId });
        } catch (err) {
            logger.error(err, { context: 'Failed to save guide' });
        } finally {
            setIsSaving(false);
        }
    }, [backendItineraryId]);

    const handleSelectGuide = (guide: Guide) => {
        if (selectedGuideId === guide.id) {
            // Deselect
            setSelectedGuideId(null);
            setSelectedGuide(null);
            saveGuideSelection(null);
        } else {
            setSelectedGuideId(guide.id);
            setSelectedGuide(guide);
            saveGuideSelection(guide.id);
        }
    };

    const handleSkip = () => {
        setSelectedGuideId(null);
        setSelectedGuide(null);
        saveGuideSelection(null);
    };

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-base-content/60">Loading guides...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8">

            {/* Info Card - Expandable */}
            <div className="bg-gradient-to-br from-accent/5 to-primary/5 rounded-2xl border border-accent/20 overflow-hidden">
                <button
                    onClick={() => setShowInfo(!showInfo)}
                    className="w-full p-4 flex items-center justify-between text-left"
                >
                    <div className="flex items-center gap-3">
                        <Info className="w-5 h-5 text-accent" />
                        <span className="font-semibold text-accent">Why hire a local guide?</span>
                    </div>
                    {showInfo ? <ChevronUp className="w-5 h-5 text-accent" /> : <ChevronDown className="w-5 h-5 text-accent" />}
                </button>
                {showInfo && (
                    <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex items-start gap-3 p-3 bg-base-100/85 border border-base-300/60 rounded-xl">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0"><Map className="w-4 h-4 text-accent" /></div>
                            <div>
                                <p className="font-semibold text-sm">Hidden Gems</p>
                                <p className="text-xs text-base-content/75">Discover places tourists don&apos;t know about</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-base-100/85 border border-base-300/60 rounded-xl">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0"><MessageCircle className="w-4 h-4 text-accent" /></div>
                            <div>
                                <p className="font-semibold text-sm">No Language Barriers</p>
                                <p className="text-xs text-base-content/75">Navigate and communicate easily</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-base-100/85 border border-base-300/60 rounded-xl">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0"><BookOpen className="w-4 h-4 text-accent" /></div>
                            <div>
                                <p className="font-semibold text-sm">Cultural Insights</p>
                                <p className="text-xs text-base-content/75">Learn authentic stories and history</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-base-100/85 border border-base-300/60 rounded-xl">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0"><Car className="w-4 h-4 text-accent" /></div>
                            <div>
                                <p className="font-semibold text-sm">Transportation Included</p>
                                <p className="text-xs text-base-content/75">Most guides handle all transport</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Selected Guide Preview */}
            {selectedGuide && (
                <div className="bg-base-100 rounded-2xl border-2 border-primary shadow-lg shadow-primary/10 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-primary font-semibold">
                            <Check className="w-5 h-5" />
                            Selected Guide
                        </div>
                        <button
                            onClick={handleSkip}
                            className="btn btn-ghost btn-sm text-error"
                        >
                            <X className="w-4 h-4 mr-1" /> Remove
                        </button>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative w-20 h-20 rounded-full overflow-hidden bg-base-200 flex-shrink-0">
                            {selectedGuide.image ? (
                                <ImageWithFallback
                                    src={selectedGuide.image}
                                    alt={selectedGuide.name}
                                    className="w-full h-full object-cover"
                                    sizes="80px"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center"><User className="w-8 h-8 text-base-content/30" /></div>
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-xl">{selectedGuide.name}</h3>
                            <p className="text-sm text-base-content/75">{selectedGuide.specialization}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                                <span className="flex items-center gap-1 text-warning">
                                    <Star className="w-4 h-4 fill-current" />
                                    {selectedGuide.rating}
                                </span>
                                <span className="flex items-center gap-1 text-base-content/70">
                                    <Clock className="w-4 h-4" />
                                    {selectedGuide.experience}
                                </span>
                                <span className="flex items-center gap-1 font-semibold text-primary">
                                    {selectedGuide.pricingRange}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Guide List */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-primary" />
                    Available Guides in Galle
                </h3>

                {guides.length === 0 ? (
                    <div className="text-center py-12 bg-base-100 rounded-2xl border border-base-200">
                        <p className="text-base-content/50">No guides available for this region yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {guides.map(guide => {
                            const isSelected = selectedGuideId === guide.id;
                            const isExpanded = expandedGuideId === guide.id;

                            return (
                                <div
                                    key={guide.id}
                                    className={`bg-base-100 rounded-2xl border-2 transition-all overflow-hidden ${isSelected
                                        ? 'border-primary shadow-lg shadow-primary/10'
                                        : 'border-base-200 hover:border-primary/30 hover:shadow-md'
                                        }`}
                                >
                                    {/* Guide Card Header */}
                                    <div className="p-4">
                                        <div className="flex items-start gap-4">
                                            {/* Photo */}
                                            <div className="relative w-16 h-16 rounded-full overflow-hidden bg-base-200 flex-shrink-0">
                                                {guide.image ? (
                                                    <ImageWithFallback
                                                        src={guide.image}
                                                        alt={guide.name}
                                                        className="w-full h-full object-cover"
                                                        sizes="64px"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center"><User className="w-7 h-7 text-base-content/30" /></div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-lg truncate">{guide.name}</h4>
                                                <p className="text-sm text-base-content/75 truncate">{guide.specialization}</p>
                                                <div className="flex items-center gap-3 mt-1.5">
                                                    <span className="flex items-center gap-1 text-sm text-warning font-medium">
                                                        <Star className="w-4 h-4 fill-current" />
                                                        {guide.rating}
                                                    </span>
                                                    <span className="text-sm text-base-content/70">{guide.experience}</span>
                                                </div>
                                            </div>

                                            {/* Price */}
                                            <div className="text-right">
                                                <p className="font-bold text-lg text-primary">{guide.pricingRange}</p>
                                                <p className="text-xs text-base-content/70">per day</p>
                                            </div>
                                        </div>

                                        {/* Languages */}
                                        {guide.languages && guide.languages.length > 0 && (
                                            <div className="mt-3 flex items-center gap-2 text-xs text-base-content/75">
                                                <Languages className="w-4 h-4" />
                                                <span>{guide.languages.join(', ')}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Expandable Description */}
                                    {guide.description && (
                                        <>
                                            <button
                                                onClick={() => setExpandedGuideId(isExpanded ? null : guide.id)}
                                                className="w-full px-4 py-2 text-xs text-primary hover:bg-primary/5 flex items-center justify-center gap-1 border-t border-base-300/60"
                                            >
                                                {isExpanded ? 'Show less' : 'Read more'}
                                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                            </button>
                                            {isExpanded && (
                                                <div className="px-4 pb-4">
                                                    <p className="text-sm text-base-content/80 leading-relaxed">
                                                        {guide.description}
                                                    </p>
                                                </div>
                                            )}
                                        </>
                                    )}

                                    {/* Select Button */}
                                    <div className="p-4 pt-0">
                                        <button
                                            onClick={() => handleSelectGuide(guide)}
                                            className={`w-full py-3 rounded-xl font-semibold transition-all ${isSelected
                                                ? 'bg-primary text-white'
                                                : 'bg-base-100 text-primary hover:bg-primary/10'
                                                }`}
                                        >
                                            {isSelected ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <Check className="w-5 h-5" /> Selected
                                                </span>
                                            ) : (
                                                'Select This Guide'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Skip Option */}
            <div className="text-center pt-4">
                <button
                    onClick={handleSkip}
                    className="text-base-content/70 hover:text-base-content transition-colors text-sm"
                >
                    Skip - I&apos;ll explore on my own →
                </button>
            </div>

            {/* Saving Indicator */}
            {isSaving && (
                <div className="fixed bottom-24 right-4 bg-primary text-primary-content px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                </div>
            )}
        </div>
    );
}
