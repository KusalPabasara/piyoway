'use client';
import { motion } from 'framer-motion';
import { Sun, ArrowRight, Anchor } from 'lucide-react';
import Link from 'next/link';

export const SeasonalBanner = () => {
    return (
        <div className="px-4 sm:px-6 lg:px-8 py-2">
            <div className="max-w-7xl mx-auto rounded-2xl bg-gradient-to-r from-primary via-primary to-primary/90 text-white overflow-hidden relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-3 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-white/10 p-2 rounded-full hidden md:block">
                        <Sun className="w-5 h-5 text-secondary" />
                    </div>
                    <div className="text-center md:text-left">
                        <span className="bg-secondary text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider mr-2 align-middle">
                            Best Time to Visit
                        </span>
                        <span className="text-sm font-medium">
                            It&apos;s peak season on the <span className="font-bold text-secondary">South Coast</span> right now! Perfect for surfing & whale watching.
                        </span>
                    </div>
                </div>

                <Link
                    href="/explore?region=south"
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:text-secondary transition-colors group"
                >
                    Plan your trip
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>
            </div>
        </div>
    );
};
