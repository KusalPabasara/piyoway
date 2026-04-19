import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { CountryGeoData } from '../../lib/geoData';

type TravelGlobeProps = {
    origin?: CountryGeoData;
    originName?: string;
    alignRight?: boolean;
};

// Next.js dynamic import with SSR disabled prevents hydration errors
// and solves the issue of passing React Refs out of WebGL contexts.
const TravelGlobeInner = dynamic(() => import('./TravelGlobeInner'), {
    ssr: false,
    loading: () => (
        <div className="relative flex justify-center items-center w-full">
            <div className="rounded-full bg-base-300/20 animate-pulse w-[300px] h-[300px] md:w-[500px] md:h-[500px]" />
        </div>
    )
});

export default function TravelGlobe(props: TravelGlobeProps) {
    useEffect(() => {
        void import('./TravelGlobeInner');
    }, []);

    return <TravelGlobeInner {...props} />;
}
