'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock, MapPin, Navigation, Star,
  ChevronDown, ChevronUp, RefreshCw,
  Check, Edit3, Sun, Moon, Sunrise,
} from 'lucide-react';
import type { GenerateTripResult, GeneratedDayBreakdown, GeneratedItemResult } from '../../../services/trip.service';

interface Props {
  result: GenerateTripResult;
  onAccept: () => void;
  onRegenerate: () => void;
  onEdit: () => void;
  isRegenerating: boolean;
}

const TIME_ICONS: Record<string, React.ReactNode> = {
  MORNING: <Sunrise className="w-4 h-4 text-amber-500" />,
  AFTERNOON: <Sun className="w-4 h-4 text-orange-500" />,
  EVENING: <Moon className="w-4 h-4 text-indigo-500" />,
};

const TIME_LABELS: Record<string, string> = {
  MORNING: 'Morning',
  AFTERNOON: 'Afternoon',
  EVENING: 'Evening',
};

const CATEGORY_COLORS: Record<string, string> = {
  heritage: 'bg-amber-100 text-amber-700',
  beach: 'bg-blue-100 text-blue-700',
  nature: 'bg-green-100 text-green-700',
  activities: 'bg-purple-100 text-purple-700',
  food: 'bg-red-100 text-red-700',
  default: 'bg-gray-100 text-gray-700',
};

export default function AIPlanDisplayStep({ result, onAccept, onRegenerate, onEdit, isRegenerating }: Props) {
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([1]));
  const { generationResult } = result;

  const toggleDay = (day: number) => {
    setExpandedDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day); else next.add(day);
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-6 pb-8"
    >
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 rounded-full mb-3">
          <Star className="w-4 h-4 text-teal-600" />
          <span className="text-sm font-medium text-teal-700">AI-Generated Plan</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">{result.itinerary.title}</h2>
        <p className="text-gray-500 mt-1">{generationResult.summary}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon={<MapPin className="w-5 h-5" />}
          value={`${result.itinerary.items?.length || 0}`}
          label="Destinations"
        />
        <StatCard
          icon={<Navigation className="w-5 h-5" />}
          value={`${generationResult.totalDistanceKm} km`}
          label="Total Distance"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={`${result.itinerary.daysCount} days`}
          label="Duration"
        />
      </div>

      {/* Day-by-Day Breakdown */}
      <div className="space-y-3">
        {generationResult.dayBreakdown.map((day: GeneratedDayBreakdown) => (
          <DayCard
            key={day.day}
            day={day}
            isExpanded={expandedDays.has(day.day)}
            onToggle={() => toggleDay(day.day)}
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <button
          onClick={onRegenerate}
          disabled={isRegenerating}
          className="flex-1 py-3 rounded-xl border-2 border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'Regenerating...' : 'Regenerate Plan'}
        </button>
        <button
          onClick={onEdit}
          className="flex-1 py-3 rounded-xl border-2 border-teal-200 font-semibold text-teal-700 hover:bg-teal-50 transition-all flex items-center justify-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Customize & Edit
        </button>
        <button
          onClick={onAccept}
          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" />
          Accept Plan
        </button>
      </div>
    </motion.div>
  );
}

// ── Sub-components ──

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-100 text-center">
      <div className="text-teal-500 flex justify-center mb-1">{icon}</div>
      <div className="text-lg font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  );
}

function DayCard({ day, isExpanded, onToggle }: { day: GeneratedDayBreakdown; isExpanded: boolean; onToggle: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold">
            {day.day}
          </div>
          <div className="text-left">
            <div className="font-semibold text-gray-800">Day {day.day}</div>
            <div className="text-xs text-gray-400">
              {day.items.length} places · {day.totalDistKm} km · ~{Math.round(day.totalTimeMin / 60)}h
            </div>
          </div>
        </div>
        {isExpanded ? <ChevronUp className="text-gray-400" /> : <ChevronDown className="text-gray-400" />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-4 pb-4 space-y-3">
              {day.items.map((item: GeneratedItemResult, idx: number) => (
                <ItemCard key={item.poiId} item={item} index={idx} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ItemCard({ item, index }: { item: GeneratedItemResult; index: number }) {
  const catColor = CATEGORY_COLORS[item.categorySlug] || CATEGORY_COLORS.default;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100"
    >
      {/* Image or placeholder */}
      <div className="w-16 h-16 rounded-lg bg-gray-200 flex-shrink-0 overflow-hidden">
        {item.images && item.images.length > 0 ? (
          <Image src={item.images[0]} alt={item.title} width={64} height={64} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <MapPin className="w-6 h-6" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-gray-800 text-sm truncate">{item.title}</h4>
          <div className="flex items-center gap-1 flex-shrink-0">
            {TIME_ICONS[item.timeBlock]}
            <span className="text-xs text-gray-400">{TIME_LABELS[item.timeBlock]}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full ${catColor}`}>
            {item.categorySlug}
          </span>
          <span className="text-xs text-gray-400">
            <Clock className="w-3 h-3 inline mr-0.5" />
            {item.durationMin}min
          </span>
          {item.distFromPrevKm > 0 && (
            <span className="text-xs text-gray-400">
              <Navigation className="w-3 h-3 inline mr-0.5" />
              {item.distFromPrevKm}km ({item.travelFromPrevMin}min travel)
            </span>
          )}
        </div>

        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.reason}</p>
      </div>
    </motion.div>
  );
}
