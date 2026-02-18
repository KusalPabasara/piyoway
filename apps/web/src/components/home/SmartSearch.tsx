'use client';
import React, { useState } from 'react';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { motion, AnimatePresence } from 'framer-motion';

export const SmartSearch = () => {
    const { openChat } = useChat();
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            openChat(query);
            setQuery('');
        }
    };

    const suggestions = [
        "Plan a 3-day beach trip to Mirissa",
        "Best vegan food in Kandy?",
        "History of Sigiriya Lion Rock",
        "Train schedule to Ella"
    ];

    return (
        <div className="w-full max-w-2xl mx-auto mt-8 relative z-30">
            <form onSubmit={handleSubmit} className="relative group">
                <div className={`absolute inset-0 bg-secondary/20 rounded-full blur-xl transition-opacity duration-500 ${isFocused ? 'opacity-100' : 'opacity-0'}`} />
                <div className={`relative flex items-center bg-white/10 backdrop-blur-xl border border-white/30 rounded-full p-2 transition-all duration-300 ${isFocused ? 'bg-white/20 border-white/50 shadow-2xl scale-[1.02]' : 'hover:bg-white/15'}`}>
                    <div className="pl-4 pr-3 text-secondary">
                        <Sparkles className={`w-5 h-5 ${isFocused ? 'animate-pulse' : ''}`} />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                        placeholder="Ask Piyoway... (e.g. 'Plan a honeymoon in Galle')"
                        className="flex-1 bg-transparent border-none text-white placeholder-white/60 focus:ring-0 text-base md:text-lg font-medium py-2 px-1 focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="bg-secondary hover:bg-white hover:text-primary text-white p-3 rounded-full transition-all duration-300 shadow-lg"
                        aria-label="Search"
                    >
                        {query ? <ArrowRight className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                    </button>
                </div>
            </form>

            <AnimatePresence>
                {isFocused && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-0 right-0 mt-3 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 overflow-hidden"
                    >
                        <div className="p-4">
                            <p className="text-xs font-bold text-neutral/40 uppercase tracking-wider mb-3 px-2">Try asking</p>
                            <div className="space-y-1">
                                {suggestions.map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            openChat(s);
                                            setQuery('');
                                        }}
                                        className="w-full text-left px-3 py-2.5 hover:bg-primary/5 rounded-xl text-sm text-neutral/80 font-medium transition-colors flex items-center justify-between group"
                                    >
                                        {s}
                                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-secondary" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
