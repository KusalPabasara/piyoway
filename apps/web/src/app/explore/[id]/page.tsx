"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Header, Footer, Chatbot } from "../../../components/layout/Navigation";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { AddToTripModal } from "../../../components/explore/AddToTripModal";
import { MobileBottomNav } from "../../../components/mobile/MobileBottomNav";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { useChat } from "../../../context/ChatContext";
import { useTripCartStore } from "../../../store/tripCartStore";
import type { NearbyServiceType } from "../../../data/nearbyServices";
import { usePoi } from "../../../hooks/usePois";
import { fetchWeather, type WeatherData } from "../../../services/weather.service";
import { addItineraryItem, deleteItineraryItem, getUserItineraries } from "../../../services/trip.service";
import type { CartItemType } from "../../../components/planner/tripCartTypes";
import {
    ArrowLeft, Star, Clock, MapPin, Calendar, Shield, AlertTriangle,
    Backpack, Hotel, UtensilsCrossed, Sparkles, Share2,
    Phone, Building2, ShoppingBag, Siren, Banknote, Navigation,
    Check, Info, Bus, Train, Plane, Car, AlertCircle, Search,
    Expand, X
} from "lucide-react";
import { AdminPoiActions } from "../../../components/admin/AdminPoiActions";
import { AdminQuickActions } from "../../../components/admin/AdminQuickActions";
import { useAuth } from "../../../context/AuthContext";

// ── Constants ─────────────────────────────────────────────────────────────────



const CATEGORY_ACCENT: Record<string, string> = {
    heritage: 'bg-sky-500',
    nature: 'bg-lime-600',
    experience: 'bg-emerald-500',
    beach: 'bg-cyan-500',
};

const SERVICE_ICON: Record<NearbyServiceType, React.ReactNode> = {
    hospital: <Building2 className="w-4 h-4" />,
    police: <Siren className="w-4 h-4" />,
    tourist_police: <Siren className="w-4 h-4" />,
    pharmacy: <ShoppingBag className="w-4 h-4" />,
    atm: <Banknote className="w-4 h-4" />,
    fire_station: <Siren className="w-4 h-4" />,
    bus_station: <Bus className="w-4 h-4" />,
    train_station: <Train className="w-4 h-4" />,
    taxi_stand: <Car className="w-4 h-4" />,
    airport: <Plane className="w-4 h-4" />,
    shopping_mall: <ShoppingBag className="w-4 h-4" />,
    market: <ShoppingBag className="w-4 h-4" />,
    souvenir: <ShoppingBag className="w-4 h-4" />,
    handicraft: <ShoppingBag className="w-4 h-4" />,
    tea_spice_shop: <ShoppingBag className="w-4 h-4" />,
};

const SERVICE_LABEL: Record<NearbyServiceType, string> = {
    hospital: 'Hospital',
    police: 'Police',
    tourist_police: 'Tourist Police',
    pharmacy: 'Pharmacy',
    atm: 'ATM',
    fire_station: 'Fire Station',
    bus_station: 'Bus Station',
    train_station: 'Train Station',
    taxi_stand: 'Taxi Stand',
    airport: 'Airport',
    shopping_mall: 'Shopping Mall',
    market: 'Market',
    souvenir: 'Souvenir Shop',
    handicraft: 'Handicraft Shop',
    tea_spice_shop: 'Tea & Spice Shop',
};

const SERVICE_CATEGORIES: { key: string; label: string; icon: React.ReactNode; types: NearbyServiceType[] }[] = [
    { key: 'emergency', label: 'Emergency', icon: <Siren className="w-3.5 h-3.5" />, types: ['police', 'tourist_police', 'fire_station'] },
    { key: 'medical', label: 'Medical', icon: <Building2 className="w-3.5 h-3.5" />, types: ['hospital', 'pharmacy'] },
    { key: 'transport', label: 'Transport', icon: <Bus className="w-3.5 h-3.5" />, types: ['bus_station', 'train_station', 'taxi_stand', 'airport'] },
    { key: 'financial', label: 'Financial', icon: <Banknote className="w-3.5 h-3.5" />, types: ['atm'] },
];

const SHOPPING_TYPES: NearbyServiceType[] = [
    'shopping_mall',
    'market',
    'souvenir',
    'handicraft',
    'tea_spice_shop',
];

const stagger = (i: number) => ({ delay: 0.1 + i * 0.05 });

