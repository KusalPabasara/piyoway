'use client';
import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, MapPin, Calendar, ShieldCheck, Sun, CloudRain, Clock, Umbrella, Landmark, Utensils, Leaf, TreePine, Compass } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Footer } from '../layout/Navigation';
import { HERO_SLIDES, SEASONAL_HIGHLIGHTS } from '../../data/home';
import { CULTURE_ITEMS } from '../../data/culture';
import { CATEGORIES } from '../../data/categories';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { StatsBanner } from './StatsBanner';
import { SeasonalBanner } from './SeasonalBanner';
import { useAuth } from '../../context/AuthContext';
import { DiscoverContentItem, getDiscoverItems } from '../../services/discover.service';
import { fetchWeather, type WeatherData } from '../../services/weather.service';

type CultureHighlight = {
    id: string;
    slug: string;
    name: string;
    location: string;
    image: string;
    description: string;
};

// Lazy-load below-fold components
const DiscoverRegions = dynamic(() => import('./DiscoverRegions').then(m => ({ default: m.DiscoverRegions })), { ssr: false });
const CulturalEvents = dynamic(() => import('./CulturalEvents').then(m => ({ default: m.CulturalEvents })), { ssr: false });
const UniqueExperiences = dynamic(() => import('./UniqueExperiences').then(m => ({ default: m.UniqueExperiences })), { ssr: false });
const CuisineShowcase = dynamic(() => import('./CuisineShowcase').then(m => ({ default: m.CuisineShowcase })), { ssr: false });
const MicroStory = dynamic(() => import('./MicroStory').then(m => ({ default: m.MicroStory })), { ssr: false });
const HumanConnection = dynamic(() => import('./HumanConnection').then(m => ({ default: m.HumanConnection })), { ssr: false });

