'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { ImageWithFallback } from '../../common/ImageWithFallback';
import {
    Download, Share2, Calendar, MapPin, Users, Clock, DollarSign,
    CheckCircle2, Loader2, ExternalLink, ChevronDown, ChevronUp,
    Sparkles, Map, AlertTriangle, Copy, Check, Sun, CloudSun, Moon, ClipboardList, Navigation
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTripCartStore } from '../../../store/tripCartStore';
import { getItinerary, sendChatMessage, updateTripStatus } from '../../../services/trip.service';
import { TripCartItem, CART_ITEM_CONFIG } from '../tripCartTypes';
import { logger } from '../../../lib/logger';

const PACE_LABELS: Record<string, string> = {
    relaxed: 'Relaxed pace - plenty of rest time',
    moderate: 'Moderate pace - balanced activities',
    active: 'Active pace - packed itinerary',
};

const BUDGET_LABELS: Record<string, string> = {
    budget: 'Budget-friendly',
    mid: 'Mid-range comfort',
    premium: 'Premium experiences',
};

interface BackendItem {
    id: string;
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
    snapshotLat?: number;
    snapshotLng?: number;
    dayNumber: number;
    timeBlock?: string;
    sortOrder?: number;
    poi?: {
        priceLevel?: string;
    };
}

interface Itinerary {
    id: string;
    title?: string;
    daysCount?: number;
    startDate?: string;
    endDate?: string;
    travelers?: number;
    pace?: string;
    budgetLevel?: string;
    items: BackendItem[];
    guide?: { name: string; phone?: string };
}

interface ReviewStepProps {
    onViewMap?: (markers: { lat: number; lng: number; label: string; day?: number }[]) => void;
}

