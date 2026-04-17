'use client';
import React, { useMemo, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConciergeBell } from 'lucide-react';

/* ── Google Material Symbols (inline SVGs, 24×24 viewBox) ── */
const MIcon = ({ d, className }: { d: string; className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d={d} />
    </svg>
);

const ICON_PATHS = {
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    explore: 'M12 10.9c-.61 0-1.1.49-1.1 1.1s.49 1.1 1.1 1.1c.61 0 1.1-.49 1.1-1.1s-.49-1.1-1.1-1.1zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2.19 12.19L6 18l3.81-8.19L18 6l-3.81 8.19z',
    planner: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-2 5h-5v5h5v-5z',
    discover: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
    guides: 'M11 9h2V2h-2v7zm8 2H5c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-9c0-1.1-.9-2-2-2zm0 11H5v-9h14v9zm-2-7H7v2h10v-2z',
};

const TABS = [
    { icon: 'home' as const, href: '/', label: 'Home' },
    { icon: 'explore' as const, href: '/explore', label: 'Explore' },
    { icon: 'planner' as const, href: '/planner', label: 'Planner' },
    { icon: 'discover' as const, href: '/discover', label: 'Discover' },
    { icon: 'guides' as const, href: '/YourServices', label: 'Services' },
];

const TAB_COUNT = TABS.length;
const BAR_H = 68;
const CIRCLE_R = 24;
const GAP = 22;
const NOTCH_R = CIRCLE_R + GAP;
const CURVE_SPREAD = 18;
const PEEK = 14;
const TOP_PAD = PEEK;

// Spring physics constants
const STIFFNESS = 200;
const DAMPING = 24;

const renderTabIcon = (icon: (typeof TABS)[number]['icon'], className: string) => {
    if (icon === 'guides') {
        return <ConciergeBell className={className} />;
    }

    return <MIcon d={ICON_PATHS[icon]} className={className} />;
};

function buildBarPath(cx: number, w: number): string {
    const barTop = TOP_PAD;
    const lStart = cx - NOTCH_R - CURVE_SPREAD;
    const rEnd = cx + NOTCH_R + CURVE_SPREAD;
    const dipY = barTop + NOTCH_R * 1.0;

    return [
        `M0,${barTop}`,
        `H${lStart}`,
        `C${lStart + CURVE_SPREAD},${barTop} ${cx - NOTCH_R},${dipY} ${cx},${dipY}`,
        `C${cx + NOTCH_R},${dipY} ${rEnd - CURVE_SPREAD},${barTop} ${rEnd},${barTop}`,
        `H${w}`,
        `V${barTop + BAR_H}`,
        `H0`,
        'Z',
    ].join(' ');
}

/** Spring-physics animated value. Snaps on first mount, animates afterward. */
function useSpringValue(target: number) {
    const [value, setValue] = React.useState(target);
    const ref = React.useRef({
        pos: target,
        vel: 0,
        target,
        raf: 0,
        initialized: false,
        lastTime: 0,
    });

    React.useLayoutEffect(() => {
        if (!ref.current.initialized && target > 0) {
            ref.current.initialized = true;
            ref.current.pos = target;
            ref.current.target = target;
            ref.current.vel = 0;
            setValue(target);
            return;
        }

        ref.current.target = target;
        if (!ref.current.initialized) return;

        ref.current.lastTime = performance.now();

        const step = (now: number) => {
            const dt = Math.min((now - ref.current.lastTime) / 1000, 0.064);
            ref.current.lastTime = now;

            const x = ref.current.pos - ref.current.target;
            const accel = -STIFFNESS * x - DAMPING * ref.current.vel;

            ref.current.vel += accel * dt;
            ref.current.pos += ref.current.vel * dt;

            if (Math.abs(x) < 0.15 && Math.abs(ref.current.vel) < 0.15) {
                ref.current.pos = ref.current.target;
                ref.current.vel = 0;
                setValue(ref.current.target);
                ref.current.raf = 0;
                return;
            }

            setValue(ref.current.pos);
            ref.current.raf = requestAnimationFrame(step);
        };

        if (!ref.current.raf) {
            ref.current.raf = requestAnimationFrame(step);
        }

        return () => {
            if (ref.current.raf) {
                cancelAnimationFrame(ref.current.raf);
                ref.current.raf = 0;
            }
        };
    }, [target]);

    return value;
}

export const MobileBottomNav = () => {
    const pathname = usePathname();
    const [barWidth, setBarWidth] = React.useState(0);
    const navRef = React.useRef<HTMLElement>(null);
    const glassRef = React.useRef<HTMLDivElement>(null);
    const circleRef = React.useRef<HTMLDivElement>(null);

    React.useLayoutEffect(() => {
        const measure = () => {
            if (navRef.current) setBarWidth(navRef.current.offsetWidth);
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);

    const activeIndex = useMemo(() => {
        if (pathname === '/') return 0;
        const idx = TABS.findIndex((t, i) => i > 0 && pathname?.startsWith(t.href));
        return idx >= 0 ? idx : 0;
    }, [pathname]);

    const slotW = barWidth > 0 ? barWidth / TAB_COUNT : 0;
    const targetCx = slotW * activeIndex + slotW / 2;

    const animatedCx = useSpringValue(targetCx);

    const svgH = TOP_PAD + BAR_H;
    const circleTop = TOP_PAD - CIRCLE_R + 10;

    // Update clip-path and circle on each spring frame
    const updateRefs = useCallback(() => {
        if (glassRef.current && barWidth > 0) {
            glassRef.current.style.clipPath = `path("${buildBarPath(animatedCx, barWidth)}")`;
        }
        if (circleRef.current) {
            circleRef.current.style.transform = `translateX(${animatedCx - CIRCLE_R}px)`;
        }
    }, [animatedCx, barWidth]);

    React.useLayoutEffect(updateRefs, [updateRefs]);

    const ready = barWidth > 0 && animatedCx > 0;

    return (
        <nav
            ref={navRef}
            className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none"
            style={{
                height: svgH,
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
        >
            {/* Frosted glass bar with clip-path notch */}
            {ready && (
                <div
                    ref={glassRef}
                    className="absolute inset-0 pointer-events-none bg-base-100/75 backdrop-blur-2xl border-t border-base-300/50"
                    style={{
                        clipPath: `path("${buildBarPath(animatedCx, barWidth)}")`,
                        boxShadow: '0 -4px 30px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.18)',
                    }}
                />
            )}

            {/* Floating active circle */}
            {ready && (
                <div
                    ref={circleRef}
                    className="absolute pointer-events-auto"
                    style={{
                        width: CIRCLE_R * 2,
                        height: CIRCLE_R * 2,
                        left: 0,
                        top: circleTop,
                        transform: `translateX(${animatedCx - CIRCLE_R}px)`,
                    }}
                >
                    <Link
                        href={TABS[activeIndex].href}
                        className="flex items-center justify-center w-full h-full rounded-full bg-accent shadow-lg shadow-accent/30"
                    >
                        {renderTabIcon(TABS[activeIndex].icon, 'w-6 h-6 text-white')}
                    </Link>
                </div>
            )}

            {/* Active tab label */}
            {ready && (
                <div
                    className="absolute pointer-events-none text-center"
                    style={{
                        left: 0,
                        width: barWidth,
                        top: TOP_PAD + BAR_H - 18,
                    }}
                >
                    <span
                        className="text-[10px] font-semibold text-accent transition-all duration-300"
                        style={{
                            position: 'absolute',
                            left: animatedCx,
                            transform: 'translateX(-50%)',
                        }}
                    >
                        {TABS[activeIndex].label}
                    </span>
                </div>
            )}

            {/* Tab icons */}
            <div
                className="absolute left-0 right-0 flex items-center justify-around pointer-events-auto px-2"
                style={{
                    top: TOP_PAD + 4,
                    height: CIRCLE_R * 2,
                }}
            >
                {TABS.map((tab, i) => {
                    const active = i === activeIndex;
                    return (
                        <Link
                            key={tab.href}
                            href={tab.href}
                            className="relative flex flex-col items-center justify-center w-12 h-12 gap-0.5"
                        >
                            {!active && (
                                <>
                                    {renderTabIcon(tab.icon, 'w-[22px] h-[22px] text-base-content/45 transition-colors duration-300')}
                                    <span className="text-[9px] font-medium text-base-content/40 leading-none whitespace-nowrap">
                                        {tab.label}
                                    </span>
                                </>
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};