// Isolated clock component — only this re-renders every second, not the entire page
const LiveClock = memo(function LiveClock() {
    const [time, setTime] = useState<Date | null>(null);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (date: Date | null) => {
        if (!date) return 'Loading...';
        return date.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    const formatDate = (date: Date | null) => {
        if (!date) return 'Loading...';
        return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <>
            <div className="flex items-center gap-3 px-2">
                <Clock className="text-white/70 w-7 h-7 shrink-0" />
                <div className="min-w-0">
                    <p className="text-[9px] text-white/50 uppercase font-bold tracking-widest">Local Time</p>
                    <p className="text-xs font-bold text-white truncate tabular-nums">{formatTime(time)}</p>
                </div>
            </div>
            <div className="flex items-center gap-3 px-2">
                <Calendar className="text-white/70 w-7 h-7 shrink-0" />
                <div className="min-w-0">
                    <p className="text-[9px] text-white/50 uppercase font-bold tracking-widest">Date</p>
                    <p className="text-xs font-bold text-white truncate">{formatDate(time)}</p>
                </div>
            </div>
        </>
    );
});


const categoryIcons: Record<string, React.ReactNode> = {
    'Beaches': <Umbrella className="w-8 h-8" />,
    'Heritage & Culture': <Landmark className="w-8 h-8" />,
    'Nature & Wildlife': <TreePine className="w-8 h-8" />,
    'Experiences': <Compass className="w-8 h-8" />,
};

type HeroWithBackgroundProps = {
    heroWeather: WeatherData | null;
};

// Isolated hero + fixed background — manages its own carousel / scroll state
// so that state changes here never re-render the content sections below.
const HeroWithBackground = memo(function HeroWithBackground({ heroWeather }: HeroWithBackgroundProps) {
    const router = useRouter();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [scrolledPastHero, setScrolledPastHero] = useState(false);
    const sliderRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startCarousel = useCallback(() => {
        if (sliderRef.current) return;
        sliderRef.current = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
        }, 6000);
    }, []);

    const stopCarousel = useCallback(() => {
        if (sliderRef.current) {
            clearInterval(sliderRef.current);
            sliderRef.current = null;
        }
    }, []);

    useEffect(() => {
        startCarousel();

        let rafId: number | null = null;
        let lastScrollState = false;
        const onScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                const past = window.scrollY > window.innerHeight * 0.6;
                if (past !== lastScrollState) {
                    lastScrollState = past;
                    setScrolledPastHero(past);
                    if (past) stopCarousel(); else startCarousel();
                }
                rafId = null;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            stopCarousel();
            window.removeEventListener('scroll', onScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [startCarousel, stopCarousel]);

    const slide = HERO_SLIDES[currentSlide];
    const heroIsRainy = (heroWeather?.current.conditionText || '').toLowerCase().includes('rain');

    return (
        <>
            {/* ═══════════════════ FIXED BACKGROUND (carousel images — blurs when scrolled) ═══════════════════ */}
            <div className="fixed inset-0 z-0 w-full h-screen overflow-hidden">
                <div
                    className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
                    style={{
                        transform: scrolledPastHero ? 'scale(1.08)' : 'scale(1)',
                    }}
                >
                    <AnimatePresence>
                        <motion.div
                            key={slide.id}
                            initial={{ opacity: 0, scale: 1.15 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05, position: 'absolute' }}
                            transition={{ duration: 1.8, ease: 'easeOut' }}
                            className="absolute inset-0"
                        >
                            <ImageWithFallback
                                src={slide.image}
                                alt={slide.alt}
                                className="w-full h-full object-cover"
                                priority={currentSlide === 0}
                                sizes="100vw"
                                quality={85}
                            />
                        </motion.div>
                    </AnimatePresence>
                </div>
                {/* Gradient overlays */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                {/* Darken overlay when scrolled past hero (replaces expensive CSS filter blur) */}
                <div
                    className="absolute inset-0 bg-black/50 transition-opacity duration-700"
                    style={{ opacity: scrolledPastHero ? 1 : 0 }}
                />
            </div>

            {/* ═══════════════════ HERO CONTENT (scrolls away, original design) ═══════════════════ */}
            <section className="relative z-10 h-screen flex items-center">
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-20">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-2xl text-white"
                    >
                        {/* Award badge */}
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-secondary px-4 py-1.5 rounded-xl text-xs font-bold mb-6 uppercase tracking-wider">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
                            </span>
                            The Wonder of Asia
                        </div>

                        {/* Dynamic headline per slide */}
                        <div className="relative">
                            <AnimatePresence>
                                <motion.div
                                    key={slide.id + '-text'}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, position: 'absolute', top: 0, left: 0, width: '100%' }}
                                    transition={{ duration: 1.0, ease: "easeInOut" }}
                                >
                                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-4 leading-[1.08] tracking-tight drop-shadow-lg font-display">
                                        {slide.title}
                                    </h1>
                                    <p className="text-lg md:text-xl text-white/85 mb-8 leading-relaxed max-w-xl drop-shadow-md">
                                        {slide.subtitle}
                                    </p>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <button
                                onClick={() => router.push(slide.ctaLink)}
                                className="landing-cta-btn bg-secondary text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-secondary/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 btn-glow-secondary"
                            >
                                {slide.cta}
                                <ArrowRight className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => router.push('/explore')}
                                className="hero-secondary-btn bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                Explore Sri Lanka
                            </button>
                        </div>

                        {/* Slide indicators */}
                        <div className="flex gap-2 mt-12">
                            {HERO_SLIDES.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentSlide(idx)}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-10 bg-secondary' : 'w-2.5 bg-white/40 hover:bg-white/60'}`}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Floating Info Bar */}
                <div className="absolute bottom-6 left-0 right-0 px-4 z-20">
                    <div className="hero-float-card max-w-5xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl px-4 py-3 sm:px-6 sm:py-4 grid grid-cols-2 md:grid-cols-4 gap-3 md:divide-x divide-white/15">
                        <div className="flex items-center gap-3 px-2">
                            <MapPin className="text-white/70 w-7 h-7 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-[9px] text-white/50 uppercase font-bold tracking-widest">Location</p>
                                <p className="text-xs font-bold text-white truncate">Colombo, Sri Lanka</p>
                            </div>
                        </div>
                        <LiveClock />
                        <div className="flex items-center gap-3 px-2">
                            {heroIsRainy ? (
                                <CloudRain className="text-primary w-7 h-7 shrink-0" />
                            ) : (
                                <Sun className="text-secondary w-7 h-7 shrink-0" />
                            )}
                            <div className="min-w-0">
                                <p className="text-[9px] text-white/50 uppercase font-bold tracking-widest">Weather</p>
                                <div className="flex items-center gap-1.5">
                                    <p className="text-xs font-bold text-white">{heroWeather ? `${Math.round(heroWeather.current.tempC)}°C` : '--'}</p>
                                    <span className="text-[9px] font-bold text-secondary uppercase">{heroWeather?.current.conditionText ?? 'Live data unavailable'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
});

const toDiscoverSlug = (value: string) =>
    String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const FALLBACK_CULTURE: CultureHighlight[] = CULTURE_ITEMS.slice(0, 3).map((item) => ({
    id: item.id,
    slug: toDiscoverSlug(item.title || item.id),
    name: item.title,
    location: item.location || item.region || item.district || '',
    image: item.image,
    description: item.shortDescription,
}));

export const LandingPage = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    const [cultureHighlights, setCultureHighlights] = useState<CultureHighlight[]>(FALLBACK_CULTURE);
    const [galleWeather, setGalleWeather] = useState<WeatherData | null>(null);
    const [kandyWeather, setKandyWeather] = useState<WeatherData | null>(null);

    useEffect(() => {
        let active = true;
        getDiscoverItems('CULTURE', true)
            .then((res) => {
                const items: DiscoverContentItem[] = res?.items || [];
                if (active && items.length > 0) {
                    setCultureHighlights(items.slice(0, 3).map((item) => ({
                        id: item.id,
                        slug: item.slug,
                        name: item.title,
                        location: item.location || item.region || item.district || '',
                        image: item.image,
                        description: item.shortDescription,
                    })));
                }
            })
            .catch(() => { /* keep fallback */ });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;

        const loadHomeWeather = async () => {
            try {
                const [galleData, kandyData] = await Promise.all([
                    fetchWeather(6.0535, 80.2210, 1),
                    fetchWeather(7.2906, 80.6337, 1),
                ]);

                if (!active) return;
                setGalleWeather(galleData);
                setKandyWeather(kandyData);
            } catch {
                // Keep static fallback values when API is unavailable.
            }
        };

        void loadHomeWeather();

        return () => {
            active = false;
        };
    }, []);

    const galleIsRainy = (galleWeather?.current.conditionText || '').toLowerCase().includes('rain');
    const kandyIsRainy = (kandyWeather?.current.conditionText || '').toLowerCase().includes('rain');

    return (
        <div className="min-h-screen">
            <HeroWithBackground heroWeather={galleWeather} />

            {/* ═══════════════════ ALL CONTENT (scrolls over the fixed blurred bg) ═══════════════════ */}
            <div className="relative z-10">
                {/* Glass sections — transparent bg, blurred image shows through */}
                <div className="section-glass-bg">
                    {isAdmin && (
                        <section className="px-4 pt-8">
                            <div className="mx-auto max-w-7xl">
                                <Link
                                    href="/admin"
                                    className="flex items-center justify-between rounded-[2rem] border border-white/15 bg-white/10 px-6 py-5 text-white backdrop-blur-xl shadow-lg"
                                >
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">Admin Console</p>
                                        <h2 className="mt-1 text-2xl font-display font-bold tracking-tight">Jump between the website and KPI dashboard</h2>
                                    </div>
                                    <ArrowRight className="h-6 w-6 shrink-0" />
                                </Link>
                            </div>
                        </section>
                    )}
                    <StatsBanner />
                    <SeasonalBanner />
                    <MicroStory />

                    {/* ═══════════════════ DISCOVER REGIONS ═══════════════════ */}
                    <DiscoverRegions />

                    {/* ═══════════════════ CULTURAL HIGHLIGHTS ═══════════════════ */}
                    <section className="py-24 px-4">
                        <div className="max-w-7xl mx-auto">
                            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                                <div>
                                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Culture & Heritage</p>
                                    <h2 className="text-3xl md:text-4xl font-bold text-white font-display">Cultural Highlights</h2>
                                    <p className="text-white/60 mt-2 max-w-lg">
                                        Living traditions, heritage walks, and artisan stories that reveal the island&apos;s cultural character.
                                    </p>
                                </div>
                                <Link href="/discover#culture" className="inline-flex items-center gap-2 text-secondary font-bold hover:text-white transition-colors group">
                                    Browse all culture
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {cultureHighlights.slice(0, 3).map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1, duration: 0.5 }}
                                    >
                                        <Link href={`/discover/${item.slug}`} className="night-image-card group relative block h-[420px] rounded-xl overflow-hidden shadow-card hover:shadow-float transition-shadow duration-300">
                                            <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                            {/* Fading Transparent Glass Overlay */}
                                            <div className="night-image-overlay absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                                maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)',
                                                WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 100%)'
                                            }} />

                                            <div className="night-image-info absolute bottom-0 left-0 right-0 p-7 text-white z-10">
                                                <div className="night-image-subtitle flex items-center gap-2 text-secondary font-bold text-xs uppercase tracking-widest mb-3">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    {item.location}
                                                </div>
                                                <h3 className="night-image-title text-2xl font-bold mb-2 font-display">{item.name}</h3>
                                                <p className="night-image-subtitle text-sm text-white/75 leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all duration-300">{item.description}</p>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ═══════════════════ CULTURAL EVENTS ═══════════════════ */}
                    <CulturalEvents />

                    {/* ═══════════════════ UNIQUE EXPERIENCES ═══════════════════ */}
                    <UniqueExperiences />

                    {/* ═══════════════════ CUISINE ═══════════════════ */}
                    <CuisineShowcase />

                    {/* ═══════════════════ HUMAN CONNECTION (NEW) ═══════════════════ */}
                    <HumanConnection />

                    {/* ═══════════════════ SEASONAL HIGHLIGHTS ═══════════════════ */}
                    <section className="py-24 px-4">
                        <div className="max-w-7xl mx-auto">
                            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                                <div>
                                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">When to Go</p>
                                    <h2 className="text-3xl md:text-4xl font-bold text-white font-display">Seasonal Highlights</h2>
                                    <p className="text-white/60 mt-2 max-w-lg">
                                        Plan your visit around Sri Lanka&apos;s unique weather patterns and unmissable natural events.
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {SEASONAL_HIGHLIGHTS.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.08, duration: 0.4 }}
                                        className="night-image-card group relative block h-[380px] rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-300"
                                    >
                                        {/* Image container */}
                                        <ImageWithFallback
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            placeholder="empty"
                                        />

                                        {/* Fading Transparent Glass Overlay */}
                                        <div className="night-image-overlay absolute inset-0 bg-black/40 backdrop-blur-md z-[1] pointer-events-none" style={{
                                            maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)',
                                            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)'
                                        }} />

                                        {/* Months Badge */}
                                        <div className="night-image-chip absolute top-4 left-4 bg-black/30 backdrop-blur-md border border-white/20 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-md z-10">
                                            {item.months}
                                        </div>

                                        {/* Content inside Frosted Glass */}
                                        <div className="night-image-info absolute bottom-0 left-0 right-0 p-5 z-10 text-white flex flex-col">
                                            <h3 className="night-image-title text-xl font-bold mb-1.5 font-display line-clamp-1">
                                                {item.name}
                                            </h3>
                                            <p className="night-image-subtitle text-xs text-white/80 leading-relaxed line-clamp-3">
                                                {item.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ═══════════════════ CATEGORIES QUICK LINKS ═══════════════════ */}
                    <section className="py-24 px-4">
                        <div className="max-w-7xl mx-auto">
                            <div className="text-center mb-12">
                                <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Browse by</p>
                                <h2 className="text-3xl md:text-4xl font-bold text-white font-display">Explore Categories</h2>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                {CATEGORIES.map((cat, index) => (
                                    <motion.div
                                        key={cat.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1, duration: 0.4 }}
                                    >
                                        <Link
                                            href={`/explore?category=${cat.id}`}
                                            className="landing-card-surface flex flex-col items-center text-center p-8 bg-white rounded-xl shadow-soft hover:shadow-card border border-base-200/50 hover:border-primary/30 transition-[box-shadow,border-color] duration-200 group card-hover-lift"
                                        >
                                            <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary transition-colors duration-300">
                                                <div className="text-primary group-hover:text-white transition-colors duration-300">
                                                    {categoryIcons[cat.name] || <Umbrella className="w-8 h-8" />}
                                                </div>
                                            </div>
                                            <h3 className="font-bold mb-2 text-lg text-base-content font-display">{cat.name}</h3>
                                            <p className="text-xs text-base-content/60 uppercase tracking-wider font-semibold">Explore {cat.name.toLowerCase()}</p>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ═══════════════════ WEATHER & SAFETY ═══════════════════ */}
                    <section className="py-24 px-4">
                        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                            <div className="space-y-8">
                                <div>
                                    <p className="text-secondary font-semibold text-sm uppercase tracking-widest mb-2">Stay Informed</p>
                                    <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white font-display">Real-time Weather & Safety</h2>
                                    <p className="text-white/60 mb-8 max-w-md">Get live updates on ocean conditions, rainfall, and travel advisories across the island.</p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="landing-card-surface bg-white p-6 rounded-xl shadow-soft border border-base-200/50 hover:shadow-card transition-shadow duration-200">
                                            <div className="flex justify-between items-center mb-4">
                                                {galleIsRainy ? (
                                                    <CloudRain className="text-primary w-8 h-8" />
                                                ) : (
                                                    <Sun className="text-secondary w-8 h-8" />
                                                )}
                                                <span className="text-2xl font-bold text-base-content">{galleWeather ? `${Math.round(galleWeather.current.tempC)}°C` : '--'}</span>
                                            </div>
                                            <p className="font-bold text-base-content">Galle, SL</p>
                                            <p className="text-xs text-base-content/60 mt-1">{galleWeather?.current.conditionText ?? 'Live data unavailable'}</p>
                                        </div>
                                        <div className="landing-card-surface bg-white p-6 rounded-xl shadow-sm border border-base-200">
                                            <div className="flex justify-between items-center mb-4">
                                                {kandyIsRainy ? (
                                                    <CloudRain className="text-primary w-8 h-8" />
                                                ) : (
                                                    <Sun className="text-secondary w-8 h-8" />
                                                )}
                                                <span className="text-2xl font-bold text-base-content">{kandyWeather ? `${Math.round(kandyWeather.current.tempC)}°C` : '--'}</span>
                                            </div>
                                            <p className="font-bold text-base-content">Kandy, SL</p>
                                            <p className="text-xs text-base-content/60 mt-1">{kandyWeather?.current.conditionText ?? 'Live data unavailable'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="landing-primary-card bg-primary text-white p-8 rounded-xl shadow-xl flex items-start gap-5">
                                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
                                        <ShieldCheck className="w-6 h-6 text-secondary" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-xl mb-2 font-display">Stay Safe with Piyoway</h3>
                                        <p className="text-sm text-white/80 leading-relaxed">Get instant alerts about monsoon warnings, local transport price checks, and safe-travel routes.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="relative isolate px-6 pt-10 sm:px-10 sm:pt-14 md:pl-0 md:pt-0 lg:px-0 lg:pt-0">
                                <div className="aspect-square rounded-xl overflow-hidden shadow-2xl relative z-10">
                                    <ImageWithFallback
                                        src="/images/home/srilankan_weather.webp"
                                        alt="Safety in Galle"
                                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                                    />
                                </div>
                                <div className="absolute -bottom-6 -right-4 md:-right-8 bg-secondary p-6 md:p-8 rounded-xl shadow-xl text-white max-w-[260px] z-20">
                                    <p className="text-5xl font-bold mb-2 tracking-tight font-display">98%</p>
                                    <p className="text-sm font-bold leading-snug opacity-90">Safety satisfaction among active travelers.</p>
                                </div>
                                <div className="absolute -top-12 -left-12 w-64 h-64 bg-accent/10 rounded-full opacity-50 -z-10" />
                            </div>
                        </div>
                    </section>
                </div>{/* end glass wrapper */}

                {/* Footer inside z-10 layer so it renders above the fixed background */}
                <Footer />
            </div>{/* end scrollable content */}
        </div>
    );
};
