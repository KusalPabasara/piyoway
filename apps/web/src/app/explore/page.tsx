import type { Metadata } from "next";
import { headers } from 'next/headers';
import { parse } from 'next-useragent';

export const metadata: Metadata = {
  title: "Explore Galle — Points of Interest",
  description:
    "Explore beaches, heritage sites, nature spots and local experiences across Galle, Sri Lanka. Filter by category and find your next adventure.",
  alternates: { canonical: "https://piyoway.com/explore" },
  keywords: [
    "things to do in Galle", "Galle attractions", "Galle Fort", "beaches in Galle",
    "Unawatuna beach", "Mirissa beach", "Hikkaduwa beach", "Sri Lankan food guide",
    "wildlife safari Sri Lanka", "cultural tours Sri Lanka", "adventure travel Sri Lanka",
  ],
  openGraph: {
    url: "https://piyoway.com/explore",
    title: "Explore Galle — Points of Interest | Piyoway",
    description: "Discover beaches, heritage sites and experiences in Galle, Sri Lanka.",
  },
};
import { Suspense } from 'react';
import { MobileExplorePage } from '../../components/mobile/MobileExplorePage';
import DesktopExploreContent from './DesktopExploreContent';

export default function ExplorePage() {
    const reqHeaders = headers();
    const userAgentStr = reqHeaders.get('user-agent') || '';
    const ua = parse(userAgentStr);

    if (ua.isMobile) {
        return (
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg"></span></div>}>
                <MobileExplorePage />
            </Suspense>
        );
    }

    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><span className="loading loading-spinner loading-lg"></span></div>}>
            <DesktopExploreContent />
        </Suspense>
    );
}
