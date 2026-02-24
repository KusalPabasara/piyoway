'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, CloudRain, Coffee, X } from 'lucide-react';

export const ContextWidget = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [contextType, setContextType] = useState<'morning' | 'evening' | 'rain' | null>(null);

    useEffect(() => {
        // Mock context detection
        const hour = new Date().getHours();

        // Delay appearance for effect
        const timer = setTimeout(() => {
            if (hour >= 5 && hour < 11) setContextType('morning');
            else if (hour >= 18 || hour < 5) setContextType('evening');
            else setContextType('morning'); // Default for demo

            setIsVisible(true);
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    if (!contextType) return null;

    const content = {
        morning: {
            icon: <Coffee className="w-5 h-5 text-secondary" />,
            title: "Good Morning!",
            message: "Perfect time for a misty walk in the Tea Trails or a fresh King Coconut.",
            action: "Find Breakfast Spots"
        },
        evening: {
            icon: <Moon className="w-5 h-5 text-primary" />,
            title: "Evening Vibes",
            message: "Sunset at Galle Fort Ramparts is unmissable right now.",
            action: "Explore Nightlife"
        },
        rain: {
            icon: <CloudRain className="w-5 h-5 text-info" />,
            title: "Raining?",
            message: "Great chance to visit the National Museum or enjoy a cozy café.",
            action: "Indoor Activities"
        }
    }[contextType];

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    className="fixed bottom-24 right-6 z-40 hidden md:block"
                >
                    <div className="bg-white/90 backdrop-blur-md border border-white/40 p-4 rounded-2xl shadow-float w-72 relative group">
                        <button
                            onClick={() => setIsVisible(false)}
                            className="absolute top-2 right-2 p-1 text-neutral/30 hover:text-neutral/60 rounded-full hover:bg-neutral/5 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center shrink-0">
                                {content.icon}
                            </div>
                            <div>
                                <h4 className="font-display font-bold text-neutral text-sm">{content.title}</h4>
                                <p className="text-xs text-neutral/70 mt-1 leading-relaxed">{content.message}</p>
                                <button className="text-xs font-bold text-primary mt-2 hover:text-secondary transition-colors">
                                    {content.action} →
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