export function ReviewStep({ onViewMap }: ReviewStepProps) {
    const { activeTripId, trips } = useTripCartStore();
    const router = useRouter();
    const activeTrip = trips.find(t => t.id === activeTripId);
    const backendItineraryId = activeTrip?.backendItineraryId || activeTrip?.id;

    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedDay, setExpandedDay] = useState<number | null>(1);
    const [copied, setCopied] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // Fetch full itinerary
    useEffect(() => {
        async function fetchData() {
            if (!backendItineraryId) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const data = await getItinerary(backendItineraryId);
                setItinerary(data);
            } catch (err: any) {
                logger.error(err, { context: 'Failed to load itinerary' });
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [backendItineraryId]);

    // Map legacy database paths to actual current local image names
    const IMAGE_MAP: Record<string, string> = {
        '/images/pois/galle-fort.jpg': '/images/attractions/Galle_Fort.webp',
        '/images/pois/unawatuna.jpg': '/images/attractions/Unawatuna_Beach.webp',
        '/images/pois/peace-pagoda.jpg': '/images/attractions/peace_pagoda.webp',
        '/images/pois/jungle-beach.jpg': '/images/attractions/jungle_beach.webp',
        '/images/pois/maritime-museum.jpg': '/images/attractions/Maritime_Museum.webp',
        '/images/pois/rumassala.jpg': '/images/attractions/rumathsala.webp',
        '/images/pois/turtle-hatchery.jpg': '/images/attractions/Koggala_Sea_Turtle.webp',
        '/images/pois/galle-lighthouse.jpg': '/images/attractions/galle_lighthouse.webp',
        '/images/pois/moon-bastion.jpg': '/images/attractions/Galle_Fort.webp', // fallback
        '/images/pois/hikkaduwa-coral.jpg': '/images/attractions/Coral_Reef.webp',
        '/images/pois/mirissa-whales.jpg': '/images/attractions/Mirissa_beach.webp',
        '/images/pois/mirissa-beach.jpg': '/images/attractions/Mirissa_beach.webp',
        '/images/pois/weligama-surf.jpg': '/images/attractions/Weligama_bay.webp',
        '/images/pois/stilt-fishermen.jpg': '/images/experiences/stilt_fishing.webp',
        '/images/pois/tea-estate.jpg': '/images/attractions/Tea_estate.webp',
    };

    // Convert items to display format
    const items: TripCartItem[] = useMemo(() => {
        if (!itinerary?.items) return [];
        return itinerary.items.map(item => {
            let mappedImage = item.snapshotImageUrl;
            if (mappedImage) {
                // First check explicit map
                if (IMAGE_MAP[mappedImage]) {
                    mappedImage = IMAGE_MAP[mappedImage];
                } else {
                    // Fallback to general replacement
                    mappedImage = mappedImage.replace('/images/pois/', '/images/attractions/');
                }

                // CRITICAL FIX: react-pdf does NOT support WebP or AVIF formats.
                // We've generated .jpg fallbacks in the file system, so map them here.
                mappedImage = mappedImage.replace(/\.webp$/, '.jpg').replace(/\.avif$/, '.jpg');
            }

            return {
                id: item.id,
                backendItemId: item.id,
                type: (item.snapshotCategory === 'experience' ? 'experience' : 'destination') as any,
                title: item.snapshotTitle || 'Untitled',
                location: item.snapshotLocation || 'Sri Lanka',
                image: mappedImage || undefined,
                day: item.dayNumber > 0 ? item.dayNumber : undefined,
                time: item.timeBlock || undefined,
                priceLevel: item.poi?.priceLevel,
            };
        });
    }, [itinerary]);

    // Group by day
    const dayGroups = useMemo(() => {
        const groups: Record<number, TripCartItem[]> = {};
        items.forEach(item => {
            if (item.day && item.day > 0) {
                if (!groups[item.day]) groups[item.day] = [];
                groups[item.day].push(item);
            }
        });
        return groups;
    }, [items]);

    const unscheduledItems = items.filter(i => !i.day || i.day === 0);
    // Use backend daysCount as authoritative duration; fall back to highest scheduled day number
    const maxScheduledDay = dayGroups && Object.keys(dayGroups).length > 0
        ? Math.max(...Object.keys(dayGroups).map(Number))
        : 0;
    const totalDays = itinerary?.daysCount || maxScheduledDay;

    // Calculate budget estimate from POI price levels
    const budgetEstimate = useMemo(() => {
        let low = 0, high = 0;
        items.forEach(item => {
            const pl = (item.priceLevel || 'FREE').toUpperCase();
            if (pl === 'HIGH') { low += 40; high += 80; }
            else if (pl === 'MEDIUM') { low += 15; high += 30; }
            else if (pl === 'LOW') { low += 5; high += 15; }
        });
        return { low, high };
    }, [items]);

    // Generate share text
    const generateShareText = () => {
        let text = `🌴 My ${itinerary?.title || 'Trip'}\n\n`;
        text += `📅 ${totalDays} days • 👥 ${itinerary?.travelers || 1} travelers\n\n`;

        Object.entries(dayGroups).sort((a, b) => Number(a[0]) - Number(b[0])).forEach(([day, dayItems]) => {
            text += `Day ${day}:\n`;
            dayItems.forEach(item => {
                text += `  • ${item.title}\n`;
            });
            text += '\n';
        });

        text += `💰 Est. Budget: $${budgetEstimate.low} - $${budgetEstimate.high}\n`;
        text += `\nCreated with Piyoway 🧳`;

        return text;
    };

    // Map markers — include ALL items with coordinates (scheduled get day label, unscheduled get grey)
    const mapMarkers = useMemo(() => {
        if (!itinerary?.items) return [];

        const TIME_PRIORITY: Record<string, number> = {
            'MORNING': 1,
            'LUNCHTIME': 2,
            'AFTERNOON': 3,
            'EVENING': 4
        };

        const markersWithCoords = [...itinerary.items]
            .filter(item => item.snapshotLat != null && item.snapshotLng != null)
            .sort((a, b) => {
                const dayA = a.dayNumber || 0;
                const dayB = b.dayNumber || 0;
                if (dayA !== dayB) return dayA - dayB;

                const orderA = a.sortOrder ?? 0;
                const orderB = b.sortOrder ?? 0;
                if (orderA !== orderB) return orderA - orderB;

                const timeA = TIME_PRIORITY[a.timeBlock || ''] || 5;
                const timeB = TIME_PRIORITY[b.timeBlock || ''] || 5;
                return timeA - timeB;
            });

        let stopCounter = 0;
        return markersWithCoords.map(item => {
            const isScheduled = item.dayNumber > 0;
            if (isScheduled) {
                stopCounter++;
            }
            return {
                lat: item.snapshotLat!,
                lng: item.snapshotLng!,
                label: item.snapshotTitle || 'Untitled',
                day: isScheduled ? item.dayNumber : undefined,
                stopNumber: isScheduled ? stopCounter : undefined
            };
        });
    }, [itinerary]);

    // Copy to clipboard
    const handleCopy = async () => {
        const text = generateShareText();
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            logger.error(err, { context: 'Failed to copy' });
        }
    };

    // Export as PDF
    const handleExport = async () => {
        setIsExporting(true);
        try {
            // First get AI summary
            const prompt = `Generate a strictly formatted JSON object for my ${totalDays}-day trip to Sri Lanka. The trip name is '${itinerary?.title || 'My Trip'}'. We have ${itinerary?.travelers || 1} people and are on a $${budgetEstimate.low}-$${budgetEstimate.high} USD budget.
        We are visiting places like: ${items.map(i => i.title).slice(0, 5).join(', ')}.
        
        ONLY return valid JSON matching this exact structure, with no markdown code blocks around it:
        {
            "experience": "A warm, 3-4 sentence engaging overview of the trip.",
            "culture": ["3 short bullet points about cultural highlights"],
            "nature": ["3 short bullet points about nature highlights"],
            "budget": ["3 short bullet points about budget strategy"],
            "food": ["3 short bullet points about local food to try"],
            "tips": ["3 short bullet points of smart travel tips"]
        }`;

            let insights: any = {
                experience: `Get ready for an amazing ${totalDays}-day adventure in Sri Lanka! This carefully crafted itinerary includes top destinations tailored for your group. Enjoy your trip!`,
                culture: ['Explore ancient temples and ruins', 'Experience local village life', 'Witness traditional dance performances'],
                nature: ['Visit lush tea plantations', 'Relax on beautiful pristine beaches', 'Spot wildlife in national parks'],
                budget: ['Use local transport like Tuk-Tuks', 'Eat at local street food stalls', 'Book guesthouses in advance'],
                food: ['Try authentic Rice and Curry', 'Sample fresh tropical fruits', 'Taste famous Ceylon Tea'],
                tips: ['Carry small denomination cash', 'Dress modestly at religious sites', 'Stay hydrated in the tropical heat']
            };

            try {
                const response = await sendChatMessage(prompt, []);
                const cleanJsonStr = response.reply.replace(/```json/g, '').replace(/```/g, '').trim();
                insights = JSON.parse(cleanJsonStr);
            } catch (err) {
                logger.error(err, { context: 'Failed to fetch or parse AI insights' });
                // Fallback to default insights initialized above
            }

            // Dynamically import to avoid server-side issues
            const { pdf } = await import('@react-pdf/renderer');
            const { TripDocument } = await import('../pdf/TripDocument');

            const doc = <TripDocument
                title={itinerary?.title || 'My Trip'}
                totalDays={totalDays}
                travelers={itinerary?.travelers || 1}
                budgetEstimate={budgetEstimate}
                dayGroups={dayGroups}
                insights={insights}
            />;

            const asPdf = pdf(doc);
            const blob = await asPdf.toBlob();

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${itinerary?.title || 'Trip'}-Itinerary.pdf`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            logger.error(error, { context: 'Export failed' });
        } finally {
            setIsExporting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-base-content/75">Loading your itinerary...</p>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="max-w-4xl mx-auto text-center py-20 px-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <ClipboardList className="w-8 h-8 text-primary/60" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Nothing to review yet</h3>
                <p className="text-base-content/75 mb-6">
                    Add some places and organize your days first.
                </p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8">
            {/* Success Header */}
            <div className="bg-gradient-to-br from-accent/5 to-success/5 rounded-3xl border border-accent/20 p-8 text-center">
                <div className="w-16 h-16 bg-base-200 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <CheckCircle2 className="w-8 h-8 text-accent" />
                </div>
                <h2 className="text-2xl font-bold text-accent mb-2">
                    {itinerary?.title || 'Your Trip'} is Ready!
                </h2>
                <p className="text-accent/90">
                    {totalDays} days • {items.length} places • {itinerary?.travelers || 1} travelers
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-base-100 p-4 rounded-xl border border-base-300/70 text-center">
                    <Calendar className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="text-xl font-bold">{totalDays}</p>
                    <p className="text-xs text-base-content/70">Days</p>
                </div>
                <div className="bg-base-100 p-4 rounded-xl border border-base-300/70 text-center">
                    <MapPin className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="text-xl font-bold">{items.length}</p>
                    <p className="text-xs text-base-content/70">Places</p>
                </div>
                <div className="bg-base-100 p-4 rounded-xl border border-base-300/70 text-center">
                    <Users className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="text-xl font-bold">{itinerary?.travelers || 1}</p>
                    <p className="text-xs text-base-content/70">Travelers</p>
                </div>
                <div className="bg-base-100 p-4 rounded-xl border border-base-300/70 text-center">
                    <DollarSign className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="text-xl font-bold">${budgetEstimate.low}</p>
                    <p className="text-xs text-base-content/70">Est. Low</p>
                </div>
            </div>

            {/* Trip Preferences Summary */}
            {(itinerary?.pace || itinerary?.budgetLevel) && (
                <div className="bg-base-100 rounded-2xl border border-base-300/70 p-6">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Your Preferences
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {itinerary?.pace && (
                            <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5 text-base-content/65" />
                                <span className="text-sm">{PACE_LABELS[itinerary.pace] || itinerary.pace}</span>
                            </div>
                        )}
                        {itinerary?.budgetLevel && (
                            <div className="flex items-center gap-3">
                                <DollarSign className="w-5 h-5 text-base-content/65" />
                                <span className="text-sm">{BUDGET_LABELS[itinerary.budgetLevel] || itinerary.budgetLevel}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Day by Day Breakdown */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    Day by Day
                </h3>

                {Object.entries(dayGroups)
                    .sort((a, b) => Number(a[0]) - Number(b[0]))
                    .map(([day, dayItems]) => {
                        const dayNum = Number(day);
                        const isExpanded = expandedDay === dayNum;

                        // Calculate day stats
                        let dayBudget = 0;
                        dayItems.forEach(item => {
                            const pl = (item.priceLevel || 'FREE').toUpperCase();
                            if (pl === 'HIGH') dayBudget += 60;
                            else if (pl === 'MEDIUM') dayBudget += 20;
                            else if (pl === 'LOW') dayBudget += 10;
                        });

                        return (
                            <div key={day} className="bg-base-100 rounded-2xl border border-base-300/70 overflow-hidden">
                                <button
                                    onClick={() => setExpandedDay(isExpanded ? null : dayNum)}
                                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-base-200/40 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold">
                                            {dayNum}
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold">Day {dayNum}</p>
                                            <p className="text-sm text-base-content/70">
                                                {dayItems.length} places • ~${dayBudget}
                                            </p>
                                        </div>
                                    </div>
                                    {isExpanded ? (
                                        <ChevronUp className="w-5 h-5 text-base-content/65" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-base-content/65" />
                                    )}
                                </button>

                                {isExpanded && (
                                    <div className="px-5 pb-5 border-t border-base-300/60 pt-4">
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                            {dayItems.map(item => {
                                                const pl = (item.priceLevel || 'FREE').toUpperCase();
                                                const costSymbol = pl === 'HIGH' ? '$$$' : pl === 'MEDIUM' ? '$$' : pl === 'LOW' ? '$' : 'Free';
                                                const timeLabel = item.time === 'MORNING' ? 'Morning' : item.time === 'AFTERNOON' ? 'Afternoon' : item.time === 'EVENING' ? 'Evening' : null;

                                                return (
                                                    <div key={item.id} className="bg-base-50 rounded-xl border border-base-200/60 overflow-hidden hover:shadow-sm transition-shadow">
                                                        {/* Image */}
                                                        <div className="w-full h-24 bg-base-200 relative">
                                                            {item.image ? (
                                                                <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <MapPin className="w-6 h-6 text-base-content/20" />
                                                                </div>
                                                            )}
                                                            {/* Time badge */}
                                                            {timeLabel && (
                                                                <span className="absolute top-1.5 left-1.5 text-[9px] font-bold bg-base-100/95 backdrop-blur-sm px-1.5 py-0.5 rounded-md text-base-content/80 border border-base-300/60">
                                                                    {timeLabel}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {/* Info */}
                                                        <div className="p-2.5">
                                                            <p className="font-semibold text-xs leading-tight truncate">{item.title}</p>
                                                            <p className="text-[10px] text-base-content/65 mt-0.5 truncate">{item.location}</p>
                                                            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-base-content/70">
                                                                <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />1–2 hrs</span>
                                                                <span className="flex items-center gap-0.5"><DollarSign className="w-2.5 h-2.5" />{costSymbol}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
            </div>

            {/* Unscheduled Warning */}
            {unscheduledItems.length > 0 && (
                <div className="bg-warning/10 border border-warning/20 rounded-2xl p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold text-warning">{unscheduledItems.length} place{unscheduledItems.length > 1 ? 's' : ''} not assigned to a day</p>
                        <p className="text-sm text-warning/80 mt-1">
                            Go back to the <strong>Organize</strong> step to drag these into a day slot:
                        </p>
                        <p className="text-sm text-warning/70 mt-0.5">
                            {unscheduledItems.map(i => i.title).join(', ')}
                        </p>
                    </div>
                </div>
            )}

            {/* View Route Map CTA */}
            {onViewMap && mapMarkers.length > 0 && (
                <button
                    onClick={() => onViewMap(mapMarkers)}
                    className="w-full group bg-gradient-to-r from-primary/5 via-primary/8 to-accent/5 hover:from-primary/10 hover:to-accent/10 border border-primary/20 hover:border-primary/30 rounded-2xl px-6 py-5 flex items-center gap-4 transition-all duration-200"
                >
                    <div className="w-12 h-12 bg-primary/10 group-hover:bg-primary/20 rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                        <Navigation className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                        <p className="font-bold text-base text-base-content">View Route Map</p>
                        <p className="text-sm text-base-content/50 mt-0.5">
                            See all {mapMarkers.length} destinations on an interactive map
                        </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center flex-shrink-0 transition-colors">
                        <ChevronDown className="w-4 h-4 text-primary rotate-[-90deg]" />
                    </div>
                </button>
            )}

            {/* Budget Summary */}
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border border-primary/20 p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Estimated Budget
                </h3>
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-3xl font-bold text-primary">
                            ${budgetEstimate.low} - ${budgetEstimate.high}
                        </p>
                        <p className="text-sm text-primary/70 mt-1">
                            {itinerary?.travelers && itinerary.travelers > 1
                                ? `$${budgetEstimate.low * itinerary.travelers} - $${budgetEstimate.high * itinerary.travelers} total for ${itinerary.travelers} people`
                                : 'Per person, excluding accommodation & transport'
                            }
                        </p>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={handleCopy}
                    className="btn btn-outline flex-1 rounded-xl"
                >
                    {copied ? (
                        <>
                            <Check className="w-4 h-4" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4" />
                            Copy Summary
                        </>
                    )}
                </button>
                <button
                    onClick={handleExport}
                    disabled={isExporting}
                    className="btn btn-outline flex-1 rounded-xl disabled:opacity-70"
                >
                    {isExporting ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Download className="w-4 h-4" />
                            Export PDF
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
