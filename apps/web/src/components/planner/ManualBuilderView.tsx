'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Calendar, Check, ArrowRight, ArrowLeft, Plus, Map } from 'lucide-react';
import { TripCartItem, TripCartData, CART_ITEM_CONFIG } from './tripCartTypes';
import { POIS } from '../../data';
import Image from 'next/image';
import { TripCart } from './TripCart';

interface ManualBuilderViewProps {
    cart: TripCartData;
    onCartNameChange: (name: string) => void;
    onAddItem: (item: TripCartItem) => void;
    onRemoveItem: (id: string) => void;
    onUpdateItem: (id: string, updates: Partial<TripCartItem>) => void;
    mapMarkers: { lat: number; lng: number; label: string; day?: number }[];
}

const STEPS = [
    { id: 1, title: 'Trip Setup', icon: <MapPin className="w-5 h-5" /> },
    { id: 2, title: 'Add Places', icon: <Search className="w-5 h-5" /> },
    { id: 3, title: 'Organize', icon: <Calendar className="w-5 h-5" /> },
    { id: 4, title: 'Review', icon: <Check className="w-5 h-5" /> }
];

export const ManualBuilderView = ({
    cart,
    onCartNameChange,
    onAddItem,
    onRemoveItem,
    onUpdateItem,
    mapMarkers,
}: ManualBuilderViewProps) => {
    const [step, setStep] = useState(1);

    // Step 1 State
    const [tripName, setTripName] = useState(cart.name || 'My New Trip');
    const [duration, setDuration] = useState(3);
    const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

    const togglePreference = (pref: string) => {
        setSelectedPreferences(prev =>
            prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
        );
    };

    const handleNext = () => setStep(s => Math.min(s + 1, 4));
    const handleBack = () => setStep(s => Math.max(s - 1, 1));

    return (
        <div className="max-w-4xl mx-auto space-y-8 bg-white/50 backdrop-blur-xl rounded-3xl p-6 sm:p-10 shadow-xl border border-white">

            {/* Stepper Header */}
            <div className="relative">
                <div className="absolute left-0 top-1/2 w-full h-1 bg-base-200 -translate-y-1/2 rounded-full hidden sm:block" />
                <div className="absolute left-0 top-1/2 h-1 bg-primary -translate-y-1/2 rounded-full transition-all duration-500 hidden sm:block"
                    style={{ width: `${((step - 1) / 3) * 100}%` }} />

                <div className="relative flex justify-between gap-2 sm:gap-0">
                    {STEPS.map((s, idx) => {
                        const isActive = step === s.id;
                        const isCompleted = step > s.id;
                        return (
                            <div key={s.id} className="flex flex-col items-center gap-2 z-10">
                                <button
                                    onClick={() => isCompleted && setStep(s.id)}
                                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 border-4 border-white shadow-sm ${isActive ? 'bg-primary text-white scale-110' :
                                        isCompleted ? 'bg-primary/20 text-primary' :
                                            'bg-base-200 text-base-content/40'
                                        }`}
                                >
                                    {isCompleted ? <Check className="w-5 h-5" /> : s.icon}
                                </button>
                                <span className={`text-[10px] sm:text-xs font-bold ${isActive ? 'text-primary' : isCompleted ? 'text-base-content' : 'text-base-content/40'}`}>
                                    {s.title}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Content Area */}
            <div className="min-h-[400px] py-4">
                <AnimatePresence mode="wait">

                    {/* STEP 1: SETUP */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8 max-w-xl mx-auto"
                        >
                            <div className="text-center space-y-2">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Let's craft your journey</h2>
                                <p className="text-base-content/60 text-sm">Tell us what you're looking for, and we'll help you organize it perfectly.</p>
                            </div>

                            <div className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-base-200 shadow-sm">
                                {/* Trip Name */}
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-base-content/70 uppercase tracking-wider">Trip Name</label>
                                    <input
                                        type="text"
                                        value={tripName}
                                        onChange={(e) => {
                                            setTripName(e.target.value);
                                            onCartNameChange(e.target.value);
                                        }}
                                        placeholder="E.g., Summer in Sri Lanka"
                                        className="w-full bg-base-100 border-2 border-base-200 rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                                    />
                                </div>

                                {/* Duration */}
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-base-content/70 uppercase tracking-wider">How many days?</label>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setDuration(Math.max(1, duration - 1))}
                                            className="w-12 h-12 rounded-xl bg-base-100 border-2 border-base-200 flex items-center justify-center hover:bg-base-200 transition-colors"
                                        >-</button>
                                        <div className="flex-1 text-center font-bold text-xl">
                                            {duration} {duration === 1 ? 'Day' : 'Days'}
                                        </div>
                                        <button
                                            onClick={() => setDuration(duration + 1)}
                                            className="w-12 h-12 rounded-xl bg-base-100 border-2 border-base-200 flex items-center justify-center hover:bg-base-200 transition-colors"
                                        >+</button>
                                    </div>
                                </div>

                                {/* Preferences */}
                                <div className="space-y-3 pt-2">
                                    <label className="text-xs font-bold text-base-content/70 uppercase tracking-wider">Trip Style</label>
                                    <div className="flex flex-wrap gap-2">
                                        {['Beaches', 'Culture', 'Wildlife', 'Adventure', 'Food'].map(pref => (
                                            <button
                                                key={pref}
                                                onClick={() => togglePreference(pref)}
                                                className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${selectedPreferences.includes(pref)
                                                    ? 'bg-primary text-white border-primary shadow-md'
                                                    : 'bg-base-100 text-base-content/70 border-base-200 hover:border-primary/40 hover:bg-base-200'
                                                    }`}
                                            >
                                                {pref}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 2: DISCOVERY */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">Discover & Add Places</h2>
                                <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                                    {cart.items.length} items added
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {POIS.slice(0, 6).map((poi) => {
                                    const isAdded = cart.items.some(i => i.title === poi.title);
                                    return (
                                        <div key={poi.id} className="bg-white rounded-2xl border border-base-200 overflow-hidden hover:shadow-lg transition-all group">
                                            <div className="relative h-32 w-full">
                                                <Image src={poi.image} alt={poi.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                                <div className="absolute bottom-3 left-3 text-white">
                                                    <h3 className="font-bold text-sm leading-tight shadow-black drop-shadow-md">{poi.title}</h3>
                                                    <p className="text-[10px] opacity-80">{poi.region}</p>
                                                </div>
                                            </div>
                                            <div className="p-3">
                                                <button
                                                    onClick={() => !isAdded && onAddItem({
                                                        id: crypto.randomUUID(),
                                                        title: poi.title,
                                                        location: poi.region,
                                                        type: 'destination'
                                                    } as TripCartItem)}
                                                    disabled={isAdded}
                                                    className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${isAdded
                                                        ? 'bg-success/10 text-success border border-success/20 cursor-default'
                                                        : 'bg-primary text-white hover:bg-primary/90 hover:shadow-md'
                                                        }`}
                                                >
                                                    {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                                    {isAdded ? 'Added to Trip' : 'Add to Trip'}
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 3: ITINERARY BUILDER */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto"
                        >
                            {/* Left: Unassigned Cart */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg flex items-center justify-between">
                                    <span>Added Places</span>
                                    <span className="text-xs bg-base-200 px-2 py-1 rounded-full">{cart.items.filter(i => !i.day).length} unscheduled</span>
                                </h3>
                                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                                    {cart.items.filter(i => !i.day).length === 0 && (
                                        <div className="p-6 text-center border-2 border-dashed border-base-200 rounded-2xl text-base-content/50 text-sm">
                                            All items have been scheduled!
                                        </div>
                                    )}
                                    {cart.items.filter(i => !i.day).map((item) => {
                                        const config = CART_ITEM_CONFIG[item.type];
                                        return (
                                            <div key={item.id} className="bg-white p-4 rounded-2xl border border-base-200 shadow-sm flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span className="text-xl">{config.icon}</span>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-sm truncate">{item.title}</p>
                                                        <p className="text-xs text-base-content/50 truncate">{item.location}</p>
                                                    </div>
                                                </div>
                                                <select
                                                    className="select select-bordered select-sm rounded-xl focus:border-primary shrink-0"
                                                    onChange={(e) => {
                                                        const dayNum = parseInt(e.target.value);
                                                        if (dayNum) onUpdateItem(item.id, { day: dayNum });
                                                    }}
                                                    value=""
                                                >
                                                    <option value="" disabled>Schedule</option>
                                                    {Array.from({ length: duration }).map((_, i) => (
                                                        <option key={i + 1} value={i + 1}>Day {i + 1}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Right: Day Buckets */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg">Your Itinerary</h3>
                                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                                    {Array.from({ length: duration }).map((_, idx) => {
                                        const dayNum = idx + 1;
                                        const dayItems = cart.items.filter(i => i.day === dayNum);
                                        return (
                                            <div key={dayNum} className="bg-base-100 rounded-2xl border border-base-200 p-4">
                                                <div className="flex items-center justify-between mb-3 border-b border-base-200 pb-2">
                                                    <h4 className="font-bold text-sm">Day {dayNum}</h4>
                                                    <span className="text-xs text-base-content/50">{dayItems.length} items</span>
                                                </div>
                                                {dayItems.length === 0 ? (
                                                    <div className="text-center py-4 text-xs text-base-content/40 border-2 border-dashed border-base-200 rounded-xl">
                                                        No places scheduled yet
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {dayItems.map((item) => {
                                                            const config = CART_ITEM_CONFIG[item.type];
                                                            return (
                                                                <div key={item.id} className="bg-white px-3 py-2 rounded-xl flex items-center justify-between group shadow-sm">
                                                                    <div className="flex items-center gap-2 min-w-0">
                                                                        <span className="text-base">{config.icon}</span>
                                                                        <span className="text-xs font-bold truncate pr-2">{item.title}</span>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => onUpdateItem(item.id, { day: undefined })}
                                                                        className="w-6 h-6 rounded-full bg-base-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-error/10 hover:text-error shrink-0"
                                                                    >
                                                                        <ArrowLeft className="w-3 h-3" />
                                                                    </button>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 4: REVIEW */}
                    {step === 4 && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8 max-w-3xl mx-auto"
                        >
                            <div className="text-center space-y-2">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">You're all set!</h2>
                                <p className="text-sm text-base-content/60">Your trip is built. Here is a review of your planned itinerary.</p>
                            </div>

                            <div className="bg-white rounded-3xl border border-base-200 p-6 sm:p-8 space-y-6">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-base-200 pb-6">
                                    <div>
                                        <h3 className="text-xl font-black">{tripName}</h3>
                                        <p className="text-sm text-base-content/60 flex items-center gap-1 mt-1">
                                            <Calendar className="w-3.5 h-3.5" /> {duration} Days • {cart.items.length} Places Selected
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => console.log('Saved')}
                                        className="btn btn-primary rounded-xl"
                                    >
                                        <Check className="w-4 h-4 mr-1" /> Finish & Save Trip
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Stats Summary */}
                                    <div className="space-y-4">
                                        <div className="bg-base-100 p-4 rounded-2xl">
                                            <span className="text-xs font-bold text-base-content/50 uppercase">Destinations</span>
                                            <p className="text-2xl font-black mt-1">{cart.items.filter(i => i.type === 'destination').length}</p>
                                        </div>
                                        <div className="bg-base-100 p-4 rounded-2xl">
                                            <span className="text-xs font-bold text-base-content/50 uppercase">Restaurants</span>
                                            <p className="text-2xl font-black mt-1">{cart.items.filter(i => i.type === 'restaurant').length}</p>
                                        </div>
                                        <div className="bg-base-100 p-4 rounded-2xl">
                                            <span className="text-xs font-bold text-base-content/50 uppercase">Experiences</span>
                                            <p className="text-2xl font-black mt-1">{cart.items.filter(i => i.type !== 'destination' && i.type !== 'restaurant').length}</p>
                                        </div>
                                    </div>

                                    {/* Mini Itinerary Recap */}
                                    <div className="md:col-span-2 bg-base-100 p-4 rounded-2xl max-h-[300px] overflow-y-auto">
                                        <h4 className="font-bold text-sm mb-4">Itinerary Snapshot</h4>
                                        <div className="space-y-3">
                                            {Array.from({ length: duration }).map((_, i) => {
                                                const dayNum = i + 1;
                                                const count = cart.items.filter(item => item.day === dayNum).length;
                                                return (
                                                    <div key={dayNum} className="flex items-center justify-between text-sm pb-2 border-b border-base-200 last:border-0 hover:bg-white/50 px-2 py-1 rounded-lg transition-colors">
                                                        <span className="font-bold">Day {dayNum}</span>
                                                        <span className="text-base-content/60 font-medium">{count} places</span>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-6 border-t border-base-200">
                <button
                    onClick={handleBack}
                    disabled={step === 1}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-base-content/70 hover:bg-base-200 transition-colors disabled:opacity-0"
                >
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>

                <button
                    onClick={handleNext}
                    disabled={step === 4}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary/90 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0"
                >
                    {step === 4 ? 'Finish Planning' : 'Next Step'} <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};
