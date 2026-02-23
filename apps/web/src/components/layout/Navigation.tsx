'use client';
import React, { useState, useEffect } from 'react';
import { Menu, X, Compass, User, Bell, MessageCircle, ArrowRight, Globe, Instagram, Facebook, Twitter, Youtube } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useTripCartStore } from '../../store/tripCartStore';

export const Header = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const isHome = pathname === '/';

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { name: 'Explore', href: '/explore' },
        { name: 'Discover', href: '/discover' },
        { name: 'Trip Planner', href: '/planner' },
        { name: 'Guides', href: '/guides' },
        { name: 'Essentials', href: '/essentials' },
    ];

    const isTransparent = isHome && !scrolled && !isOpen;

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isTransparent
            ? 'bg-transparent border-b border-white/10'
            : 'bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm'
            }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <Link href="/" className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${isTransparent ? 'bg-white/15 group-hover:bg-white/25' : 'bg-primary/10 group-hover:bg-primary'
                            }`}>
                            <Compass className={`w-6 h-6 transition-colors ${isTransparent ? 'text-white' : 'text-primary group-hover:text-white'
                                }`} />
                        </div>
                        <span className={`text-2xl font-display font-bold tracking-tight transition-colors ${isTransparent ? 'text-white' : 'text-primary'
                            }`}>Piyoway</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-6">
                        {navItems.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`text-sm font-bold transition-colors relative py-1 ${pathname === item.href
                                    ? isTransparent ? 'text-white' : 'text-primary'
                                    : isTransparent ? 'text-white/70 hover:text-white' : 'text-neutral/60 hover:text-primary'
                                    }`}
                            >
                                {item.name}
                                {pathname === item.href && (
                                    <motion.div
                                        layoutId="nav-underline"
                                        className={`absolute -bottom-1 left-0 right-0 h-0.5 rounded-full ${isTransparent ? 'bg-secondary' : 'bg-primary'}`}
                                    />
                                )}
                            </Link>
                        ))}

                        <div className={`flex items-center gap-4 border-l-2 pl-6 ml-2 h-8 ${isTransparent ? 'border-white/20' : 'border-neutral/10'}`}>
                            {user ? (
                                <div className="dropdown dropdown-end">
                                    <div tabIndex={0} role="button" className={`flex items-center gap-2 text-sm font-bold px-3 py-2 rounded-xl transition-all ${isTransparent ? 'text-white hover:bg-white/10' : 'text-primary hover:bg-primary/5'}`}>
                                        <div className="avatar placeholder">
                                            <div className="bg-neutral text-neutral-content rounded-full w-8">
                                                <span className="text-xs">{user.email.charAt(0).toUpperCase()}</span>
                                            </div>
                                        </div>
                                        <span className="max-w-[100px] truncate">{user.email.split('@')[0]}</span>
                                    </div>
                                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52 mt-4 text-base-content">
                                        <li><Link href="/profile">My Profile</Link></li>
                                        <li><Link href="/itinerary">My Trips</Link></li>
                                        <div className="divider my-0"></div>
                                        <li><button onClick={logout} className="text-error">Sign Out</button></li>
                                    </ul>
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    className={`flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-full transition-all ${isTransparent
                                        ? 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20'
                                        : 'bg-primary text-white hover:bg-primary/90'
                                        }`}
                                >
                                    <User className="w-4 h-4" />
                                    <span>Sign In</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className={`p-2 rounded-md transition-colors ${isTransparent ? 'text-white hover:bg-white/10' : 'text-base-content/70 hover:text-primary hover:bg-base-200'}`}
                        >
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Nav */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white border-b border-base-200 overflow-hidden shadow-lg"
                    >
                        <div className="px-4 pt-2 pb-6 space-y-1">
                            {navItems.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`block w-full text-left px-3 py-4 text-base font-medium rounded-lg transition-colors ${pathname === item.href
                                        ? 'text-primary bg-primary/5'
                                        : 'text-base-content/70 hover:text-primary hover:bg-base-200'
                                        }`}
                                >
                                    {item.name}
                                </Link>
                            ))}
                            <div className="pt-4 border-t border-base-200 mt-4">
                                {user ? (
                                    <>
                                        <div className="flex items-center gap-3 px-3 py-2">
                                            <div className="avatar placeholder">
                                                <div className="bg-neutral text-neutral-content rounded-full w-8">
                                                    <span className="text-xs">{user.email.charAt(0).toUpperCase()}</span>
                                                </div>
                                            </div>
                                            <span className="font-bold">{user.email}</span>
                                        </div>
                                        <Link href="/profile" onClick={() => setIsOpen(false)} className="block px-3 py-3 hover:bg-base-200 rounded-lg">My Profile</Link>
                                        <Link href="/itinerary" onClick={() => setIsOpen(false)} className="block px-3 py-3 hover:bg-base-200 rounded-lg">My Trips</Link>
                                        <button onClick={() => { logout(); setIsOpen(false); }} className="w-full text-left px-3 py-3 text-error hover:bg-error/10 rounded-lg">Sign Out</button>
                                    </>
                                ) : (
                                    <Link
                                        href="/login"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-3 w-full px-3 py-4 text-base font-medium text-white bg-primary rounded-full hover:bg-primary/90 transition-colors"
                                    >
                                        <User className="w-5 h-5" />
                                        <span>Sign In</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export const Footer = () => (
    <footer className="bg-neutral text-white pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                {/* Brand */}
                <div className="lg:col-span-1">
                    <div className="flex items-center gap-2 mb-5">
                        <div className="w-9 h-9 bg-secondary rounded-xl flex items-center justify-center">
                            <Compass className="text-white w-5 h-5" />
                        </div>
                        <span className="text-xl font-display font-bold text-white">Piyoway</span>
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed mb-6">
                        Your smart travel companion for Sri Lanka. Discover ancient kingdoms, pristine beaches, and vibrant culture across the Wonder of Asia.
                    </p>
                    <div className="flex gap-3">
                        {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                            <a key={i} href="#" className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center hover:bg-secondary transition-colors" aria-label="Social media">
                                <Icon className="w-4 h-4 text-white/80" />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Quick Links */}
                <div>
                    <h4 className="font-display font-bold text-sm mb-5 uppercase tracking-wider text-secondary">Explore</h4>
                    <ul className="space-y-3 text-sm text-white/60">
                        <li><Link href="/explore" className="hover:text-white transition-colors">Destinations</Link></li>
                        <li><Link href="/discover" className="hover:text-white transition-colors">Discover Sri Lanka</Link></li>
                        <li><Link href="/guides" className="hover:text-white transition-colors">Find a Guide</Link></li>
                        <li><Link href="/essentials" className="hover:text-white transition-colors">Travel Essentials</Link></li>
                    </ul>
                </div>

                {/* Regions */}
                <div>
                    <h4 className="font-display font-bold text-sm mb-5 uppercase tracking-wider text-secondary">Regions</h4>
                    <ul className="space-y-3 text-sm text-white/60">
                        <li><Link href="/explore?region=south" className="hover:text-white transition-colors">Southern Coast</Link></li>
                        <li><Link href="/explore?region=triangle" className="hover:text-white transition-colors">Cultural Triangle</Link></li>
                        <li><Link href="/explore?region=hills" className="hover:text-white transition-colors">Hill Country</Link></li>
                        <li><Link href="/explore?region=east" className="hover:text-white transition-colors">East Coast</Link></li>
                        <li><Link href="/explore?region=urban" className="hover:text-white transition-colors">Capital & Urban</Link></li>
                    </ul>
                </div>

                {/* Newsletter */}
                <div>
                    <h4 className="font-display font-bold text-sm mb-5 uppercase tracking-wider text-secondary">Stay Updated</h4>
                    <p className="text-white/60 text-sm mb-4">Get travel tips, festival dates, and exclusive itineraries in your inbox.</p>
                    <div className="flex gap-2">
                        <input
                            type="email"
                            placeholder="Your email"
                            className="flex-1 px-4 py-2.5 bg-white/10 border border-white/10 rounded-xl text-sm text-white placeholder-white/40 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                        />
                        <button className="px-5 py-2.5 bg-secondary text-white rounded-xl text-sm font-bold hover:bg-secondary/90 transition-colors flex items-center gap-1">
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="flex items-center gap-2 mt-6 text-white/40 text-xs">
                        <Globe className="w-3.5 h-3.5" />
                        <span>Sri Lanka Tourism Development Authority</span>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-xs text-white/40">© 2026 Piyoway — The Wonder of Asia. All rights reserved.</p>
                <div className="flex gap-6 text-xs text-white/40">
                    <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                    <a href="#" className="hover:text-white transition-colors">Safety Guidelines</a>
                </div>
            </div>
        </div>
    </footer>
);

export const Chatbot = ({ currentPage }: { currentPage: string }) => {
    const { isOpen, prefill, openChat, closeChat, clearPrefill } = useChat();
    const [inputValue, setInputValue] = useState("");

    const toggleChat = () => {
        if (isOpen) closeChat();
        else openChat();
    };

    // Set input value from prefill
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
                        className="bg-white rounded-3xl shadow-2xl border border-gray-200 w-80 overflow-hidden pointer-events-auto"
                    >
                        <div className="bg-primary p-6 text-white">
                            <h3 className="font-bold flex items-center gap-2 font-display">
                                <MessageCircle className="w-5 h-5" />
                                Piyoway AI Assistant
                            </h3>
                            <p className="text-xs opacity-90 mt-1">Ask me anything about Sri Lanka</p>
                        </div>
                        <div className="p-4 bg-gray-50 h-64 overflow-y-auto">
                            <div className="bg-white p-3 rounded-2xl rounded-tl-none text-sm text-gray-800 shadow-sm mb-4 max-w-[85%] border border-gray-200">
                                Ayubowan! 🙏 How can I help you plan your Sri Lanka adventure?
                            </div>
                            <div className="flex flex-wrap gap-2 mt-4">
                                {getSuggestions().map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setInputValue(s)}
                                        className="text-[10px] font-bold bg-white border border-gray-200 px-3 py-1.5 rounded-full text-primary hover:bg-primary/5 transition-all text-left"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 border-t border-gray-200 bg-white">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                className="w-full px-4 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white text-gray-800"
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <button
                onClick={toggleChat}
                className="w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform cursor-pointer pointer-events-auto"
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
            </button>
        </div>
    );
};
