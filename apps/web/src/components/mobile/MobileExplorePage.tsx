'use client';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, X, MapPin, Star, Clock, SlidersHorizontal,
    Umbrella, Landmark, TreePine, Compass, ChevronDown
} from 'lucide-react';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { usePois } from '../../hooks/usePois';
import { REGIONS } from '../../data/regions';
import { CATEGORIES } from '../../data/categories';
import { MobileBottomNav } from './MobileBottomNav';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
    Umbrella: Umbrella,
    Landmark: Landmark,
    TreePine: TreePine,
    Compass: Compass,
};

const fadeInUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-40px' as any },
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
};

export const MobileExplorePage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [selectedRegion, setSelectedRegion] = useState<string | null>(searchParams.get('region') || null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get('category') || null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const { pois, loading: poisLoading } = usePois();

    const filteredContent = useMemo(() => {
        // Exclude non-visitable categories (cuisine, culture, event belong to Discover page)
        const EXCLUDED_CATEGORIES = ['cuisine', 'culture', 'event'];
        return pois.filter(item => {
            if (EXCLUDED_CATEGORIES.includes(item.category)) return false;

            let matchRegion = true;
            if (selectedRegion) {
                const regionMetadata = REGIONS.find(r => r.id === selectedRegion);
                if (regionMetadata) {
                    const loc = (item.location || '').toLowerCase();
                    const regName = regionMetadata.name.toLowerCase();
                    const subRegs = regionMetadata.subRegions.map(s => s.toLowerCase());
                    const itemRegion = (item.region || '').toLowerCase();
                    matchRegion = loc.includes(regName) || subRegs.some(s => loc.includes(s)) || itemRegion.includes(regName);
                }
            }

            let matchCategory = true;
            if (selectedCategory) {
                const catLower = selectedCategory.toLowerCase();
                if (catLower === 'beaches') {
                    matchCategory = item.tags?.some(t => t.toLowerCase().includes('beach') || t.toLowerCase().includes('ocean') || t.toLowerCase().includes('swimming')) || false;
                } else if (catLower === 'heritage') {
                    matchCategory = item.category === 'heritage';
                } else if (catLower === 'nature') {
                    matchCategory = item.category === 'nature' && !item.tags?.some(t => t.toLowerCase() === 'beach');
                } else if (catLower === 'experience') {
                    matchCategory = item.category === 'experience';
                } else {
                    matchCategory = item.category === catLower;
                }
            }

            const matchSearch =
                (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

            return matchRegion && matchCategory && matchSearch;
        });
    }, [pois, selectedRegion, selectedCategory, searchQuery]);

    const hasFilters = selectedRegion || selectedCategory;

    const clearFilters = () => {
        setSelectedRegion(null);
        setSelectedCategory(null);
        setSearchQuery('');
    };

    const toggleRegion = (id: string) => setSelectedRegion(selectedRegion === id ? null : id);
    const toggleCategory = (id: string) => setSelectedCategory(selectedCategory === id ? null : id);

    return (
        <div className="min-h-screen bg-[#f8fafc] pb-28 font-sans">
            {/* ─── Frosted App Bar ─── */}
            <div className="sticky top-0 z-40 bg-white/50 backdrop-blur-3xl">
                <div className="px-5 pt-4 pb-3">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-md shadow-primary/20">
                                <Compass className="w-5 h-5 text-white" strokeWidth={2.5} />
                            </div>
                            <div className="flex flex-col">
                                <h1 className="text-lg font-black text-base-content font-display tracking-tight leading-none">Explore</h1>
                                <p className="text-[10px] text-base-content/40 font-semibold mt-0.5">Discover Sri Lanka</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                            {hasFilters && (
                                <button onClick={clearFilters} className="text-[10px] text-error font-bold px-3 py-1.5 rounded-xl bg-error/5">
                                    Clear
                                </button>
                            )}
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-colors ${showFilters ? 'bg-primary text-white border-primary shadow-md shadow-primary/20' : 'bg-white/80 backdrop-blur text-base-content/60 border-white/60 shadow-sm'}`}
                            >
                                <SlidersHorizontal className="w-[18px] h-[18px]" />
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search destinations, attractions..."
                            className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-white/60 bg-white/80 backdrop-blur text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40">
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                {/* Expandable Filters */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                        >
                            <div className="pt-3 space-y-3">
                                {/* Regions */}
                                <div>
                                    <p className="text-[10px] font-bold text-base-content/40 uppercase tracking-widest mb-2">Regions</p>
                                    <div className="flex flex-wrap gap-2">
                                        {REGIONS.map(r => (
                                            <button
                                                key={r.id}
                                                onClick={() => toggleRegion(r.id)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${selectedRegion === r.id
                                                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                                                    : 'bg-white text-base-content/60 border-base-200/50'
                                                    }`}
                                            >
                                                {r.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Categories */}
                                <div>
                                    <p className="text-[10px] font-bold text-base-content/40 uppercase tracking-widest mb-2">Categories</p>
                                    <div className="flex flex-wrap gap-2">
                                        {CATEGORIES.map(c => {
                                            const IconComp = CATEGORY_ICONS[c.icon] || Compass;
                                            return (
                                                <button
                                                    key={c.id}
                                                    onClick={() => toggleCategory(c.id)}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 ${selectedCategory === c.id
                                                        ? 'bg-secondary text-white border-secondary shadow-md shadow-secondary/20'
                                                        : 'bg-white text-base-content/60 border-base-200/50'
                                                        }`}
                                                >
                                                    <IconComp className="w-3.5 h-3.5" />
                                                    {c.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                </div>
                <div className="h-[1px] bg-gradient-to-r from-transparent via-base-content/[0.06] to-transparent" />
            </div>

            <main className="px-5 py-5">
                {/* Region Quick Scroll (always visible) */}
                {!showFilters && (
                    <div className="flex overflow-x-auto snap-x gap-2 pb-4 -mx-5 px-5 scrollbar-hide">
                        {REGIONS.map(r => (
                            <button
                                key={r.id}
                                onClick={() => toggleRegion(r.id)}
                                className={`snap-start shrink-0 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all ${selectedRegion === r.id
                                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                                    : 'bg-white text-base-content/60 border-base-200/50'
                                    }`}
                            >
                                {r.name}
                            </button>
                        ))}
                    </div>
                )}

                {/* Results Count */}
                <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-bold text-base-content/40">
                        {filteredContent.length} {filteredContent.length === 1 ? 'destination' : 'destinations'} found
                    </p>
                    {hasFilters && (
                        <div className="flex items-center gap-1.5">
                            {selectedRegion && (
                                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    {REGIONS.find(r => r.id === selectedRegion)?.name}
                                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedRegion(null)} />
                                </span>
                            )}
                            {selectedCategory && (
                                <span className="text-[10px] font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    {CATEGORIES.find(c => c.id === selectedCategory)?.name}
                                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategory(null)} />
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Destination Cards */}
                {filteredContent.length > 0 ? (
                    <div className="flex flex-col gap-4">
                        {filteredContent.map((item, i) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.04 }}
                            >
                                <Link
                                    href={`/explore/${item.id}`}
                                    className="flex bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden h-[150px] border border-white p-2 active:scale-[0.97] transition-transform"
                                >
                                    <div className="w-[130px] shrink-0 relative rounded-2xl overflow-hidden">
                                        <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                        {item.rating && (
                                            <div className="absolute top-2 left-2 bg-black/30 backdrop-blur-md text-white text-[8px] font-bold px-2 py-1 rounded-lg flex items-center gap-0.5">
                                                <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" /> {item.rating}
                                            </div>
                                        )}
                                        <div className="absolute bottom-2 left-2">
                                            <span className="bg-secondary/90 backdrop-blur-sm text-white px-2 py-0.5 rounded-lg text-[8px] font-bold uppercase tracking-wider">
                                                {item.category}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-3 pl-4 flex flex-col justify-center flex-1 min-w-0">
                                        <h3 className="font-black text-sm leading-snug text-base-content mb-1 line-clamp-1 tracking-tight">{item.title}</h3>
                                        <div className="flex items-center gap-1 text-[9px] text-base-content/50 font-medium mb-2">
                                            <MapPin className="w-3 h-3 shrink-0" />
                                            <span className="truncate">{item.location || item.region || 'Sri Lanka'}</span>
                                        </div>
                                        <p className="text-[11px] text-base-content/50 line-clamp-2 leading-relaxed mb-2">{item.shortDescription}</p>
                                        <div className="flex items-center gap-2">
                                            {item.duration && (
                                                <div className="flex items-center gap-1 text-[9px] font-medium text-base-content/50 bg-base-200/50 px-2 py-0.5 rounded-md">
                                                    <Clock className="w-3 h-3 text-primary/70" />
                                                    {item.duration}
                                                </div>
                                            )}
                                            {item.price && (
                                                <div className="text-[9px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-md">
                                                    {item.price}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 rounded-full bg-base-200/50 flex items-center justify-center mx-auto mb-4">
                            <Search className="w-7 h-7 text-base-content/20" />
                        </div>
                        <h3 className="font-bold text-lg text-base-content/50 mb-1">No destinations found</h3>
                        <p className="text-sm text-base-content/40 mb-4">Try adjusting your filters</p>
                        <button onClick={clearFilters} className="text-sm font-bold text-primary">Clear all filters</button>
                    </div>
                )}

                {/* Region Cards Preview */}
                {!selectedRegion && !searchQuery && (
                    <motion.section {...fadeInUp} className="mt-10">
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h2 className="text-xl font-black text-base-content font-display tracking-tight">Regions</h2>
                                <p className="text-xs text-base-content/50 mt-0.5">Browse by area</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {REGIONS.map((region, i) => (
                                <motion.div
                                    key={region.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.3, delay: i * 0.06 }}
                                >
                                    <button
                                        onClick={() => toggleRegion(region.id)}
                                        className="w-full relative h-[140px] rounded-2xl overflow-hidden shadow-soft active:scale-95 transition-transform"
                                    >
                                        <ImageWithFallback src={region.image} alt={region.name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent z-[1]" />
                                        <div className="absolute bottom-0 left-0 right-0 p-3 text-white z-10 text-left">
                                            <h3 className="font-black font-display text-sm tracking-tight">{region.name}</h3>
                                            <p className="text-[9px] text-white/70 font-medium">{region.subRegions.length} places</p>
                                        </div>
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.section>
                )}
            </main>

            <MobileBottomNav />
        </div>
    );
};
