'use client';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, Plus } from 'lucide-react';
import { TripCartItem, CartItemType, CART_ITEM_CONFIG } from './tripCartTypes';

interface Message {
    id: string;
    role: 'user' | 'ai';
    text: string;
    suggestions?: SuggestedItem[];
}

interface SuggestedItem {
    type: CartItemType;
    title: string;
    location: string;
    notes?: string;
    duration?: string;
    rating?: number;
}

interface ChatPanelProps {
    onAddToCart?: (item: TripCartItem) => void;
}

const INITIAL_MESSAGES: Message[] = [
    {
        id: '1',
        role: 'ai',
        text: 'Ayubowan! 🙏 I\'m your AI trip planner. Tell me about your dream Sri Lanka trip — what kind of experiences interest you? I\'ll suggest destinations, restaurants, activities, and more!',
    },
];

const AI_FLOW: {
    trigger: RegExp;
    response: string;
    suggestions?: SuggestedItem[];
}[] = [
        {
            trigger: /galle|south|coast|beach/i,
            response: 'The southern coast is absolutely stunning! 🏖️ Here are some amazing things you can add to your trip:',
            suggestions: [
                { type: 'destination', title: 'Galle Fort', location: 'Galle', notes: 'UNESCO World Heritage Site — walk the ramparts at sunset', duration: '2-3 hrs', rating: 4.8 },
                { type: 'restaurant', title: 'Lucky Fort Restaurant', location: 'Galle Fort', notes: 'Famous rooftop seafood dining with ocean views', duration: '1-2 hrs', rating: 4.6 },
                { type: 'experience', title: 'Whale Watching', location: 'Mirissa', notes: 'See blue whales and dolphins on a morning boat tour', duration: 'Half day', rating: 4.7 },
                { type: 'food', title: 'Ambul Thiyal (Sour Fish Curry)', location: 'Southern Coast', notes: 'Traditional Sinhalese sour fish curry — a must-try regional dish' },
            ],
        },
        {
            trigger: /kandy|culture|temple|hill/i,
            response: 'Kandy is the cultural heart of Sri Lanka! 🏛️ Here are my top picks:',
            suggestions: [
                { type: 'destination', title: 'Temple of the Sacred Tooth', location: 'Kandy', notes: 'Sri Lanka\'s most important Buddhist temple', duration: '1-2 hrs', rating: 4.9 },
                { type: 'experience', title: 'Kandyan Dance Performance', location: 'Kandy', notes: 'Traditional cultural dance show in the evening', duration: '1.5 hrs', rating: 4.5 },
                { type: 'restaurant', title: 'The Empire Café', location: 'Kandy', notes: 'Colonial charm with authentic Sri Lankan rice & curry', duration: '1 hr', rating: 4.4 },
                { type: 'food', title: 'Milk Rice (Kiribath)', location: 'Kandy', notes: 'Traditional ceremonial dish — coconut milk rice with lunu miris' },
            ],
        },
        {
            trigger: /food|eat|restaurant|cuisine|dine/i,
            response: 'Sri Lankan cuisine is incredible! 🍜 Here are some must-try culinary experiences:',
            suggestions: [
                { type: 'restaurant', title: 'Ministry of Crab', location: 'Colombo', notes: 'World-famous crab restaurant in the Old Dutch Hospital', duration: '2 hrs', rating: 4.8 },
                { type: 'food', title: 'Hoppers (Appa)', location: 'Island-wide', notes: 'Crispy bowl-shaped pancakes — try egg hoppers for breakfast' },
                { type: 'food', title: 'Kottu Roti', location: 'Island-wide', notes: 'Chopped roti stir-fried with veggies, eggs and spices — street food king' },
                { type: 'experience', title: 'Spice Garden Tour', location: 'Matale', notes: 'Learn about cinnamon, cardamom, and pepper cultivation', duration: '2 hrs', rating: 4.3 },
            ],
        },
        {
            trigger: /adventure|hike|nature|wildlife|safari/i,
            response: 'For the adventurous spirit! 🏄 Here are some thrilling experiences:',
            suggestions: [
                { type: 'activity', title: 'Ella Rock Hike', location: 'Ella', notes: 'Stunning panoramic views — best at sunrise', duration: '3-4 hrs', rating: 4.7 },
                { type: 'activity', title: 'Yala Safari', location: 'Yala National Park', notes: 'Spot leopards, elephants, and exotic birds', duration: 'Full day', rating: 4.8 },
                { type: 'experience', title: 'Train Ride: Kandy to Ella', location: 'Hill Country', notes: 'One of the most scenic train journeys in the world', duration: '6-7 hrs', rating: 4.9 },
                { type: 'destination', title: 'Sigiriya Rock Fortress', location: 'Dambulla', notes: 'Ancient palace on top of a volcanic rock — UNESCO site', duration: '3 hrs', rating: 4.8 },
            ],
        },
        {
            trigger: /stay|hotel|accommodation|where.*(sleep|stay)/i,
            response: 'Here are some wonderful places to stay! 🏨',
            suggestions: [
                { type: 'accommodation', title: 'Amangalla', location: 'Galle Fort', notes: 'Luxury colonial boutique hotel inside the fort', rating: 4.9 },
                { type: 'accommodation', title: 'Ella Jungle Resort', location: 'Ella', notes: 'Eco-lodge nestled in the hills with jungle views', rating: 4.5 },
                { type: 'accommodation', title: '98 Acres Resort', location: 'Ella', notes: 'Stunning hillside resort overlooking tea plantations', rating: 4.7 },
            ],
        },
        {
            trigger: /\d+\s*day|week|plan|itinerary/i,
            response: 'Great! Let me help you plan. What regions interest you most? You can say things like "south coast", "hill country", "cultural triangle", or tell me what kind of experiences you\'re looking for — beaches, culture, adventure, food?',
        },
        {
            trigger: /.*/,
            response: 'I\'d love to help with that! Try asking me about specific regions (Galle, Kandy, Ella), or topics like food, adventure, accommodations, or cultural experiences, and I\'ll give you personalized suggestions you can add to your trip cart! 🌴',
        },
    ];

