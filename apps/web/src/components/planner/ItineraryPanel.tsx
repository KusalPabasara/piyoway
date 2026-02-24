'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, StickyNote, CalendarDays, Trash2, GripVertical } from 'lucide-react';

export interface ItineraryItem {
    day: number;
    title: string;
    location: string;
    notes?: string;
    duration?: string;
    image?: string;
}

interface ItineraryPanelProps {
    items: ItineraryItem[];
    onRemoveItem?: (index: number) => void;
    compact?: boolean;
}

export const ItineraryPanel = ({ items, onRemoveItem, compact = false }: ItineraryPanelProps) => {
    // Group items by day
    const grouped = items.reduce<Record<number, ItineraryItem[]>>((acc, item) => {
        if (!acc[item.day]) acc[item.day] = [];
        acc[item.day].push(item);
        return acc;
    }, {});

    const days = Object.keys(grouped).map(Number).sort((a, b) => a - b);

    if (items.length === 0) {
        return (
            <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-8' : 'py-16'} px-6`}>
                <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mb-4">
                    <CalendarDays className="w-8 h-8 text-primary/30" />
                </div>
                <h4 className="font-bold text-base-content/60 mb-1">No stops added yet</h4>
                <p className="text-xs text-base-content/40 max-w-[220px]">
                    {compact
                        ? 'Add items from the explore grid to start building your trip.'
                        : 'Chat with the AI assistant to start building your personalized itinerary.'}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <AnimatePresence initial={false}>
                {days.map((day) => (
                    <motion.div
                        key={day}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        {/* Day Header */}
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-white">D{day}</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-base-content">Day {day}</h4>
                                <p className="text-[10px] text-base-content/40">{grouped[day].length} {grouped[day].length === 1 ? 'stop' : 'stops'}</p>
                            </div>
                        </div>

                        {/* Day Items */}
                        <div className="ml-4 border-l-2 border-primary/15 pl-5 space-y-3">
                            {grouped[day].map((item, idx) => {
                                const globalIdx = items.findIndex(
                                    (i) => i.day === item.day && i.title === item.title && i.location === item.location
                                );
                                return (
                                    <motion.div
                                        key={`${day}-${idx}`}
                                        layout
                                        className={`group relative bg-white border border-base-200 rounded-xl ${compact ? 'p-3' : 'p-4'} hover:shadow-soft transition-all`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="mt-0.5 text-base-content/20 cursor-grab">
                                                <GripVertical className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h5 className="font-bold text-sm text-base-content line-clamp-1">{item.title}</h5>
                                                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                                                    <span className="flex items-center gap-1 text-xs text-base-content/50">
                                                        <MapPin className="w-3 h-3" />
                                                        {item.location}
                                                    </span>
                                                    {item.duration && (
                                                        <span className="flex items-center gap-1 text-xs text-base-content/50">
                                                            <Clock className="w-3 h-3" />
                                                            {item.duration}
                                                        </span>
                                                    )}
                                                </div>
                                                {item.notes && (
                                                    <div className="flex items-start gap-1.5 mt-2 text-xs text-base-content/40 bg-base-100 rounded-lg px-2.5 py-1.5">
                                                        <StickyNote className="w-3 h-3 shrink-0 mt-0.5" />
                                                        <span className="line-clamp-2">{item.notes}</span>
                                                    </div>
                                                )}
                                            </div>
                                            {onRemoveItem && (
                                                <button
                                                    onClick={() => onRemoveItem(globalIdx)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg hover:bg-error/10 flex items-center justify-center shrink-0"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5 text-error/60" />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};
