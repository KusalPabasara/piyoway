'use client';
import React, { useMemo, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/* ── Google Material Symbols (inline SVGs, 24×24 viewBox) ── */
const MIcon = ({ d, className }: { d: string; className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d={d} />
    </svg>
);

const ICON_PATHS = {
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    explore: 'M12 10.9c-.61 0-1.1.49-1.1 1.1s.49 1.1 1.1 1.1c.61 0 1.1-.49 1.1-1.1s-.49-1.1-1.1-1.1zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2.19 12.19L6 18l3.81-8.19L18 6l-3.81 8.19z',
    search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
    person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
};

const TABS = [
    { icon: 'home' as const, href: '/' },
    { icon: 'explore' as const, href: '/explore' },
    { icon: 'search' as const, href: '/planner' },
    { icon: 'shield' as const, href: '/essentials' },
    { icon: 'person' as const, href: '/profile' },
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
                        <MIcon d={ICON_PATHS[TABS[activeIndex].icon]} className="w-6 h-6 text-white" />
                    </Link>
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
                            className="relative flex items-center justify-center w-12 h-12"
                        >
                            {!active && (
                                <MIcon
                                    d={ICON_PATHS[tab.icon]}
                                    className="w-[22px] h-[22px] text-base-content/45 transition-colors duration-300"
                                />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};
