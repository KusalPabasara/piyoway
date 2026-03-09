'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Map, User, Home, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const SIDE_TABS = [
    { label: 'Home', icon: Home, href: '/' },
    { label: 'Explore', icon: Compass, href: '/explore' },
    // center gap
    { label: 'Essentials', icon: Shield, href: '/essentials' },
    { label: 'Profile', icon: User, href: '/profile' },
] as const;

const CENTER_TAB = { label: 'Planner', icon: Map, href: '/planner' };

export const MobileBottomNav = () => {
    const pathname = usePathname();

    const isActive = (href: string) => {
        if (href === '/') return pathname === '/';
        return pathname?.startsWith(href) ?? false;
    };

    const centerActive = isActive(CENTER_TAB.href);

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-50"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
            {/* Bar */}
            <div className="relative bg-white/85 backdrop-blur-2xl border-t border-base-content/[0.04] shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.08)] rounded-t-[1.75rem]">
                <div className="flex items-end justify-around h-[60px] px-2">
                    {/* Left 2 tabs */}
                    {SIDE_TABS.slice(0, 2).map((tab) => {
                        const active = isActive(tab.href);
                        const Icon = tab.icon;
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className="relative flex flex-col items-center justify-center w-16 h-full pt-2"
                            >
                                <Icon
                                    className={`w-[22px] h-[22px] transition-all duration-300 ${active ? 'text-primary scale-110' : 'text-base-content/35'}`}
                                    strokeWidth={active ? 2.5 : 1.8}
                                />
                                <span className={`text-[9px] font-bold tracking-wide mt-1 transition-all duration-300 ${active ? 'text-primary opacity-100' : 'text-base-content/35 opacity-0 translate-y-1'}`}>
                                    {tab.label}
                                </span>
                                {active && (
                                    <motion.div
                                        layoutId="mobile-nav-dot"
                                        className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary"
                                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                    />
                                )}
                            </Link>
                        );
                    })}

                    {/* Center floating button */}
                    <div className="relative flex flex-col items-center w-16" style={{ marginTop: '-18px' }}>
                        <Link
                            href={CENTER_TAB.href}
                            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-[0_4px_20px_-4px_rgba(14,77,100,0.4)] transition-all duration-300 active:scale-90 ${
                                centerActive
                                    ? 'bg-gradient-to-br from-primary via-primary to-accent scale-110'
                                    : 'bg-gradient-to-br from-primary to-accent'
                            }`}
                        >
                            <CENTER_TAB.icon className="w-6 h-6 text-white" strokeWidth={2} />
                        </Link>
                        <span className={`text-[9px] font-bold tracking-wide mt-1 transition-all duration-300 ${centerActive ? 'text-primary' : 'text-base-content/35'}`}>
                            {CENTER_TAB.label}
                        </span>
                    </div>

                    {/* Right 2 tabs */}
                    {SIDE_TABS.slice(2).map((tab) => {
                        const active = isActive(tab.href);
                        const Icon = tab.icon;
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className="relative flex flex-col items-center justify-center w-16 h-full pt-2"
                            >
                                <Icon
                                    className={`w-[22px] h-[22px] transition-all duration-300 ${active ? 'text-primary scale-110' : 'text-base-content/35'}`}
                                    strokeWidth={active ? 2.5 : 1.8}
                                />
                                <span className={`text-[9px] font-bold tracking-wide mt-1 transition-all duration-300 ${active ? 'text-primary opacity-100' : 'text-base-content/35 opacity-0 translate-y-1'}`}>
                                    {tab.label}
                                </span>
                                {active && (
                                    <motion.div
                                        layoutId="mobile-nav-dot"
                                        className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary"
                                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};
