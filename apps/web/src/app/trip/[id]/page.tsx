'use client';
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ChevronDown, ChevronUp, MapPin, Clock, DollarSign, Navigation,
    CheckCircle2, Circle, Loader2, ArrowLeft, Calendar, Users,
    Info, Utensils, BedDouble, ShieldAlert, Backpack, ExternalLink,
    Car, Sun, CloudSun, Moon, Star, Tag, Compass, Package, Edit3,
    MessageCircle, Send, Sparkles, Plus, X, ListChecks
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getItinerary, updateItinerary, updateTripStatus, sendChatMessage, ChatMessage } from '../../../services/trip.service';
import { Header, Footer, Chatbot } from '../../../components/layout/Navigation';
import { MobilePoweredBy } from '../../../components/mobile/MobilePoweredBy';
import { useAuth } from '../../../context/AuthContext';
import { usePois } from '../../../hooks/usePois';
import type { PoiItem } from '../../../services/content.service';
import { logger } from '../../../lib/logger';

// ── Types ──

interface TripItem {
    id: string;
    dayNumber: number;
    timeBlock: string;
    sortOrder: number;
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotLocation?: string;
    snapshotCategory?: string;
    notes?: string;
    poi?: {
        id: string;
        title: string;
        lat?: number;
        lng?: number;
        images?: string[];
        shortDesc?: string;
        description?: string;
        durationMin?: number;
        priceLevel?: string;
        bestTime?: string;
        category?: { slug: string; name: string };
        tags?: Array<{ tag: { slug: string; name: string } }>;
    };
}

interface TripData {
    id: string;
    title: string;
    daysCount: number;
    travelers: number;
    travelPace: string;
    budget: string;
    status: string;
    startDate?: string;
    preferencesSnapshot?: {
        completedItemIds?: string[];
        checkedEssentials?: string[];
        [key: string]: unknown;
    } | null;
    items: TripItem[];
    guide?: { name: string; phone?: string };
}

interface TodoItem {
    id: string;
    text: string;
    done: boolean;
    place: string;
}

// ── Helpers ──

function getPoiMetadata(item: TripItem, pois: PoiItem[]) {
    const title = item.poi?.title || item.snapshotTitle || '';
    const localPoi = pois.find(p => p.title.toLowerCase() === title.toLowerCase());

    // Prefer local image (always valid) over DB seed paths (may be /pois/ which don't exist)
    const dbImage = item.poi?.images?.[0];
    const snapshotImage = item.snapshotImageUrl;
    const localImage = localPoi?.image || '';
    // Only use DB/snapshot image if it doesn't point to non-existent /pois/ dir
    const resolvedImage = localImage
        || (snapshotImage && !snapshotImage.includes('/pois/') ? snapshotImage : '')
        || (dbImage && !dbImage.includes('/pois/') ? dbImage : '')
        || '/images/placeholder.svg';

    return {
        title,
        image: resolvedImage,
        location: item.snapshotLocation || localPoi?.region || 'Sri Lanka',
        duration: item.poi?.durationMin
            ? (item.poi.durationMin >= 120 ? `${Math.round(item.poi.durationMin / 60)} hours` : `${item.poi.durationMin} min`)
            : localPoi?.duration || '1-2 hours',
        price: item.poi?.priceLevel || localPoi?.price || 'Free',
        bestTime: item.poi?.bestTime || localPoi?.bestTime,
        description: item.poi?.description || item.poi?.shortDesc || localPoi?.longDescription || localPoi?.shortDescription || '',
        shortDesc: item.poi?.shortDesc || localPoi?.shortDescription || '',
        category: item.poi?.category?.name || item.snapshotCategory || localPoi?.category || '',
        tags: item.poi?.tags?.map(t => t.tag.name) || localPoi?.tags || [],
        lat: item.poi?.lat || localPoi?.coordinates?.lat,
        lng: item.poi?.lng || localPoi?.coordinates?.lng,
        hotels: localPoi?.hotels || [],
        restaurants: localPoi?.restaurants || [],
        whatToCarry: localPoi?.whatToCarry || [],
        safety: localPoi?.safety || '',
        scams: localPoi?.scams || '',
    };
}

function getTimeIcon(timeBlock: string) {
    switch (timeBlock) {
        case 'MORNING': return <Sun className="w-4 h-4 text-secondary" />;
        case 'AFTERNOON': return <CloudSun className="w-4 h-4 text-secondary/70" />;
        case 'EVENING': return <Moon className="w-4 h-4 text-primary/60" />;
        default: return <Clock className="w-4 h-4 text-base-content/40" />;
    }
}

function getTimeLabel(timeBlock: string) {
    return timeBlock === 'MORNING' ? 'Morning' : timeBlock === 'AFTERNOON' ? 'Afternoon' : timeBlock === 'EVENING' ? 'Evening' : timeBlock;
}

