"use client";

import React, { useState, useEffect } from 'react';
import { Compass, Coffee, Mountain, CalendarHeart, Flame } from 'lucide-react';

interface TabItem {
    id: string;
    label: string;
    icon: React.ElementType;
}

const TABS: TabItem[] = [
    { id: 'all', label: 'All', icon: Compass },
    { id: 'experience', label: 'Experiences', icon: Mountain },
    { id: 'culture', label: 'Culture', icon: CalendarHeart },
    { id: 'cuisine', label: 'Cuisine', icon: Coffee },
    { id: 'event', label: 'Events', icon: Flame },
];

interface DiscoverLayoutProps {
    activeTab: string;
    onTabChange: (tabId: string) => void;
    children: React.ReactNode;
}

export const DiscoverLayout = ({ activeTab, onTabChange, children }: DiscoverLayoutProps) => {
    const [isSticky, setIsSticky] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const heroHeight = window.innerHeight * 0.6; // Approximate hero height
            setIsSticky(window.scrollY > heroHeight - 80);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="relative min-h-screen">
            {/* Sticky Sub-nav Wrapper */}
            <div className={`sticky top-20 z-40 transition-all duration-300 ${isSticky ? 'py-2 md:py-4' : 'py-4 md:py-8'}`}>
                <div className="max-w-7xl mx-auto px-3 md:px-4 flex justify-center">
                    <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-full p-1 md:p-1.5 flex gap-1 md:gap-2 overflow-x-auto max-w-full no-scrollbar">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => onTabChange(tab.id)}
                                    className={`relative flex items-center gap-1.5 md:gap-2 px-3.5 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-bold transition-all duration-200 whitespace-nowrap shrink-0 ${isActive
                                        ? 'bg-primary text-white shadow-md'
                                        : 'bg-base-100/50 text-base-content/70 hover:bg-base-100 hover:text-primary'
                                        }`}
                                >
                                    <span className="relative z-10 flex items-center gap-1.5 md:gap-2">
                                        <Icon className={`w-3.5 h-3.5 md:w-4 md:h-4 ${isActive ? 'text-white' : ''}`} />
                                        {tab.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="max-w-7xl mx-auto px-4 pb-24">
                {children}
            </div>
        </div>
    );
};