const SUGGESTIONS = [
    'Explore the southern coast',
    'Best food experiences',
    'Adventure activities',
    'Cultural highlights of Kandy',
    'Where to stay in Ella',
];

export const ChatPanel = ({ onAddToCart }: ChatPanelProps) => {
    const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const handleAddSuggestion = (suggestion: SuggestedItem) => {
        const key = `${suggestion.type}-${suggestion.title}`;
        if (addedItems.has(key)) return;

        if (onAddToCart) {
            const item: TripCartItem = {
                id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                type: suggestion.type,
                title: suggestion.title,
                location: suggestion.location,
                notes: suggestion.notes,
                duration: suggestion.duration,
                rating: suggestion.rating,
            };
            onAddToCart(item);
            setAddedItems(prev => new Set(prev).add(key));
        }
    };

    const handleSend = (text?: string) => {
        const msg = text || input.trim();
        if (!msg) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text: msg };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        setTimeout(() => {
            const match = AI_FLOW.find(f => f.trigger.test(msg));
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                text: match?.response || 'I\'ll help you with that! Tell me more about what interests you.',
                suggestions: match?.suggestions,
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsTyping(false);
        }, 1000 + Math.random() * 800);
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-2xl border border-base-200 overflow-hidden">
            {/* Chat Header */}
            <div className="px-5 py-4 border-b border-base-200 bg-primary/[0.03]">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center shadow-sm">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm text-base-content">AI Trip Assistant</h3>
                        <p className="text-xs text-base-content/50">Powered by Piyoway AI</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                        <span className="text-[10px] text-accent font-bold">Online</span>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            {msg.role === 'ai' && (
                                <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                                    <Bot className="w-4 h-4 text-primary" />
                                </div>
                            )}
                            <div className="max-w-[85%] space-y-2">
                                <div className={`px-4 py-2.5 text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-primary text-white rounded-2xl rounded-br-md'
                                        : 'bg-base-200/60 text-base-content rounded-2xl rounded-bl-md'
                                    }`}>
                                    {msg.text}
                                </div>

                                {/* Inline Suggestions */}
                                {msg.suggestions && msg.suggestions.length > 0 && (
                                    <div className="space-y-1.5 ml-1">
                                        {msg.suggestions.map((sug, idx) => {
                                            const config = CART_ITEM_CONFIG[sug.type];
                                            const key = `${sug.type}-${sug.title}`;
                                            const added = addedItems.has(key);

                                            return (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, y: 5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.1 }}
                                                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all ${added
                                                            ? 'bg-accent/5 border-accent/20'
                                                            : 'bg-white border-base-200 hover:border-primary/30 hover:shadow-sm'
                                                        }`}
                                                >
                                                    <span className="text-base shrink-0">{config.icon}</span>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-bold text-base-content line-clamp-1">{sug.title}</p>
                                                        <p className="text-[10px] text-base-content/40 line-clamp-1">{sug.notes || sug.location}</p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleAddSuggestion(sug)}
                                                        disabled={added}
                                                        className={`shrink-0 flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${added
                                                                ? 'bg-accent/10 text-accent cursor-default'
                                                                : 'bg-primary/10 text-primary hover:bg-primary hover:text-white'
                                                            }`}
                                                    >
                                                        {added ? (
                                                            'Added ✓'
                                                        ) : (
                                                            <>
                                                                <Plus className="w-3 h-3" />
                                                                Add
                                                            </>
                                                        )}
                                                    </button>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                            {msg.role === 'user' && (
                                <div className="w-7 h-7 bg-secondary/10 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                                    <User className="w-4 h-4 text-secondary" />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2.5">
                        <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4 text-primary" />
                        </div>
                        <div className="bg-base-200/60 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5">
                            <span className="w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                    </motion.div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                        <button
                            key={s}
                            onClick={() => handleSend(s)}
                            className="text-xs font-bold bg-primary/5 text-primary px-3 py-1.5 rounded-full border border-primary/10 hover:bg-primary/10 transition-colors"
                        >
                            {s}
                        </button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-base-200 bg-white">
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about destinations, food, activities..."
                        className="flex-1 px-4 py-2.5 text-sm border border-base-200 rounded-xl bg-base-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 text-base-content placeholder:text-base-content/40"
                    />
                    <button
                        onClick={() => handleSend()}
                        disabled={!input.trim()}
                        className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
