import type { Metadata } from "next";
import { headers } from 'next/headers';
import { parse } from 'next-useragent';

export const metadata: Metadata = {
  title: "Explore Galle — Points of Interest",
  description:
    "Explore beaches, heritage sites, nature spots and experiences across Galle, Sri Lanka. Filter by category and find your next adventure.",
  alternates: { canonical: "https://piyoway.com/explore" },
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
