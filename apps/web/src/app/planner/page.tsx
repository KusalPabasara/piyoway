'use client';
import React, { useState, useMemo, useCallback, useEffect, Suspense, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MapPin, Search, CalendarDays, Check, Wrench, ArrowRight, ArrowLeft } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { ThemeToggle } from '../../components/ThemeToggle';
import { MobileBottomNav } from '../../components/mobile/MobileBottomNav';
import { useTripCartStore, StoreTripData } from '../../store/tripCartStore';
import { TripCartItem, TripCartData } from '../../components/planner/tripCartTypes';
import { usePois } from '../../hooks/usePois';
import { useAuth } from '../../context/AuthContext';
import { createItinerary, getUserItineraries, updateTripStatus } from '../../services/trip.service';
import dynamic from 'next/dynamic';

function StepLoading({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-16">
      <span className="loading loading-spinner loading-lg text-primary"></span>
      {label && <span className="ml-3 text-base-content/60">{label}</span>}
    </div>
  );
}

const TripSetupStep = dynamic(() => import('../../components/planner/steps/TripSetupStep').then(m => m.TripSetupStep), { ssr: false, loading: () => <StepLoading /> });
const AddPlacesStep = dynamic(() => import('../../components/planner/steps/AddPlacesStep').then(m => m.AddPlacesStep), { ssr: false, loading: () => <StepLoading /> });
const PreferencesStep = dynamic(() => import('../../components/planner/steps/PreferencesStep').then(m => m.PreferencesStep), { ssr: false, loading: () => <StepLoading /> });
const GuideSelectionStep = dynamic(() => import('../../components/planner/steps/GuideSelectionStep').then(m => m.GuideSelectionStep), { ssr: false, loading: () => <StepLoading /> });
const ReviewStep = dynamic(() => import('../../components/planner/steps/ReviewStep').then(m => m.ReviewStep), { ssr: false, loading: () => <StepLoading /> });
const OrganizeStep = dynamic(() => import('../../components/planner/steps/OrganizeStep').then(m => m.OrganizeStep), { ssr: false, loading: () => <StepLoading /> });
const ManualBuilderView = dynamic(() => import('../../components/planner/ManualBuilderView').then(m => m.ManualBuilderView), { ssr: false, loading: () => <StepLoading label="Loading builder..." /> });

const isAdminRole = (role?: string) => role === 'ADMIN' || role === 'SUPERADMIN';

const TripMap = dynamic(() => import('../../components/planner/TripMap').then(m => m.TripMap), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-base-100 flex items-center justify-center animate-pulse"><span className="loading loading-spinner loading-lg text-primary"></span></div>
});

export default function TripPlannerPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-base-100 flex items-center justify-center"><span className="loading loading-spinner loading-lg text-primary"></span></div>}>
            <TripPlannerContent />
        </Suspense>
    );
}

