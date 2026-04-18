'use client';

import React from 'react';
import Image from 'next/image';
import { useTheme } from 'next-themes';

export const MobilePoweredBy = () => {
    const { theme, resolvedTheme } = useTheme();
    const activeTheme = resolvedTheme ?? theme;
    const isDarkTheme = activeTheme === 'sltour-dark' || activeTheme === 'dark';
    const logoSrc = isDarkTheme ? '/images/GmoraLogo.webp' : '/images/GmoraLogo2.webp';

    return (
        <div className="md:hidden px-5 pb-5 pt-1">
            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-base-300/60 bg-base-100/92 px-3 py-1.5 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.6)]">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-base-content/60">Powered by</span>
                <Image
                    src={logoSrc}
                    alt="Gmora - Code The Future"
                    width={86}
                    height={24}
                    className="h-4 w-auto object-contain"
                    unoptimized
                />
            </div>
        </div>
    );
};