'use client';
import React from 'react';
import { MapPin, CalendarDays, Heart, Compass } from 'lucide-react';
import { REGIONS, CATEGORIES } from '../../data';

interface TripSetupPanelProps {
    selectedRegion: string;
    onRegionChange: (region: string) => void;
    days: number;
    onDaysChange: (days: number) => void;
    selectedPreferences: string[];
    onTogglePreference: (pref: string) => void;
    onAddFromExplore?: () => void;
}

export const TripSetupPanel = ({
    selectedRegion,
    onRegionChange,
    days,
    onDaysChange,
    selectedPreferences,
    onTogglePreference,
    onAddFromExplore,
}: TripSetupPanelProps) => {
    return (
        <div className="bg-white rounded-2xl border border-base-200 overflow-hidden">
            {/* Panel Header */}
            <div className="px-5 py-4 border-b border-base-200 bg-primary/[0.03]">
                <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-bold text-base-content">Trip Setup</h3>
                </div>
            </div>

            <div className="p-5 space-y-5">
                {/* Destination */}
                <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-base-content/60 uppercase tracking-wider mb-2">
                        <MapPin className="w-3 h-3" /> Destination
                        <span className="text-error">*</span>
                    </label>
                    <select
                        value={selectedRegion}
                        onChange={(e) => onRegionChange(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-base-200 rounded-xl bg-base-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 text-base-content"
                    >
                        <option value="">Select a region...</option>
                        {REGIONS.map((r) => (
                            <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                    </select>
                </div>

                {/* Duration */}
                <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-base-content/60 uppercase tracking-wider mb-2">
                        <CalendarDays className="w-3 h-3" /> Duration
                    </label>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => onDaysChange(Math.max(1, days - 1))}
                            className="w-9 h-9 rounded-xl bg-base-100 border border-base-200 flex items-center justify-center text-base-content/60 font-bold hover:border-primary hover:text-primary transition-colors"
                        >−</button>
                        <div className="flex-1 text-center">
                            <span className="text-2xl font-bold text-primary font-display">{days}</span>
                            <span className="text-xs text-base-content/40 ml-1.5">days</span>
                        </div>
                        <button
                            onClick={() => onDaysChange(Math.min(30, days + 1))}
                            className="w-9 h-9 rounded-xl bg-base-100 border border-base-200 flex items-center justify-center text-base-content/60 font-bold hover:border-primary hover:text-primary transition-colors"
                        >+</button>
                    </div>
                </div>

                {/* Preferences */}
                <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-base-content/60 uppercase tracking-wider mb-2">
                        <Heart className="w-3 h-3" /> Preferences
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => onTogglePreference(cat.id)}
                                className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${selectedPreferences.includes(cat.id)
                                        ? 'bg-primary/10 border-primary/30 text-primary'
                                        : 'bg-base-100 border-base-200 text-base-content/50 hover:border-base-300'
                                    }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Add from Explore */}
                {onAddFromExplore && (
                    <button
                        onClick={onAddFromExplore}
                        className="w-full py-2.5 text-xs font-bold rounded-xl border-2 border-dashed border-primary/20 text-primary hover:bg-primary/5 hover:border-primary/40 transition-all"
                    >
                        + Add from Explore
                    </button>
                )}
            </div>
        </div>
    );
};
