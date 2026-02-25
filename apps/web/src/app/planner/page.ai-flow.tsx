'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader } from 'lucide-react';
import { Header, Footer, Chatbot } from '../../components/layout/Navigation';
import TripPreferencesStep, { type TripPreferences } from '../../components/planner/steps/TripPreferencesStep';
import AIPlanDisplayStep from '../../components/planner/steps/AIPlanDisplayStep';
import EditCustomizeStep from '../../components/planner/steps/EditCustomizeStep';
import { GuideSelectionStep } from '../../components/planner/steps/GuideSelectionStep';
import FinalReviewStep from '../../components/planner/steps/FinalReviewStep';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import {
  generateTrip,
  recalculateTrip,
  deleteItineraryItem,
  getItinerary,
  type GenerateTripResult,
} from '../../services/trip.service';

// ── Step definitions ──

const STEPS = [
  { id: 'preferences', label: 'Preferences', num: 1 },
  { id: 'ai-plan', label: 'AI Plan', num: 2 },
  { id: 'customize', label: 'Customize', num: 3 },
  { id: 'guide', label: 'Guide', num: 4 },
  { id: 'review', label: 'Review', num: 5 },
] as const;

export default function TripPlannerPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data flowing through steps
  const prefsRef = useRef<TripPreferences | null>(null);
  const [tripResult, setTripResult] = useState<GenerateTripResult | null>(null);

  // ── Step 1: Preferences completed → Generate trip ──

  const handlePreferencesComplete = useCallback(async (prefs: TripPreferences) => {
    if (!isAuthenticated) {
      sessionStorage.setItem('redirectAfterLogin', '/planner');
      router.push('/login');
      return;
    }

    prefsRef.current = prefs;
    setError(null);
    setIsGenerating(true);

    try {
      const result = await generateTrip({
        title: prefs.title,
        daysCount: prefs.daysCount,
        startDate: prefs.startDate || undefined,
        travelStyle: prefs.travelStyle,
        preferences: prefs.preferences,
        budget: prefs.budget,
        travelPace: prefs.travelPace,
        travelers: prefs.travelers,
        regionSlug: 'galle',
      });

      setTripResult(result);
      setCurrentStep(1); // Move to AI plan display
    } catch (err: any) {
      setError(err.message || 'Failed to generate trip. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [isAuthenticated, router]);

  // ── Step 2: Regenerate the plan ──

  const handleRegenerate = useCallback(async () => {
    if (!prefsRef.current || !tripResult) return;
    setIsRegenerating(true);
    setError(null);

    try {
      // Delete existing and create new
      const result = await generateTrip({
        title: prefsRef.current.title + ' (v2)',
        daysCount: prefsRef.current.daysCount,
        startDate: prefsRef.current.startDate || undefined,
        travelStyle: prefsRef.current.travelStyle,
        preferences: prefsRef.current.preferences,
        budget: prefsRef.current.budget,
        travelPace: prefsRef.current.travelPace,
        travelers: prefsRef.current.travelers,
        regionSlug: 'galle',
      });

      setTripResult(result);
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate trip.');
    } finally {
      setIsRegenerating(false);
    }
  }, [tripResult]);

  // ── Step 2: Accept plan → go to step 3 (skip customize) or step 4 ──

  const handleAcceptPlan = useCallback(() => {
    setCurrentStep(3); // Skip to guide selection
  }, []);

  // ── Step 2: Edit → go to step 3 (customize) ──

  const handleEditPlan = useCallback(() => {
    setCurrentStep(2);
  }, []);

  // ── Step 3: Recalculate with locked items ──

  const handleRecalculate = useCallback(async (lockedPoiIds: string[]) => {
    if (!prefsRef.current || !tripResult) return;
    setIsRecalculating(true);
    setError(null);

    try {
      // Build locked items from the current result
      const allItems = tripResult.generationResult.dayBreakdown.flatMap(d => d.items);
      const lockedItems = allItems
        .filter(item => lockedPoiIds.includes(item.poiId))
        .map(item => ({
          poiId: item.poiId,
          dayNumber: item.dayNumber,
          sortOrder: item.sortOrder,
        }));

      const result = await recalculateTrip(tripResult.itinerary.id, {
        lockedItems,
        daysCount: prefsRef.current.daysCount,
        travelStyle: prefsRef.current.travelStyle,
        preferences: prefsRef.current.preferences,
        budget: prefsRef.current.budget,
        travelPace: prefsRef.current.travelPace,
      });

      setTripResult(result);
    } catch (err: any) {
      setError(err.message || 'Failed to recalculate trip.');
    } finally {
      setIsRecalculating(false);
    }
  }, [tripResult]);

  // ── Step 3: Remove item ──

  const handleRemoveItem = useCallback(async (poiId: string) => {
    if (!tripResult) return;

    // Find the backend item id
    const backendItem = tripResult.itinerary.items?.find((i: any) => i.poiId === poiId);
    if (backendItem) {
      try {
        await deleteItineraryItem(tripResult.itinerary.id, backendItem.id);
        // Refresh itinerary data
        const updated = await getItinerary(tripResult.itinerary.id);
        if (updated) {
          // Update the generation result to remove the item
          const newDayBreakdown = tripResult.generationResult.dayBreakdown.map(day => ({
            ...day,
            items: day.items.filter(i => i.poiId !== poiId),
          }));

          setTripResult({
            itinerary: updated,
            generationResult: {
              ...tripResult.generationResult,
              dayBreakdown: newDayBreakdown,
            },
          });
        }
      } catch (err: any) {
        setError(err.message || 'Failed to remove item.');
      }
    }
  }, [tripResult]);

  // ── Step 3: Done editing → continue to guide ──

  const handleCustomizeDone = useCallback(() => {
    setCurrentStep(3);
  }, []);

  // ── Step 5: Finish ──

  const handleFinish = useCallback(() => {
    router.push('/planner');
    // Reset state
    setCurrentStep(0);
    setTripResult(null);
    prefsRef.current = null;
  }, [router]);

  // ── Go back ──

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  // ── Render ──

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Stepper */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {STEPS.map((step, idx) => (
              <React.Fragment key={step.id}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      idx < currentStep
                        ? 'bg-teal-500 text-white'
                        : idx === currentStep
                        ? 'bg-teal-500 text-white ring-4 ring-teal-100'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {idx < currentStep ? '✓' : step.num}
                  </div>
                  <span
                    className={`text-sm hidden sm:block ${
                      idx <= currentStep ? 'text-teal-700 font-medium' : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      idx < currentStep ? 'bg-teal-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 px-4 py-6">
        {/* Error banner */}
        {error && (
          <div className="max-w-3xl mx-auto mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
            <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
          </div>
        )}

        {/* Loading overlay for generation */}
        {isGenerating && (
          <div className="max-w-3xl mx-auto text-center py-20">
            <div className="inline-flex items-center gap-3 px-6 py-4 bg-white rounded-2xl shadow-lg">
              <Loader className="w-6 h-6 text-teal-500 animate-spin" />
              <div>
                <p className="font-semibold text-gray-800">Generating your perfect trip...</p>
                <p className="text-sm text-gray-400">Our AI is optimizing routes and destinations</p>
              </div>
            </div>
          </div>
        )}

        {/* Step content */}
        {!isGenerating && (
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <TripPreferencesStep
                key="step-prefs"
                initial={prefsRef.current || undefined}
                onComplete={handlePreferencesComplete}
              />
            )}

            {currentStep === 1 && tripResult && (
              <AIPlanDisplayStep
                key="step-plan"
                result={tripResult}
                onAccept={handleAcceptPlan}
                onRegenerate={handleRegenerate}
                onEdit={handleEditPlan}
                isRegenerating={isRegenerating}
              />
            )}

            {currentStep === 2 && tripResult && (
              <EditCustomizeStep
                key="step-edit"
                result={tripResult}
                onRecalculate={handleRecalculate}
                onDone={handleCustomizeDone}
                onRemoveItem={handleRemoveItem}
                isRecalculating={isRecalculating}
              />
            )}

            {currentStep === 3 && tripResult && (
              <motion.div
                key="step-guide"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-3xl mx-auto"
              >
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Select a Local Guide</h2>
                  <p className="text-gray-500 mt-1">Optional — choose an experienced guide to enhance your trip</p>
                </div>
                <GuideSelectionStep />
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => setCurrentStep(4)}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    Continue to Review
                  </button>
                </div>
              </motion.div>
            )}

            {currentStep === 4 && tripResult && (
              <FinalReviewStep
                key="step-review"
                result={tripResult}
                onFinish={handleFinish}
              />
            )}
          </AnimatePresence>
        )}

        {/* Back button (show for steps > 0) */}
        {currentStep > 0 && !isGenerating && (
          <div className="max-w-3xl mx-auto mt-4">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {STEPS[currentStep - 1]?.label || 'Previous'}
            </button>
          </div>
        )}
      </main>

      <Footer />
      <Chatbot currentPage="planner" />
    </div>
  );
}
