'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Landmark, Waves, Droplets, Clock } from 'lucide-react';
import { STATS } from '../../data';

const iconMap: Record<string, React.ReactNode> = {
    Landmark: <Landmark className="w-7 h-7" />,
    Waves: <Waves className="w-7 h-7" />,
    Droplets: <Droplets className="w-7 h-7" />,
    Clock: <Clock className="w-7 h-7" />,
};

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLSpanElement>(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !hasAnimated.current) {
                    hasAnimated.current = true;
                    let start = 0;
                    const duration = 2000;
                    const step = (timestamp: number) => {
                        if (!start) start = timestamp;
                        const progress = Math.min((timestamp - start) / duration, 1);
                        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
                        setCount(Math.floor(eased * target));
                        if (progress < 1) requestAnimationFrame(step);
                    };
                    requestAnimationFrame(step);
                }
            },
            { threshold: 0.3 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [target]);

    return (
        <span ref={ref} className="tabular-nums">
            {count.toLocaleString()}{suffix}
        </span>
    );
}

export const StatsBanner = () => {
    return (
        <section className="py-4 px-4 sm:px-6 lg:px-8">
            <div className="relative py-16 bg-gradient-to-r from-primary via-primary/95 to-accent overflow-hidden rounded-3xl max-w-7xl mx-auto">
            {/* Decorative pattern */}
            <div className="absolute inset-0 opacity-[0.04]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-30 30v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
            />
            <div className="px-6 sm:px-10 lg:px-16 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                    {STATS.map((stat) => (
                        <div key={stat.id} className="text-center text-white group">
                            <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-2xl mb-4 group-hover:bg-white/20 transition-all duration-200 group-hover:shadow-lg group-hover:shadow-white/10 group-hover:scale-110">
                                <div className="text-secondary">
                                    {iconMap[stat.icon] || <Landmark className="w-7 h-7" />}
                                </div>
                            </div>
                            <p className="text-4xl md:text-5xl font-bold mb-2 font-display">
                                <AnimatedCounter target={stat.value} suffix={(stat as any).suffix || ''} />
                            </p>
                            <p className="text-sm text-white/70 font-medium uppercase tracking-wider">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
            </div>
        </section>
    );
};
