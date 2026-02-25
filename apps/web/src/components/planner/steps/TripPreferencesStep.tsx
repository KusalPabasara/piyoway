'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User, Users, Heart, DollarSign,
  Calendar, MapPin, Compass, Sun,
  Activity, Coffee,
} from 'lucide-react';
import { checkDuplicateTripName } from '../../../services/trip.service';

// ── Types ──

export interface TripPreferences {
  title: string;
  daysCount: number;
  startDate: string;
  travelStyle: 'SOLO' | 'COUPLE' | 'GROUP' | 'FAMILY';
  preferences: string[];
  budget: 'LOW' | 'MEDIUM' | 'HIGH';
  travelPace: 'RELAXED' | 'MODERATE' | 'ACTIVE';
  travelers: number;
}

interface Props {
  initial?: Partial<TripPreferences>;
  onComplete: (prefs: TripPreferences) => void;
}

// ── Option configs ──

const TRAVEL_STYLES = [
  { value: 'SOLO', label: 'Solo', icon: <User className="w-5 h-5" />, desc: 'Just me' },
  { value: 'COUPLE', label: 'Couple', icon: <Heart className="w-5 h-5" />, desc: 'Romantic getaway' },
  { value: 'GROUP', label: 'Group', icon: <Users className="w-5 h-5" />, desc: 'Friends trip' },
  { value: 'FAMILY', label: 'Family', icon: <Users className="w-5 h-5" />, desc: 'With kids' },
] as const;

