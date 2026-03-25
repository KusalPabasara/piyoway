'use client';
import { motion } from 'framer-motion';
import { Sun, ArrowRight, Anchor } from 'lucide-react';
import Link from 'next/link';

export const SeasonalBanner = () => {
    return (
        <div className="px-4 sm:px-6 lg:px-8 py-2">
            <div className="night-glass-card max-w-5xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white overflow-hidden">
                <div className="px-4 sm:px-6 py-3 md:py-3 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Sun className="w-7 h-7 text-white/70 shrink-0 hidden md:block" />
                        <div className="text-center md:text-left">
                            <span className="bg-secondary text-white text-[10px] font-bold px-2 py-0.5 rounded-xl uppercase tracking-wider mr-2 align-middle">
                                Best Time to Visit
                            </span>
                            <span className="text-sm font-medium">
                                It&apos;s peak season on the <span className="font-bold text-secondary">South Coast</span> right now! Perfect for surfing & whale watching.
                            </span>
                        </div>
                    </div>

                    <Link
                        href="/explore?region=south"
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/70 hover:text-secondary transition-colors group shrink-0"
                    >
                        Plan your trip
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>
        </div>
    );
};
