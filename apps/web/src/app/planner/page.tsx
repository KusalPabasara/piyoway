'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MapPin, Search, CalendarDays, Check, Wrench, ArrowRight, ArrowLeft } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import { ManualBuilderView } from '../../components/planner/ManualBuilderView';
import { OrganizeStep } from '../../components/planner/steps/OrganizeStep';
import { TripSetupStep } from '../../components/planner/steps/TripSetupStep';
import { AddPlacesStep } from '../../components/planner/steps/AddPlacesStep';
import { PreferencesStep } from '../../components/planner/steps/PreferencesStep';
import { GuideSelectionStep } from '../../components/planner/steps/GuideSelectionStep';
import { ReviewStep } from '../../components/planner/steps/ReviewStep';
import { ActionBar } from '../../components/planner/ActionBar';
import { useTripCartStore, StoreTripData } from '../../store/tripCartStore';
import { TripCartItem, TripCartData } from '../../components/planner/tripCartTypes';
import { POIS } from '../../data';
import { useAuth } from '../../context/AuthContext';
import { createItinerary } from '../../services/trip.service';
import dynamic from 'next/dynamic';

const TripMap = dynamic(() => import('../../components/planner/TripMap').then(m => m.TripMap), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-base-100 flex items-center justify-center animate-pulse"><span className="loading loading-spinner loading-lg text-primary"></span></div>
});

export default function TripPlannerPage() {
    const [isMapOpen, setIsMapOpen] = useState(false);
    const { isAuthenticated } = useAuth();
    const { trips, activeTripId, addItem, removeItem, updateItem, setCartName, createTrip, setTripStep } = useTripCartStore();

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
        return activeTrip.items
            .map((item) => {
                const poi = POIS.find(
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
    }, [activeTrip]);

    const currentStep = activeTrip?.currentStep || 1;

    // Temporary local state for Step 1 before it commits (if no active trip exists yet)
    const [setupState, setSetupState] = useState({ name: 'My New Trip', days: 3 });
    const [dashboardSelectedTripId, setDashboardSelectedTripId] = useState<string | null>(activeTripId);
    const [isCreatingTrip, setIsCreatingTrip] = useState(false);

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
                useTripCartStore.getState().setActiveTrip(dashboardSelectedTripId);
                setTripStep(2, dashboardSelectedTripId);
                return;
            }

            // If creating a brand new trip - use handleCreateTripSubmit instead
            await handleCreateTripSubmit();
        } else if (currentStep < 6) {
            console.log('DEBUG: Step > 1, advancing to step', currentStep + 1);
            if (activeTripId) setTripStep(currentStep + 1, activeTripId);
        }
    };

    const handleBackStep = () => {
        if (currentStep > 1 && activeTripId) {
            setTripStep(currentStep - 1, activeTripId);
        }
        if (currentStep === 2) {
            setDashboardSelectedTripId(null);
        }
    };

    const steps = [
        { num: 1, title: 'Setup', icon: MapPin },
        { num: 2, title: 'Places', icon: Search },
        { num: 3, title: 'Preferences', icon: Sparkles },
        { num: 4, title: 'Guide', icon: Wrench },
        { num: 5, title: 'Organize', icon: CalendarDays },
        { num: 6, title: 'Review', icon: Check },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-[#F8F9FA] font-sans">
            <Header />

            <main className="flex-1 pt-24 pb-16">
                {/* Stepper Header */}
                <div className="max-w-4xl mx-auto px-4 mb-12">
                    <div className="flex items-center justify-between relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-base-200 -z-10" />
                        {steps.map((step) => {
                            const Icon = step.icon;
                            const isActive = currentStep === step.num;
                            const isCompleted = currentStep > step.num;

                            return (
                                <div key={step.num} className="flex flex-col items-center gap-3 bg-[#F8F9FA] px-4">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${isActive ? 'border-primary bg-primary text-white shadow-lg shadow-primary/20 scale-110'
                                        : isCompleted ? 'border-primary bg-primary text-white'
                                            : 'border-base-200 bg-white text-base-content/30'
                                        }`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-primary' : isCompleted ? 'text-base-content/80' : 'text-base-content/30'
                                        }`}>{step.title}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Step Content */}
                <div className="relative">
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
                                    onSelectExisting={(id) => setDashboardSelectedTripId(id ? id : null)}
                                    onCreateSubmit={handleCreateTripSubmit}
                                    isCreating={isCreatingTrip}
                                />
                            </motion.div>
                        )}
                        {currentStep === 2 && (
                            <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                <AddPlacesStep />
                            </motion.div>
                        )}
                        {currentStep === 3 && (
                            <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-bold font-display text-primary mb-2">Your Preferences</h2>
                                    <p className="text-base-content/60">Help us tailor your perfect trip.</p>
                                </div>
                                <PreferencesStep />
                            </motion.div>
                        )}
                        {currentStep === 4 && (
                            <motion.div key="step4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-bold font-display text-primary mb-2">Need a Local Guide?</h2>
                                    <p className="text-base-content/60">Optional: Connect with an expert local guide.</p>
                                </div>
                                <GuideSelectionStep />
                            </motion.div>
                        )}
                        {currentStep === 5 && (
                            <motion.div key="step5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-7xl mx-auto px-4">
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-bold font-display text-primary mb-2">Organize Your Days</h2>
                                    <p className="text-base-content/60">Schedule your places and let AI optimize your route.</p>
                                </div>
                                <OrganizeStep />
                            </motion.div>
                        )}
                        {currentStep === 6 && (
                            <motion.div key="step6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                <ReviewStep />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                {/* Global Wizard Footer Navigation */}
                <div className="max-w-7xl mx-auto px-4 mt-12 flex justify-center">
                    <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm p-2 rounded-full border border-base-200">
                        {currentStep > 1 && (
                            <button
                                onClick={handleBackStep}
                                className="btn btn-ghost rounded-full px-6 font-bold"
                            >
                                <ArrowLeft className="w-5 h-5 mr-1" />
                                Back
                            </button>
                        )}

                        <button
                            onClick={handleNextStep}
                            disabled={currentStep === 1 && !dashboardSelectedTripId}
                            className={`btn btn-primary rounded-full px-10 py-3 shadow-lg shadow-primary/20 ${currentStep === 1 && !dashboardSelectedTripId ? 'opacity-50 cursor-not-allowed' : ''}`}
                            title={currentStep === 1 && !dashboardSelectedTripId ? 'Please select a trip or create a new one' : ''}
                        >
                            {currentStep === 6 ? (
                                <span className="flex items-center text-base font-bold">Finish Trip <Check className="w-5 h-5 ml-1" /></span>
                            ) : (
                                <span className="flex items-center text-base font-bold">Next Step <ArrowRight className="w-5 h-5 ml-1" /></span>
                            )}
                        </button>
                    </div>
                </div>
            </main>

            {/* Map Overlay */}
            <AnimatePresence>
                {isMapOpen && currentStep === 5 && (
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

            {/* Action Bar */}
            {currentStep === 5 && (
                <ActionBar
                    hasItems={displayCart.items.length > 0}
                    isMapOpen={isMapOpen}
                    onViewMap={() => setIsMapOpen(!isMapOpen)}
                    onOptimize={() => { }}
                    onEditWithAI={() => { setIsMapOpen(false); }}
                    onExport={() => window.print()}
                    onStart={() => { }}
                />
            )}

            <Footer />
            <Chatbot currentPage="planner" />
        </div>
    );
}