const INTEREST_TAGS = [
  { value: 'heritage', label: 'Heritage & Culture', emoji: '🏛️' },
  { value: 'beach', label: 'Beaches', emoji: '🏖️' },
  { value: 'nature', label: 'Nature & Wildlife', emoji: '🌿' },
  { value: 'adventure', label: 'Adventure', emoji: '🏄' },
  { value: 'food', label: 'Food & Cuisine', emoji: '🍛' },
  { value: 'photography', label: 'Photography', emoji: '📸' },
  { value: 'wellness', label: 'Wellness & Relaxation', emoji: '🧘' },
  { value: 'nightlife', label: 'Nightlife', emoji: '🌙' },
  { value: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { value: 'surfing', label: 'Surfing', emoji: '🏄‍♂️' },
  { value: 'diving', label: 'Diving & Snorkeling', emoji: '🤿' },
  { value: 'hiking', label: 'Hiking', emoji: '🥾' },
];

const BUDGET_OPTIONS = [
  { value: 'LOW', label: 'Budget', icon: '$', desc: 'Backpacker friendly' },
  { value: 'MEDIUM', label: 'Moderate', icon: '$$', desc: 'Good balance' },
  { value: 'HIGH', label: 'Premium', icon: '$$$', desc: 'Luxury experiences' },
] as const;

const PACE_OPTIONS = [
  { value: 'RELAXED', label: 'Relaxed', icon: <Coffee className="w-5 h-5" />, desc: '2-3 places/day' },
  { value: 'MODERATE', label: 'Moderate', icon: <Sun className="w-5 h-5" />, desc: '3-4 places/day' },
  { value: 'ACTIVE', label: 'Active', icon: <Activity className="w-5 h-5" />, desc: '4-5 places/day' },
] as const;

// ── Component ──

export default function TripPreferencesStep({ initial, onComplete }: Props) {
  const [title, setTitle] = useState(initial?.title || '');
  const [daysCount, setDaysCount] = useState(initial?.daysCount || 3);
  const [startDate, setStartDate] = useState(initial?.startDate || '');
  const [travelStyle, setTravelStyle] = useState<TripPreferences['travelStyle']>(initial?.travelStyle || 'COUPLE');
  const [preferences, setPreferences] = useState<string[]>(initial?.preferences || []);
  const [budget, setBudget] = useState<TripPreferences['budget']>(initial?.budget || 'MEDIUM');
  const [travelPace, setTravelPace] = useState<TripPreferences['travelPace']>(initial?.travelPace || 'MODERATE');
  const [travelers, setTravelers] = useState(initial?.travelers || 2);

  const [titleError, setTitleError] = useState('');
  const [isCheckingTitle, setIsCheckingTitle] = useState(false);

  // Auto-set travelers based on travel style
  useEffect(() => {
    const defaults: Record<string, number> = { SOLO: 1, COUPLE: 2, GROUP: 4, FAMILY: 4 };
    setTravelers(defaults[travelStyle] || 2);
  }, [travelStyle]);

  // Debounce title duplicate check
  useEffect(() => {
    if (!title.trim()) { setTitleError(''); return; }
    const timeout = setTimeout(async () => {
      setIsCheckingTitle(true);
      try {
        const isDup = await checkDuplicateTripName(title);
        setTitleError(isDup ? 'A trip with this name already exists' : '');
      } catch { /* ignore */ }
      setIsCheckingTitle(false);
    }, 500);
    return () => clearTimeout(timeout);
  }, [title]);

  const togglePreference = (tag: string) => {
    setPreferences(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag],
    );
  };

  const isValid = title.trim().length >= 2 && !titleError && preferences.length >= 1 && daysCount >= 1;

  const handleSubmit = () => {
    if (!isValid) return;
    onComplete({
      title: title.trim(),
      daysCount,
      startDate,
      travelStyle,
      preferences,
      budget,
      travelPace,
      travelers,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-8 pb-8"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Plan Your Dream Trip</h2>
        <p className="text-gray-500 mt-1">Tell us about your travel preferences and we&apos;ll craft the perfect itinerary</p>
      </div>

      {/* Trip Name */}
      <Section title="Trip Name" icon={<MapPin />}>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g., Southern Coast Adventure"
          className={`w-full px-4 py-3 rounded-xl border ${titleError ? 'border-red-400' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-gray-800`}
        />
        {titleError && <p className="text-red-500 text-sm mt-1">{titleError}</p>}
        {isCheckingTitle && <p className="text-gray-400 text-sm mt-1">Checking...</p>}
      </Section>

      {/* Duration & Date */}
      <Section title="When & How Long" icon={<Calendar />}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Number of Days</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDaysCount(Math.max(1, daysCount - 1))}
                className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-gray-700"
              >
                -
              </button>
              <span className="text-2xl font-bold text-teal-600 w-10 text-center">{daysCount}</span>
              <button
                onClick={() => setDaysCount(Math.min(14, daysCount + 1))}
                className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-gray-700"
              >
                +
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Start Date (optional)</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white text-gray-800"
            />
          </div>
        </div>
      </Section>

      {/* Travel Style */}
      <Section title="Travel Style" icon={<Compass />}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TRAVEL_STYLES.map(style => (
            <button
              key={style.value}
              onClick={() => setTravelStyle(style.value)}
              className={`p-4 rounded-xl border-2 transition-all text-center ${
                travelStyle === style.value
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className={`flex justify-center mb-2 ${travelStyle === style.value ? 'text-teal-600' : 'text-gray-400'}`}>
                {style.icon}
              </div>
              <div className={`font-semibold text-sm ${travelStyle === style.value ? 'text-teal-700' : 'text-gray-700'}`}>
                {style.label}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{style.desc}</div>
            </button>
          ))}
        </div>
        {/* Travelers count */}
        <div className="mt-3 flex items-center gap-3">
          <span className="text-sm text-gray-600">Travelers:</span>
          <button
            onClick={() => setTravelers(Math.max(1, travelers - 1))}
            className="w-8 h-8 rounded-md border border-gray-200 flex items-center justify-center text-sm hover:bg-gray-50 text-gray-700"
          >-</button>
          <span className="font-bold text-teal-600">{travelers}</span>
          <button
            onClick={() => setTravelers(Math.min(20, travelers + 1))}
            className="w-8 h-8 rounded-md border border-gray-200 flex items-center justify-center text-sm hover:bg-gray-50 text-gray-700"
          >+</button>
        </div>
      </Section>

      {/* Interests */}
      <Section title="What interests you?" icon={<Heart />}>
        <p className="text-sm text-gray-400 mb-3">Select at least 1 interest to personalize your trip</p>
        <div className="flex flex-wrap gap-2">
          {INTEREST_TAGS.map(tag => (
            <button
              key={tag.value}
              onClick={() => togglePreference(tag.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                preferences.includes(tag.value)
                  ? 'bg-teal-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tag.emoji} {tag.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Budget */}
      <Section title="Budget Range" icon={<DollarSign />}>
        <div className="grid grid-cols-3 gap-3">
          {BUDGET_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setBudget(opt.value)}
              className={`p-4 rounded-xl border-2 transition-all text-center ${
                budget === opt.value
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className={`text-2xl font-bold mb-1 ${budget === opt.value ? 'text-teal-600' : 'text-gray-400'}`}>
                {opt.icon}
              </div>
              <div className={`font-semibold text-sm ${budget === opt.value ? 'text-teal-700' : 'text-gray-700'}`}>
                {opt.label}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{opt.desc}</div>
            </button>
          ))}
        </div>
      </Section>

      {/* Travel Pace */}
      <Section title="Travel Pace" icon={<Activity />}>
        <div className="grid grid-cols-3 gap-3">
          {PACE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setTravelPace(opt.value)}
              className={`p-4 rounded-xl border-2 transition-all text-center ${
                travelPace === opt.value
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className={`flex justify-center mb-2 ${travelPace === opt.value ? 'text-teal-600' : 'text-gray-400'}`}>
                {opt.icon}
              </div>
              <div className={`font-semibold text-sm ${travelPace === opt.value ? 'text-teal-700' : 'text-gray-700'}`}>
                {opt.label}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{opt.desc}</div>
            </button>
          ))}
        </div>
      </Section>

      {/* Generate Button */}
      <div className="pt-4">
        <button
          onClick={handleSubmit}
          disabled={!isValid}
          className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
            isValid
              ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg hover:shadow-xl hover:scale-[1.01]'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          ✨ Generate My AI Trip Plan
        </button>
        {!isValid && (
          <p className="text-center text-sm text-gray-400 mt-2">
            {!title.trim() ? 'Enter a trip name' : preferences.length < 1 ? 'Select at least 1 interest' : 'Complete all fields'}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ── Helper ──

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-teal-500">{icon}</span>
        <h3 className="font-semibold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}
