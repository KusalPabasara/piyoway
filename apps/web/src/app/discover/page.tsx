"use client";

import React, { useState, useEffect } from 'react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { DISCOVER_CONTENT, DiscoverItem } from '../../data/MockData';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { DiscoverLayout } from '../../components/discover/DiscoverLayout';
import { DetailOverlay } from '../../components/discover/DetailOverlay';

export default function DiscoverPage() {
    const [activeTab, setActiveTab] = useState('all');
    const [selectedItem, setSelectedItem] = useState<DiscoverItem | null>(null);

    // Initial tab from URL hash or query (basic implementation)
    useEffect(() => {
        // Handle deep linking if we add hash parsing logic later
        // For now, default to 'all'

        // If user clicked a link from home like /discover#experiences
        // In Next.js, hash isn't directly in searchParams. 
        // We can use window.location.hash in a client component
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '');
            if (hash === 'experiences') setActiveTab('experience');
            if (hash === 'culture') setActiveTab('culture');
            if (hash === 'cuisine') setActiveTab('cuisine');
            if (hash === 'events') setActiveTab('event');
        };

        handleHashChange(); // Run on mount
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);

    }, []);

    const filteredContent = activeTab === 'all'
        ? DISCOVER_CONTENT
        : DISCOVER_CONTENT.filter(item => item.category === activeTab);

    return (
        <div className="min-h-screen bg-base-100 font-sans text-base-content bg-gradient-to-b from-base-100 to-base-200/50">
            <Header />

            {/* HERO SECTION */}
            <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden">
                <ImageWithFallback
                    src="https://images.unsplash.com/photo-1586718090333-6cb2c2226252?q=80&w=2070&auto=format&fit=crop"
                    alt="Sri Lanka Discovery"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />

                <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto mt-10">
                    <h1 className="text-4xl md:text-6xl font-bold font-display mb-4 animate-fade-in-up">
                        Explore Deeper
                    </h1>
                    <p className="text-lg text-white/80 max-w-2xl mx-auto">
                        Uncover the stories, flavors, and secrets of our island paradise.
                    </p>
                </div>
            </section>

            {/* MAIN CONTENT WITH TABS */}
            <DiscoverLayout activeTab={activeTab} onTabChange={setActiveTab}>
                {/* Category Description */}
                <div className="mb-8 text-center max-w-2xl mx-auto">
                    <p className="text-lg text-base-content/70">
                        {activeTab === 'all' && "Discover the island's hidden gems, from ancient cities to pristine beaches."}
                        {activeTab === 'experience' && "Unforgettable adventures and journeys that define Sri Lanka."}
                        {activeTab === 'culture' && "Immerse yourself in thousands of years of history and tradition."}
                        {activeTab === 'cuisine' && "A culinary journey through spices, flavors, and island delicacies."}
                        {activeTab === 'event' && "Celebrate with us at vibrant festivals and cultural gatherings."}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredContent.map((item) => (
                        <div
                            key={item.id}
                            className="bg-base-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-base-200"
                        >
                            <div
                                onClick={() => setSelectedItem(item)}
                                className="cursor-pointer group h-full flex flex-col"
                            >
                                <div className="aspect-[4/3] overflow-hidden relative">
                                    <ImageWithFallback
                                        src={item.image}
                                        alt={item.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute top-3 left-3">
                                        <span className="bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-white/10">
                                            {item.category}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-6 flex flex-col grow">
                                    <h3 className="text-xl font-bold font-display mb-2 group-hover:text-primary transition-colors">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-base-content/60 leading-relaxed line-clamp-3 mb-4">
                                        {item.shortDescription}
                                    </p>

                                    <div className="mt-auto flex flex-wrap gap-2">
                                        {item.tags.slice(0, 2).map((tag, i) => (
                                            <span key={i} className="text-[10px] font-bold text-base-content/40 bg-base-200 px-2 py-1 rounded-md">
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredContent.length === 0 && (
                    <div className="text-center py-20 text-base-content/40">
                        <p>No items found in this category.</p>
                    </div>
                )}

            </DiscoverLayout>

            {/* DETAIL OVERLAY */}
            <DetailOverlay
                item={selectedItem}
                onClose={() => setSelectedItem(null)}
            />

            <Chatbot currentPage="discover" />
        </div>
    );
}
