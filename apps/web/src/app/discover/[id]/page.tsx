"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowLeft, MapPin, Calendar, Clock, Star, Flame,
    Sparkles, Info, ChevronRight, Heart, Share2
} from 'lucide-react';
import { Header, Footer, Chatbot } from '../../../components/layout/Navigation';
import { ImageWithFallback } from '../../../components/common/ImageWithFallback';
import { DiscoverContentItem, getDiscoverItem } from '../../../services/discover.service';

const SPICE_COLORS: Record<string, string> = {
    'Mild': 'text-green-500',
    'Medium': 'text-yellow-500',
    'Medium-Hot': 'text-orange-500',
    'Hot': 'text-red-500',
    'Varies': 'text-purple-500',
    'None': 'text-base-content/40',
};

const CATEGORY_LABEL: Record<string, string> = {
    experience: 'Experiences',
    culture: 'Culture & Heritage',
    cuisine: 'Cuisine',
    event: 'Events & Festivals',
};

const PRICE_INDICATOR: Record<string, string> = {
    LOW: '$',
    MEDIUM: '$$',
    HIGH: '$$$',
};

const PLACE_TYPE_ICON: Record<string, React.ReactNode> = {
    landmark: <Landmark className="w-4 h-4 text-primary" />,
    religious: <Sparkles className="w-4 h-4 text-secondary" />,
    service: <NavIcon className="w-4 h-4 text-accent" />,
    market: <ShoppingBag className="w-4 h-4 text-secondary" />,
};

const stagger = (i: number) => ({ delay: 0.1 + i * 0.05 });

// ── Component ─────────────────────────────────────────────────────────────────