function getGoogleMapsDirectionUrl(fromLat?: number, fromLng?: number, toLat?: number, toLng?: number) {
    if (!toLat || !toLng) return null;
    if (fromLat && fromLng) {
        return `https://www.google.com/maps/dir/${fromLat},${fromLng}/${toLat},${toLng}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${toLat},${toLng}`;
}

function getUberDeepLink(pickupLat?: number, pickupLng?: number, destLat?: number, destLng?: number, destName?: string, pickupName?: string) {
    if (!destLat || !destLng) return null;
    // Build URL manually — URLSearchParams encodes brackets which Uber doesn't accept
    const parts: string[] = [
        'action=setPickup',
        `dropoff[latitude]=${destLat}`,
        `dropoff[longitude]=${destLng}`,
        `dropoff[nickname]=${encodeURIComponent(destName || 'Destination')}`,
        `dropoff[formatted_address]=${encodeURIComponent((destName || 'Destination') + ', Sri Lanka')}`,
    ];
    if (pickupLat && pickupLng) {
        parts.push(`pickup[latitude]=${pickupLat}`);
        parts.push(`pickup[longitude]=${pickupLng}`);
        parts.push(`pickup[nickname]=${encodeURIComponent(pickupName || 'Current location')}`);
        parts.push(`pickup[formatted_address]=${encodeURIComponent((pickupName || 'Current location') + ', Sri Lanka')}`);
    } else {
        parts.push('pickup=my_location');
    }
    return `https://m.uber.com/ul/?${parts.join('&')}`;
}

function getGoogleMapsSearchUrl(name: string, nearLat?: number, nearLng?: number) {
    const query = encodeURIComponent(name + ', Sri Lanka');
    if (nearLat && nearLng) {
        return `https://www.google.com/maps/search/${query}/@${nearLat},${nearLng},15z`;
    }
    return `https://www.google.com/maps/search/${query}`;
}

function getUberToNameUrl(destName: string, nearLat?: number, nearLng?: number) {
    const parts: string[] = ['action=setPickup', 'pickup=my_location'];
    if (nearLat && nearLng) {
        parts.push(`dropoff[latitude]=${nearLat}`);
        parts.push(`dropoff[longitude]=${nearLng}`);
    }
    parts.push(`dropoff[nickname]=${encodeURIComponent(destName)}`);
    parts.push(`dropoff[formatted_address]=${encodeURIComponent(destName + ', Sri Lanka')}`);
    return `https://m.uber.com/ul/?${parts.join('&')}`;
}

// Aggregate travel pack items across all places
function buildTravelPack(items: TripItem[], allPois: PoiItem[]): { essentials: string[]; placeSpecific: Array<{ place: string; items: string[] }>; tips: string[] } {
    const allCarryItems = new Set<string>();
    const placeSpecific: Array<{ place: string; items: string[] }> = [];
    const tips: string[] = [];

    // Base essentials
    const baseEssentials = [
        'Valid passport & visa',
        'Travel insurance documents',
        'Phone charger & power bank',
        'Reusable water bottle',
        'Cash (LKR) & credit card',
        'Sunscreen SPF 50+',
        'Basic first aid kit',
        'Insect repellent',
    ];
    baseEssentials.forEach(e => allCarryItems.add(e));

    for (const item of items) {
        const meta = getPoiMetadata(item, allPois);
        if (meta.whatToCarry.length > 0) {
            placeSpecific.push({ place: meta.title, items: meta.whatToCarry });
            meta.whatToCarry.forEach(c => allCarryItems.add(c));
        }
        if (meta.safety) tips.push(`${meta.title}: ${meta.safety}`);
        if (meta.scams) tips.push(`${meta.title}: ${meta.scams}`);

        // Category-based suggestions
        const cat = meta.category.toLowerCase();
        if (cat === 'heritage' || meta.tags.some(t => t.toLowerCase().includes('temple'))) {
            allCarryItems.add('Modest clothing for religious sites (covering shoulders & knees)');
        }
        if (cat === 'nature' || meta.tags.some(t => t.toLowerCase().includes('hiking'))) {
            allCarryItems.add('Comfortable hiking shoes');
            allCarryItems.add('Rain jacket/poncho');
        }
        if (meta.tags.some(t => t.toLowerCase().includes('beach') || t.toLowerCase().includes('snorkeling'))) {
            allCarryItems.add('Swimwear & towel');
            allCarryItems.add('Waterproof phone pouch');
        }
        if (meta.tags.some(t => t.toLowerCase().includes('safari') || t.toLowerCase().includes('wildlife'))) {
            allCarryItems.add('Binoculars');
            allCarryItems.add('Khaki/neutral colored clothing');
        }
    }

    // General tips
    tips.push('Drink bottled or filtered water only');
    tips.push('Negotiate tuk-tuk fares before riding');
    tips.push('Dress modestly at Buddhist temples — no shoes inside');

    return {
        essentials: Array.from(allCarryItems),
        placeSpecific,
        tips: [...new Set(tips)],
    };
}

// ── AI Tips inline component ──

function PlaceAiTips({ placeName, placeCategory, placeTags }: { placeName: string; placeCategory: string; placeTags: string[] }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [tips, setTips] = useState<string[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [chatReply, setChatReply] = useState('');
    const [isChatting, setIsChatting] = useState(false);
    const [todos, setTodos] = useState<TodoItem[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const saved = localStorage.getItem(`place-todos-${placeName}`);
        if (saved) setTodos(JSON.parse(saved));
    }, [placeName]);

    const saveTodos = useCallback((items: TodoItem[]) => {
        setTodos(items);
        localStorage.setItem(`place-todos-${placeName}`, JSON.stringify(items));
    }, [placeName]);

    const fetchTips = async () => {
        if (tips.length > 0) { setIsOpen(!isOpen); return; }
        setIsOpen(true);
        setIsLoading(true);
        try {
            const prompt = `Give me 5 short practical tips or activities a tourist can do at or near ${placeName} in Sri Lanka. Category: ${placeCategory}. Tags: ${placeTags.join(', ')}. Be specific and local. Format each as a single short sentence. Only return the 5 tips, one per line, no numbering.`;
            const res = await sendChatMessage(prompt);
            const lines = res.reply.split('\n').map((l: string) => l.replace(/^\d+[\.\)]\s*/, '').trim()).filter(Boolean).slice(0, 6);
            setTips(lines);
        } catch {
            setTips(['Explore the area and discover hidden gems!', 'Ask locals for their favourite spots nearby.', 'Take photos during golden hour for the best light.']);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChat = async () => {
        if (!chatInput.trim()) return;
        const q = chatInput.trim();
        setChatInput('');
        setIsChatting(true);
        const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: q }];
        setChatHistory(newHistory);
        try {
            const ctx = `The tourist is currently at "${placeName}" in Sri Lanka (${placeCategory}). Answer concisely and helpfully about this specific place and area.`;
            const res = await sendChatMessage(ctx + '\n\nUser: ' + q, newHistory.slice(-6));
            setChatReply(res.reply);
            setChatHistory([...newHistory, { role: 'assistant', content: res.reply }]);
        } catch {
            setChatReply('Sorry, I could not get a response right now. Try again later.');
        } finally {
            setIsChatting(false);
        }
    };

    const addTodo = (text: string) => {
        const newTodo: TodoItem = { id: Date.now().toString(), text, done: false, place: placeName };
        saveTodos([...todos, newTodo]);
    };

    const toggleTodo = (id: string) => {
        saveTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
    };

    const removeTodo = (id: string) => {
        saveTodos(todos.filter(t => t.id !== id));
    };

    return (
        <div className="border border-base-200 rounded-lg overflow-hidden">
            <button onClick={fetchTips} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/5 transition-colors">
                <Sparkles className="w-3.5 h-3.5" />
                <span>What can I do here?</span>
                {tips.length > 0 && <ChevronDown className={`w-3 h-3 ml-auto transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="px-3 pb-3 space-y-2 border-t border-base-200/50 pt-2">
                            {isLoading ? (
                                <div className="flex items-center gap-2 py-3 justify-center text-base-content/40">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> <span className="text-xs">Getting suggestions...</span>
                                </div>
                            ) : (
                                <>
                                    {/* AI Tips */}
                                    <ul className="space-y-1.5">
                                        {tips.map((tip, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs text-base-content/70 group">
                                                <Sparkles className="w-3 h-3 text-accent flex-shrink-0 mt-0.5" />
                                                <span className="flex-1">{tip}</span>
                                                <button
                                                    onClick={() => addTodo(tip)}
                                                    className="opacity-0 group-hover:opacity-100 flex-shrink-0 text-primary hover:text-primary/80 transition-all"
                                                    title="Add to my list"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>

                                    {/* To-do list for this place */}
                                    {todos.length > 0 && (
                                        <div className="mt-2 pt-2 border-t border-base-200/50">
                                            <p className="text-[10px] font-bold text-base-content/50 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                                <ListChecks className="w-3 h-3" /> My List
                                            </p>
                                            <ul className="space-y-1">
                                                {todos.map(todo => (
                                                    <li key={todo.id} className="flex items-center gap-2 text-xs group">
                                                        <button onClick={() => toggleTodo(todo.id)} className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${todo.done ? 'bg-success border-success text-white' : 'border-base-300 hover:border-primary'}`}>
                                                            {todo.done && <CheckCircle2 className="w-3 h-3" />}
                                                        </button>
                                                        <span className={`flex-1 ${todo.done ? 'line-through text-base-content/30' : 'text-base-content/70'}`}>{todo.text}</span>
                                                        <button onClick={() => removeTodo(todo.id)} className="opacity-0 group-hover:opacity-100 text-base-content/30 hover:text-base-content/60 transition-all">
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Chat reply */}
                                    {chatReply && (
                                        <div className="mt-2 pt-2 border-t border-base-200/50">
                                            <p className="text-[10px] font-bold text-base-content/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                                                <MessageCircle className="w-3 h-3" /> Assistant
                                            </p>
                                            <p className="text-xs text-base-content/60 leading-relaxed whitespace-pre-line">{chatReply}</p>
                                        </div>
                                    )}

                                    {/* Chat input */}
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <input
                                            ref={inputRef}
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                                            placeholder={`Ask about ${placeName}...`}
                                            className="flex-1 input input-xs input-bordered rounded-lg text-xs h-7 min-h-0"
                                        />
                                        <button
                                            onClick={handleChat}
                                            disabled={isChatting || !chatInput.trim()}
                                            className="btn btn-xs btn-primary rounded-lg h-7 min-h-0 px-2"
                                        >
                                            {isChatting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Main Component ──

export default function ActiveTripPage() {
    const params = useParams();
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const tripId = params.id as string;

    const [trip, setTrip] = useState<TripData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isMobileView, setIsMobileView] = useState(false);
    const [expandedDay, setExpandedDay] = useState<number | null>(null);
    const [expandedPlace, setExpandedPlace] = useState<string | null>(null);
    const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
    const [checkedEssentials, setCheckedEssentials] = useState<Set<string>>(new Set());
    const [activeTab, setActiveTab] = useState<'itinerary' | 'travel-pack'>('itinerary');
    const { pois: allPois } = usePois();

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const mediaQuery = window.matchMedia('(max-width: 1023px)');
        const handleMedia = (event: MediaQueryList | MediaQueryListEvent) => setIsMobileView(event.matches);

        handleMedia(mediaQuery);

        if (typeof mediaQuery.addEventListener === 'function') {
            mediaQuery.addEventListener('change', handleMedia);
            return () => mediaQuery.removeEventListener('change', handleMedia);
        }

        mediaQuery.addListener(handleMedia);
        return () => mediaQuery.removeListener(handleMedia);
    }, []);

    const persistChecklistState = useCallback(async (nextCompletedItems: Set<string>, nextCheckedEssentials: Set<string>) => {
        if (!trip) return;

        const baseSnapshot =
            trip.preferencesSnapshot && typeof trip.preferencesSnapshot === 'object'
                ? trip.preferencesSnapshot
                : {};

        const nextSnapshot = {
            ...baseSnapshot,
            completedItemIds: Array.from(nextCompletedItems),
            checkedEssentials: Array.from(nextCheckedEssentials),
        };

        setTrip((prev) => (prev ? { ...prev, preferencesSnapshot: nextSnapshot } : prev));

        try {
            await updateItinerary(trip.id, { preferencesSnapshot: nextSnapshot });
        } catch (err) {
            logger.error(err, { context: 'Failed to persist checklist state' });
        }
    }, [trip]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }
        if (!tripId || !user) return;

        async function load() {
            setIsLoading(true);
            try {
                const data = await getItinerary(tripId);
                setTrip(data);

                const doneSet = new Set<string>(
                    Array.isArray(data?.preferencesSnapshot?.completedItemIds)
                        ? data.preferencesSnapshot.completedItemIds
                        : []
                );
                setCompletedItems(doneSet);

                const essentialsSet = new Set<string>(
                    Array.isArray(data?.preferencesSnapshot?.checkedEssentials)
                        ? data.preferencesSnapshot.checkedEssentials
                        : []
                );
                setCheckedEssentials(essentialsSet);

                // Auto-expand first incomplete day for resume
                if (data?.items) {
                    const groups: Record<number, typeof data.items> = {};
                    data.items.forEach((item: TripItem) => {
                        if (item.dayNumber > 0) {
                            if (!groups[item.dayNumber]) groups[item.dayNumber] = [];
                            groups[item.dayNumber].push(item);
                        }
                    });
                    const sortedDays = Object.keys(groups).map(Number).sort((a, b) => a - b);
                    let resumeDay = sortedDays[0] || 1;
                    for (const day of sortedDays) {
                        const allDone = groups[day].every((i: TripItem) => doneSet.has(i.id));
                        if (!allDone) { resumeDay = day; break; }
                    }
                    setExpandedDay(resumeDay);
                }
            } catch (err) {
                logger.error(err, { context: 'Failed to load trip' });
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, [tripId, user, authLoading, router]);

    const toggleDone = (itemId: string) => {
        setCompletedItems(prev => {
            const next = new Set(prev);
            if (next.has(itemId)) next.delete(itemId);
            else next.add(itemId);
            void persistChecklistState(next, checkedEssentials);
            return next;
        });
    };

    const toggleEssential = (essentialItem: string) => {
        setCheckedEssentials(prev => {
            const next = new Set(prev);
            if (next.has(essentialItem)) next.delete(essentialItem);
            else next.add(essentialItem);
            void persistChecklistState(completedItems, next);
            return next;
        });
    };

    const dayGroups = useMemo(() => {
        if (!trip?.items) return {};
        const groups: Record<number, TripItem[]> = {};
        trip.items.forEach(item => {
            if (item.dayNumber > 0) {
                if (!groups[item.dayNumber]) groups[item.dayNumber] = [];
                groups[item.dayNumber].push(item);
            }
        });
        // Sort items by sortOrder within each day
        Object.values(groups).forEach(dayItems => dayItems.sort((a, b) => a.sortOrder - b.sortOrder));
        return groups;
    }, [trip]);

    const travelPack = useMemo(() => {
        if (!trip?.items) return { essentials: [], placeSpecific: [], tips: [] };
        return buildTravelPack(trip.items, allPois);
    }, [trip, allPois]);

    const progress = useMemo(() => {
        const total = trip?.items?.filter(i => i.dayNumber > 0).length || 0;
        const done = completedItems.size;
        return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
    }, [trip, completedItems]);

    const handleEditPlan = () => {
        router.push(`/planner?trip=${tripId}`);
    };

    const handleHeaderBack = () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
            router.back();
            return;
        }

        router.push('/itinerary');
    };

    const mobileHeader = (
        <div className="sticky top-0 z-50 border-b border-base-300/40 bg-base-100/88 backdrop-blur-2xl">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
                <button type="button" onClick={handleHeaderBack} className="btn btn-ghost btn-sm gap-2 rounded-xl">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Back</span>
                </button>
                <p className="text-sm font-bold uppercase tracking-wider text-base-content/65">My Trip</p>
                <button type="button" onClick={handleEditPlan} className="btn btn-ghost btn-sm gap-2 rounded-xl">
                    <Edit3 className="h-4 w-4" />
                    <span className="hidden sm:inline">Edit</span>
                </button>
            </div>
        </div>
    );

    if (isLoading || authLoading) {
        return (
            <>
                {!isMobileView && <Header />}
                {isMobileView && mobileHeader}
                <div className={`min-h-screen flex items-center justify-center bg-base-100 ${isMobileView ? 'pt-8 pb-8' : 'pt-20'}`}>
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        <p className="text-base-content/60">Loading your trip...</p>
                    </div>
                </div>
            </>
        );
    }

    if (!trip) {
        return (
            <>
                {!isMobileView && <Header />}
                {isMobileView && mobileHeader}
                <div className={`min-h-screen flex flex-col items-center justify-center bg-base-100 ${isMobileView ? 'pt-8' : 'pt-20'} gap-4`}>
                    <Compass className="w-12 h-12 text-base-content/20" />
                    <h2 className="text-xl font-bold">Trip not found</h2>
                    <Link href="/profile" className="btn btn-primary btn-sm">Back to Profile</Link>
                </div>
            </>
        );
    }

    return (
        <>
            {!isMobileView && <Header />}
            {isMobileView && mobileHeader}
            <main className={`min-h-screen bg-base-100 text-base-content ${isMobileView ? 'pt-4 pb-8' : 'pt-20'}`}>

                {/* Trip Header */}
                <div className={isMobileView ? 'px-4 pt-4' : 'bg-gradient-to-br from-primary/5 via-base-100 to-accent/5 border-b border-base-200'}>
                    <div className={`max-w-4xl mx-auto ${isMobileView ? '' : 'px-4 py-6'}`}>
                        <div className={`flex items-center gap-3 mb-4 ${isMobileView ? 'hidden' : ''}`}>
                            <button onClick={() => router.push('/profile')} className="btn btn-ghost btn-sm gap-1">
                                <ArrowLeft className="w-4 h-4" />
                                Profile
                            </button>
                            <button onClick={handleEditPlan} className="btn btn-ghost btn-sm gap-1 ml-auto">
                                <Edit3 className="w-4 h-4" />
                                Edit Plan
                            </button>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold font-display">{trip.title}</h1>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-base-content/60">
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {trip.daysCount} Days</span>
                            <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {trip.travelers} Travelers</span>
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {trip.items.length} Places</span>
                        </div>

                        {/* Progress */}
                        <div className="mt-4 rounded-xl border border-base-200/70 bg-base-100/95 p-3 shadow-sm">
                            <div className="flex items-center justify-between text-sm mb-2">
                                <span className="text-base-content/60">Trip Progress</span>
                                <span className="font-bold text-primary">{progress.done}/{progress.total} visited</span>
                            </div>
                            <div className="w-full bg-base-200 rounded-full h-2">
                                <div className="bg-primary rounded-full h-2 transition-all duration-500" style={{ width: `${progress.pct}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className={`max-w-4xl mx-auto ${isMobileView ? 'px-4 mt-4' : 'px-4'}`}>
                    <div className={`${isMobileView ? 'flex gap-2' : 'flex border-b border-base-200 mt-2'}`}>
                        <button
                            onClick={() => setActiveTab('itinerary')}
                            className={`${isMobileView ? 'rounded-full px-4 py-2 text-sm font-medium transition-colors' : 'pb-3 px-4 text-sm font-medium'} relative ${activeTab === 'itinerary' ? (isMobileView ? 'bg-primary text-primary-content' : 'text-primary font-bold') : (isMobileView ? 'bg-base-200 text-base-content/70 hover:bg-base-300' : 'text-base-content/50 hover:text-base-content')}`}
                        >
                            <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Day Plan</span>
                            {!isMobileView && activeTab === 'itinerary' && <motion.div layoutId="tripTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                        </button>
                        <button
                            onClick={() => setActiveTab('travel-pack')}
                            className={`${isMobileView ? 'rounded-full px-4 py-2 text-sm font-medium transition-colors' : 'pb-3 px-4 text-sm font-medium'} relative ${activeTab === 'travel-pack' ? (isMobileView ? 'bg-primary text-primary-content' : 'text-primary font-bold') : (isMobileView ? 'bg-base-200 text-base-content/70 hover:bg-base-300' : 'text-base-content/50 hover:text-base-content')}`}
                        >
                            <span className="flex items-center gap-2"><Package className="w-4 h-4" /> Travel Pack</span>
                            {!isMobileView && activeTab === 'travel-pack' && <motion.div layoutId="tripTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                <div className={`max-w-4xl mx-auto px-4 py-6 ${isMobileView ? 'pb-28' : 'pb-24'}`}>
                    <AnimatePresence mode="wait">
                        {activeTab === 'itinerary' && (
                            <motion.div
                                key="itinerary"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="space-y-4"
                            >
                                {Object.entries(dayGroups)
                                    .sort((a, b) => Number(a[0]) - Number(b[0]))
                                    .map(([dayStr, dayItems]) => {
                                        const dayNum = Number(dayStr);
                                        const isExpanded = expandedDay === dayNum;
                                        const dayDoneCount = dayItems.filter(i => completedItems.has(i.id)).length;
                                        const dayComplete = dayDoneCount === dayItems.length;

                                        return (
                                            <div key={dayNum} className={`rounded-2xl border border-base-200/70 bg-base-100 overflow-hidden shadow-sm ${isMobileView ? 'shadow-sm' : 'shadow-sm'}`}>
                                                {/* Day Header */}
                                                <button
                                                    onClick={() => setExpandedDay(isExpanded ? null : dayNum)}
                                                    className={`w-full flex items-center justify-between hover:bg-base-200/60 transition-colors ${isMobileView ? 'px-4 py-4' : 'px-5 py-4'}`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm ${dayComplete ? 'bg-success' : 'bg-primary'}`}>
                                                            {dayComplete ? <CheckCircle2 className="w-5 h-5" /> : dayNum}
                                                        </div>
                                                        <div className="text-left">
                                                            <p className="font-bold text-base">Day {dayNum}</p>
                                                            <p className="text-xs text-base-content/50">{dayItems.length} places {dayDoneCount > 0 && `· ${dayDoneCount} visited`}</p>
                                                        </div>
                                                    </div>
                                                    {isExpanded ? <ChevronUp className="w-5 h-5 text-base-content/40" /> : <ChevronDown className="w-5 h-5 text-base-content/40" />}
                                                </button>

                                                {/* Day Items */}
                                                <AnimatePresence>
                                                    {isExpanded && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ duration: 0.2 }}
                                                            className="border-t border-base-100"
                                                        >
                                                            <div className={`${isMobileView ? 'px-3 py-3 space-y-3' : 'px-4 py-3 space-y-3'}`}>
                                                                {dayItems.map((item, idx) => {
                                                                    const meta = getPoiMetadata(item, allPois);
                                                                    const isDone = completedItems.has(item.id);
                                                                    const isPlaceExpanded = expandedPlace === item.id;
                                                                    const prevItem = idx > 0 ? dayItems[idx - 1] : null;
                                                                    const prevMeta = prevItem ? getPoiMetadata(prevItem, allPois) : null;
                                                                    const mapsUrl = getGoogleMapsDirectionUrl(prevMeta?.lat, prevMeta?.lng, meta.lat, meta.lng);
                                                                    const uberUrl = getUberDeepLink(prevMeta?.lat, prevMeta?.lng, meta.lat, meta.lng, meta.title, prevMeta?.title);

                                                                    return (
                                                                        <div key={item.id}>
                                                                            {/* Navigation link between places */}
                                                                            {idx > 0 && (mapsUrl || uberUrl) && (
                                                                                <div className="flex items-center gap-2 py-2 px-3 mx-2 mb-2">
                                                                                    <div className="flex-1 border-t border-dashed border-base-200" />
                                                                                    <div className="flex items-center gap-2 text-xs">
                                                                                        {mapsUrl && (
                                                                                            <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
                                                                                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium">
                                                                                                <Navigation className="w-3 h-3" /> Maps
                                                                                            </a>
                                                                                        )}
                                                                                        {uberUrl && (
                                                                                            <a href={uberUrl} target="_blank" rel="noopener noreferrer"
                                                                                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-base-200 text-base-content/70 hover:bg-base-300 transition-colors font-medium">
                                                                                                <Car className="w-3 h-3" /> Uber
                                                                                            </a>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="flex-1 border-t border-dashed border-base-200" />
                                                                                </div>
                                                                            )}

                                                                            {/* Place Card */}
                                                                            <div className={`rounded-xl border transition-all ${isDone ? 'border-success/30 bg-success/5' : 'border-base-200/70 bg-base-100'}`}>
                                                                                {/* Place Header */}
                                                                                <div className="flex items-center gap-3 p-3 cursor-pointer" onClick={() => setExpandedPlace(isPlaceExpanded ? null : item.id)}>
                                                                                    {/* Done toggle */}
                                                                                    <button
                                                                                        onClick={(e) => { e.stopPropagation(); toggleDone(item.id); }}
                                                                                        className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${isDone ? 'bg-success text-white' : 'border-2 border-base-300 text-transparent hover:border-success hover:text-success'}`}
                                                                                    >
                                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                                    </button>

                                                                                    {/* Image */}
                                                                                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-base-200 flex-shrink-0">
                                                                                        {meta.image && meta.image !== '/images/placeholder.svg' ? (
                                                                                            <img
                                                                                                src={meta.image}
                                                                                                alt={meta.title}
                                                                                                className="w-full h-full object-cover"
                                                                                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-base-content/20"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>'; }}
                                                                                            />
                                                                                        ) : (
                                                                                            <div className="w-full h-full flex items-center justify-center"><MapPin className="w-4 h-4 text-base-content/20" /></div>
                                                                                        )}
                                                                                    </div>

                                                                                    {/* Info */}
                                                                                    <div className="flex-1 min-w-0">
                                                                                        <div className="flex items-center gap-2">
                                                                                            {getTimeIcon(item.timeBlock)}
                                                                                            <span className="text-[10px] font-medium text-base-content/50 uppercase">{getTimeLabel(item.timeBlock)}</span>
                                                                                        </div>
                                                                                        <p className={`font-bold text-sm truncate ${isDone ? 'line-through text-base-content/40' : ''}`}>{meta.title}</p>
                                                                                        <p className="text-[10px] text-base-content/40 flex items-center gap-2">
                                                                                            <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />{meta.duration}</span>
                                                                                            <span className="flex items-center gap-0.5"><DollarSign className="w-2.5 h-2.5" />{meta.price}</span>
                                                                                        </p>
                                                                                    </div>

                                                                                    <ChevronDown className={`w-4 h-4 text-base-content/30 transition-transform flex-shrink-0 ${isPlaceExpanded ? 'rotate-180' : ''}`} />
                                                                                </div>

                                                                                {/* Expanded Details */}
                                                                                <AnimatePresence>
                                                                                    {isPlaceExpanded && (
                                                                                        <motion.div
                                                                                            initial={{ height: 0, opacity: 0 }}
                                                                                            animate={{ height: 'auto', opacity: 1 }}
                                                                                            exit={{ height: 0, opacity: 0 }}
                                                                                            className="overflow-hidden"
                                                                                        >
                                                                                            <div className="px-4 pb-4 space-y-3 border-t border-base-200/50 pt-3">
                                                                                                {/* Description */}
                                                                                                {meta.shortDesc && (
                                                                                                    <p className="text-xs text-base-content/60 leading-relaxed">{meta.shortDesc}</p>
                                                                                                )}

                                                                                                {/* Tags */}
                                                                                                {meta.tags.length > 0 && (
                                                                                                    <div className="flex flex-wrap gap-1.5">
                                                                                                        {meta.tags.map(tag => (
                                                                                                            <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/5 text-primary text-[10px] font-medium rounded-md">
                                                                                                                <Tag className="w-2.5 h-2.5" />{tag}
                                                                                                            </span>
                                                                                                        ))}
                                                                                                    </div>
                                                                                                )}

                                                                                                {/* Best Time & Category */}
                                                                                                <div className="flex flex-wrap gap-3 text-xs text-base-content/50">
                                                                                                    {meta.bestTime && (
                                                                                                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-primary/60" /> Best: {meta.bestTime}</span>
                                                                                                    )}
                                                                                                    {meta.category && (
                                                                                                        <span className="flex items-center gap-1"><Compass className="w-3 h-3" /> {meta.category}</span>
                                                                                                    )}
                                                                                                </div>

                                                                                                {/* What to Carry */}
                                                                                                {meta.whatToCarry.length > 0 && (
                                                                                                    <div className="bg-base-200/60 rounded-lg p-3">
                                                                                                        <p className="text-xs font-bold text-base-content flex items-center gap-1 mb-1.5"><Backpack className="w-3.5 h-3.5 text-accent" /> What to Carry</p>
                                                                                                        <div className="flex flex-wrap gap-1.5">
                                                                                                            {meta.whatToCarry.map(item => (
                                                                                                                <span key={item} className="text-[10px] rounded bg-base-200/70 px-2 py-0.5 text-base-content/70">{item}</span>
                                                                                                            ))}
                                                                                                        </div>
                                                                                                    </div>
                                                                                                )}

                                                                                                {/* Safety */}
                                                                                                {(meta.safety || meta.scams) && (
                                                                                                    <div className="bg-base-200/60 rounded-lg p-3">
                                                                                                        <p className="text-xs font-bold text-base-content flex items-center gap-1 mb-1"><ShieldAlert className="w-3.5 h-3.5 text-secondary" /> Safety Tips</p>
                                                                                                        {meta.safety && <p className="text-[10px] text-base-content/60">{meta.safety}</p>}
                                                                                                        {meta.scams && <p className="text-[10px] text-base-content/60 mt-0.5">{meta.scams}</p>}
                                                                                                    </div>
                                                                                                )}

                                                                                                {/* Restaurants */}
                                                                                                {meta.restaurants.length > 0 && (
                                                                                                    <div className="bg-base-200/60 rounded-lg p-3">
                                                                                                        <p className="text-xs font-bold text-base-content flex items-center gap-1 mb-2"><Utensils className="w-3.5 h-3.5 text-accent" /> Nearby Food</p>
                                                                                                        <div className="space-y-1.5">
                                                                                                            {meta.restaurants.map(r => (
                                                                                                                <div key={r.name} className="flex items-center gap-2 rounded-lg bg-base-200/70 px-2.5 py-1.5 text-[10px]">
                                                                                                                    <div className="flex-1 min-w-0">
                                                                                                                        <span className="font-medium text-base-content">{r.name}</span>
                                                                                                                        <span className="text-base-content/40 ml-1">{r.cuisine}</span>
                                                                                                                    </div>
                                                                                                                    <span className="flex items-center gap-0.5 text-accent font-medium"><Star className="w-2.5 h-2.5 fill-current" />{r.rating}</span>
                                                                                                                    <a href={getGoogleMapsSearchUrl(r.name, meta.lat, meta.lng)} target="_blank" rel="noopener noreferrer"
                                                                                                                        className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center text-primary/60 hover:text-primary hover:bg-primary/10 transition-colors" title="View on map">
                                                                                                                        <MapPin className="w-3 h-3" />
                                                                                                                    </a>
                                                                                                                    <a href={getUberToNameUrl(r.name, meta.lat, meta.lng)} target="_blank" rel="noopener noreferrer"
                                                                                                                        className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center text-base-content/40 hover:text-base-content/70 hover:bg-base-200 transition-colors" title="Uber there">
                                                                                                                        <Car className="w-3 h-3" />
                                                                                                                    </a>
                                                                                                                </div>
                                                                                                            ))}
                                                                                                        </div>
                                                                                                    </div>
                                                                                                )}

                                                                                                {/* Hotels */}
                                                                                                {meta.hotels.length > 0 && (
                                                                                                    <div className="bg-base-200/60 rounded-lg p-3">
                                                                                                        <p className="text-xs font-bold text-base-content flex items-center gap-1 mb-2"><BedDouble className="w-3.5 h-3.5 text-primary" /> Stay Nearby</p>
                                                                                                        <div className="space-y-1.5">
                                                                                                            {meta.hotels.map(h => (
                                                                                                                <div key={h.name} className="flex items-center gap-2 rounded-lg bg-base-200/70 px-2.5 py-1.5 text-[10px]">
                                                                                                                    <div className="flex-1 min-w-0">
                                                                                                                        <span className="font-medium text-base-content">{h.name}</span>
                                                                                                                        <span className="text-base-content/40 ml-1">{h.price}</span>
                                                                                                                    </div>
                                                                                                                    <span className="flex items-center gap-0.5 text-primary font-medium"><Star className="w-2.5 h-2.5 fill-current" />{h.rating}</span>
                                                                                                                    <a href={getGoogleMapsSearchUrl(h.name, meta.lat, meta.lng)} target="_blank" rel="noopener noreferrer"
                                                                                                                        className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center text-primary/60 hover:text-primary hover:bg-primary/10 transition-colors" title="View on map">
                                                                                                                        <MapPin className="w-3 h-3" />
                                                                                                                    </a>
                                                                                                                    <a href={getUberToNameUrl(h.name, meta.lat, meta.lng)} target="_blank" rel="noopener noreferrer"
                                                                                                                        className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center text-base-content/40 hover:text-base-content/70 hover:bg-base-200 transition-colors" title="Uber there">
                                                                                                                        <Car className="w-3 h-3" />
                                                                                                                    </a>
                                                                                                                </div>
                                                                                                            ))}
                                                                                                        </div>
                                                                                                    </div>
                                                                                                )}

                                                                                                {/* AI Suggestions */}
                                                                                                <PlaceAiTips placeName={meta.title} placeCategory={meta.category} placeTags={meta.tags} />

                                                                                                {/* Navigation */}
                                                                                                <div className="flex gap-2">
                                                                                                    {meta.lat && meta.lng && (
                                                                                                        <a href={`https://www.google.com/maps/search/?api=1&query=${meta.lat},${meta.lng}`}
                                                                                                            target="_blank" rel="noopener noreferrer"
                                                                                                            className="flex-1 btn btn-xs btn-outline gap-1 rounded-lg text-[10px]">
                                                                                                            <MapPin className="w-3 h-3" /> View on Map
                                                                                                        </a>
                                                                                                    )}
                                                                                                    {mapsUrl && (
                                                                                                        <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
                                                                                                            className="flex-1 btn btn-xs btn-primary gap-1 rounded-lg text-[10px]">
                                                                                                            <Navigation className="w-3 h-3" /> Get Directions
                                                                                                        </a>
                                                                                                    )}
                                                                                                </div>
                                                                                            </div>
                                                                                        </motion.div>
                                                                                    )}
                                                                                </AnimatePresence>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        );
                                    })}
                            </motion.div>
                        )}

                        {activeTab === 'travel-pack' && (
                            <motion.div
                                key="travel-pack"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="space-y-6"
                            >
                                {/* Essentials */}
                                <div className="rounded-2xl border border-base-200/70 bg-base-100 p-5 shadow-sm">
                                    <h3 className="font-bold text-lg flex items-center gap-2 mb-4">
                                        <Backpack className="w-5 h-5 text-primary" />
                                        Travel Essentials
                                    </h3>
                                    <p className="text-xs text-base-content/50 mb-3">Based on all {trip.items.length} places in your trip</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {travelPack.essentials.map(item => (
                                            <label key={item} className="flex items-center gap-2 text-sm cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    checked={checkedEssentials.has(item)}
                                                    onChange={() => toggleEssential(item)}
                                                    className="checkbox checkbox-sm checkbox-primary"
                                                />
                                                <span className="group-hover:text-primary transition-colors">{item}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Place-Specific */}
                                {travelPack.placeSpecific.length > 0 && (
                                    <div className="rounded-2xl border border-base-200/70 bg-base-100 p-5 shadow-sm">
                                        <h3 className="font-bold text-lg flex items-center gap-2 mb-4">
                                            <MapPin className="w-5 h-5 text-accent" />
                                            Place-Specific Items
                                        </h3>
                                        <div className="space-y-4">
                                            {travelPack.placeSpecific.map(ps => (
                                                <div key={ps.place} className="border border-base-200 rounded-xl overflow-hidden">
                                                    <div className="bg-base-200/40 px-4 py-2 flex items-center gap-2">
                                                        <MapPin className="w-3.5 h-3.5 text-primary/60" />
                                                        <span className="text-sm font-semibold text-base-content">{ps.place}</span>
                                                    </div>
                                                    <ul className="px-4 py-2.5 space-y-1.5">
                                                        {ps.items.map(pItem => (
                                                            <li key={pItem} className="flex items-center gap-2.5 text-sm text-base-content/70">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-accent/60 flex-shrink-0" />
                                                                {pItem}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Safety & Tips */}
                                {travelPack.tips.length > 0 && (
                                    <div className="rounded-2xl border border-base-200/70 bg-base-100 p-5 shadow-sm">
                                        <h3 className="font-bold text-lg flex items-center gap-2 mb-4">
                                            <ShieldAlert className="w-5 h-5 text-secondary" />
                                            Safety & Tips
                                        </h3>
                                        <ul className="space-y-2">
                                            {travelPack.tips.map((tip, i) => (
                                                <li key={i} className="flex items-start gap-2.5 text-sm text-base-content/70">
                                                    <span className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                        <Info className="w-3 h-3 text-secondary" />
                                                    </span>
                                                    {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
            <MobilePoweredBy />
            {!isMobileView && <Chatbot currentPage="trip" />}
            {!isMobileView && <Footer />}
        </>
    );
}
