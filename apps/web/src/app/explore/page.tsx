import { headers } from 'next/headers';
import { parse } from 'next-useragent';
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