export default function DiscoverDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [item, setItem] = useState<DiscoverContentItem | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const data = await getDiscoverItem(params.id);
                if (active) setItem(data);
            } catch {
                if (active) setItem(null);
            } finally {
                if (active) setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
        };
    }, [params.id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                <Header />
                <div className="flex min-h-[60vh] items-center justify-center">
                    <span className="loading loading-spinner loading-lg text-primary" />
                </div>
                <Footer />
            </div>
        );
    }

    const itemCategory = item?.category;
    const itemIdStable = item?.id;
    useEffect(() => {
        if (!itemIdStable || !itemCategory || authLoading) return;
        const fetchRelated = async () => {
            try {
                const allItems = isAdmin
                    ? await getAdminDiscoverContent(itemCategory)
                    : await getDiscoverContent(itemCategory);
                setRelatedItems(allItems.filter((i: any) => i.id !== itemIdStable).slice(0, 3));
            } catch {
                const mockRelated = DISCOVER_CONTENT
                    .filter((c: any) => c.category === itemCategory && c.id !== itemIdStable)
                    .slice(0, 3);
                setRelatedItems(mockRelated as DiscoverItem[]);
            }
        };
        fetchRelated();
    }, [authLoading, itemIdStable, itemCategory, isAdmin]);

    const handleRefresh = useCallback(async () => {
        if (!itemId || authLoading) return;
        try {
            const data = isAdmin
                ? await getAdminDiscoverItem(itemId, { forceRefresh: true })
                : await getDiscoverItem(itemId, { forceRefresh: true });
            setItem(data);
        } catch { /* silent */ }
    }, [authLoading, itemId, isAdmin]);

    const handleShare = async () => {
        try {
            const isCuisine = item?.category === 'cuisine';
            const locationText = (!isCuisine && item?.district) ? ` in ${item.district}` : '';
            
            // Interactive greeting format
            const greeting = `Hey! I found this amazing place in Sri Lanka: ${item?.title}${locationText} 🇱🇰✨`;
            const description = item?.shortDescription || item?.longDescription || '';
            const shareText = `${greeting}\n\n${description}\n\nCheck it out here: `;

            if (navigator.share) {
                await navigator.share({
                    title: item?.title,
                    text: shareText,
                    url: window.location.href
                });
            } else {
                await navigator.clipboard.writeText(`${shareText}${window.location.href}`);
                // We could show a toast here, but for now we rely on the user pasting it
            }
        } catch { /* cancelled */ }
    };

    // ── Loading ────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                <Header />
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                    <p className="text-sm text-base-content/50">Loading content...</p>
                </div>
                <Footer />
            </div>
        );
    }

    // ── Not Found ─────────────────────────────────────────────────────────

    if (!item || error) {
        return (
            <div className="min-h-screen bg-base-100 font-sans text-base-content">
                <Header />
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <div className="w-16 h-16 bg-base-200 rounded-2xl flex items-center justify-center">
                        <MapPin className="w-7 h-7 text-base-content/30" />
                    </div>
                    <h1 className="text-2xl font-bold font-display">Not Found</h1>
                    <p className="text-sm text-base-content/50">This content could not be found.</p>
                    <button onClick={() => router.push("/discover")} className="btn btn-primary btn-sm rounded-full mt-2">
                        Back to Discover
                    </button>
                </div>
                <Footer />
            </div>
        );
    }

    // ── Data ──────────────────────────────────────────────────────────────

    const accent = CATEGORY_ACCENT[item.category] || CATEGORY_ACCENT.culture;
    const categoryLabel = CATEGORY_LABEL[item.category] || item.category;
    const stayTitle = item.category === "cuisine" ? "Where to Try It" : item.category === "experience" ? "Where to Stay" : "Related Places";
    const isCuisine = item.category === "cuisine";
    const recommendations = item.recommendations || item.stayRecommendations || [];
    const nearbyPlaces = item.nearbyPlaces || item.importantPlaces || [];
    const hasAdminSidebar = isAdmin && Boolean(itemId);
    const hasTransportDetails =
        !isCuisine && (
            (item.transportModes?.length ?? 0) > 0 ||
            (item.transportTips?.length ?? 0) > 0 ||
            Boolean(item.gettingThere?.trim())
        );
    const aboutTitle = item.category === "event"
        ? "About this Festival"
        : item.category === "cuisine"
            ? "About this Dish"
            : item.category === "culture"
                ? "About this Heritage Experience"
                : "About this Experience";
    const sectionTitleClass = "text-xl font-bold font-display mb-4 flex items-center gap-2.5 text-base-content/90";
    const panelClass = "rounded-[28px] border border-base-200/80 bg-base-100 shadow-[0_18px_44px_-30px_rgba(15,23,42,0.38)]";
    const softPanelClass = `${panelClass} p-6 md:p-7`;
    const chipClass = "inline-flex items-center gap-2 px-4 py-2.5 bg-base-200/60 rounded-xl text-sm font-semibold text-base-content/70 border border-base-300/50 hover:bg-base-200 transition-all duration-200";

    // Build map markers: for cuisine, add each restaurant that has coordinates
    const mapMarkers: { lat: number; lng: number; name: string }[] = [];
    if (recommendations.length > 0) {
        for (const rec of recommendations) {
            if (rec.lat && rec.lng) {
                mapMarkers.push({ lat: rec.lat, lng: rec.lng, name: rec.name });
            }
        }
    }
    if (item.coordinates) {
        mapMarkers.push({ lat: item.coordinates.lat, lng: item.coordinates.lng, name: item.title });
    }

    // ── Render ─────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-base-100 font-sans text-base-content">
            <Header />

            {/* ═══ HERO BANNER ═══ */}
            <section className="relative h-[50vh] md:h-[70vh] overflow-hidden cursor-pointer" onClick={() => setIsLightboxOpen(true)}>
                <motion.div
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </motion.div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
                <div
                    className="absolute bottom-0 left-0 right-0 h-[45%] backdrop-blur-[2px]"
                    style={{
                        maskImage: "linear-gradient(to top, black 40%, transparent 100%)",
                        WebkitMaskImage: "linear-gradient(to top, black 40%, transparent 100%)",
                    }}
                />

                {/* Top bar */}
                <div className="absolute top-24 left-0 right-0 z-10 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={(e) => { e.stopPropagation(); router.push("/discover"); }}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200 group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                        Back
                    </motion.button>
                    <div className="flex items-center gap-2">
                        {isAdmin && (
                            <AdminDiscoverActions itemId={itemId!} itemTitle={item.title} onRefresh={handleRefresh} variant="detail" />
                        )}
                        <motion.button
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
                        >
                            <Expand className="w-4 h-4" />
                            <span className="hidden sm:inline">View</span>
                        </motion.button>
                        <motion.button
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            onClick={(e) => { e.stopPropagation(); handleShare(); }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
                        >
                            <Share2 className="w-4 h-4" />
                            <span className="hidden sm:inline">Share</span>
                        </motion.button>
                    </div>
                </div>

                {/* Title overlay */}
                <div className="absolute bottom-0 left-0 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 pb-6 md:pb-10">
                        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className={`inline-block px-3 py-1 ${accent} text-white text-[10px] font-bold uppercase tracking-wider rounded-full`}>
                                    {item.category}
                                </span>
                                {item.location && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md text-white text-[10px] font-bold rounded-full border border-white/20">
                                        <MapPin className="w-3 h-3" /> {item.location}
                                    </span>
                                )}
                                {item.rating && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/15 backdrop-blur-md text-white text-[10px] font-bold rounded-full border border-white/20">
                                        <Star className="w-3 h-3 fill-white text-white" /> {item.rating}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-white mb-2 drop-shadow-xl leading-tight max-w-3xl">
                                {item.title}
                            </h1>
                            {item.subtitle && (
                                <p className="text-sm md:text-lg text-white/80 font-medium drop-shadow-md max-w-2xl">
                                    {item.subtitle}
                                </p>
                            )}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ═══ BREADCRUMB ═══ */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 pt-5 pb-2">
                <nav className="flex items-center gap-1.5 text-sm text-base-content/45">
                    <Link href="/discover" className="hover:text-primary transition-colors font-medium">Discover</Link>
                    <ChevronRight className="w-3 h-3" />
                    <Link href={`/discover#${item.category === 'experience' ? 'experiences' : item.category === 'event' ? 'events' : item.category}`} className="hover:text-primary transition-colors font-medium">
                        {categoryLabel}
                    </Link>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-base-content/60 font-semibold truncate max-w-[200px]">{item.title}</span>
                </nav>
            </div>

            {/* ═══ CONTENT BODY ═══ */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10">
                <div className="space-y-10 md:space-y-12">
                    <div className={hasAdminSidebar ? "lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8" : ""}>
                        <div className="space-y-10">
                            {/* Quick Info Bar -- matches PoiCard meta style */}
                            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={stagger(0)} className="flex flex-wrap gap-3">
                                {item.duration && (
                                    <span className={chipClass}>
                                        <Clock className="w-4 h-4 text-primary" /> {item.duration}
                                    </span>
                                )}
                                {item.bestTime && (
                                    <span className={chipClass}>
                                        <Calendar className="w-4 h-4 text-secondary" /> {item.bestTime}
                                    </span>
                                )}
                                {item.spiceLevel && (
                                    <span className={chipClass}>
                                        <Flame className="w-4 h-4 text-secondary" /> {item.spiceLevel}
                                    </span>
                                )}
                                {item.date && (
                                    <span className={chipClass}>
                                        <Calendar className="w-4 h-4 text-primary" /> {item.date}
                                    </span>
                                )}
                                {item.price && (
                                    <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary/10 rounded-xl text-sm font-semibold text-primary border border-primary/15">
                                        <DollarSign className="w-4 h-4" /> {item.price}
                                    </span>
                                )}
                                {item.region && (
                                    <span className={chipClass}>
                                        <NavIcon className="w-4 h-4 text-primary" /> {item.region}
                                    </span>
                                )}
                            </motion.div>

                            {/* About */}
                            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={stagger(1)} className="max-w-4xl">
                                <h2 className={sectionTitleClass}>
                                    <div className="p-2 bg-primary/10 rounded-xl">
                                        <Info className="w-5 h-5 text-primary" />
                                    </div>
                                    {aboutTitle}
                                </h2>
                                <p className="text-lg leading-8 text-base-content/78 mb-4">{item.shortDescription}</p>
                                {item.longDescription && (
                                    <>
                                        <p className={`leading-8 text-base text-base-content/66 whitespace-pre-line ${!showFullDesc ? "line-clamp-5" : ""}`}>
                                            {item.longDescription}
                                        </p>
                                        {item.longDescription.length > 300 && (
                                            <button onClick={() => setShowFullDesc(!showFullDesc)} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors">
                                                {showFullDesc ? "Show less" : "Read more..."}
                                                {!showFullDesc && <ArrowRight className="w-3.5 h-3.5" />}
                                            </button>
                                        )}
                                    </>
                                )}
                            </motion.div>
                        </div>

                        {hasAdminSidebar && (
                            <div className="mt-6 lg:mt-0 lg:sticky lg:top-28 lg:self-start">
                                <AdminDiscoverQuickActions
                                    itemId={itemId!}
                                    itemTitle={item.title}
                                    status={item.status as 'DRAFT' | 'PUBLISHED' | undefined}
                                    onRefresh={handleRefresh}
                                />
                            </div>
                        )}
                    </div>

                    </div>

                    {/* Location Map -- shows for all categories when markers exist */}
                    {mapMarkers.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={stagger(7)}>
                            <h2 className={sectionTitleClass}>
                                <div className="p-2 bg-base-200 rounded-xl">
                                    <NavIcon className="w-5 h-5 text-primary" />
                                </div>
                                {isCuisine ? "Where to Find It" : "Location"}
                            </h2>
                            <div className={`${panelClass} overflow-hidden`}>
                                <DetailMap markers={mapMarkers} />
                                <div className="p-4 md:p-5 border-t border-base-200/80 flex items-center justify-between">
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${mapMarkers[0].lat},${mapMarkers[0].lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors"
                                    >
                                        <NavIcon className="w-4 h-4" /> Open in Google Maps
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    {isCuisine && mapMarkers.length > 1 && (
                                        <span className="text-xs font-medium text-base-content/45">
                                            {mapMarkers.length} locations shown
                                        </span>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Tags -- matches PoiCard tag style */}
                    {item.tags && item.tags.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={stagger(8)}>
                            <div className="flex flex-wrap gap-2">
                                {item.tags.map((tag: string) => (
                                    <span key={tag} className="text-xs font-bold text-primary/70 bg-primary/5 border border-primary/10 px-2.5 py-1 rounded-lg cursor-default">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    )}


                        {/* Quick Actions / Related */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={stagger(3)}
                            className="bg-base-100 border border-base-200/80 p-6 rounded-2xl shadow-sm"
                        >
                            <h3 className="font-bold text-xs uppercase tracking-widest text-base-content/50 mb-4">Explore More</h3>
                            <button
                                onClick={() => router.push('/discover')}
                                className="w-full btn btn-outline btn-primary rounded-xl text-sm"
                            >
                                ← Back to All Discoveries
                            </button>
                        </motion.div>
                    )}

                    {/* Back */}
                    <div className="pt-2 pb-4">
                        <button onClick={() => router.push("/discover")} className="btn btn-outline btn-primary btn-sm rounded-xl text-sm">
                            Back to All Discoveries
                        </button>
                    </div>
                </div>
            </section>

            <Footer />
            <Chatbot currentPage="discover" />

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
                        <X className="w-5 h-5" /> Close
                    </button>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="w-full h-full p-4 md:p-10 flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ImageWithFallback src={item.image} alt={item.title} className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl" />
                    </motion.div>
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-xs font-medium">
                        Click anywhere or press Close to exit
                    </div>
                </motion.div>
            )}
        </div>
    );
}
