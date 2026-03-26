'use client';

import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Trash2, Lock, Unlock, RefreshCw,
  MapPin, Clock, Navigation, Sun,
  Moon, Sunrise, AlertCircle,
} from 'lucide-react';
import type { GenerateTripResult, GeneratedDayBreakdown, GeneratedItemResult } from '../../../services/trip.service';

interface Props {
  result: GenerateTripResult;
  onRecalculate: (lockedPoiIds: string[]) => void;
  onDone: () => void;
  onRemoveItem: (itemId: string) => void;
  isRecalculating: boolean;
}

const TIME_ICONS: Record<string, React.ReactNode> = {
  MORNING: <Sunrise className="w-4 h-4 text-amber-500" />,
  AFTERNOON: <Sun className="w-4 h-4 text-orange-500" />,
  EVENING: <Moon className="w-4 h-4 text-indigo-500" />,
};

export default function EditCustomizeStep({ result, onRecalculate, onDone, onRemoveItem, isRecalculating }: Props) {
  const [lockedItems, setLockedItems] = useState<Set<string>>(new Set());
  const { generationResult } = result;

  const toggleLock = useCallback((poiId: string) => {
    setLockedItems(prev => {
      const next = new Set(prev);
      if (next.has(poiId)) next.delete(poiId); else next.add(poiId);
      return next;
    });
  }, []);

  const handleRecalculate = () => {
    onRecalculate(Array.from(lockedItems));
  };

  const totalItems = generationResult.dayBreakdown.reduce((sum: number, d: GeneratedDayBreakdown) => sum + d.items.length, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-6 pb-8"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Customize Your Trip</h2>
        <p className="text-gray-500 mt-1">
          Lock places you love, remove ones you don&apos;t, and recalculate for better recommendations
        </p>
      </div>

      {/* Instructions */}
      <div className="bg-teal-50 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-teal-700">
          <strong>How it works:</strong> Lock places you want to keep (🔒), remove ones you don&apos;t want,
          then hit &quot;Recalculate&quot; to get new AI suggestions for the empty slots.
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-100">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            <MapPin className="w-4 h-4 inline mr-1" />
            {totalItems} places
          </span>
          <span className="text-sm text-gray-500">
            <Lock className="w-4 h-4 inline mr-1" />
            {lockedItems.size} locked
          </span>
          <span className="text-sm text-gray-500">
            <Navigation className="w-4 h-4 inline mr-1" />
            {generationResult.totalDistanceKm} km
          </span>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={isRecalculating}
          className="px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-semibold hover:bg-teal-600 disabled:opacity-50 flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRecalculating ? 'animate-spin' : ''}`} />
          {isRecalculating ? 'Working...' : 'Recalculate'}
        </button>
      </div>

      {/* Day breakdown with edit capability */}
      <div className="space-y-4">
        {generationResult.dayBreakdown.map((day: GeneratedDayBreakdown) => (
          <div key={day.day} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-teal-50 to-emerald-50 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold text-sm">
                  {day.day}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Day {day.day}</h3>
                  <p className="text-xs text-gray-400">{day.items.length} places · {day.totalDistKm} km</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-50">
              {day.items.map((item: GeneratedItemResult) => {
                const isLocked = lockedItems.has(item.poiId);
                return (
                  <div
                    key={item.poiId}
                    className={`p-4 flex items-center gap-3 transition-colors ${
                      isLocked ? 'bg-teal-50/30' : 'hover:bg-gray-50'
                    }`}
                  >
                    {/* Lock toggle */}
                    <button
                      onClick={() => toggleLock(item.poiId)}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 ${
                        isLocked
                          ? 'bg-teal-500 text-white'
                          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                      }`}
                      title={isLocked ? 'Unlock this place' : 'Lock this place'}
                    >
                      {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>

                    {/* Image */}
                    <div className="w-12 h-12 rounded-lg bg-gray-200 flex-shrink-0 overflow-hidden">
                      {item.images && item.images.length > 0 ? (
                        <Image src={item.images[0]} alt={item.title} width={48} height={48} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <MapPin className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-800 text-sm truncate">{item.title}</h4>
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          {TIME_ICONS[item.timeBlock]}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">
                          <Clock className="w-3 h-3 inline mr-0.5" />
                          {item.durationMin}min
                        </span>
                        {item.distFromPrevKm > 0 && (
                          <span className="text-xs text-gray-400">
                            · {item.distFromPrevKm}km away
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Score badge */}
                    <div className="flex-shrink-0 mr-2">
                      <div className={`text-xs px-2 py-1 rounded-full ${
                        item.score > 0.7 ? 'bg-green-100 text-green-700' :
                        item.score > 0.4 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {Math.round(item.score * 100)}%
                      </div>
                    </div>

                    {/* Delete */}
                    <button
                      onClick={() => onRemoveItem(item.poiId)}
                      disabled={isLocked}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 ${
                        isLocked
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'text-red-400 hover:bg-red-50 hover:text-red-600'
                      }`}
                      title="Remove from trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Done button */}
      <div className="pt-4">
        <button
          onClick={onDone}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
        >
          Continue with this plan
        </button>
      </div>
    </motion.div>
  );
}
