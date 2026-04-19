'use client';
import { useEffect, useState, useRef, useMemo } from 'react';

// Suppress THREE.Clock deprecation warning from globe.gl / three-render-objects internals.
// This is a third-party library warning that cannot be fixed via upgrade (globe.gl latest still uses THREE.Clock).
if (typeof window !== 'undefined') {
    // eslint-disable-next-line no-console
    const _origWarn = console.warn.bind(console);
    // eslint-disable-next-line no-console
    console.warn = (...args: any[]) => {
        if (typeof args[0] === 'string' && args[0].includes('THREE.THREE.Clock')) return;
        _origWarn(...args);
    };
}

import Globe from 'react-globe.gl';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';

import { CountryGeoData, SRI_LANKA_GEO, calculateDistanceKm } from '../../lib/geoData';

type TravelGlobeProps = {
    origin?: CountryGeoData;
    originName?: string;
    alignRight?: boolean;
};

// Preload the GLB model once (module-level cache)
let cachedPlaneModel: THREE.Group | null = null;
const loader = new GLTFLoader();

const EARTH_TEXTURE_URL = '/images/globe/earth-blue-marble.jpg';
const EARTH_BUMP_URL = '/images/globe/earth-topology.png';

function preloadImage(src: string) {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.src = src;
}

preloadImage(EARTH_TEXTURE_URL);
preloadImage(EARTH_BUMP_URL);

loader.load('/models/plane_a340.glb', (gltf) => {
    cachedPlaneModel = gltf.scene;
    cachedPlaneModel.scale.set(0.003, 0.003, 0.003);
    // Add a subtle muddy yellow tint to the plane
    const tint = new THREE.Color('#b8960c');
    cachedPlaneModel.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (mat.color) {
                mat.color.lerp(tint, 0.25);
            }
        }
    });
});

// --- Arc curve replication helpers (matches three-globe internals exactly) ---

const GLOBE_RADIUS = 100;

function polar2Cartesian(lat: number, lng: number, relAltitude: number = 0): THREE.Vector3 {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (90 - lng) * Math.PI / 180;
    const r = GLOBE_RADIUS * (1 + relAltitude);
    const phiSin = Math.sin(phi);
    return new THREE.Vector3(
        r * phiSin * Math.cos(theta),
        r * Math.cos(phi),
        r * phiSin * Math.sin(theta)
    );
}

function geoInterpolate(
    a: [number, number],
    b: [number, number]
): ((t: number) => [number, number]) & { distance: number } {
    const toRad = Math.PI / 180;
    const toDeg = 180 / Math.PI;
    const x0 = a[0] * toRad, y0 = a[1] * toRad;
    const x1 = b[0] * toRad, y1 = b[1] * toRad;
    const cy0 = Math.cos(y0), sy0 = Math.sin(y0);
    const cy1 = Math.cos(y1), sy1 = Math.sin(y1);
    const kx0 = cy0 * Math.cos(x0), ky0 = cy0 * Math.sin(x0);
    const kx1 = cy1 * Math.cos(x1), ky1 = cy1 * Math.sin(x1);
    const haversin = (x: number) => { const s = Math.sin(x / 2); return s * s; };
    const d = 2 * Math.asin(Math.sqrt(
        haversin(y1 - y0) + cy0 * cy1 * haversin(x1 - x0)
    ));
    const k = Math.sin(d);
    const interpolate = (d
        ? (t: number): [number, number] => {
            const B = Math.sin(t *= d) / k;
            const A = Math.sin(d - t) / k;
            const x = A * kx0 + B * kx1;
            const y = A * ky0 + B * ky1;
            const z = A * sy0 + B * sy1;
            return [
                Math.atan2(y, x) * toDeg,
                Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg
            ];
        }
        : (): [number, number] => [x0 * toDeg, y0 * toDeg]
    ) as ((t: number) => [number, number]) & { distance: number };
    interpolate.distance = d;
    return interpolate;
}

