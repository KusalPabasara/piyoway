'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
    MapPin, ArrowRight, Waves, Landmark, PawPrint, Mountain,
    UtensilsCrossed, Star, Plane, Quote, Sun, Flame, Umbrella, TreePine, Compass,
    Calendar, ShieldCheck
} from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { UNIQUE_EXPERIENCES } from '../../data/experiences';
import { CULTURE_ITEMS } from '../../data/culture';
import { DiscoverContentItem, getDiscoverItems } from '../../services/discover.service';
import { REGIONS } from '../../data/regions';
import { STATS, TESTIMONIALS, SEASONAL_HIGHLIGHTS, LOCALS, HERO_SLIDES } from '../../data/home';
import { CATEGORIES } from '../../data/categories';
import { CULTURAL_EVENTS, SRI_LANKAN_CUISINE } from '../../data/index';
import { MobileBottomNav } from './MobileBottomNav';
import { MobilePoweredBy } from './MobilePoweredBy';
import { useAuth } from '../../context/AuthContext';
import { Chatbot } from '../common/Chatbot';

type CultureHighlight = {
    id: string;
    slug: string;
    name: string;
    location: string;
    image: string;
    description: string;
};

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

type CuisineDish = {
    id: string;
    slug: string;
    title: string;
    image: string;
    shortDescription: string;
    region: string;
    spiceLevel: string;
};

const cuisineSlugify = (value: string) =>
    String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const FALLBACK_CUISINE: CuisineDish[] = SRI_LANKAN_CUISINE.slice(0, 6).map((dish: any) => ({
    id: dish.id,
    slug: dish.slug || cuisineSlugify(dish.title || dish.id),
    title: dish.title,
    image: dish.image,
    shortDescription: dish.shortDescription || '',
    region: dish.region || dish.location || '',
    spiceLevel: dish.spiceLevel || 'Medium',
}));

const STAT_ICONS: Record<string, React.ReactNode> = {
    Landmark: <Landmark className="w-5 h-5" />,
    Waves: <Waves className="w-5 h-5" />,
    Droplets: <Waves className="w-5 h-5" />,
    Clock: <Calendar className="w-5 h-5" />,
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
    Umbrella: <Umbrella className="w-6 h-6" />,
    Landmark: <Landmark className="w-6 h-6" />,
    TreePine: <TreePine className="w-6 h-6" />,
    Compass: <Compass className="w-6 h-6" />,
};

const SPICE_COLORS: Record<string, string> = {
    Mild: 'bg-green-500/80',
    Medium: 'bg-yellow-500/80',
    'Medium-Hot': 'bg-orange-500/80',
    Hot: 'bg-red-500/80',
};

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

const fadeInUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-40px' as any },
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

type BucketListCard = {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    image: string;
    location: string;
    description: string;
};

