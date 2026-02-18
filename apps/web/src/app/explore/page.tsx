"use client";

import { useState, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "../../components/ui/PageHeader";
import { PoiCard } from "../../components/explore/PoiCard";
import { SriLankaMap } from "../../components/explore/SriLankaMap";
import { POIS, REGIONS, CATEGORIES } from "../../data/MockData";
import { Header, Footer, Chatbot } from "../../components/layout/Navigation";
import { Search, X, SlidersHorizontal } from "lucide-react";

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
    const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get("category") || null);
    const [searchQuery, setSearchQuery] = useState("");
    const [hoveredPoi, setHoveredPoi] = useState<string | null>(null);

    const filteredPois = useMemo(() => {
        return POIS.filter(poi => {
            let matchRegion = true;
            if (selectedRegion) {
                const regionMetadata = REGIONS.find(r => r.id === selectedRegion);
                matchRegion = regionMetadata ? poi.region === regionMetadata.name : false;
            }
            const matchCategory = selectedCategory
                ? poi.category.toLowerCase() === selectedCategory.toLowerCase()
                : true;
            const matchSearch =
                poi.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                poi.description.toLowerCase().includes(searchQuery.toLowerCase());
            return matchRegion && matchCategory && matchSearch;
        });
    }, [selectedRegion, selectedCategory, searchQuery]);

    const mapPois = filteredPois.map(poi => ({
        id: poi.id,
        name: poi.name,
        region: poi.region,
        x: 0, y: 0, // coords handled inside SriLankaMap
    }));

    const hasFilters = selectedRegion || selectedCategory;

    const clearFilters = () => {
        setSelectedRegion(null);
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

    const handleMapPoiClick = (id: string) => {
        const el = cardRefs.current[id];
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            setHoveredPoi(id);
            setTimeout(() => setHoveredPoi(null), 2000);
        }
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
                        </div>
                    </div>
                </section>

                {/* Main Content: Map + Cards */}
                <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
                    <div className="flex flex-col lg:flex-row gap-10">

                        {/* Map Sidebar */}
                        <aside className="lg:w-[300px] shrink-0 order-2 lg:order-1">
                            <div className="sticky top-24 bg-base-200/50 rounded-2xl border border-base-300 p-5">
                                <h3 className="text-sm font-bold text-base-content/70 uppercase tracking-wider mb-4 text-center">
                                    Destinations Map
                                </h3>
                                <div className="w-full aspect-[3/4] overflow-hidden rounded-xl">
                                    <InteractiveMap
                                        selectedProvince={selectedProvince}
                                        onProvinceSelect={(p: string) => {
                                            setSelectedProvince(p);
                                            // Optional: Sync with region filter if matches
                                            // const region = REGIONS.find(r => r.name.includes(p));
                                            // if (region) setSelectedRegion(region.id);
                                        }}
                                    />
                                </div>
                                <p className="text-[10px] text-base-content/40 text-center mt-3">
                                    Click a marker to find the destination
                                </p>
                            </div>
                        </aside>

                        {/* Cards Grid */}
                        <div className="flex-1 order-1 lg:order-2">
                            <div className="mb-5 flex items-center justify-between">
                                <p className="text-sm text-base-content/50">
                                    {filteredPois.length} {filteredPois.length === 1 ? "destination" : "destinations"} found
                                </p>
                            </div>

                            {filteredPois.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {filteredPois.map(poi => (
                                        <div
                                            key={poi.id}
                                            ref={el => { cardRefs.current[poi.id] = el; }}
                                            className={`transition-all duration-300 rounded-2xl ${hoveredPoi === poi.id ? "ring-2 ring-primary ring-offset-2" : ""
                                                }`}
                                            onMouseEnter={() => setHoveredPoi(poi.id)}
                                            onMouseLeave={() => setHoveredPoi(null)}
                                        >
                                            <PoiCard
                                                {...poi}
                                                region={poi.region}
                                                tags={poi.tags || []}
                                                onClick={() => router.push(`/explore/${poi.id}`)}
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
                    </div>
                </section>
            </main>
            <Footer />
            <Chatbot currentPage="explore" />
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
