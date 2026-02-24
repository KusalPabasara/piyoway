'use client';
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../../context/ChatContext';

export const Chatbot = ({ currentPage }: { currentPage: string }) => {
    const { isOpen, prefill, openChat, closeChat, clearPrefill } = useChat();
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const toggleChat = () => {
        if (isOpen) closeChat();
        else openChat();
    };

    useEffect(() => {
        if (prefill) {
            setInputValue(prefill);
            clearPrefill();
        }
    }, [prefill, clearPrefill]);

    const getSuggestions = () => {
        switch (currentPage) {
            case 'planner': return ['How to use the planner?', 'Best 3-day routes?', 'Budget tips?'];
            case 'essentials': return ['Visa for UK citizens?', 'ETA official link', 'Is it safe?'];
            case 'explore': return ['Top beaches in Galle?', 'Whale watching season?', 'Heritage sites'];
            case 'events': return ['Upcoming festivals?', 'Perahera dates?', 'Vesak celebrations?'];
            default: return ['Best time to visit?', 'Upcoming festivals?', 'Whale season?', 'Is guide needed?', 'Budget travel tips?', 'What to pack?'];
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 pointer-events-none">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-float border border-white/40 w-80 md:w-96 overflow-hidden pointer-events-auto flex flex-col max-h-[600px]"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-primary to-primary/90 p-4 text-white flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md">
                                    <Sparkles className="w-5 h-5 text-secondary" />
                                </div>
                                <div>
                                    <h3 className="font-bold font-display text-sm">Piyoway AI</h3>
                                    <p className="text-[10px] opacity-80 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                                        Online
                                    </p>
                                </div>
                            </div>
                            <button onClick={closeChat} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                                <X className="w-5 h-5 opacity-80" />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4 min-h-[300px] bg-white/50">
                            {/* System Welcome */}
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <MessageCircle className="w-4 h-4 text-primary" />
                                </div>
                                <div className="bg-white border border-white/60 p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-neutral/80 leading-relaxed">
                                    Ayubowan! 🙏 I&apos;m your Sri Lanka travel expert. Ask me anything about itineraries, food, or hidden gems!
                                </div>
                            </div>

                            {/* Suggestions */}
                            <div className="pl-11 flex flex-wrap gap-2">
                                {getSuggestions().map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setInputValue(s)}
                                        className="text-[10px] font-bold bg-white border border-gray-200 px-3 py-1.5 rounded-xl text-primary hover:bg-primary hover:text-white hover:border-primary transition-all text-left shadow-sm"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-gray-100">
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    placeholder="Ask a question..."
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all"
                                    onKeyDown={(e) => e.key === 'Enter' && {/* Handle send */ }}
                                />
                                <button className="absolute right-2 p-2 bg-primary text-white rounded-xl shadow-md hover:bg-primary/90 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!inputValue.trim()}>
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-[10px] text-center text-gray-400 mt-2">AI can make mistakes. Verify important info.</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={toggleChat}
                className="group w-14 h-14 bg-primary text-white rounded-full shadow-float flex items-center justify-center hover:scale-110 transition-transform cursor-pointer pointer-events-auto relative"
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
                {!isOpen && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
                )}
            </button>
        </div>
    );
};