export const MobileLandingPage = () => {
    const { user, loading, logout } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [bucketItems, setBucketItems] = useState<BucketListCard[]>(
        UNIQUE_EXPERIENCES.map((item) => ({
            id: item.id,
            slug: item.id,
            name: item.name,
            tagline: item.tagline,
            image: item.image,
            location: item.location,
            description: item.description,
        }))
    );
    const profileMenuRef = useRef<HTMLDivElement | null>(null);
    const [cultureHighlights, setCultureHighlights] = useState<CultureHighlight[]>(FALLBACK_CULTURE);
    const [cuisineDishes, setCuisineDishes] = useState<CuisineDish[]>(FALLBACK_CUISINE);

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
        getDiscoverItems('CUISINE', true)
            .then((res) => {
                const items: DiscoverContentItem[] = res?.items || [];
                if (active && items.length > 0) {
                    setCuisineDishes(items.slice(0, 6).map((item) => ({
                        id: item.id,
                        slug: item.slug,
                        title: item.title,
                        image: item.image,
                        shortDescription: item.shortDescription,
                        region: item.region || item.location || item.district || '',
                        spiceLevel: item.spiceLevel || 'Medium',
                    })));
                }
            })
            .catch(() => { /* keep fallback */ });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        if (!isProfileMenuOpen) return;

        const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
            const target = event.target as Node;
            if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
                setIsProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsidePointer);
        document.addEventListener('touchstart', handleOutsidePointer);

        return () => {
            document.removeEventListener('mousedown', handleOutsidePointer);
            document.removeEventListener('touchstart', handleOutsidePointer);
        };
    }, [isProfileMenuOpen]);

    useEffect(() => {
        let active = true;

        const loadBucketList = async () => {
            try {
                const data = await getDiscoverItems('EXPERIENCE');
                const liveItems = (data.items || [])
                    .slice(0, 8)
                    .map((item: DiscoverContentItem) => ({
                        id: item.id,
                        slug: item.slug || item.id,
                        name: item.title,
                        tagline: item.subtitle || 'Only in Sri Lanka',
                        image: item.image,
                        location: item.location || item.region || 'Sri Lanka',
                        description: item.shortDescription || item.longDescription || 'Discover this experience.',
                    }));

                if (active && liveItems.length > 0) {
                    setBucketItems(liveItems);
                }
            } catch {
                // Keep fallback static content if API fails.
            }
        };

        loadBucketList();
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="mobile-landing-shell min-h-screen bg-base-200/35 pb-28 font-sans">
            {/* ─── Frosted App Bar ─── */}
            <div className="mobile-landing-header sticky top-0 z-40 bg-base-100/80 backdrop-blur-3xl border-b border-base-300/40">
                <div className="px-5 pt-4 pb-3 flex items-center justify-between">
                    <Link href="/" className="navbar-brand-logo relative block h-11 w-[140px] cursor-pointer flex-shrink-0">
                        <Image
                            src="/images/logo1.webp"
                            alt="Piyoway"
                            fill
                            className="navbar-logo-light object-contain object-left"
                            priority
                            unoptimized
                        />
                        <Image
                            src="/images/logo2.webp"
                            alt="Piyoway"
                            fill
                            className="navbar-logo-dark object-contain object-left"
                            priority
                            unoptimized
                        />
                    </Link>
                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/essentials"
                            className="w-10 h-10 rounded-2xl bg-base-100/85 backdrop-blur flex items-center justify-center text-base-content/70 hover:text-primary transition-colors shadow-sm border border-base-300/70"
                        >
                            <ShieldCheck className="w-[18px] h-[18px]" />
                        </Link>
                        {!loading && user ? (
                            <div className="relative" ref={profileMenuRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                    className="flex items-center gap-2 rounded-2xl bg-base-100/85 backdrop-blur border border-base-300/70 px-2.5 py-2 shadow-sm"
                                >
                                    <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-bold flex items-center justify-center overflow-hidden">
                                        {user.avatarUrl ? (
                                            <Image src={user.avatarUrl} alt="User avatar" width={24} height={24} className="h-full w-full object-cover" />
                                        ) : (
                                            user.email.charAt(0).toUpperCase()
                                        )}
                                    </span>
                                    <span className="text-xs font-bold text-base-content/80 max-w-[72px] truncate">
                                        {user.email.split('@')[0]}
                                    </span>
                                </button>
                                {isProfileMenuOpen && (
                                    <ul className="absolute right-0 z-[70] mt-3 w-52 rounded-box border border-base-200 bg-base-100 p-2 text-base-content shadow-lg">
                                        <li>
                                            <Link href="/profile" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Profile</Link>
                                        </li>
                                        <li>
                                            <Link href="/itinerary" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Trips</Link>
                                        </li>
                                        {isAdmin && (
                                            <li>
                                                <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>Admin Dashboard</Link>
                                            </li>
                                        )}
                                        <div className="my-1 h-px bg-base-200" />
                                        <li>
                                            <button
                                                onClick={() => {
                                                    setIsProfileMenuOpen(false);
                                                    logout();
                                                }}
                                                className="w-full rounded-lg px-3 py-2 text-left text-sm text-error"
                                            >
                                                Sign Out
                                            </button>
                                        </li>
                                    </ul>
                                )}
                            </div>
                        ) : !loading ? (
                            <Link
                                href="/login"
                                className="flex items-center gap-1.5 rounded-2xl bg-primary text-white px-3 py-2 text-xs font-bold shadow-sm shadow-primary/25"
                            >
                                Sign In
                            </Link>
                        ) : null}
                    </div>
                </div>
                <div className="mobile-landing-divider h-[1px] bg-gradient-to-r from-transparent via-base-content/[0.1] to-transparent" />
            </div>

            <main className="px-5 py-6 space-y-10">
                {isAdmin && (
                    <motion.section {...fadeInUp}>
                        <Link
                            href="/admin"
                            className="flex items-center justify-between rounded-[1.75rem] border border-primary/10 bg-gradient-to-r from-primary to-accent px-5 py-4 text-white shadow-lg shadow-primary/15"
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">Admin Access</p>
                                <h2 className="mt-1 text-lg font-black font-display tracking-tight">Open Dashboard</h2>
                            </div>
                            <ArrowRight className="h-5 w-5" />
                        </Link>
                    </motion.section>
                )}

                {/* ─── 1. Hero Card ─── */}
                <motion.section {...fadeInUp} className="mobile-hero-card relative w-full h-[320px] rounded-[2rem] overflow-hidden shadow-card">
                    <ImageWithFallback src={HERO_SLIDES[0].image} alt={HERO_SLIDES[0].alt} className="w-full h-full object-cover" priority sizes="100vw" quality={85} />
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" style={{
                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)'
                    }} />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10 flex flex-col justify-end h-full">
                        <div className="mobile-hero-badge inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-xl w-fit mb-3">
                            <Plane className="w-3 h-3 text-secondary" />
                            The Wonder of Asia
                        </div>
                        <h2 className="text-3xl font-black font-display tracking-tight leading-none mb-3">
                            Find your next<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">adventure.</span>
                        </h2>
                        <Link href="/explore" className="mobile-hero-cta landing-cta-btn text-white text-sm font-bold px-6 py-3.5 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.18)] flex items-center justify-center gap-2 w-full active:scale-95 transition-transform">
                            Start Exploring <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </motion.section>

                {/* ─── 3. Micro Story (Ayubowan) ─── */}
                <motion.section {...fadeInUp} className="text-center py-2">
                    <Quote className="w-8 h-8 text-primary/20 mx-auto mb-3 rotate-180" />
                    <h3 className="text-lg font-black font-display text-base-content tracking-tight mb-2">
                        Ayubowan &mdash; May you live long.
                    </h3>
                    <p className="text-xs text-base-content/50 leading-relaxed max-w-[280px] mx-auto">
                        A land where ancient kingdoms whisper through ruins, spice-scented breezes drift across golden shores, and every stranger greets you like family.
                    </p>
                </motion.section>

                {/* ─── 4. Top Destinations ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">Top Destinations</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Where do you want to go?</p>
                        </div>
                        <Link href="/explore" className="text-xs font-bold text-primary bg-primary/5 px-3 py-1.5 rounded-full">See All</Link>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {REGIONS.map((region, i) => (
                            <motion.div
                                key={region.id}
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                            >
                                <Link href={`/explore?region=${region.id}`} className="snap-start shrink-0 w-[200px] relative h-[280px] rounded-3xl overflow-hidden shadow-soft active:scale-95 transition-transform block">
                                    <ImageWithFallback src={region.image} alt={region.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" style={{
                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)',
                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)'
                                    }} />
                                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white z-10">
                                        <h3 className="font-black font-display text-lg tracking-tight mb-0.5">{region.name}</h3>
                                        <p className="text-[10px] text-white/80 font-medium">{region.subRegions.length} places to explore</p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 5. Stats Banner ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex overflow-x-auto snap-x gap-3 pb-2 scrollbar-hide">
                        {STATS.map((stat, i) => (
                            <motion.div
                                key={stat.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.3, delay: i * 0.08 }}
                                className="snap-start shrink-0 bg-base-200 rounded-2xl p-4 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.12)] border border-base-300/70 min-w-[140px] text-center"
                            >
                                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center mx-auto mb-2.5 text-primary">
                                    {STAT_ICONS[stat.icon] || <Landmark className="w-5 h-5" />}
                                </div>
                                <div className="text-2xl font-black text-primary font-display leading-none">
                                    {stat.value.toLocaleString()}{stat.suffix || ''}
                                </div>
                                <p className="text-[10px] text-base-content/60 font-bold uppercase tracking-wider mt-1.5 leading-tight">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 6. Seasonal Banner ─── */}
                <motion.section {...fadeInUp}>
                    <div className="bg-gradient-to-r from-secondary/10 to-primary/10 rounded-2xl p-4 flex items-center gap-3 border border-secondary/10">
                        <div className="w-10 h-10 rounded-xl bg-secondary/15 flex items-center justify-center shrink-0">
                            <Sun className="w-5 h-5 text-secondary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-base-content">Best Time to Visit</p>
                            <p className="text-[11px] text-base-content/50 leading-relaxed mt-0.5">Peak season on the South Coast! Perfect for surfing &amp; whale watching.</p>
                        </div>
                        <Link href="/explore?region=south" className="shrink-0">
                            <ArrowRight className="w-4 h-4 text-secondary" />
                        </Link>
                    </div>
                </motion.section>

                {/* ─── 7. Cultural Highlights ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <p className="text-[10px] text-secondary font-bold uppercase tracking-widest mb-1">Culture & Heritage</p>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">Cultural Highlights</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Living traditions and heritage stories</p>
                        </div>
                        <Link href="/discover#culture" className="text-xs font-bold text-primary bg-primary/5 px-3 py-1.5 rounded-full shrink-0">See All</Link>
                    </div>
                    <div className="flex flex-col gap-4">
                        {cultureHighlights.slice(0, 3).map((item, i) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                            >
                                <Link href={`/discover/${item.slug}`} className="flex bg-base-100 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] overflow-hidden h-[140px] border border-base-300/50 p-2 active:scale-[0.97] transition-transform">
                                    <div className="w-[124px] shrink-0 relative rounded-2xl overflow-hidden">
                                        <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="p-3 pl-4 flex flex-col justify-center flex-1">
                                        <div className="flex items-center gap-1 text-[9px] text-secondary font-bold uppercase tracking-widest mb-1.5">
                                            <MapPin className="w-3 h-3" /> <span className="truncate">{item.location}</span>
                                        </div>
                                        <h3 className="font-black text-sm leading-snug text-base-content mb-1.5 line-clamp-2 tracking-tight">{item.name}</h3>
                                        <p className="text-[11px] text-base-content/50 line-clamp-2 leading-relaxed">{item.description}</p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 8. Cultural Events ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">Celebrate with Sri Lanka</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Festivals and cultural events</p>
                        </div>
                        <Link href="/discover#events" className="text-xs font-bold text-primary bg-primary/5 px-3 py-1.5 rounded-full shrink-0">See All</Link>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {CULTURAL_EVENTS.map((event, i) => {
                            const eventSlug = toDiscoverSlug(event.id || event.title);
                            return (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, x: 30 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.4, delay: i * 0.06 }}
                                >
                                    <Link href={`/discover/${eventSlug}`} className="snap-start shrink-0 w-[220px] relative h-[300px] rounded-3xl overflow-hidden shadow-soft active:scale-95 transition-transform block">
                                        <ImageWithFallback src={event.image} alt={event.title} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" style={{
                                            maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)'
                                        }} />
                                        {event.date && (
                                            <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md border border-white/20 text-white text-[9px] font-bold px-2.5 py-1 rounded-xl z-10">
                                                {event.date}
                                            </div>
                                        )}
                                        <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
                                            <div className="flex items-center gap-1 text-[9px] text-white/70 font-medium mb-1">
                                                <MapPin className="w-3 h-3" /> {event.location}
                                            </div>
                                            <h3 className="font-black font-display text-base tracking-tight mb-1">{event.title}</h3>
                                            <p className="text-[10px] text-white/70 line-clamp-2 leading-relaxed">{event.shortDescription}</p>
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.section>

                {/* ─── 9. Unique Experiences (Bucket List) ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">Only in Sri Lanka</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Unique experiences & bucket list</p>
                        </div>
                        <Link href="/discover#experiences" className="text-xs font-bold text-primary bg-primary/5 px-3 py-1.5 rounded-full shrink-0">See All</Link>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {bucketItems.map((exp, i) => (
                            <motion.div
                                key={exp.id}
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                            >
                                <Link href={`/discover/${exp.slug}`} className="snap-start shrink-0 w-[200px] relative h-[260px] rounded-3xl overflow-hidden shadow-soft active:scale-95 transition-transform block">
                                    <ImageWithFallback src={exp.image} alt={exp.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" style={{
                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)'
                                    }} />
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
                                        <div className="flex items-center gap-1 text-[9px] text-white/70 font-medium mb-1">
                                            <MapPin className="w-3 h-3" /> {exp.location}
                                        </div>
                                        <h3 className="font-black font-display text-base tracking-tight mb-0.5">{exp.name}</h3>
                                        <p className="text-[10px] text-white/60 italic">{exp.tagline}</p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 10. Cuisine Showcase ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">Sri Lankan Cuisine</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Flavours of the island</p>
                        </div>
                        <Link href="/discover#cuisine" className="text-xs font-bold text-primary bg-primary/5 px-3 py-1.5 rounded-full shrink-0">See All</Link>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {cuisineDishes.map((dish, i) => (
                            <motion.div
                                key={dish.id}
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                            >
                                <Link href={`/discover/${dish.slug}`} className="snap-start shrink-0 w-[200px] relative h-[260px] rounded-3xl overflow-hidden shadow-soft active:scale-95 transition-transform block">
                                    <ImageWithFallback src={dish.image} alt={dish.title} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" style={{
                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)'
                                    }} />
                                    {dish.spiceLevel && (
                                        <div className={`absolute top-3 left-3 ${SPICE_COLORS[dish.spiceLevel] || 'bg-gray-500/80'} backdrop-blur-md text-white text-[9px] font-bold px-2.5 py-1 rounded-xl z-10 flex items-center gap-1`}>
                                            <Flame className="w-3 h-3" /> {dish.spiceLevel}
                                        </div>
                                    )}
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
                                        <p className="text-[9px] text-secondary font-bold uppercase tracking-widest mb-1">{dish.region}</p>
                                        <h3 className="font-black font-display text-base tracking-tight mb-0.5">{dish.title}</h3>
                                        <p className="text-[10px] text-white/70 line-clamp-2 leading-relaxed">{dish.shortDescription}</p>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 11. Faces of Sri Lanka (Human Connection) ─── */}
                <motion.section {...fadeInUp}>
                    <div className="text-center mb-5">
                        <h2 className="text-xl font-black text-base-content font-display tracking-tight">Faces of Sri Lanka</h2>
                        <p className="text-xs text-base-content/50 mt-0.5">People of the island</p>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {LOCALS.map((local, i) => (
                            <motion.div
                                key={local.id}
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                                className="snap-start shrink-0 w-[240px] bg-base-100 rounded-3xl p-5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-base-300/50 text-center"
                            >
                                <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 border-2 border-primary/20 relative">
                                    <ImageWithFallback src={local.image} alt={local.name} className="w-full h-full object-cover" />
                                </div>
                                <Quote className="w-5 h-5 text-primary/20 mx-auto mb-2 rotate-180" />
                                <p className="text-xs text-base-content/70 italic leading-relaxed mb-3 line-clamp-3">&ldquo;{local.quote}&rdquo;</p>
                                <div className="border-t border-base-200/50 pt-3">
                                    <p className="text-sm font-bold text-base-content">{local.name}</p>
                                    <p className="text-[10px] text-base-content/50">{local.role} &middot; {local.location}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 12. Seasonal Highlights ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">When to Go</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Seasonal highlights</p>
                        </div>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {SEASONAL_HIGHLIGHTS.map((season, i) => (
                            <motion.div
                                key={season.id}
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                            >
                                <div className="snap-start shrink-0 w-[220px] relative h-[280px] rounded-3xl overflow-hidden shadow-soft">
                                    <ImageWithFallback src={season.image} alt={season.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[1] pointer-events-none" style={{
                                        maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)',
                                        WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0) 100%)'
                                    }} />
                                    <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md border border-white/20 text-white text-[9px] font-bold px-2.5 py-1 rounded-xl z-10">
                                        {season.months}
                                    </div>
                                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
                                        <h3 className="font-black font-display text-base tracking-tight mb-1">{season.name}</h3>
                                        <p className="text-[10px] text-white/70 line-clamp-2 leading-relaxed">{season.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 13. Browse Categories ─── */}
                <motion.section {...fadeInUp}>
                    <div className="text-center mb-5">
                        <h2 className="text-xl font-black text-base-content font-display tracking-tight">Explore by Category</h2>
                        <p className="text-xs text-base-content/50 mt-0.5">Find what excites you</p>
                    </div>
                    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(140px,1fr))]">
                        {CATEGORIES.map((cat, i) => (
                            <motion.div
                                key={cat.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.3, delay: i * 0.06 }}
                            >
                                <Link
                                    href={`/explore?category=${cat.id}`}
                                    className="flex min-h-[172px] flex-col items-center justify-center gap-2.5 bg-base-100 rounded-2xl p-4 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.12)] border border-base-300/50 active:scale-95 transition-transform"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        {CATEGORY_ICONS[cat.icon] || <Compass className="w-6 h-6" />}
                                    </div>
                                    <span className="text-center text-sm font-bold leading-tight text-base-content">{cat.name}</span>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 14. Traveler Reviews ─── */}
                <motion.section {...fadeInUp}>
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-xl font-black text-base-content font-display tracking-tight">Travelers Say</h2>
                            <p className="text-xs text-base-content/50 mt-0.5">Real stories, real adventures</p>
                        </div>
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 scrollbar-hide">
                        {TESTIMONIALS.map((review, i) => (
                            <motion.div
                                key={review.id}
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.06 }}
                                className="snap-start shrink-0 w-[260px] bg-base-100 rounded-3xl p-5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-base-300/50"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full overflow-hidden bg-base-200 shrink-0 relative">
                                        <ImageWithFallback src={review.avatar} alt={review.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-base-content truncate">{review.name}</p>
                                        <p className="text-[10px] text-base-content/50 font-medium">{review.country}</p>
                                    </div>
                                </div>
                                <p className="text-xs text-base-content/70 leading-relaxed line-clamp-4 mb-3">&ldquo;{review.quote}&rdquo;</p>
                                <div className="flex gap-0.5">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                        <Star
                                            key={idx}
                                            className={`w-3.5 h-3.5 ${idx < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-base-content/15'}`}
                                        />
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 15. Plan Trip CTA ─── */}
                <motion.section {...fadeInUp}>
                    <div className="bg-gradient-to-br from-primary via-primary to-accent rounded-3xl p-6 text-white text-center shadow-[0_12px_40px_-12px_rgba(14,77,100,0.4)]">
                        <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mx-auto mb-4">
                            <Plane className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="text-xl font-black font-display tracking-tight mb-2">Ready to plan?</h3>
                        <p className="text-sm text-white/70 mb-5 max-w-[240px] mx-auto leading-relaxed">Build your personalized Sri Lanka itinerary in minutes.</p>
                        <Link
                            href="/planner"
                            className="landing-cta-btn inline-flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.16)] active:scale-95 transition-transform"
                        >
                            Start Planning <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </motion.section>

            </main>

            <MobilePoweredBy />

            <Chatbot currentPage="landing" />
            <MobileBottomNav />
        </div>
    );
};
