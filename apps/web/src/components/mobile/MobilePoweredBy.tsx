'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export const MobilePoweredBy = () => {
    return (
        <div className="md:hidden px-5 pb-5 pt-1 flex flex-col items-center gap-2">
            {/* Legal links */}
            <div className="flex items-center gap-4 text-[11px] text-base-content/45 font-medium">
                <Link href="/terms" className="hover:text-primary transition-colors active:text-primary">
                    Terms of Service
                </Link>
                <span className="text-base-content/20">·</span>
                <Link href="/privacy" className="hover:text-primary transition-colors active:text-primary">
                    Privacy Policy
                </Link>
            </div>
            {/* Powered by pill */}
            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-base-300/60 bg-base-100/92 px-3 py-1.5 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.6)]">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-base-content/60">Powered by</span>
                {/*
                 * Use CSS-only theme detection via data-theme on <html>.
                 * next-themes injects a blocking script that sets data-theme BEFORE
                 * React hydrates, so these selectors are always correct on first paint —
                 * no JS resolvedTheme needed, no flash of wrong logo.
                 */}
                {/* Light logo — visible by default, hidden when dark theme is active */}
                <Image
                    src="/images/GmoraLogo2.webp"
                    alt="Gmora - Code The Future"
                    width={86}
                    height={24}
                    className="h-4 w-auto object-contain [:root[data-theme='sltour-dark']_&]:hidden"
                    unoptimized
                />
                {/* Dark logo — hidden by default, shown when dark theme is active */}
                <Image
                    src="/images/GmoraLogo.webp"
                    alt="Gmora - Code The Future"
                    width={86}
                    height={24}
                    className="h-4 w-auto object-contain hidden [:root[data-theme='sltour-dark']_&]:block"
                    unoptimized
                />
            </div>
        </div>
    );
};

type AuthPoweredByProps = {
    className?: string;
    labelClassName?: string;
    containerClassName?: string;
    logoClassName?: string;
};

export const AuthPoweredBy = ({
    className = 'hidden lg:block',
    labelClassName,
    containerClassName,
    logoClassName = 'h-4 w-auto object-contain',
}: AuthPoweredByProps) => {
    const resolvedLabelClassName = labelClassName ?? 'text-[10px] font-semibold uppercase tracking-wide text-base-content/55 [:root[data-theme=\'sltour-dark\']_&]:text-white/75';
    const resolvedContainerClassName = containerClassName ?? 'mx-auto flex w-fit items-center gap-2 rounded-full bg-transparent px-0 py-0 shadow-none backdrop-blur-0 border-0';

    return (
        <div className={className}>
            <div className={resolvedContainerClassName}>
                <span className={resolvedLabelClassName}>Powered by</span>
                {/* Light logo */}
                <Image
                    src="/images/GmoraLogo2.webp"
                    alt="Gmora - Code The Future"
                    width={86}
                    height={24}
                    className={`${logoClassName} [:root[data-theme='sltour-dark']_&]:hidden`}
                    unoptimized
                />
                {/* Dark logo */}
                <Image
                    src="/images/GmoraLogo.webp"
                    alt="Gmora - Code The Future"
                    width={86}
                    height={24}
                    className={`${logoClassName} hidden [:root[data-theme='sltour-dark']_&]:block`}
                    unoptimized
                />
            </div>
        </div>
    );
};