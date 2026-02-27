'use client';
import { useEffect, useState, useRef, useMemo } from 'react';
import { useWindowSize } from 'usehooks-ts';
import Globe from 'react-globe.gl';
import * as THREE from 'three';

import { CountryGeoData, SRI_LANKA_GEO, calculateDistanceKm } from '../../lib/geoData';

type ArcData = {
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
    color: string;
};

type TravelGlobeProps = {
    origin?: CountryGeoData;
};

export default function TravelGlobeInner({ origin }: TravelGlobeProps) {
    const globeRef = useRef<any>(null);
    const [globeReady, setGlobeReady] = useState(false);
    const [flightProgress, setFlightProgress] = useState(0); // 0 to 1
    const { width } = useWindowSize();

    // Responsive globe sizing
    const globeSize = useMemo(() => {
        if (!width) return 600;
        if (width < 768) return width - 32; // Mobile
        if (width < 1024) return 500; // Tablet
        return Math.min(width * 0.45, 650); // Desktop
    }, [width]);

    // Camera animation when origin changes (or when globe first becomes ready)
    useEffect(() => {
        if (!globeReady || !globeRef.current) return;

        let timeoutId1: NodeJS.Timeout;
        let animationFrameId: number;

        if (origin && origin.lat && origin.lng) {
            // Reset plane animation
            setFlightProgress(0);

            // STEP 1: Smoothly rotate and zoom completely into the selected country
            if (typeof globeRef.current.pointOfView === 'function') {
                globeRef.current.pointOfView({ lat: origin.lat, lng: origin.lng, altitude: 0.8 }, 3000); // 3 seconds, slower
            }

            // STEP 2: After a slight pause, pan smoothly to Sri Lanka exactly in sync with the plane
            timeoutId1 = setTimeout(() => {
                if (!globeRef.current) return; // Safety check

                // Animate the camera tracking to zoom out and show the full world path
                if (typeof globeRef.current.pointOfView === 'function') {
                    // Zoom out fully to see the whole path, slightly more zoomed out
                    const midLat = (origin.lat + SRI_LANKA_GEO.lat) / 2;
                    const midLng = (origin.lng + SRI_LANKA_GEO.lng) / 2;
                    const dist = calculateDistanceKm(origin.lat, origin.lng, SRI_LANKA_GEO.lat, SRI_LANKA_GEO.lng);
                    const alt = Math.max(1.8, Math.min(2.2, dist / 2500));
                    globeRef.current.pointOfView({ lat: midLat, lng: midLng, altitude: alt }, 7000); // Track plane over 7 seconds
                }

                // Animate the airplane flying smoothly
                const startTime = performance.now();
                const flightDuration = 7000; // Plane takes 7 seconds

                const animatePlane = (time: number) => {
                    const elapsed = time - startTime;
                    // Modulo ensures it loops 0->1 repeatedly
                    const rawProgress = (elapsed % flightDuration) / flightDuration;

                    // Smooth easing (easeInOutQuad) for a realistic flight speed
                    const progress = rawProgress < 0.5
                        ? 2 * rawProgress * rawProgress
                        : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

                    setFlightProgress(progress);

                    // Continuously request next frame
                    animationFrameId = requestAnimationFrame(animatePlane);
                };
                animationFrameId = requestAnimationFrame(animatePlane);

            }, 3500); // 3000ms zoom + 500ms slight pause before takeoff

        } else {
            // Default view
            setFlightProgress(0);
            if (typeof globeRef.current.pointOfView === 'function') {
                globeRef.current.pointOfView({ lat: 10, lng: 80, altitude: 2.5 }, 2000);
            }
        }

        // Re-enable manual zoom and rotation so the user can explore while plane loops
        const controls = globeRef.current.controls && globeRef.current.controls();
        if (controls) {
            controls.enableZoom = true;
        }

        return () => {
            if (timeoutId1) clearTimeout(timeoutId1);
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
        };
    }, [origin, globeReady]);

    // Data for the animated flight path arc
    const arcsData: ArcData[] = useMemo(() => {
        if (!origin) return [];
        return [{
            startLat: origin.lat,
            startLng: origin.lng,
            endLat: SRI_LANKA_GEO.lat,
            endLng: SRI_LANKA_GEO.lng,
            color: '#10b981' // Primary aesthetic color (emerald glow)
        }];
    }, [origin]);


    // Data for pulsing rings (highlighting the selected country and Sri Lanka)
    const ringsData = useMemo(() => {
        const rings = [
            { lat: SRI_LANKA_GEO.lat, lng: SRI_LANKA_GEO.lng, maxR: 4, propagationSpeed: 2, repeatPeriod: 1000, color: '#10b981' }
        ];
        if (origin) {
            rings.push({ lat: origin.lat, lng: origin.lng, maxR: 4, propagationSpeed: 2, repeatPeriod: 1000, color: '#f59e0b' });
        }
        return rings;
    }, [origin]);


    return (
        <div className="relative flex justify-center items-center w-full touch-none select-none">
            {/* Ambient glow behind globe */}
            <div className="absolute inset-0 bg-primary/20 blur-[100px] w-full h-full rounded-full z-0 transform scale-75 opacity-50" />

            <div className="relative z-10 cursor-grab active:cursor-grabbing">
                <Globe
                    ref={globeRef}
                    onGlobeReady={() => setGlobeReady(true)}
                    width={globeSize}
                    height={globeSize}
                    backgroundColor="rgba(0,0,0,0)"
                    globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                    bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"

                    // Arc configuration
                    arcsData={arcsData}
                    arcColor="color"
                    arcDashLength={0.05} // Small dashed lines
                    arcDashGap={0.05}    // Gap between dashes
                    arcDashInitialGap={0}
                    arcDashAnimateTime={7000} // The dashes flow at the exact same overall speed as the plane
                    arcsTransitionDuration={0}
                    arcStroke={0.5}


                    // Custom Layer: 3D Airplane
                    customLayerData={origin && flightProgress > 0 ? [origin] : []}
                    customThreeObject={() => {
                        // Create a tiny, stylized airplane using core Three primitives
                        const group = new THREE.Group();

                        // Fuselage (Body) - white
                        const fuselageGeometry = new THREE.ConeGeometry(0.5, 3, 8);
                        fuselageGeometry.rotateX(Math.PI / 2); // Point forward
                        const fuselageMaterial = new THREE.MeshLambertMaterial({ color: '#ffffff' });
                        const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
                        group.add(fuselage);

                        // Wings - gold/accent
                        const wingsGeometry = new THREE.BoxGeometry(3.5, 0.1, 0.8);
                        wingsGeometry.translate(0, 0, -0.2); // Move back slightly
                        const wingsMaterial = new THREE.MeshLambertMaterial({ color: '#f59e0b' }); // Emerald green: #10b981, Amber: #f59e0b
                        const wings = new THREE.Mesh(wingsGeometry, wingsMaterial);
                        group.add(wings);

                        // Tail - gold/accent
                        const tailGeometry = new THREE.BoxGeometry(1.2, 1, 0.4);
                        tailGeometry.translate(0, 0.5, -1.2);
                        const tail = new THREE.Mesh(tailGeometry, wingsMaterial);
                        group.add(tail);

                        // Scale the entire plane extremely small so it fits the globe
                        group.scale.set(1.5, 1.5, 1.5);

                        return group;
                    }}
                    customThreeObjectUpdate={(obj: any) => {
                        if (!origin || !globeRef.current) return;

                        // 1. Calculate current lat/lng via spherical interpolation (Slerp)
                        // This ensures the plane perfectly tracks the curved arc across the globe
                        const startVec = globeRef.current.getCoords(origin.lat, origin.lng, 0);
                        const endVec = globeRef.current.getCoords(SRI_LANKA_GEO.lat, SRI_LANKA_GEO.lng, 0);

                        // Convert coordinates into normalized vectors for Quaternions
                        const v1 = new THREE.Vector3(startVec.x, startVec.y, startVec.z).normalize();
                        const v2 = new THREE.Vector3(endVec.x, endVec.y, endVec.z).normalize();

                        const currentVec = v1.clone().lerp(v2, flightProgress).normalize();

                        // 2. Add an altitude curve (parabola) so the plane 'flies' off the surface
                        // Peak altitude happens at progress 0.5 (midpoint)
                        const peakAltitude = 0.2; // How high it flies off the globe
                        const altitudeProgress = Math.sin(flightProgress * Math.PI) * peakAltitude;

                        // Calculate the actual World X/Y/Z position given the sphere radius + altitude
                        // Assumes the globe has a radius of 100 units
                        const radius = 100 * (1 + altitudeProgress);
                        currentVec.multiplyScalar(radius);

                        obj.position.copy(currentVec);

                        // 3. Rotate the plane so it faces the destination AND stays upright
                        // Calculate a "forward" direction slightly ahead on the curve
                        const lookAheadVec = v1.clone().lerp(v2, Math.min(1, flightProgress + 0.01)).normalize().multiplyScalar(radius);
                        obj.lookAt(lookAheadVec);

                        // Ensure "up" is always pointing away from the center of the earth
                        obj.up.copy(currentVec).normalize();
                    }}

                    // Rings configuration (highlight origin)
                    ringsData={ringsData}
                    ringColor="color"
                    ringMaxRadius="maxR"
                    ringPropagationSpeed="propagationSpeed"
                    ringRepeatPeriod="repeatPeriod"
                />
            </div>
        </div>
    );
}
