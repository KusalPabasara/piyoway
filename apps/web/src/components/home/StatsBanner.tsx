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
            <div className="night-glass-card max-w-5xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl px-4 py-8 sm:px-6 sm:py-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:divide-x divide-white/15">
                    {STATS.map((stat) => (
                        <div key={stat.id} className="flex flex-col items-center text-center text-white group px-2">
                            <div className="text-white/70 mb-3 group-hover:text-secondary transition-colors duration-200">
                                {iconMap[stat.icon] || <Landmark className="w-7 h-7" />}
                            </div>
                            <p className="text-3xl md:text-4xl font-bold mb-1 font-display">
                                <AnimatedCounter target={stat.value} suffix={(stat as any).suffix || ''} />
                            </p>
                            <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