const formatForecastDay = (date: string) => {
    const safeDate = date ? new Date(`${date}T00:00:00`) : new Date();
    return safeDate.toLocaleDateString('en-US', { weekday: 'short' });
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function PoiDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { openChat } = useChat();
    const { user } = useAuth();
    const { trips, activeTripId, addItem, removeItem } = useTripCartStore();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [isCartActionLoading, setIsCartActionLoading] = useState(false);
    const [toast, setToast] = useState<{ type: 'success' | 'info'; message: string } | null>(null);
    const [serviceFilter, setServiceFilter] = useState<string>('all');
    const [serviceSearch, setServiceSearch] = useState('');
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [weatherLoading, setWeatherLoading] = useState(false);
    const [weatherError, setWeatherError] = useState<string | null>(null);
    const [isMobileView, setIsMobileView] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(max-width: 1023px)");
        setIsMobileView(mediaQuery.matches);
        const handler = (e: MediaQueryListEvent) => setIsMobileView(e.matches);
        mediaQuery.addEventListener("change", handler);
        return () => mediaQuery.removeEventListener("change", handler);
    }, []);

    const poiId = typeof id === 'string' ? id : null;
    const { poi, nearbyServices, loading: poiLoading, refetch: refetchPoi } = usePoi(poiId, isAdmin);

    const mapCategoryToType = (category?: string): CartItemType => {
        if (category === 'food') return 'food';
        if (category === 'stay' || category === 'accommodation') return 'accommodation';
        if (category === 'experience') return 'experience';
        return 'destination';
    };

    const tripMatchForPoi = poi ? (() => {
        for (const trip of trips) {
            const item = trip.items.find(i => i.poiId === poi.id || i.id === poi.id);
            if (item) {
                return { trip, item };
            }
        }
        return null;
    })() : null;

    const isInAnyTrip = !!tripMatchForPoi;
    const tripContainingPoi = tripMatchForPoi?.trip;

    // Auto-dismiss toast
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    useEffect(() => {
        if (!poi?.coordinates?.lat || !poi?.coordinates?.lng) return;
        let cancelled = false;

        const loadWeather = async () => {
            try {
                setWeatherLoading(true);
                const data = await fetchWeather(poi.coordinates!.lat, poi.coordinates!.lng, 3);
                if (!cancelled) {
                    setWeather(data);
                    setWeatherError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setWeatherError((err as Error).message || 'Weather unavailable');
                    setWeather(null);
                }
            } finally {
                if (!cancelled) setWeatherLoading(false);
            }
        };

        loadWeather();
        return () => { cancelled = true; };
    }, [poi?.coordinates?.lat, poi?.coordinates?.lng]);

    const handleAddToCart = useCallback(async () => {
        if (!poi || isCartActionLoading) return;

        if (!user) {
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            }
            router.push('/login');
            return;
        }

        setIsCartActionLoading(true);

        try {
            if (tripMatchForPoi) {
                const tripId = tripMatchForPoi.trip.id;
                const tripItemId = tripMatchForPoi.item.id;

                try {
                    await deleteItineraryItem(tripId, tripItemId);
                } catch (err: any) {
                    const errorMsg = String(err?.message || 'Failed to remove item');

                    // Backward-compatibility: older local cache may not store backend item IDs.
                    if (errorMsg.toLowerCase().includes('record not found')) {
                        try {
                            const userItins = await getUserItineraries();
                            const backendTrip = Array.isArray(userItins)
                                ? userItins.find((itin: any) => itin.id === tripId)
                                : null;
                            const backendMatch = backendTrip?.items?.find((backendItem: any) => backendItem.poiId === poi.id);

                            if (backendMatch?.id) {
                                await deleteItineraryItem(tripId, backendMatch.id);
                            }
                        } catch {
                            setToast({ type: 'info', message: 'Failed to remove item. Please try again.' });
                            return;
                        }
                    } else {
                        setToast({ type: 'info', message: errorMsg });
                        return;
                    }
                }

                removeItem(tripItemId, tripId);
                setToast({
                    type: 'info',
                    message: `Removed from "${tripMatchForPoi.trip.name}".`,
                });
                return;
            }

            if (activeTripId) {
                const createdItem = await addItineraryItem(activeTripId, {
                    dayNumber: 0,
                    timeBlock: 'MORNING',
                    poiId: poi.id,
                    notes: poi.title,
                    snapshotTitle: poi.title,
                    snapshotImageUrl: poi.image,
                    snapshotLocation: poi.location || poi.region || 'Sri Lanka',
                    snapshotCategory: poi.category,
                    snapshotLat: poi.coordinates?.lat,
                    snapshotLng: poi.coordinates?.lng,
                });

                addItem({
                    id: createdItem.id,
                    poiId: poi.id,
                    type: mapCategoryToType(poi.category),
                    title: poi.title,
                    location: poi.location || poi.region || 'Sri Lanka',
                    image: poi.image,
                    rating: poi.rating,
                    price: poi.price,
                    latitude: poi.coordinates?.lat,
                    longitude: poi.coordinates?.lng,
                    category: poi.category,
                }, activeTripId);

                const activeTripName = trips.find(t => t.id === activeTripId)?.name || 'your trip';
                setToast({
                    type: 'success',
                    message: `Added to "${activeTripName}".`,
                });
                return;
            }

            setIsAddModalOpen(true);
        } catch (err: any) {
            const errorMsg = String(err?.message || 'Failed to add destination.');

            if (errorMsg.toLowerCase().includes('not found')) {
                setToast({ type: 'info', message: 'Trip no longer exists. Please select a trip again.' });
                setIsAddModalOpen(true);
                return;
            }

            setToast({ type: 'info', message: errorMsg });
        } finally {
            setIsCartActionLoading(false);
        }
    }, [poi, isCartActionLoading, user, router, tripMatchForPoi, removeItem, activeTripId, addItem, trips]);

    const handleModalClose = useCallback(() => {
        setIsAddModalOpen(false);
        if (poi) {
            const nowInTrip = useTripCartStore.getState().trips.some(t =>
                t.items.some(i => i.poiId === poi.id || i.id === poi.id)
            );
            if (nowInTrip && !isInAnyTrip) {
                const trip = useTripCartStore.getState().trips.find(t =>
                    t.items.some(i => i.poiId === poi.id || i.id === poi.id)
                );
                setToast({
                    type: 'success',
                    message: `Added to "${trip?.name || 'your trip'}". You can view it in your cart.`,
                });
            }
        }
    }, [poi, isInAnyTrip]);

    const handleShare = async () => {
        try {
            // Interactive greeting format
            const greeting = `Hey! I found this amazing place in Sri Lanka: ${poi?.title}${poi?.district ? ` in ${poi.district}` : ''} 🇱🇰✨`;
            const description = poi?.shortDescription || poi?.longDescription || '';
            const shareText = `${greeting}\n\n${description}\n\nCheck it out here: `;

            if (navigator.share) {
                await navigator.share({
                    title: poi?.title,
                    text: shareText,
                    url: window.location.href,
                });
            } else {
                await navigator.clipboard.writeText(`${shareText}${window.location.href}`);
            }
        } catch {
            // User cancelled the share dialog — safe to ignore
        }
    };

    // ── Loading ────────────────────────────────────────────────────────────

    if (poiLoading) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                {!isMobileView && <Header />}
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                    <p className="text-base-content/60">Loading destination...</p>
                </div>
                <div className="hidden md:block">
                    <Footer />
                </div>
            </div>
        );
    }

    // ── Not Found ─────────────────────────────────────────────────────────────

    if (!poi) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                {!isMobileView && <Header />}
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <h1 className="text-3xl font-bold font-display">Not Found</h1>
                    <p className="text-base-content/60">This destination could not be found.</p>
                    <button
                        onClick={() => router.push('/explore')}
                        className="btn btn-primary rounded-full"
                    >
                        Back to Explore
                    </button>
                </div>
                <div className="hidden md:block">
                    <Footer />
                </div>
            </div>
        );
    }

    // ── Data ──────────────────────────────────────────────────────────────────

    const hotels = (poi.hotels || []) as { name: string; price: string; rating: number; image: string }[];
    const restaurants = (poi.restaurants || []) as { name: string; cuisine: string; rating: number }[];
    const shoppingServices = nearbyServices.filter(s => SHOPPING_TYPES.includes(s.type as NearbyServiceType));
    const hasCoordinates = !!poi.coordinates?.lat && !!poi.coordinates?.lng;
    const forecastDays = weather?.forecast?.days ?? [];
    const todayForecast = forecastDays[0];
    const futureForecast = forecastDays.slice(1, 3);

    const accent = CATEGORY_ACCENT[poi.category] || CATEGORY_ACCENT.heritage;

    // ── Render ─────────────────────────────────────────────────────────────────

    return (
        <div className={`min-h-screen bg-base-200/30 font-sans text-base-content ${isMobileView ? 'pb-28' : ''}`}>
            {!isMobileView && <Header />}

            {isMobileView && (
                <div className="sticky top-0 z-50 border-b border-base-300/40 bg-base-100/88 backdrop-blur-2xl">
                    <div className="mx-auto flex w-full items-center justify-between px-4 py-3">
                        <button onClick={() => router.back()} className="btn btn-ghost btn-sm gap-2 rounded-xl">
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                        <p className="text-sm font-bold uppercase tracking-wider truncate max-w-[200px]">{poi.title}</p>
                        <div className="flex items-center justify-center">
                            <ThemeToggle />
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════ */}
            {/* HERO BANNER                                     */}
            {/* ═══════════════════════════════════════════════ */}
            <section className="relative h-[55vh] md:h-[75vh] overflow-hidden cursor-pointer" onClick={() => setIsLightboxOpen(true)}>
                <motion.div
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="absolute inset-0"
                >
                    <ImageWithFallback
                        src={poi.image}
                        alt={poi.title}
                        className="w-full h-full object-cover"
                        sizes="100vw"
                        priority
                    />
                </motion.div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-[45%] backdrop-blur-[2px]" style={{ maskImage: 'linear-gradient(to top, black 40%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to top, black 40%, transparent 100%)' }} />

                {/* Back + Share buttons */}
                <div className="absolute top-4 md:top-24 left-0 right-0 z-10 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => router.back()}
                        className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200 group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                        Back
                    </motion.button>
                    <div className="hidden md:flex items-center gap-2 ml-auto">
                        <AdminPoiActions poiId={poiId!} poiTitle={poi?.title || ''} onRefresh={refetchPoi} variant="detail" />
                        <motion.button
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
                        >
                            <Expand className="w-4 h-4" />
                            View
                        </motion.button>
                        <motion.button
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={(e) => { e.stopPropagation(); handleShare(); }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
                        >
                            <Share2 className="w-4 h-4" />
                            Share
                        </motion.button>
                    </div>
                </div>

                {/* Weather overlay */}
                <div className="hidden md:block absolute z-10 right-8 top-36">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={stagger(0.6)}
                        className="w-[300px] ml-auto"
                    >
                        <div className="rounded-2xl border border-white/30 bg-gradient-to-br from-white/25 via-white/15 to-white/10 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.35)] p-4 md:p-5 text-white">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-[10px] uppercase tracking-[0.2em] text-white/70 font-semibold">Weather Today</p>
                                {weather?.current?.isDay !== undefined && (
                                    <span className="text-[10px] text-white/65 bg-white/15 border border-white/20 px-2 py-0.5 rounded-full">
                                        {weather.current.isDay ? 'Day' : 'Night'}
                                    </span>
                                )}
                            </div>
                            {!hasCoordinates && (
                                <p className="text-sm text-white/75">Weather data not available for this location.</p>
                            )}
                            {hasCoordinates && weatherLoading && (
                                <div className="flex items-center gap-2 text-sm text-white/80">
                                    <span className="loading loading-spinner loading-sm text-white" />
                                    Loading weather...
                                </div>
                            )}
                            {hasCoordinates && !weatherLoading && weatherError && (
                                <p className="text-sm text-white/75">{weatherError}</p>
                            )}
                            {hasCoordinates && !weatherLoading && weather && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        {weather.current.conditionIcon && (
                                            <img
                                                src={weather.current.conditionIcon}
                                                alt={weather.current.conditionText}
                                                className="w-12 h-12 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
                                            />
                                        )}
                                        <div>
                                            <p className="text-3xl font-bold">{Math.round(weather.current.tempC)}°C</p>
                                            <p className="text-xs text-white/75">{weather.current.conditionText}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-[11px] text-white/80">
                                        <div className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                                            <span>Feels</span>
                                            <span className="font-semibold">{Math.round(weather.current.feelsLikeC)}°C</span>
                                        </div>
                                        <div className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                                            <span>Humidity</span>
                                            <span className="font-semibold">{weather.current.humidity}%</span>
                                        </div>
                                        <div className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                                            <span>Wind</span>
                                            <span className="font-semibold">{weather.current.windKph} km/h</span>
                                        </div>
                                        <div className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                                            <span>UV</span>
                                            <span className="font-semibold">{weather.current.uv}</span>
                                        </div>
                                    </div>
                                    {todayForecast && (
                                        <div className="flex items-center justify-between rounded-xl bg-black/25 border border-white/10 px-3 py-2 text-[11px] text-white/85">
                                            <span>High {Math.round(todayForecast.maxTempC)}° / Low {Math.round(todayForecast.minTempC)}°</span>
                                            <span>Rain {todayForecast.chanceOfRain}%</span>
                                        </div>
                                    )}
                                    {futureForecast.length > 0 && (
                                        <div className="grid grid-cols-2 gap-2 text-[11px] text-white/75">
                                            {futureForecast.map((day) => (
                                                <div key={day.date} className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                                                    <span>{formatForecastDay(day.date)}</span>
                                                    <span className="font-semibold">{Math.round(day.maxTempC)}°</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-[10px] text-white/60">
                                        {weather.attribution} · Updated {weather.current.lastUpdated}
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Title overlay at bottom of hero */}
                <div className="absolute bottom-0 left-0 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 pb-6 md:pb-10">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className={`inline-block px-4 py-1.5 ${accent} text-white text-[11px] font-bold uppercase tracking-widest rounded-full mb-4 shadow-lg`}>
                                {poi.category}
                            </span>
                            <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold font-display text-white mb-2 md:mb-3 drop-shadow-xl leading-tight max-w-3xl">
                                {poi.title}
                            </h1>
                            <p className="text-sm md:text-xl text-white/80 font-medium drop-shadow-md max-w-2xl">
                                {poi.region}{poi.district ? ` · ${poi.district}` : ''}
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════ */}
            {/* CONTENT BODY                                    */}
            {/* ═══════════════════════════════════════════════ */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 lg:gap-16">

                    {/* ── LEFT COLUMN: Main Content ── */}
                    <div className="space-y-8">

                        {isMobileView && hasCoordinates && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(0)}
                                className="md:hidden bg-base-100 rounded-3xl p-5 border border-base-200 shadow-sm"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xs font-bold uppercase tracking-widest text-base-content/70">Weather Today</h2>
                                    {weather?.current?.isDay !== undefined && (
                                        <span className="text-[10px] text-base-content/60 bg-base-200/50 border border-base-300 px-2 py-0.5 rounded-full">
                                            {weather.current.isDay ? 'Day' : 'Night'}
                                        </span>
                                    )}
                                </div>
                                {weatherLoading && (
                                    <div className="flex items-center gap-2 text-sm text-base-content/60">
                                        <span className="loading loading-spinner loading-sm text-primary" />
                                        Loading weather...
                                    </div>
                                )}
                                {!weatherLoading && weatherError && (
                                    <p className="text-sm text-error/80">{weatherError}</p>
                                )}
                                {!weatherLoading && weather && (
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            {weather.current.conditionIcon && (
                                                <img
                                                    src={weather.current.conditionIcon}
                                                    alt={weather.current.conditionText}
                                                    className="w-12 h-12 object-contain"
                                                />
                                            )}
                                            <div>
                                                <p className="text-3xl font-bold">{Math.round(weather.current.tempC)}°C</p>
                                                <p className="text-xs text-base-content/60">{weather.current.conditionText}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-xs text-base-content/70">
                                            <div className="flex items-center justify-between rounded-lg bg-base-200/60 px-2.5 py-1.5">
                                                <span>Feels</span>
                                                <span className="font-semibold">{Math.round(weather.current.feelsLikeC)}°C</span>
                                            </div>
                                            <div className="flex items-center justify-between rounded-lg bg-base-200/60 px-2.5 py-1.5">
                                                <span>Humidity</span>
                                                <span className="font-semibold">{weather.current.humidity}%</span>
                                            </div>
                                            <div className="flex items-center justify-between rounded-lg bg-base-200/60 px-2.5 py-1.5">
                                                <span>Wind</span>
                                                <span className="font-semibold">{weather.current.windKph} km/h</span>
                                            </div>
                                            <div className="flex items-center justify-between rounded-lg bg-base-200/60 px-2.5 py-1.5">
                                                <span>UV</span>
                                                <span className="font-semibold">{weather.current.uv}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* Description Lead */}
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(0)}
                            className="text-lg md:text-2xl leading-relaxed font-medium text-base-content/85"
                        >
                            {poi.shortDescription}
                        </motion.p>

                        {/* Metadata Pill Row */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(1)}
                            className="flex flex-wrap gap-3"
                        >
                            {poi.region && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <MapPin className="w-4 h-4 text-primary" />
                                    {poi.region}
                                </span>
                            )}
                            {poi.bestTime && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Calendar className="w-4 h-4 text-secondary" />
                                    {poi.bestTime}
                                </span>
                            )}
                            {poi.duration && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Clock className="w-4 h-4 text-accent" />
                                    {poi.duration}
                                </span>
                            )}
                            {poi.rating && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                    {poi.rating}
                                </span>
                            )}
                            {poi.price && (
                                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 hover:-translate-y-0.5 transition-all duration-200">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    {poi.price}
                                </span>
                            )}
                        </motion.div>

                        {/* Divider */}
                        <div className="border-t border-base-200/80" />

                        {/* About Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(2)}
                        >
                            <h2 className="text-xl font-bold font-display mb-4 flex items-center gap-2.5 text-base-content/90">
                                <div className="p-2 bg-secondary/10 rounded-xl">
                                    <Info className="w-5 h-5 text-secondary" />
                                </div>
                                About this Destination
                            </h2>
                            <p className="leading-relaxed text-base text-base-content/65 whitespace-pre-line">
                                {poi.longDescription || poi.shortDescription}
                            </p>
                            <button
                                onClick={() => openChat(`Tell me everything about ${poi.title}. Best things to do, tips, and hidden gems.`)}
                                className="mt-4 flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors"
                            >
                                <Sparkles className="w-4 h-4" /> Ask AI for more details
                            </button>
                        </motion.div>

                        {/* What to Carry */}
                        {poi.whatToCarry && poi.whatToCarry.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(3)}
                                className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-500/5 dark:to-orange-500/10 border border-amber-200/30 dark:border-amber-500/10 p-6 rounded-2xl"
                            >
                                <h3 className="font-bold text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-4 flex items-center gap-2">
                                    <Backpack className="w-4 h-4" />
                                    What to Carry
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {poi.whatToCarry.map((item: string) => (
                                        <span
                                            key={item}
                                            className="px-3 py-1.5 bg-white/60 dark:bg-white/10 border border-amber-200/40 dark:border-amber-500/15 rounded-lg text-sm text-base-content/70 font-medium"
                                        >
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Safety & Scams */}
                        {(poi.safety || poi.scams) && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(4)}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
                            >
                                {poi.safety && (
                                    <div className="bg-green-50 dark:bg-green-500/5 border border-green-200/30 dark:border-green-500/10 p-5 rounded-2xl">
                                        <h3 className="font-bold text-xs uppercase tracking-widest text-green-600 dark:text-green-400 mb-3 flex items-center gap-2">
                                            <Shield className="w-4 h-4" />
                                            Safety Note
                                        </h3>
                                        <p className="text-sm text-base-content/65">{poi.safety}</p>
                                    </div>
                                )}
                                {poi.scams && (
                                    <div className="bg-red-50 dark:bg-red-500/5 border border-red-200/30 dark:border-red-500/10 p-5 rounded-2xl">
                                        <h3 className="font-bold text-xs uppercase tracking-widest text-red-500 dark:text-red-400 mb-3 flex items-center gap-2">
                                            <AlertTriangle className="w-4 h-4" />
                                            Watch Out
                                        </h3>
                                        <p className="text-sm text-base-content/65">{poi.scams}</p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* Getting There - Transport Notes */}
                        {poi.transportNotes && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(4.5)}
                                className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-500/5 dark:to-indigo-500/10 border border-blue-200/30 dark:border-blue-500/10 p-6 rounded-2xl"
                            >
                                <h3 className="font-bold text-xs uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-2">
                                    <Bus className="w-4 h-4" />
                                    Getting There
                                </h3>
                                <p className="text-sm text-base-content/65 whitespace-pre-line">{poi.transportNotes}</p>
                            </motion.div>
                        )}

                        {/* Challenges */}
                        {poi.challenges && poi.challenges.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(4.7)}
                                className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-500/5 dark:to-yellow-500/10 border border-orange-200/30 dark:border-orange-500/10 p-6 rounded-2xl"
                            >
                                <h3 className="font-bold text-xs uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-4 flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    Challenges You May Face
                                </h3>
                                <div className="space-y-2">
                                    {poi.challenges.map((challenge: string) => (
                                        <div
                                            key={challenge}
                                            className="flex items-start gap-2.5 text-sm text-base-content/65"
                                        >
                                            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 text-orange-500 shrink-0" />
                                            <span>{challenge}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Nearby Essential Services */}
                        {nearbyServices.length > 0 && (() => {
                            // Compute filtered services
                            const activeCat = SERVICE_CATEGORIES.find(c => c.key === serviceFilter);
                            const typeFiltered = activeCat
                                ? nearbyServices.filter(s => activeCat.types.includes(s.type as NearbyServiceType))
                                : nearbyServices;
                            const filtered = serviceSearch.trim()
                                ? typeFiltered.filter(s => s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
                                : typeFiltered;

                            // Compute category counts (only categories with items)
                            const catsWithCounts = SERVICE_CATEGORIES
                                .map(cat => ({ ...cat, count: nearbyServices.filter(s => cat.types.includes(s.type as NearbyServiceType)).length }))
                                .filter(cat => cat.count > 0);

                            return (
                                <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={stagger(5)}
                                >
                                    <h2 className="text-xl font-bold font-display mb-5 flex items-center gap-2.5 text-base-content/90">
                                        <div className="p-2 bg-primary/10 rounded-xl">
                                            <Building2 className="w-5 h-5 text-primary" />
                                        </div>
                                        Nearby Essential Services
                                    </h2>

                                    {/* Filter chips */}
                                    <div className="flex flex-wrap items-center gap-2 mb-4">
                                        <button
                                            onClick={() => { setServiceFilter('all'); setServiceSearch(''); }}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all
                                                ${serviceFilter === 'all'
                                                    ? 'bg-primary text-white border-primary shadow-sm'
                                                    : 'bg-base-100 text-base-content/60 border-base-300/50 hover:bg-base-200/70 hover:text-base-content/80'
                                                }`}
                                        >
                                            All ({nearbyServices.length})
                                        </button>
                                        {catsWithCounts.map(cat => (
                                            <button
                                                key={cat.key}
                                                onClick={() => { setServiceFilter(cat.key); setServiceSearch(''); }}
                                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all
                                                    ${serviceFilter === cat.key
                                                        ? 'bg-primary text-white border-primary shadow-sm'
                                                        : 'bg-base-100 text-base-content/60 border-base-300/50 hover:bg-base-200/70 hover:text-base-content/80'
                                                    }`}
                                            >
                                                {cat.icon}
                                                {cat.label} ({cat.count})
                                            </button>
                                        ))}
                                    </div>

                                    {/* Search bar (shown when 6+ services) */}
                                    {nearbyServices.length >= 6 && (
                                        <div className="relative mb-4">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/30" />
                                            <input
                                                type="text"
                                                value={serviceSearch}
                                                onChange={(e) => setServiceSearch(e.target.value)}
                                                placeholder="Search services..."
                                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-base-300/50 bg-base-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                                            />
                                            {serviceSearch && (
                                                <button
                                                    onClick={() => setServiceSearch('')}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/30 hover:text-base-content/60"
                                                >
                                                    <ArrowLeft className="w-4 h-4 rotate-45" />
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    {/* Service cards */}
                                    {filtered.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {filtered.map((service, index) => (
                                                <div
                                                    key={`${service.type}-${index}`}
                                                    className="flex items-start gap-4 p-4 bg-base-200/40 border border-base-300/40 rounded-2xl hover:bg-base-200/70 transition-colors"
                                                >
                                                    <div className="p-2.5 bg-primary/10 rounded-xl shrink-0">
                                                        {SERVICE_ICON[service.type as NearbyServiceType]}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-bold text-sm truncate">{service.name}</p>
                                                        <p className="text-[11px] text-base-content/50 mt-0.5">{SERVICE_LABEL[service.type as NearbyServiceType]}</p>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-base-content/60">
                                                            {service.distance && (
                                                                <span className="flex items-center gap-1">
                                                                    <MapPin className="w-3 h-3" /> {service.distance}
                                                                </span>
                                                            )}
                                                            {service.phone && (
                                                                <a
                                                                    href={`tel:${service.phone}`}
                                                                    className="flex items-center gap-1 text-primary font-bold hover:underline"
                                                                >
                                                                    <Phone className="w-3 h-3" /> {service.phone}
                                                                </a>
                                                            )}
                                                            {service.lat && service.lng && (
                                                                <a
                                                                    href={`https://www.google.com/maps/dir/?api=1&destination=${service.lat},${service.lng}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-1 text-accent font-bold hover:underline"
                                                                >
                                                                    <Navigation className="w-3 h-3" /> Directions
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-sm text-base-content/40">
                                            No services found{serviceSearch ? ` for "${serviceSearch}"` : ' in this category'}
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })()}

                        {/* Nearby Shopping */}
                        {shoppingServices.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(5.6)}
                            >
                                <h2 className="text-xl font-bold font-display mb-5 flex items-center gap-2.5 text-base-content/90">
                                    <div className="p-2 bg-emerald-100 dark:bg-emerald-500/10 rounded-xl">
                                        <ShoppingBag className="w-5 h-5 text-emerald-600" />
                                    </div>
                                    Nearby Shopping
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {shoppingServices.map((service, index) => (
                                        <div
                                            key={`${service.type}-${index}`}
                                            className="flex items-start gap-4 p-4 bg-base-200/40 border border-base-300/40 rounded-2xl hover:bg-base-200/70 transition-colors"
                                        >
                                            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/10 rounded-xl shrink-0">
                                                {SERVICE_ICON[service.type as NearbyServiceType]}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-bold text-sm truncate">{service.name}</p>
                                                <p className="text-[11px] text-base-content/50 mt-0.5">{SERVICE_LABEL[service.type as NearbyServiceType]}</p>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-base-content/60">
                                                    {service.distance && (
                                                        <span className="flex items-center gap-1">
                                                            <MapPin className="w-3 h-3" /> {service.distance}
                                                        </span>
                                                    )}
                                                    {service.lat && service.lng && (
                                                        <a
                                                            href={`https://www.google.com/maps/dir/?api=1&destination=${service.lat},${service.lng}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-1 text-accent font-bold hover:underline"
                                                        >
                                                            <Navigation className="w-3 h-3" /> Directions
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Hotels */}
                        {hotels.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(6)}
                            >
                                <h2 className="text-xl font-bold font-display mb-5 flex items-center gap-2.5 text-base-content/90">
                                    <div className="p-2 bg-secondary/10 rounded-xl">
                                        <Hotel className="w-5 h-5 text-secondary" />
                                    </div>
                                    Where to Stay
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {hotels.map((hotel) => (
                                        <div key={hotel.name} className="group bg-base-200/40 border border-base-300/40 rounded-2xl overflow-hidden hover:bg-base-200/70 transition-colors">
                                            <div className="relative h-32 overflow-hidden">
                                                <ImageWithFallback
                                                    src={hotel.image}
                                                    alt={hotel.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-lg text-xs font-bold flex items-center gap-1">
                                                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {hotel.rating}
                                                </div>
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); openChat(`Tell me about ${hotel.name} hotel near ${poi.title}. Is it good? What are the amenities?`); }}
                                                        className="flex items-center gap-1.5 bg-white/95 text-primary font-bold text-xs px-3 py-1.5 rounded-full shadow-lg"
                                                    >
                                                        <Sparkles className="w-3 h-3" /> Ask AI
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="p-4">
                                                <h4 className="font-bold text-sm">{hotel.name}</h4>
                                                <p className="text-emerald-600 font-semibold text-xs mt-1">{hotel.price}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Restaurants */}
                        {restaurants.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={stagger(7)}
                            >
                                <h2 className="text-xl font-bold font-display mb-5 flex items-center gap-2.5 text-base-content/90">
                                    <div className="p-2 bg-orange-100 dark:bg-orange-500/10 rounded-xl">
                                        <UtensilsCrossed className="w-5 h-5 text-orange-500" />
                                    </div>
                                    Nearby Restaurants
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {restaurants.map((rest) => (
                                        <div
                                            key={rest.name}
                                            className="group flex items-center gap-4 p-4 bg-base-200/40 border border-base-300/40 rounded-2xl hover:bg-base-200/70 transition-colors"
                                        >
                                            <div className="p-2.5 bg-orange-100 dark:bg-orange-500/10 rounded-xl">
                                                <UtensilsCrossed className="w-5 h-5 text-orange-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm truncate">{rest.name}</p>
                                                <p className="text-xs text-base-content/50">{rest.cuisine}</p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                                                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                                    {rest.rating}
                                                </span>
                                                <button
                                                    onClick={() => openChat(`Tell me about ${rest.name} restaurant near ${poi.title}. What should I order?`)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-primary/10 text-primary font-bold text-[10px] px-2 py-1 rounded-full"
                                                >
                                                    <Sparkles className="w-3 h-3" /> Ask AI
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* ── RIGHT COLUMN: Sidebar ── */}
                    <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">

                        <AdminQuickActions poiId={poiId!} poiTitle={poi?.title || ''} status={poi?.status} onRefresh={refetchPoi} />

                        {/* Quick Info Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(1)}
                            className="bg-base-100 border border-base-200/80 p-6 rounded-2xl shadow-sm"
                        >
                            <h3 className="font-bold text-xs uppercase tracking-widest text-base-content/50 mb-4">Quick Info</h3>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-base-content/60">Duration</dt>
                                    <dd className="font-bold">{poi.duration}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-base-content/60">Best Time</dt>
                                    <dd className="font-bold">{poi.bestTime}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-base-content/60">Price</dt>
                                    <dd className="font-bold text-emerald-600">{poi.price}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-base-content/60">Rating</dt>
                                    <dd className="font-bold flex items-center gap-1">
                                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {poi.rating}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-base-content/60">Region</dt>
                                    <dd className="font-bold">{poi.region}</dd>
                                </div>
                            </dl>

                            {/* CTA Buttons */}
                            <div className="mt-6 space-y-3 pt-4 border-t border-base-200/80">
                                <button
                                    onClick={() => openChat(`I want to plan a trip to ${poi.title}. Help me create a full day itinerary including nearby attractions.`)}
                                    className="btn btn-primary w-full gap-2 rounded-xl"
                                >
                                    <Sparkles className="w-4 h-4" /> Plan Trip with AI
                                </button>
                                <button
                                    onClick={() => void handleAddToCart()}
                                    className={`btn w-full gap-2 rounded-xl ${isInAnyTrip ? 'btn-success text-white hover:btn-success border-success' : 'btn-outline'}`}
                                    disabled={isCartActionLoading}
                                >
                                    {isCartActionLoading ? (
                                        <><span className="loading loading-spinner loading-xs" /> Updating...</>
                                    ) : isInAnyTrip ? (
                                        <><Check className="w-4 h-4" /> Already Added</>
                                    ) : (
                                        <><ShoppingBag className="w-4 h-4" /> Add</>
                                    )}
                                </button>
                            </div>
                        </motion.div>

                        {/* Tags Cloud */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(2)}
                            className="bg-base-100 border border-base-200/80 p-6 rounded-2xl shadow-sm"
                        >
                            <h3 className="font-bold text-xs uppercase tracking-widest text-base-content/50 mb-4">Tags</h3>
                            <div className="flex flex-wrap gap-2">
                                {poi.tags.map((tag: string) => (
                                    <span
                                        key={tag}
                                        className="text-xs font-bold text-primary/70 bg-primary/8 border border-primary/12 px-3 py-1.5 rounded-lg hover:bg-primary/15 hover:text-primary hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </motion.div>

                        {/* Explore More */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(3)}
                            className="bg-base-100 border border-base-200/80 p-6 rounded-2xl shadow-sm"
                        >
                            <h3 className="font-bold text-xs uppercase tracking-widest text-base-content/50 mb-4">Explore More</h3>
                            <button
                                onClick={() => router.push('/explore')}
                                className="w-full btn btn-outline btn-primary rounded-xl text-sm"
                            >
                                ← Back to All Destinations
                            </button>
                        </motion.div>
                    </div>
                </div>
            </section>

            <div className="hidden md:block">
                <Footer />
            </div>
            {isMobileView && <MobileBottomNav />}
            <Chatbot currentPage="explore" />
            <AddToTripModal
                isOpen={isAddModalOpen}
                onClose={handleModalClose}
                poi={poi}
            />

            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg border ${toast.type === 'success'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-base-100 text-base-content border-base-300'
                        }`}>
                        {toast.type === 'success' ? (
                            <Check className="w-5 h-5 shrink-0" />
                        ) : (
                            <Info className="w-5 h-5 shrink-0" />
                        )}
                        <p className="text-sm font-medium">{toast.message}</p>
                        <button
                            onClick={() => setToast(null)}
                            className={`text-xs font-bold ml-2 shrink-0 ${toast.type === 'success' ? 'text-white/70 hover:text-white' : 'text-base-content/50 hover:text-base-content'
                                }`}
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            )}

            {/* Fullscreen Image Lightbox */}
            {isLightboxOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center"
                    onClick={() => setIsLightboxOpen(false)}
                >
                    <button
                        onClick={() => setIsLightboxOpen(false)}
                        className="absolute top-6 right-6 z-10 flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
                    >
                        <X className="w-5 h-5" />
                        Close
                    </button>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="w-full h-full p-4 md:p-10 flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ImageWithFallback
                            src={poi.image}
                            alt={poi.title}
                            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                        />
                    </motion.div>
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 text-sm font-medium">
                        Click anywhere or press Close to exit
                    </div>
                </motion.div>
            )}
        </div>
    );
}
