'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import {
  MapPin, Clock, Navigation, Users,
  DollarSign, Download, Share2, Map,
  Check, Sunrise, Sun, Moon,
} from 'lucide-react';
import type { GenerateTripResult, GeneratedDayBreakdown, GeneratedItemResult } from '../../../services/trip.service';

// Dynamic import for Leaflet map (no SSR) - named export
const TripMapDynamic = dynamic(
  () => import('../TripMap').then(mod => mod.TripMap),
  { ssr: false }
);

interface Props {
  result: GenerateTripResult;
  onFinish: () => void;
}

const TIME_ICONS: Record<string, React.ReactNode> = {
  MORNING: <Sunrise className="w-4 h-4 text-amber-500" />,
  AFTERNOON: <Sun className="w-4 h-4 text-orange-500" />,
  EVENING: <Moon className="w-4 h-4 text-indigo-500" />,
};

export default function FinalReviewStep({ result, onFinish }: Props) {
  const [showMap, setShowMap] = useState(false);
  const { generationResult, itinerary } = result;

  // Build markers for map
  const mapMarkers = useMemo(() => {
    const allItems: GeneratedItemResult[] = [];
    generationResult.dayBreakdown.forEach((d: GeneratedDayBreakdown) => allItems.push(...d.items));
    return allItems.map((item) => ({
      lat: item.lat,
      lng: item.lng,
      label: item.title,
      day: item.dayNumber,
    }));
  }, [generationResult]);

  const handleExport = () => {
    const exportData = {
      title: itinerary.title,
      daysCount: itinerary.daysCount,
      totalDistance: generationResult.totalDistanceKm + ' km',
      summary: generationResult.summary,
      days: generationResult.dayBreakdown.map((d: GeneratedDayBreakdown) => ({
        day: d.day,
        distance: d.totalDistKm + ' km',
        estimatedTime: Math.round(d.totalTimeMin / 60) + ' hours',
        places: d.items.map((i: GeneratedItemResult) => ({
          name: i.title,
          category: i.categorySlug,
          timeBlock: i.timeBlock,
          duration: i.durationMin + ' min',
          reason: i.reason,
        })),
      })),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${itinerary.title.replace(/\s+/g, '_')}_trip.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    // Interactive greeting format
    const greeting = `Hey! Check out my trip plan: ${itinerary.title} 🇱🇰✨`;
    const text = `${greeting}\n\n${generationResult.summary}\n\nCheck it out here: `;
    
    if (navigator.share) {
      await navigator.share({ title: itinerary.title, text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(`${text}${window.location.href}`);
      alert('Trip summary copied to clipboard!');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-6 pb-8"
    >
      {/* Success header */}
      <div className="text-center">
        <div className="w-16 h-16 mx-auto bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Your Trip is Ready!</h2>
        <p className="text-gray-500 mt-1">{itinerary.title}</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-3 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-teal-600">{itinerary.daysCount}</div>
          <div className="text-xs text-gray-400">Days</div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-teal-600">{itinerary.items?.length || 0}</div>
          <div className="text-xs text-gray-400">Places</div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-teal-600">{generationResult.totalDistanceKm}</div>
          <div className="text-xs text-gray-400">km Total</div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-teal-600">{itinerary.travelers || 2}</div>
          <div className="text-xs text-gray-400">Travelers</div>
        </div>
      </div>

      {/* Map toggle */}
      <button
        onClick={() => setShowMap(!showMap)}
        className="w-full py-3 rounded-xl border-2 border-teal-200 text-teal-700 font-semibold hover:bg-teal-50 transition-all flex items-center justify-center gap-2"
      >
        <Map className="w-5 h-5" />
        {showMap ? 'Hide Route Map' : 'View Route Map'}
      </button>

      {showMap && mapMarkers.length > 0 && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 400, opacity: 1 }}
          className="rounded-2xl overflow-hidden border border-gray-200"
        >
          <TripMapDynamic markers={mapMarkers} fullHeight />
        </motion.div>
      )}

      {/* Day by day summary */}
      <div className="space-y-3">
        {generationResult.dayBreakdown.map((day: GeneratedDayBreakdown) => (
          <div key={day.day} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold text-sm">
                {day.day}
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Day {day.day}</h3>
                <p className="text-xs text-gray-400">{day.totalDistKm} km · ~{Math.round(day.totalTimeMin / 60)}h</p>
              </div>
            </div>
            <div className="space-y-2 ml-11">
              {day.items.map((item: GeneratedItemResult) => (
                <div key={item.poiId} className="flex items-center gap-2 text-sm">
                  <span className="flex-shrink-0">{TIME_ICONS[item.timeBlock]}</span>
                  <span className="font-medium text-gray-700">{item.title}</span>
                  <span className="text-gray-400">· {item.durationMin}min</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Preferences recap */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <h3 className="font-semibold text-gray-800 mb-2">Trip Settings</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Users className="w-4 h-4 text-gray-400" />
            {itinerary.travelers || 2} travelers · {itinerary.travelPace || 'MODERATE'}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <DollarSign className="w-4 h-4 text-gray-400" />
            {itinerary.budget || 'MEDIUM'} budget
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4 text-gray-400" />
            {itinerary.daysCount} days
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Navigation className="w-4 h-4 text-gray-400" />
            {generationResult.totalDistanceKm} km total
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleShare}
          className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          Share
        </button>
        <button
          onClick={handleExport}
          className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      <button
        onClick={onFinish}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
      >
        🎉 Start My Journey
      </button>
    </motion.div>
  );
}