function TripPlannerContent() {
    const [isMapOpen, setIsMapOpen] = useState(false);
    const { isAuthenticated, user, loading: authLoading, logout } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { trips, activeTripId, addItem, removeItem, updateItem, setCartName, createTrip, setTripStep, setActiveTrip, setTrips } = useTripCartStore();
    const { pois: allPois } = usePois();

    // Handle ?trip=<id> query param — load specific trip from backend
    useEffect(() => {
        const tripIdParam = searchParams.get('trip');
        if (!tripIdParam || !isAuthenticated) return;

        // Check if this trip is already in the store
        const existsInStore = trips.some(t => t.id === tripIdParam);
        if (existsInStore) {
            setActiveTrip(tripIdParam);
            // Navigate to step 2 (Places) if currently on step 1
            const trip = trips.find(t => t.id === tripIdParam);
            if (trip && (trip.currentStep || 1) <= 1) {
                setTripStep(3, tripIdParam);
            }
            return;
        }

        // Fetch from backend and hydrate store
        getUserItineraries().then((response: any) => {
            const backendTrips = Array.isArray(response) ? response : [];
            const target = backendTrips.find((t: any) => t.id === tripIdParam);
            if (target) {
                const mappedTrips: StoreTripData[] = backendTrips.map((t: any) => ({
                    id: t.id,
                    name: t.title,
                    durationDays: t.daysCount,
                    travelers: t.travelers || 2,
                    maxItemsCapacity: t.daysCount * 3,
                    currentStep: 3,
                    tripStyle: t.preferencesSnapshot?.travelStyle ? [t.preferencesSnapshot.travelStyle] : [],
                    items: t.items?.map((item: any) => ({
                        id: item.id,
                        poiId: item.poiId,
                        type: 'destination',
                        title: item.snapshotTitle || item.notes || 'Item',
                        location: item.snapshotLocation || 'Sri Lanka',
                        image: item.snapshotImageUrl,
                        category: item.snapshotCategory,
                        day: item.dayNumber,
                        time: item.timeBlock
                    })) || []
                }));
                setTrips(mappedTrips);
                setActiveTrip(tripIdParam);
                setTripStep(3, tripIdParam);
            }
        }).catch(console.error);
    }, [searchParams, isAuthenticated]);

    // The Currently Selected Trip
    const activeTrip = useMemo(() => {
        if (!activeTripId) return null;
        return trips.find(t => t.id === activeTripId) || null;
    }, [trips, activeTripId]);

    // Fallback if no trip is selected (or we just arrived newly)
    const displayCart: TripCartData = activeTrip ? activeTrip : { name: 'My Sri Lanka Trip', items: [] };

    // Build map markers from cart items
    const mapMarkers = useMemo(() => {
        if (!activeTrip) return [];

        const TIME_PRIORITY: Record<string, number> = {
            'Morning': 1,
            'Lunchtime': 2,
            'Afternoon': 3,
            'Evening': 4
        };

        const markersWithCoords = [...activeTrip.items]
            .sort((a, b) => {
                const dayA = a.day ?? 0;
                const dayB = b.day ?? 0;
                if (dayA !== dayB) return dayA - dayB;

                const timeA = TIME_PRIORITY[a.time || ''] || 5;
                const timeB = TIME_PRIORITY[b.time || ''] || 5;
                return timeA - timeB;
            })
            .map((item) => {
                const poi = allPois.find(
                    (p) => p.title === item.title || p.region === item.location
                );
                if (poi?.coordinates) {
                    return {
                        lat: poi.coordinates.lat,
                        lng: poi.coordinates.lng,
                        label: item.title,
                        day: item.day,
                    };
                }
                return null;
            })
            .filter((m): m is NonNullable<typeof m> => m !== null);

        let stopCounter = 0;
        return markersWithCoords.map(m => {
            if (m.day && m.day > 0) {
                stopCounter++;
                return { ...m, stopNumber: stopCounter };
            }
            return m;
        });
    }, [activeTrip, allPois]);

    const currentStep = activeTrip?.currentStep || 1;

    // Temporary local state for Step 1 before it commits (if no active trip exists yet)
    const [setupState, setSetupState] = useState({ name: 'My New Trip', days: 3 });
    const [dashboardSelectedTripId, setDashboardSelectedTripId] = useState<string | null>(activeTripId);
    const [dashboardSelectedTrip, setDashboardSelectedTrip] = useState<{ id: string; name: string; days: number; items: any[] } | null>(null);
    const [isCreatingTrip, setIsCreatingTrip] = useState(false);
    const [setupViewMode, setSetupViewMode] = useState<'list' | 'create'>('list');
    const [isMobileView, setIsMobileView] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mediaQuery = window.matchMedia('(max-width: 1023px)');
        const handleMedia = (event: MediaQueryList | MediaQueryListEvent) => setIsMobileView(event.matches);

        handleMedia(mediaQuery);

        if (typeof mediaQuery.addEventListener === 'function') {
            mediaQuery.addEventListener('change', handleMedia);
            return () => mediaQuery.removeEventListener('change', handleMedia);
        }

        mediaQuery.addListener(handleMedia);
        return () => mediaQuery.removeListener(handleMedia);
    }, []);

    useEffect(() => {
        if (!isProfileMenuOpen) return;

        const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
            const target = event.target as Node;
            if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
                setIsProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsidePointer);
        document.addEventListener('touchstart', handleOutsidePointer);

        return () => {
            document.removeEventListener('mousedown', handleOutsidePointer);
            document.removeEventListener('touchstart', handleOutsidePointer);
        };
    }, [isProfileMenuOpen]);

    // Handler for creating a new trip from the TripSetupStep form
    const handleCreateTripSubmit = async () => {
        if (!isAuthenticated) {
            alert("Please log in first to save your trip and continue.");
            return;
        }
        if (!setupState.name.trim()) {
            alert("Please enter a trip name.");
            return;
        }

        setIsCreatingTrip(true);
        try {
            const response = await createItinerary({
                regionSlug: 'galle',
                title: setupState.name.trim(),
                daysCount: setupState.days,
                preferencesSnapshot: {}
            });
            const realId = response.id;
            const id = createTrip(setupState.name.trim(), setupState.days, 2, [], realId);
            useTripCartStore.getState().setActiveTrip(id);
            setTimeout(() => useTripCartStore.getState().setTripStep(2, id), 0);
        } catch (error: any) {
            alert(error.message || "Failed to create trip.");
        } finally {
            setIsCreatingTrip(false);
        }
    };

    const handleNextStep = async () => {
        if (currentStep === 1) {
            // Check auth before Committing Trip Setup
            if (!isAuthenticated) {
                alert("Please log in first to save your trip and continue.");
                return;
            }

            // If user selected an existing trip from the dashboard
            if (dashboardSelectedTripId) {
                // Check if trip already exists in the Zustand store
                const storeTrips = useTripCartStore.getState().trips;
                const existsInStore = storeTrips.some(t => t.id === dashboardSelectedTripId);

                if (!existsInStore && dashboardSelectedTrip) {
                    // Create the trip in the store from backend data
                    createTrip(
                        dashboardSelectedTrip.name,
                        dashboardSelectedTrip.days,
                        2,
                        [],
                        dashboardSelectedTrip.id
                    );
                }

                useTripCartStore.getState().setActiveTrip(dashboardSelectedTripId);
                useTripCartStore.getState().setTripStep(2, dashboardSelectedTripId);
                return;
            }

            // If creating a brand new trip - use handleCreateTripSubmit instead
            await handleCreateTripSubmit();
        } else if (currentStep === 6) {
            // Finish Trip — mark as completed, clear active state, and navigate to profile
            if (activeTrip?.backendItineraryId) {
                try {
                    await updateTripStatus(activeTrip.backendItineraryId, 'COMPLETED');
                } catch (err) {
                    console.error('Failed to update trip status to COMPLETED:', err);
                }
            }
            setActiveTrip(null);
            router.push('/profile');
        } else if (currentStep < 6) {
            console.log('DEBUG: Step > 1, advancing to step', currentStep + 1);
            if (activeTripId) {
                setTripStep(currentStep + 1, activeTripId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    };

    const handleBackStep = () => {
        if (currentStep > 1 && activeTripId) {
            setTripStep(currentStep - 1, activeTripId);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        if (currentStep === 3) {
            setDashboardSelectedTripId(null);
        }
    };

    const steps = [
        { num: 1, title: 'Setup', icon: MapPin },
        { num: 2, title: 'Preferences', icon: Sparkles },
        { num: 3, title: 'Places', icon: Search },
        { num: 4, title: 'Organize', icon: CalendarDays },
        { num: 5, title: 'Guide', icon: Wrench },
        { num: 6, title: 'Review', icon: Check },
    ];

    return (
        <div className={`min-h-screen flex flex-col font-sans ${isMobileView ? 'bg-base-200/30 pb-28 overflow-x-hidden' : 'bg-base-200/40'}`}>
            {isMobileView ? (
                <div className="fixed left-0 right-0 top-0 z-40 border-b border-base-300/40 bg-base-100/85 backdrop-blur-2xl">
                    <div className="px-5 pb-3 pt-4">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="navbar-brand-logo relative block h-11 w-[140px] shrink-0">
                                <Image src="/images/logo1.webp" alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
                                <Image src="/images/logo2.webp" alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
                            </Link>
                            <div className="flex items-center gap-2.5">
                                <ThemeToggle />
                                {!authLoading && user ? (
                                    <div className="relative" ref={profileMenuRef}>
                                        <button
                                            type="button"
                                            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                                            className="flex items-center gap-2 rounded-2xl border border-base-300/70 bg-base-100/85 px-2.5 py-2 shadow-sm"
                                        >
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                                                {user.email.charAt(0).toUpperCase()}
                                            </span>
                                            <span className="max-w-[72px] truncate text-xs font-bold text-base-content/80">{user.email.split('@')[0]}</span>
                                        </button>
                                        {isProfileMenuOpen && (
                                            <ul className="absolute right-0 z-[70] mt-3 w-52 rounded-box border border-base-200 bg-base-100 p-2 text-base-content shadow-lg">
                                                <li>
                                                    <Link href="/profile" className="rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Profile</Link>
                                                </li>
                                                <li>
                                                    <Link href="/itinerary" className="rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>My Trips</Link>
                                                </li>
                                                {isAdminRole(user.role) && (
                                                    <li>
                                                        <Link href="/admin" className="rounded-lg px-3 py-2 text-sm" onClick={() => setIsProfileMenuOpen(false)}>Admin Dashboard</Link>
                                                    </li>
                                                )}
                                                <div className="my-1 h-px bg-base-200" />
                                                <li>
                                                    <button
                                                        onClick={() => {
                                                            setIsProfileMenuOpen(false);
                                                            logout();
                                                        }}
                                                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-error"
                                                    >
                                                        Sign Out
                                                    </button>
                                                </li>
                                            </ul>
                                        )}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                    <div className="h-[1px] bg-gradient-to-r from-transparent via-base-content/[0.1] to-transparent" />
                </div>
            ) : (
                <Header />
            )}

            <main className={`flex-1 ${isMobileView ? 'pt-[9.25rem] pb-8 overflow-x-hidden' : 'pt-24 pb-16'}`}>
                {/* Animated Stepper Header */}
                <div className={isMobileView
                    ? 'fixed left-0 right-0 top-[4.6rem] z-30 mb-4 border-y border-base-300/40 bg-base-100/88 px-4 py-3 backdrop-blur-2xl'
                    : 'max-w-5xl mx-auto px-4 sm:px-6 mb-6 sm:mb-10'}>
                    <div className={isMobileView ? 'mx-auto max-w-5xl flex items-center justify-between relative' : 'flex items-center justify-between relative'}>
                        {/* Background track line */}
                        <div className="absolute left-[8%] right-[8%] top-[18px] sm:top-[24px] h-[3px] bg-base-300 rounded-full -z-10" />
                        {/* Animated progress fill line */}
                        <motion.div
                            className="absolute left-[8%] top-[18px] sm:top-[24px] h-[3px] bg-primary rounded-full -z-[5]"
                            initial={false}
                            animate={{ width: `${Math.max(0, ((currentStep - 1) / (steps.length - 1)) * 84)}%` }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30, mass: 0.8 }}
                        />
                        {steps.map((step) => {
                            const Icon = step.icon;
                            const isActive = currentStep === step.num;
                            const isCompleted = currentStep > step.num;
                            const canNavigate = activeTripId && (step.num <= currentStep + 1);

                            const handleStepClick = () => {
                                if (!activeTripId) return; // Must have an active trip to navigate via stepper
                                // Can go back anywhere, but only forward max 1 step
                                if (step.num <= currentStep + 1) {
                                    setTripStep(step.num, activeTripId);
                                }
                            };

                            return (
                                <div
                                    key={step.num}
                                    className={`flex flex-col items-center gap-1.5 sm:gap-3 px-1 sm:px-4 relative ${canNavigate ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-50'}`}
                                    onClick={canNavigate ? handleStepClick : undefined}
                                >
                                    <motion.div
                                        className={`w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${isActive ? 'border-primary bg-primary text-white shadow-lg shadow-primary/30'
                                            : isCompleted ? 'border-primary bg-primary text-white'
                                                : 'border-base-300 bg-base-200 text-base-content/55'
                                            }`}
                                        initial={false}
                                        animate={{
                                            scale: isActive ? 1.15 : 1,
                                        }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                                    >
                                        {isCompleted ? (
                                            <motion.div
                                                initial={{ scale: 0, rotate: -90 }}
                                                animate={{ scale: 1, rotate: 0 }}
                                                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                                            >
                                                <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                                            </motion.div>
                                        ) : (
                                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                                        )}
                                    </motion.div>
                                    <motion.span
                                        className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider hidden sm:block ${isActive ? 'text-primary' : isCompleted ? 'text-base-content/80' : 'text-base-content/55'
                                            }`}
                                        initial={false}
                                        animate={{ opacity: isActive ? 1 : isCompleted ? 0.8 : 0.6, y: isActive ? -1 : 0 }}
                                        transition={{ duration: 0.3 }}
                                    >{step.title}</motion.span>
                                    {/* Active step dot indicator */}
                                    {isActive && (
                                        <motion.div
                                            className="absolute -bottom-2 sm:-bottom-3 w-1.5 h-1.5 rounded-full bg-primary"
                                            layoutId="activeStepDot"
                                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Elevated Content Container */}
                <div className={`max-w-5xl mx-auto px-4 sm:px-6 ${isMobileView ? 'px-4' : ''}`}>
                    <div className="bg-base-100 rounded-2xl sm:rounded-3xl shadow-card border border-base-300/50 p-5 sm:p-8 glow-accent">
                        <AnimatePresence mode="wait">
                            {currentStep === 1 && (
                                <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <TripSetupStep
                                        initialName={setupState.name}
                                        initialDays={setupState.days}
                                        initialSelectedTripId={dashboardSelectedTripId}
                                        onUpdate={(name, days) => {
                                            setSetupState({ name, days });
                                        }}
                                        onSelectExisting={(id, tripData) => {
                                            setDashboardSelectedTripId(id ? id : null);
                                            setDashboardSelectedTrip(tripData || null);
                                        }}
                                        onCreateSubmit={handleCreateTripSubmit}
                                        isCreating={isCreatingTrip}
                                        onViewModeChange={(mode) => setSetupViewMode(mode)}
                                    />
                                </motion.div>
                            )}
                            {currentStep === 2 && (
                                <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="text-center mb-6 sm:mb-8">
                                        <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary mb-2">Your Preferences</h2>
                                        <p className="text-sm sm:text-base text-base-content/60">Help us tailor your perfect trip — we&apos;ll use this to suggest places.</p>
                                    </div>
                                    <PreferencesStep />
                                </motion.div>
                            )}
                            {currentStep === 3 && (
                                <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <AddPlacesStep />
                                </motion.div>
                            )}
                            {currentStep === 4 && (
                                <motion.div key="step4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="text-center mb-6 sm:mb-8">
                                        <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary mb-2">Organize Your Days</h2>
                                        <p className="text-sm sm:text-base text-base-content/60">Schedule your places and let AI optimize your route.</p>
                                    </div>
                                    <OrganizeStep />
                                </motion.div>
                            )}
                            {currentStep === 5 && (
                                <motion.div key="step5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="text-center mb-6 sm:mb-8">
                                        <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary mb-2">Need a Local Guide?</h2>
                                        <p className="text-sm sm:text-base text-base-content/60">Optional: Connect with an expert local guide.</p>
                                    </div>
                                    <GuideSelectionStep />
                                </motion.div>
                            )}
                            {currentStep === 6 && (
                                <motion.div key="step6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <ReviewStep />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
                {/* Global Wizard Footer Navigation */}
                <div className={`max-w-5xl mx-auto px-4 sm:px-6 mt-8 sm:mt-12 flex justify-center ${isMobileView ? 'mb-3' : ''}`}>
                    <div className="planner-footer-nav flex items-center gap-2 sm:gap-4 p-1.5 sm:p-2 rounded-full border shadow-soft">
                        {currentStep > 1 && (
                            <button
                                onClick={handleBackStep}
                                className="planner-back-btn btn btn-ghost btn-sm sm:btn-md rounded-full px-3 sm:px-6 font-bold"
                            >
                                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-1" />
                                <span className="hidden sm:inline">Back</span>
                            </button>
                        )}

                        <button
                            onClick={handleNextStep}
                            disabled={
                                currentStep === 1 && (
                                    setupViewMode === 'list'
                                        ? !dashboardSelectedTripId
                                        : !setupState.name.trim()
                                )
                            }
                            className={`planner-next-btn btn btn-primary btn-sm sm:btn-md rounded-full px-6 sm:px-10 py-2 sm:py-3 shadow-lg shadow-primary/20 transition-all ${currentStep === 1 && (
                                setupViewMode === 'list'
                                    ? !dashboardSelectedTripId
                                    : !setupState.name.trim()
                            ) ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                            title={currentStep === 1 && !dashboardSelectedTripId && setupViewMode === 'list' ? 'Please select a trip or create a new one' : ''}
                        >
                            {currentStep === 6 ? (
                                <span className="flex items-center text-sm sm:text-base font-bold">Finish <Check className="w-4 h-4 sm:w-5 sm:h-5 ml-1" /></span>
                            ) : (
                                <span className="flex items-center text-sm sm:text-base font-bold">Next Step <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-1" /></span>
                            )}
                        </button>
                    </div>
                </div>
            </main>

            {/* Map Overlay */}
            <AnimatePresence>
                {isMapOpen && currentStep === 4 && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-20 bg-base-100 pt-[72px] pb-[72px] flex flex-col"
                    >
                        <TripMap markers={mapMarkers} fullHeight={true} />
                    </motion.div>
                )}
            </AnimatePresence>


            {!isMobileView && <Footer />}
            <Chatbot currentPage="planner" />
            {isMobileView && <MobileBottomNav />}
        </div>
    );
}