function buildArcCurve(
    startLat: number, startLng: number,
    endLat: number, endLng: number
): THREE.CubicBezierCurve3 {
    const startPnt: [number, number] = [startLng, startLat];
    const endPnt: [number, number] = [endLng, endLat];
    const interpolate = geoInterpolate(startPnt, endPnt);
    const altitude = interpolate.distance / 2 * 0.5;
    const cpAlt = altitude * 1.5;
    const m1 = interpolate(0.25);
    const m2 = interpolate(0.75);
    const p0 = polar2Cartesian(startLat, startLng, 0);
    const p1 = polar2Cartesian(m1[1], m1[0], cpAlt);
    const p2 = polar2Cartesian(m2[1], m2[0], cpAlt);
    const p3 = polar2Cartesian(endLat, endLng, 0);
    return new THREE.CubicBezierCurve3(p0, p1, p2, p3);
}

export default function TravelGlobeInner({ origin, originName, alignRight = true }: TravelGlobeProps) {
    const globeRef = useRef<any>(null);
    const [globeReady, setGlobeReady] = useState(false);
    const [isFlying, setIsFlying] = useState(false);
    const [viewportWidth, setViewportWidth] = useState(() => {
        if (typeof window === 'undefined') return 1200;
        return document.documentElement.clientWidth || window.innerWidth || 1200;
    });
    const planeObjRef = useRef<THREE.Group | null>(null);
    const arcCurveRef = useRef<THREE.CubicBezierCurve3 | null>(null);
    const trailLineRef = useRef<Line2 | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        let rafId: number | null = null;
        const updateViewportWidth = () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                const nextWidth = document.documentElement.clientWidth || window.innerWidth || 1200;
                setViewportWidth((prev) => (Math.abs(prev - nextWidth) < 2 ? prev : nextWidth));
            });
        };

        updateViewportWidth();
        window.addEventListener('resize', updateViewportWidth, { passive: true });
        window.visualViewport?.addEventListener?.('resize', updateViewportWidth);

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener('resize', updateViewportWidth);
            window.visualViewport?.removeEventListener?.('resize', updateViewportWidth);
        };
    }, []);

    const TRAIL_SEGMENTS = 200;

    // Responsive globe sizing — full screen width canvas
    const globeSize = useMemo(() => {
        return Math.max(320, Math.round(viewportWidth || 1200));
    }, [viewportWidth]);

    // Camera animation when origin changes (or when globe first becomes ready)
    useEffect(() => {
        if (!globeReady || !globeRef.current) return;
        const globeInstance = globeRef.current;

        // Shift the camera view so the globe sphere renders on the right side of the canvas.
        // The offset scales down at tablet/mobile widths so the globe stays fully visible.
        const camera = globeRef.current.camera();
        if (camera) {
            camera.fov = 85;
            // >1200px desktop: 20% right-shift; 768-1200px tablet: 8%; <768px mobile: centered
            const shiftFactor = alignRight
                ? (viewportWidth > 1200 ? 0.2 : viewportWidth > 768 ? 0.08 : 0)
                : 0;
            const offsetX = Math.round(globeSize * shiftFactor);
            const offsetY = Math.round(globeSize * -0.01);
            camera.setViewOffset(globeSize, globeSize, -offsetX, offsetY, globeSize, globeSize);
            camera.updateProjectionMatrix();
        }

        let timeoutId1: NodeJS.Timeout;
        let timeoutId2: NodeJS.Timeout;
        let animationFrameId: number;

        // Remove previous trail line from scene
        if (trailLineRef.current) {
            const scene = globeRef.current.scene();
            scene.remove(trailLineRef.current);
            trailLineRef.current.geometry.dispose();
            (trailLineRef.current.material as THREE.Material).dispose();
            trailLineRef.current = null;
        }

        if (origin && origin.lat && origin.lng) {
            // Reset plane animation
            setIsFlying(false);

            // Disable controls during animations to prevent OrbitControls-vs-tween fight
            const controls = globeRef.current.controls?.();
            if (controls) {
                controls.enableRotate = false;
                controls.enableZoom = false;
            }

            // STEP 1: Smoothly rotate and zoom completely into the selected country
            if (typeof globeRef.current.pointOfView === 'function') {
                globeRef.current.pointOfView({ lat: origin.lat, lng: origin.lng, altitude: 0.8 }, 3000);
            }

            // STEP 2: After a slight pause, pan smoothly to Sri Lanka exactly in sync with the plane
            timeoutId1 = setTimeout(() => {
                if (!globeRef.current) return;

                setIsFlying(true); // Show the plane (single re-render)

                const curve = arcCurveRef.current;
                if (!curve) return;

                // Create the dashed trail line (fat line for visibility)
                const positions: number[] = [];
                for (let i = 0; i <= TRAIL_SEGMENTS; i++) {
                    const pt = curve.getPoint(i / TRAIL_SEGMENTS);
                    positions.push(pt.x, pt.y, pt.z);
                }

                const trailGeometry = new LineGeometry();
                trailGeometry.setPositions(positions);

                const trailMaterial = new LineMaterial({
                    color: 0x10b981,
                    linewidth: 3,
                    dashed: true,
                    dashSize: 3,
                    gapSize: 2,
                    dashScale: 1,
                    resolution: new THREE.Vector2(globeSize, globeSize),
                });

                const trailLine = new Line2(trailGeometry, trailMaterial);
                trailLine.computeLineDistances();
                trailLine.geometry.instanceCount = 0; // Start fully hidden
                trailLineRef.current = trailLine;

                const scene = globeRef.current.scene();
                scene.add(trailLine);

                // Build a geo-interpolator to track camera lat/lng with the plane
                const geoInterp = geoInterpolate(
                    [origin.lng, origin.lat],
                    [SRI_LANKA_GEO.lng, SRI_LANKA_GEO.lat]
                );
                const dist = calculateDistanceKm(origin.lat, origin.lng, SRI_LANKA_GEO.lat, SRI_LANKA_GEO.lng);
                const maxAlt = Math.max(1.8, Math.min(2.2, dist / 2500));

                // Animate the airplane directly via Three.js (no React re-renders)
                const startTime = performance.now();
                const flightDuration = 7000;
                let firstPassDone = false;

                const animatePlane = (time: number) => {
                    const obj = planeObjRef.current;

                    if (curve && obj) {
                        const elapsed = time - startTime;
                        const rawProgress = (elapsed % flightDuration) / flightDuration;

                        const easedProgress = rawProgress < 0.5
                            ? 2 * rawProgress * rawProgress
                            : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

                        // Clamp progress so the plane starts/ends above the globe surface, not inside it
                        const progress = 0.03 + easedProgress * 0.94;

                        // Move the plane directly on the Bezier arc curve
                        const position = curve.getPoint(progress);
                        obj.position.copy(position);

                        obj.up.copy(position).normalize();

                        const tangent = curve.getTangent(progress);
                        const lookTarget = position.clone().add(tangent);
                        obj.lookAt(lookTarget);

                        // Progressively reveal the dashed trail behind the plane
                        if (trailLineRef.current) {
                            const visibleSegments = Math.floor(easedProgress * TRAIL_SEGMENTS);
                            trailLineRef.current.geometry.instanceCount = visibleSegments;
                        }

                        // Track camera with the plane only on the first pass
                        if (!firstPassDone) {
                            const firstPassProgress = Math.min(elapsed / flightDuration, 1.0);
                            if (globeRef.current && typeof globeRef.current.pointOfView === 'function') {
                                const [camLng, camLat] = geoInterp(firstPassProgress);
                                const altProgress = 1 - Math.abs(firstPassProgress - 0.5) * 2;
                                const camAlt = 0.8 + (maxAlt - 0.8) * altProgress;
                                globeRef.current.pointOfView({ lat: camLat, lng: camLng, altitude: camAlt }, 0);
                            }

                            if (elapsed >= flightDuration) {
                                firstPassDone = true;
                                // Zoom out: camera above the path looking down
                                if (globeRef.current && typeof globeRef.current.pointOfView === 'function') {
                                    const midLat = (origin.lat + SRI_LANKA_GEO.lat) / 2;
                                    const midLng = (origin.lng + SRI_LANKA_GEO.lng) / 2;
                                    // Shift 30% of lat span toward origin for elevated top-down angle
                                    const latSpan = Math.abs(origin.lat - SRI_LANKA_GEO.lat);
                                    const direction = origin.lat >= SRI_LANKA_GEO.lat ? 1 : -1;
                                    const camLat = Math.max(-85, Math.min(85, midLat + latSpan * 0.3 * direction));
                                    // Boost altitude for large longitude spans (e.g. Canada) so both endpoints stay visible
                                    const lngDiff = Math.abs(origin.lng - SRI_LANKA_GEO.lng);
                                    const effectiveLngDiff = lngDiff > 180 ? 360 - lngDiff : lngDiff;
                                    const altBoost = effectiveLngDiff > 100 ? (effectiveLngDiff - 100) * 0.015 : 0;
                                    globeRef.current.pointOfView({ lat: camLat, lng: midLng, altitude: maxAlt + altBoost }, 2000);
                                }
                                // Re-enable controls after zoom-out completes
                                timeoutId2 = setTimeout(() => {
                                    const ctrl = globeRef.current?.controls?.();
                                    if (ctrl) {
                                        ctrl.enableRotate = true;
                                        ctrl.enableZoom = false;
                                        ctrl.rotateSpeed = Math.max(0.6, ctrl.rotateSpeed);
                                        ctrl.update();
                                    }
                                }, 2100);
                            }
                        }
                    }

                    animationFrameId = requestAnimationFrame(animatePlane);
                };
                animationFrameId = requestAnimationFrame(animatePlane);

            }, 3500);

        } else {
            // Default view
            setIsFlying(false);
            const controls = globeRef.current.controls?.();
            if (controls) {
                controls.enableRotate = false;
                controls.enableZoom = false;
            }
            if (typeof globeRef.current.pointOfView === 'function') {
                globeRef.current.pointOfView({ lat: 10, lng: 80, altitude: 2.5 }, 2000);
                timeoutId2 = setTimeout(() => {
                    const ctrl = globeRef.current?.controls?.();
                    if (ctrl) {
                        ctrl.enableRotate = true;
                        ctrl.enableZoom = false;
                        ctrl.rotateSpeed = Math.max(0.6, ctrl.rotateSpeed);
                        ctrl.update();
                    }
                }, 2100);
            }
        }

        // Configure damping (rotation/zoom enable is managed by tween lifecycle above)
        const ctrlSetup = globeRef.current.controls?.();
        if (ctrlSetup) {
            ctrlSetup.enableDamping = true;
            ctrlSetup.dampingFactor = 0.1;
            ctrlSetup.zoomSpeed = 0;
            ctrlSetup.enableZoom = false;
            ctrlSetup.minDistance = 200;  // Prevent zooming in so close the globe clips
            ctrlSetup.maxDistance = 600;  // Prevent zooming too far out
        }

        return () => {
            if (timeoutId1) clearTimeout(timeoutId1);
            if (timeoutId2) clearTimeout(timeoutId2);
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            // Clean up trail line
            if (trailLineRef.current && globeInstance) {
                const scene = globeInstance.scene();
                scene.remove(trailLineRef.current);
                trailLineRef.current.geometry.dispose();
                (trailLineRef.current.material as THREE.Material).dispose();
                trailLineRef.current = null;
            }
        };
    }, [origin, globeReady, alignRight, viewportWidth, globeSize]);

    // Pre-compute the Bezier curve that matches the arc's internal curve
    const arcCurve = useMemo(() => {
        if (!origin) {
            arcCurveRef.current = null;
            return null;
        }
        const curve = buildArcCurve(origin.lat, origin.lng, SRI_LANKA_GEO.lat, SRI_LANKA_GEO.lng);
        arcCurveRef.current = curve;
        return curve;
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

    // Data for beautiful location markers
    const markersData = useMemo(() => {
        const markers: { lat: number; lng: number; color: string; glowColor: string; label: string }[] = [
            { lat: SRI_LANKA_GEO.lat, lng: SRI_LANKA_GEO.lng, color: '#10b981', glowColor: 'rgba(16,185,129,0.4)', label: 'Sri Lanka' }
        ];
        if (origin) {
            markers.push({ lat: origin.lat, lng: origin.lng, color: '#f59e0b', glowColor: 'rgba(245,158,11,0.4)', label: originName || 'Origin' });
        }
        return markers;
    }, [origin, originName]);


    return (
        <div className="relative flex justify-center items-center touch-none select-none" style={{ width: globeSize + 300, height: globeSize + 300 }}>
            {/* Ambient glow behind globe */}
            <div className="absolute inset-0 bg-primary/20 blur-[100px] w-full h-full rounded-full z-0 transform scale-75 opacity-50 pointer-events-none" />

            <div className="relative z-10 cursor-grab active:cursor-grabbing">
                <Globe
                    ref={globeRef}
                    onGlobeReady={() => setGlobeReady(true)}
                    width={globeSize}
                    height={globeSize}
                    backgroundColor="rgba(0,0,0,0)"
                    globeImageUrl={EARTH_TEXTURE_URL}
                    bumpImageUrl={EARTH_BUMP_URL}


                    // Custom Layer: 3D Airplane
                    customLayerData={origin && isFlying ? [origin] : []}
                    customThreeObject={() => {
                        const wrapper = new THREE.Group();
                        if (cachedPlaneModel) {
                            const model = cachedPlaneModel.clone();
                            model.rotation.set(0, -Math.PI / 2, 0);
                            wrapper.add(model);
                        }
                        planeObjRef.current = wrapper;
                        return wrapper;
                    }}
                    customThreeObjectUpdate={() => {
                        // Animation is handled directly in requestAnimationFrame loop
                    }}

                    // Rings configuration (highlight origin)
                    ringsData={ringsData}
                    ringColor="color"
                    ringMaxRadius="maxR"
                    ringPropagationSpeed="propagationSpeed"
                    ringRepeatPeriod="repeatPeriod"

                    // Beautiful location markers
                    htmlElementsData={markersData}
                    htmlLat="lat"
                    htmlLng="lng"
                    htmlAltitude={0.01}
                    htmlElement={(d: any) => {
                        const el = document.createElement('div');
                        el.style.cssText = `
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            pointer-events: none;
                            transform: translate(-50%, -100%);
                        `;
                        el.innerHTML = `
                            <div style="
                                padding: 4px 10px;
                                background: ${d.color};
                                color: white;
                                font-size: 10px;
                                font-weight: 700;
                                border-radius: 12px;
                                white-space: nowrap;
                                letter-spacing: 0.5px;
                                text-transform: uppercase;
                                box-shadow: 0 2px 8px ${d.glowColor};
                            ">${d.label}</div>
                        `;
                        // Add pulse animation style
                        if (!document.getElementById('marker-pulse-style')) {
                            const style = document.createElement('style');
                            style.id = 'marker-pulse-style';
                            style.textContent = `
                                @keyframes markerPulse {
                                    0%, 100% { transform: scale(1); }
                                    50% { transform: scale(1.3); }
                                }
                            `;
                            document.head.appendChild(style);
                        }
                        return el;
                    }}
                />
            </div>
        </div>
    );
}
