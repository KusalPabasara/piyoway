"use client";

import { useState, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { PoiCard } from "../../components/explore/PoiCard";
import { SriLankaMap } from "../../components/explore/SriLankaMap";
import { AddToTripModal } from "../../components/explore/AddToTripModal";
import { DISCOVER_CONTENT, REGIONS, CATEGORIES } from "../../data";
import { Header, Footer, Chatbot } from "../../components/layout/Navigation";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { DiscoverItem } from "../../data/types";

import { Suspense } from "react";
import dynamic from 'next/dynamic';

const InteractiveMap = dynamic(() => import('../../components/explore/Map').then(mod => mod.ExploreMap), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-base-200 animate-pulse rounded-xl flex items-center justify-center text-xs text-base-content/30">Loading Map...</div>
});

function ExploreContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

    const [selectedRegion, setSelectedRegion] = useState<string | null>(searchParams.get("region") || null);
    const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
    const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get("category") || null);
    const [searchQuery, setSearchQuery] = useState("");
    const [hoveredPoi, setHoveredPoi] = useState<string | null>(null);
    const [isAddToTripOpen, setIsAddToTripOpen] = useState(false);
    const [poiForTrip, setPoiForTrip] = useState<DiscoverItem | null>(null);

    const filteredContent = useMemo(() => {
        return DISCOVER_CONTENT.filter(item => {
            // Region Filter
            let matchRegion = true;
            if (selectedRegion) {
                const regionMetadata = REGIONS.find(r => r.id === selectedRegion);
                // Fuzzy match location or use tags/region field if available
                if (regionMetadata) {
                    const loc = (item.location || '').toLowerCase();
                    const regName = regionMetadata.name.toLowerCase();
                    const subRegs = regionMetadata.subRegions.map(s => s.toLowerCase());

                    matchRegion = loc.includes(regName) || subRegs.some(s => loc.includes(s)) || (item.region || '').toLowerCase().includes(regName);
                }
            }

            // Category Filter
            let matchCategory = true;
            if (selectedCategory) {
                const catLower = selectedCategory.toLowerCase();
                // Map old/display categories to data categories
                if (catLower === 'food') matchCategory = item.category === 'cuisine';
                else if (catLower === 'heritage') matchCategory = item.category === 'culture' || item.tags.includes('History');
                else if (catLower === 'nature') matchCategory = item.category === 'experience' && (item.tags.includes('Wildlife') || item.tags.includes('Nature'));
                else if (catLower === 'beaches') matchCategory = item.tags.includes('Beach') || item.tags.includes('Ocean');
                else matchCategory = item.category === catLower;
            }

            // Search Filter
            const matchSearch =
                (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

            // District Filter
            let matchDistrict = true;
            if (selectedDistrict) {
                matchDistrict = item.district === selectedDistrict || (item.location || '').toLowerCase().includes(selectedDistrict.toLowerCase());
            }

            return matchRegion && matchCategory && matchSearch && matchDistrict;
        });
    }, [selectedRegion, selectedCategory, searchQuery, selectedDistrict]);

    const hasFilters = selectedRegion || selectedCategory || selectedDistrict;

    const clearFilters = () => {
        setSelectedRegion(null);
        setSelectedProvince(null);
        setSelectedDistrict(null);
        setSelectedCategory(null);
        setSearchQuery("");
        router.push("/explore", { scroll: false });
    };

    const toggleRegion = (id: string) => {
        const next = selectedRegion === id ? null : id;
        setSelectedRegion(next);
    };

    const toggleCategory = (id: string) => {
        const next = selectedCategory === id ? null : id;
        setSelectedCategory(next);
    };

    const handleAddToTrip = (item: DiscoverItem) => {
        setPoiForTrip(item);
        setIsAddToTripOpen(true);
    };

    return (
        <>
            <Header />
            <main className="min-h-screen bg-base-100 text-base-content pt-20">

                {/* Hero Section */}
                <section className="bg-gradient-to-br from-primary/5 via-base-100 to-secondary/5 pb-8">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-10">
                        <PageHeader
                            title="Explore Sri Lanka"
                            subtitle="Discover ancient wonders, pristine beaches, and vibrant culture."
                        />

                        {/* Search */}
                        <div className="relative max-w-xl mx-auto mt-2 mb-6">
                            <input
                                type="text"
                                placeholder="Search destinations, attractions..."
                                className="input w-full pl-11 pr-4 py-3 rounded-full border-base-200 shadow-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-base-100"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 w-5 h-5" />
                            {searchQuery && (
                                <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-error">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Compact Filters */}
                        <div className="flex flex-wrap items-center gap-2 justify-center">
                            <SlidersHorizontal className="w-4 h-4 text-base-content/40 mr-1" />

                            {REGIONS.map(r => (
                                <button
                                    key={r.id}
                                    onClick={() => toggleRegion(r.id)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${selectedRegion === r.id
                                        ? "bg-primary text-white border-primary shadow-sm"
                                        : "bg-base-100 text-base-content/60 border-base-300 hover:border-primary hover:text-primary"
                                        }`}
                                >
                                    {r.name}
                                </button>
                            ))}

                            <div className="w-px h-5 bg-base-300 mx-1 hidden sm:block" />

                            {CATEGORIES.map(c => (
                                <button
                                    key={c.id}
                                    onClick={() => toggleCategory(c.id)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${selectedCategory === c.id
                                        ? "bg-secondary text-white border-secondary shadow-sm"
                                        : "bg-base-100 text-base-content/60 border-base-300 hover:border-secondary hover:text-secondary"
                                        }`}
                                >
                                    {c.name}
                                </button>
                            ))}

                            {hasFilters && (
                                <button onClick={clearFilters} className="text-xs text-error/70 hover:text-error font-semibold flex items-center gap-1 ml-2">
                                    <X className="w-3 h-3" /> Clear
                                </button>
                            )}

                            {selectedDistrict && (
                                <div className="w-full flex justify-center mt-2">
                                    <span className="badge badge-primary gap-1">
                                        <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedDistrict(null)} />
                                        {selectedDistrict}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Main Content: Split Screen */}
                <section className="mx-auto max-w-[1920px] px-4 sm:px-6 py-6 h-full">
                    <div className="flex flex-col lg:flex-row gap-6 h-full">

                        {/* Cards Grid (Left) */}
                        <div className="flex-1 order-2 lg:order-1 lg:h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-2 hide-scrollbar">
                            <div className="mb-4 flex items-center justify-between sticky top-0 bg-base-100/95 backdrop-blur z-10 py-2">
                                <p className="text-sm font-medium text-base-content/70">
                                    {filteredContent.length} {filteredContent.length === 1 ? "destination" : "destinations"} found
                                </p>
                            </div>

                            {filteredContent.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-5 pb-20">
                                    {filteredContent.map(item => (
                                        <div
                                            key={item.id}
                                            ref={el => { cardRefs.current[item.id] = el; }}
                                            className={`transition-all duration-300 rounded-2xl ${hoveredPoi === item.id ? "ring-2 ring-primary ring-offset-2" : ""
                                                }`}
                                            onMouseEnter={() => setHoveredPoi(item.id)}
                                            onMouseLeave={() => setHoveredPoi(null)}
                                        >
                                            <PoiCard
                                                id={item.id}
                                                name={item.title}
                                                region={item.location || item.region || 'Sri Lanka'}
                                                category={item.category}
                                                image={item.image}
                                                rating={4.8} // Default rating as data might be missing it
                                                price={item.category === 'cuisine' ? '$' : '$$'}
                                                duration={'2-3 hrs'}
                                                tags={item.tags || []}
                                                onClick={() => router.push(`/explore/${item.id}`)}
                                                onAddToTrip={() => handleAddToTrip(item)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-base-200/50 rounded-2xl border border-dashed border-base-300">
                                    <h3 className="font-bold text-lg opacity-50">No destinations found</h3>
                                    <p className="text-sm opacity-40 mt-1">Try adjusting your filters</p>
                                    <button onClick={clearFilters} className="btn btn-link btn-sm mt-2">Clear all filters</button>
                                </div>
                            )}
                        </div>

                        {/* Map Sidebar (Right) */}
                        <aside className="lg:w-[45%] xl:w-[40%] 2xl:w-[35%] shrink-0 order-1 lg:order-2 h-[50vh] lg:h-[calc(100vh-140px)] sticky top-24 lg:top-24">
                            <div className="w-full h-full rounded-2xl overflow-hidden border border-base-300 shadow-lg relative bg-base-200">
                                <InteractiveMap
                                    selectedProvince={selectedProvince}
                                    onProvinceSelect={(p: string | null) => {
                                        setSelectedProvince(p);
                                        setSelectedDistrict(null); // Reset district when province changes
                                    }}
                                    onDistrictSelect={(d: string | null) => {
                                        setSelectedDistrict(d);
                                    }}
                                    pois={filteredContent}
                                    onAddToTrip={handleAddToTrip}
                                />
                                {/* Overlay Legend or Info could go here */}
                                <div className="absolute bottom-4 left-4 right-4 z-[400] bg-base-100/90 backdrop-blur px-4 py-2 rounded-xl text-xs shadow-sm border border-base-200/50 text-center pointer-events-none">
                                    Click a province to explore districts
                                </div>
                            </div>
                        </aside>

                    </div>
                </section>
            </main>
            <Footer />
            <Chatbot currentPage="explore" />
            <AddToTripModal
                isOpen={isAddToTripOpen}
                onClose={() => setIsAddToTripOpen(false)}
                poi={poiForTrip}
            />
        </>
    );
}

export default function ExplorePage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg"></span></div>}>
            <ExploreContent />
        </Suspense>
    );
}
