'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Maximize2, Minimize2, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../../context/ChatContext';

export const Chatbot = ({ currentPage }: { currentPage: string }) => {
    const { isOpen, prefill, openChat, closeChat, clearPrefill } = useChat();
    const [inputValue, setInputValue] = useState("");
    const [isMaximized, setIsMaximized] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [messages, setMessages] = useState<{ role: 'bot' | 'user'; text: string }[]>([
        { role: 'bot', text: "Ayubowan! 🙏 I'm your Sri Lanka travel expert. Ask me anything about itineraries, food, or hidden gems!" }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const mql = window.matchMedia('(max-width: 767px)');
        const update = () => setIsMobile(mql.matches);
        update();
        mql.addEventListener('change', update);
        return () => mql.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        if (!isOpen || !isMaximized) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, [isOpen, isMaximized]);

    const toggleChat = () => {
        if (isOpen) { closeChat(); setIsMaximized(false); }
        else openChat();
    };

    useEffect(() => {
        if (prefill) {
            setInputValue(prefill);
            clearPrefill();
            inputRef.current?.focus();
        }
    }, [prefill, clearPrefill]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleSend = () => {
        const text = inputValue.trim();
        if (!text) return;
        setMessages(prev => [...prev, { role: 'user', text }]);
        setInputValue("");
        setIsTyping(true);
        setTimeout(() => {
            setMessages(prev => [...prev, {
                role: 'bot',
                text: "Thanks for your question! This is a demo response. The full AI integration will provide real answers about Sri Lanka travel."
            }]);
            setIsTyping(false);
        }, 1500);
    };

    const getSuggestions = () => {
        switch (currentPage) {
            case 'planner': return ['How to use the planner?', 'Best 3-day routes?', 'Budget tips?'];
            case 'essentials': return ['Visa for UK citizens?', 'ETA official link', 'Is it safe?'];
            case 'explore': return ['Top beaches in Galle?', 'Whale watching season?', 'Heritage sites'];
            case 'events': return ['Upcoming festivals?', 'Perahera dates?', 'Vesak celebrations?'];
            default: return ['Best time to visit?', 'Upcoming festivals?', 'Whale season?', 'Budget travel tips?'];
        }
    };

    const compactTarget = isMobile
        ? {
            right: '1rem',
            bottom: '6rem',
            width: 'calc(100vw - 2rem)',
            height: 'min(60vh, 460px)',
            borderRadius: '1rem',
        }
        : {
            right: '1.5rem',
            bottom: '1.5rem',
            width: '24rem',
            height: '600px',
            borderRadius: '1rem',
        };

    const maximizedTarget = {
        right: '0px',
        bottom: '0px',
        width: '100vw',
        height: '100dvh',
        borderRadius: '0px',
    };

    const panelTarget = isMaximized ? maximizedTarget : compactTarget;

    return (
        <>
            {/* Backdrop for maximized state */}
            <AnimatePresence>
                {isOpen && isMaximized && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setIsMaximized(false)}
                        className="fixed inset-0 z-[199] bg-black/50 backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Chat panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        key="chatbot-panel"
                        initial={{ ...compactTarget, opacity: 0, scale: 0.92, y: 16 }}
                        animate={{ ...panelTarget, opacity: 1, scale: 1, y: 0 }}
                        exit={{ ...panelTarget, opacity: 0, scale: 0.92, y: 16 }}
                        transition={{
                            type: 'spring',
                            stiffness: 320,
                            damping: 34,
                            mass: 0.9,
                            opacity: { duration: 0.2 },
                            scale: { duration: 0.25 },
                        }}
                        className="chatbot-panel fixed z-[200] bg-base-100 shadow-2xl border border-base-content/10 flex flex-col overflow-hidden"
                        style={{ transformOrigin: isMaximized ? 'center center' : 'bottom right' }}
                    >
                        {/* Header */}
                        <div className="chatbot-header bg-gradient-to-r from-primary via-primary to-primary/90 p-4 text-white flex justify-between items-center flex-shrink-0">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center backdrop-blur-sm shrink-0">
                                    <Bot className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-bold font-display text-sm truncate">Piyoway AI</h3>
                                    <p className="chatbot-status-text text-[10px] opacity-80 flex items-center gap-1.5">
                                        <span className="chatbot-status-dot w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                                        Online • Ready to help
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    onClick={() => setIsMaximized(v => !v)}
                                    className="p-1.5 hover:bg-white/15 rounded-lg transition-colors"
                                    title={isMaximized ? 'Minimize' : 'Maximize'}
                                    aria-label={isMaximized ? 'Minimize chat' : 'Maximize chat'}
                                >
                                    {isMaximized ? <Minimize2 className="w-4 h-4 opacity-80" /> : <Maximize2 className="w-4 h-4 opacity-80" />}
                                </button>
                                <button
                                    onClick={() => { closeChat(); setIsMaximized(false); }}
                                    className="p-1.5 hover:bg-white/15 rounded-lg transition-colors"
                                    aria-label="Close chat"
                                >
                                    <X className="w-4 h-4 opacity-80" />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="chatbot-messages flex-1 p-4 overflow-y-auto space-y-4">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    {msg.role === 'bot' && (
                                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mb-1">
                                            <Bot className="w-3.5 h-3.5 text-primary" />
                                        </div>
                                    )}
                                    <div className={`max-w-[80%] px-3.5 py-2.5 text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'chatbot-user-msg bg-primary text-white rounded-2xl rounded-br-md shadow-sm'
                                        : 'chatbot-bot-msg bg-base-200 border border-base-content/8 rounded-2xl rounded-bl-md shadow-sm text-base-content/80'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}

                            {isTyping && (
                                <div className="flex items-end gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mb-1">
                                        <Bot className="w-3.5 h-3.5 text-primary" />
                                    </div>
                                    <div className="chatbot-bot-msg bg-base-200 border border-base-content/8 rounded-2xl rounded-bl-md shadow-sm px-4 py-3">
                                        <div className="flex gap-1.5">
                                            <span className="chatbot-typing-dot w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="chatbot-typing-dot w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="chatbot-typing-dot w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {messages.length === 1 && (
                                <div className="pl-9 flex flex-wrap gap-1.5">
                                    {getSuggestions().map((s, i) => (
                                        <button
                                            key={i}
                                            onClick={() => { setInputValue(s); inputRef.current?.focus(); }}
                                            className="chatbot-suggestion text-[10px] font-semibold bg-base-100 border border-base-content/12 px-3 py-1.5 rounded-xl text-primary hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="chatbot-input-area p-3 bg-base-100 border-t border-base-content/8 flex-shrink-0">
                            <div className="flex items-center gap-2">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder="Ask anything about Sri Lanka..."
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    className="chatbot-input flex-1 px-4 py-2.5 bg-base-200/50 border border-base-content/10 rounded-xl text-sm text-base-content focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-base-content/35"
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!inputValue.trim()}
                                    className="chatbot-send-btn w-10 h-10 bg-primary text-white rounded-xl shadow-md hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center flex-shrink-0"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="chatbot-disclaimer text-[9px] text-center text-base-content/30 mt-2">AI can make mistakes. Verify important info.</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FAB Toggle Button — hidden while maximized */}
            <AnimatePresence>
                {!isMaximized && (
                    <motion.button
                        key="chatbot-fab"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ duration: 0.18 }}
                        onClick={toggleChat}
                        className="chatbot-fab group fixed bottom-24 right-4 md:bottom-6 md:right-6 z-[120] w-14 h-14 bg-primary text-white rounded-full shadow-xl shadow-primary/25 flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                        aria-label={isOpen ? 'Close chat' : 'Open chat'}
                    >
                        <AnimatePresence mode="wait">
                            {isOpen ? (
                                <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                    <X className="w-6 h-6" />
                                </motion.div>
                            ) : (
                                <motion.div key="open" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.15 }}>
                                    <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
                                        <path fill="currentColor" d="M20 2H4C2.9 2 2 2.9 2 4v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                                        <circle cx="8" cy="10" r="1.2" fill="white" opacity="0.95" />
                                        <circle cx="12" cy="10" r="1.2" fill="white" opacity="0.95" />
                                        <circle cx="16" cy="10" r="1.2" fill="white" opacity="0.95" />
                                    </svg>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.button>
                )}
            </AnimatePresence>
        </>
    );
};
