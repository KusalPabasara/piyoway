'use client';
import React, { useState, useEffect } from 'react';
import { Menu, X, User, Bell, MessageCircle, ArrowRight, Instagram, Facebook, Twitter, Youtube, LogIn, MapPin, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useTripCartStore } from '../../store/tripCartStore';
import { sendChatMessage, ChatMessage, addItineraryItem } from '../../services/trip.service';
import { logger } from '../../lib/logger';

const isAdminRole = (role?: string) => role === 'ADMIN' || role === 'SUPERADMIN';

type HeaderProps = {
    hideThemeToggle?: boolean;
    hideMobileMenu?: boolean;
};

export const Header = ({ hideMobileMenu = false }: HeaderProps = {}) => {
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
        { name: 'Your Services', href: '/YourServices' },
        { name: 'Essentials', href: '/essentials' },
    ];

    const isTransparent = isHome && !isOpen;
    const isStyledNav = ['/explore', '/discover', '/planner', '/YourServices', '/essentials'].some(
        (path) => pathname === path || pathname.startsWith(path + '/'),
    );
    const lightLogoSrc = isHome ? '/images/logo3.webp' : '/images/logo1.webp';
    const darkLogoSrc = isHome ? '/images/logo3.webp' : '/images/logo2.webp';

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-[backdrop-filter,border-color,box-shadow] duration-300 ${isStyledNav ? 'essentials-nav' : ''} ${isTransparent
                ? scrolled
                    ? 'home-nav-scrolled bg-white/10 backdrop-blur-md border-b border-white/20'
                    : 'bg-transparent border-b border-white/10'
                : 'bg-base-100/92 dark:bg-base-200/90 backdrop-blur-2xl border-b border-base-content/10 shadow-sm'
                }`}
        >
            <div className="max-w-7xl mx-auto w-full">
                <div className="flex justify-between items-center h-16 sm:h-20 px-4 sm:px-6 lg:px-8 gap-4">
                    <Link href="/" className="navbar-brand-logo relative block h-12 sm:h-14 w-[160px] sm:w-[200px] md:w-[250px] cursor-pointer flex-shrink-0">
                        <Image src={lightLogoSrc} alt="Piyoway" fill className="navbar-logo-light object-contain object-left" priority unoptimized />
                        <Image src={darkLogoSrc} alt="Piyoway" fill className="navbar-logo-dark object-contain object-left" priority unoptimized />
                    </Link>

                    <div className="hidden md:flex items-center gap-2 lg:gap-4 flex-shrink-0">
                        <div className="flex items-center gap-4 md:gap-5 lg:gap-6">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`text-xs lg:text-sm font-bold transition-colors relative py-1 group whitespace-nowrap ${isActive
                                            ? isTransparent ? 'text-white' : 'text-primary'
                                            : isTransparent ? 'text-white/70 hover:text-white' : isStyledNav ? 'text-primary/75 hover:text-primary' : 'text-neutral/60 hover:text-primary'
                                            }`}
                                    >
                                        {item.name}
                                        {isActive ? (
                                            <motion.div layoutId="nav-underline" className={`absolute -bottom-1 left-0 right-0 h-0.5 rounded-full ${isTransparent ? 'bg-secondary' : 'bg-primary'}`} />
                                        ) : (
                                            <span className={`absolute -bottom-1 left-0 right-0 h-0.5 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left ${isTransparent ? 'bg-secondary/70' : isStyledNav ? 'bg-primary/55' : 'bg-primary/40'}`} />
                                        )}
                                    </Link>
                                );
                            })}

                            {isAdminRole(user?.role) && (
                                <Link
                                    href="/admin"
                                    className={`text-xs lg:text-sm font-bold transition-colors relative py-1 group whitespace-nowrap ${pathname.startsWith('/admin')
                                        ? isTransparent ? 'text-white' : 'text-primary'
                                        : isTransparent ? 'text-white/70 hover:text-white' : 'text-neutral/60 hover:text-primary'
                                        }`}
                                >
                                    Dashboard
                                    {pathname.startsWith('/admin') ? (
                                        <motion.div layoutId="nav-underline" className={`absolute -bottom-1 left-0 right-0 h-0.5 rounded-full ${isTransparent ? 'bg-secondary' : 'bg-primary'}`} />
                                    ) : (
                                        <span className={`absolute -bottom-1 left-0 right-0 h-0.5 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left ${isTransparent ? 'bg-secondary/70' : 'bg-primary/40'}`} />
                                    )}
                                </Link>
                            )}
                        </div>

                        <div className={`h-8 w-px ${isTransparent ? 'bg-white/20' : isStyledNav ? 'bg-primary/20' : 'bg-neutral/10'}`} />

                        <div className="flex items-center gap-2 sm:gap-3 lg:gap-3">
                            {user ? (
                                <div className="dropdown dropdown-end">
                                    <div tabIndex={0} role="button" className={`flex items-center gap-2 text-xs lg:text-sm font-bold px-2 lg:px-3 py-2 rounded-xl transition-all ${isTransparent ? 'text-white hover:bg-white/10' : 'text-primary hover:bg-primary/5'}`}>
                                        <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-neutral text-neutral-content flex items-center justify-center flex-shrink-0 overflow-hidden">
                                            {user.avatarUrl ? (
                                                <Image src={user.avatarUrl} alt="User avatar" width={32} height={32} className="h-full w-full object-cover" />
                                            ) : (
                                                <span className="text-xs font-bold leading-none">{(user.name || user.email).charAt(0).toUpperCase()}</span>
                                            )}
                                        </div>
                                        <span className="max-w-[80px] lg:max-w-[100px] truncate text-xs lg:text-sm">{user.name?.split(' ')[0] || user.email.split('@')[0]}</span>
                                    </div>
                                    <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52 mt-4 text-base-content">
                                        <li><Link href="/profile">My Profile</Link></li>
                                        <li><Link href="/itinerary">My Trips</Link></li>
                                        {isAdminRole(user.role) && <li><Link href="/admin">Admin Dashboard</Link></li>}
                                        <div className="divider my-0"></div>
                                        <li><button onClick={logout} className="text-error">Sign Out</button></li>
                                    </ul>
                                </div>
                            ) : (
                                <Link
                                    href="/login"
                                    className={`flex items-center gap-1 lg:gap-2 text-xs lg:text-sm font-bold px-3 lg:px-5 py-2 lg:py-2.5 rounded-lg lg:rounded-xl transition-all ${isTransparent
                                        ? 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20'
                                        : 'bg-primary text-white hover:bg-primary/85 shadow-sm shadow-black/10 dark:shadow-black/30'
                                        }`}
                                >
                                    <User className="w-3 lg:w-4 h-3 lg:h-4" />
                                    <span>Sign In</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="md:hidden flex items-center gap-1">
                        {!hideMobileMenu && <button
                            onClick={() => setIsOpen(!isOpen)}
                            className={`p-2.5 rounded-lg transition-all ${isTransparent
                                ? 'text-white hover:bg-white/15 active:bg-white/20'
                                : isStyledNav ? 'text-primary hover:bg-primary/10 active:bg-primary/15' : 'text-base-content/70 hover:text-primary hover:bg-base-200 active:bg-base-300'
                                }`}
                            aria-label={isOpen ? 'Close menu' : 'Open menu'}
                        >
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>}
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`md:hidden overflow-hidden shadow-lg ${isStyledNav ? 'essentials-nav' : 'bg-base-100/96 dark:bg-base-200/90 backdrop-blur-xl border-b border-base-300/50'} border-b`}
                    >
                        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-2 pb-6 space-y-1">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setIsOpen(false)}
                                        className={`block w-full text-left px-4 py-3 text-base font-medium rounded-lg transition-all ${isActive
                                            ? isStyledNav ? 'text-primary bg-primary/10' : 'text-primary bg-primary/5'
                                            : isStyledNav ? 'text-primary/75 hover:text-primary hover:bg-primary/5' : 'text-base-content/70 hover:text-primary hover:bg-base-200'
                                            }`}
                                    >
                                        {item.name}
                                    </Link>
                                );
                            })}

                            {isAdminRole(user?.role) && (
                                <Link
                                    href="/admin"
                                    onClick={() => setIsOpen(false)}
                                    className={`block w-full text-left px-4 py-3 text-base font-medium rounded-lg transition-all ${pathname.startsWith('/admin')
                                        ? isStyledNav ? 'text-primary bg-primary/10' : 'text-primary bg-primary/5'
                                        : isStyledNav ? 'text-primary/75 hover:text-primary hover:bg-primary/5' : 'text-base-content/70 hover:text-primary hover:bg-base-200'
                                        }`}
                                >
                                    Dashboard
                                </Link>
                            )}

                            <div className="pt-4 border-t border-base-200/50 mt-4">
                                {user ? (
                                    <>
                                        <div className="flex items-center gap-3 px-4 py-3 mb-2">
                                            <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {user.avatarUrl ? (
                                                    <Image src={user.avatarUrl} alt="User avatar" width={36} height={36} className="h-full w-full object-cover" />
                                                ) : (
                                                    <span className="text-xs font-bold leading-none">{(user.name || user.email).charAt(0).toUpperCase()}</span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-sm truncate text-base-content">{user.name?.split(' ')[0] || user.email.split('@')[0]}</p>
                                                <p className="text-xs text-base-content/60 truncate">{user.email}</p>
                                            </div>
                                        </div>
                                        <Link href="/profile" onClick={() => setIsOpen(false)} className="block px-4 py-2.5 hover:bg-base-200/60 dark:hover:bg-base-300/40 rounded-lg text-sm font-medium transition-colors">My Profile</Link>
                                        <Link href="/itinerary" onClick={() => setIsOpen(false)} className="block px-4 py-2.5 hover:bg-base-200/60 dark:hover:bg-base-300/40 rounded-lg text-sm font-medium transition-colors">My Trips</Link>
                                        {isAdminRole(user.role) && <Link href="/admin" onClick={() => setIsOpen(false)} className="block px-4 py-2.5 hover:bg-base-200/60 dark:hover:bg-base-300/40 rounded-lg text-sm font-medium transition-colors">Admin Dashboard</Link>}
                                        <button onClick={() => { logout(); setIsOpen(false); }} className="w-full text-left px-4 py-2.5 text-error hover:bg-error/10 rounded-lg text-sm font-medium transition-colors">Sign Out</button>
                                    </>
                                ) : (
                                    <Link
                                        href="/login"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-3 w-full px-4 py-3 text-base font-bold text-white bg-primary rounded-lg hover:bg-primary/85 transition-all shadow-sm active:scale-95"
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
    <footer className="footer-shell bg-neutral text-white pt-20 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16 mb-16 items-start">
                {/* Brand */}
                <div className="md:justify-self-start">
                    <div className="relative h-14 w-[240px] mb-5">
                        <Image
                            src="/images/logo3.webp"
                            alt="Piyoway"
                            fill
                            className="object-contain object-left"
                            unoptimized
                        />
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed mb-6">
                        Your smart travel companion for Sri Lanka. Discover ancient kingdoms, pristine beaches, and vibrant culture across the Wonder of Asia.
                    </p>
                    <div className="flex gap-3">
                        {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                            <a key={i} href="#" className="footer-social w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center hover:bg-secondary hover:scale-110 hover:shadow-lg hover:shadow-secondary/20 transition-all duration-200" aria-label="Social media">
                                <Icon className="w-4 h-4 text-white/80" />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Quick Links */}
                <div className="md:justify-self-center">
                    <h4 className="font-display font-bold text-sm mb-5 uppercase tracking-wider text-secondary">Explore</h4>
                    <ul className="space-y-3 text-sm text-white/60">
                        <li><Link href="/explore" className="hover:text-white transition-colors">Destinations</Link></li>
                        <li><Link href="/discover" className="hover:text-white transition-colors">Discover Sri Lanka</Link></li>
                        <li><Link href="/YourServices" className="hover:text-white transition-colors">Find a Guide</Link></li>
                        <li><Link href="/essentials" className="hover:text-white transition-colors">Travel Essentials</Link></li>
                    </ul>
                </div>

                {/* Regions */}
                <div className="md:justify-self-end">
                    <h4 className="font-display font-bold text-sm mb-5 uppercase tracking-wider text-secondary">Regions</h4>
                    <ul className="space-y-3 text-sm text-white/60">
                        <li><Link href="/explore?region=south" className="hover:text-white transition-colors">Southern Coast</Link></li>
                        <li><Link href="/explore?region=triangle" className="hover:text-white transition-colors">Cultural Triangle</Link></li>
                        <li><Link href="/explore?region=hills" className="hover:text-white transition-colors">Hill Country</Link></li>
                        <li><Link href="/explore?region=east" className="hover:text-white transition-colors">East Coast</Link></li>
                        <li><Link href="/explore?region=urban" className="hover:text-white transition-colors">Capital & Urban</Link></li>
                    </ul>
                </div>

            </div>

            <div className="footer-divider border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 flex-wrap">
                <p className="text-xs text-white/40">© 2026 Piyoway — The Wonder of Asia. All rights reserved.</p>
                <div className="flex flex-wrap gap-4 sm:gap-6 text-xs text-white/40 justify-center md:justify-end items-center">
                    <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                    <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                    <a href="/essentials#safety" className="hover:text-white transition-colors">Safety Guidelines</a>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-white/40">Powered by</span>
                        <div className="h-6">
                            <Image
                                src="/images/GmoraLogo.webp"
                                alt="Gmora - Code The Future"
                                height={24}
                                width={85}
                                className="object-contain"
                                unoptimized
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </footer>
);

export const FooterLegalBar = () => (
    <div className="border-t border-base-300/70 bg-base-100/95 backdrop-blur supports-[backdrop-filter]:bg-base-100/85">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-base-content/65">
            <Link href="/terms" className="hover:text-base-content transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-base-content transition-colors">Privacy Policy</Link>
            <div className="flex items-center gap-2">
                <span className="text-base-content/60">Powered by</span>
                <Image
                    src="/images/GmoraLogo.webp"
                    alt="Gmora - Code The Future"
                    height={20}
                    width={72}
                    className="object-contain"
                    unoptimized
                />
            </div>
        </div>
    </div>
);

export const Chatbot = ({ currentPage }: { currentPage: string }) => {
    const hideOnMobile = false;
    const { isOpen, prefill, openChat, closeChat, clearPrefill } = useChat();
    const { user } = useAuth();
    const { activeTripId } = useTripCartStore();
    const [inputValue, setInputValue] = useState("");
    const [isMaximized, setIsMaximized] = useState(false);
    const [messages, setMessages] = useState<{ role: 'bot' | 'user'; text: string; places?: string[] }[]>([
        { role: 'bot', text: "Ayubowan! 🙏 I'm your Sri Lanka travel expert. Ask me anything about itineraries, food, or hidden gems!" }
    ]);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [addingPlace, setAddingPlace] = useState<string | null>(null);
    const messagesEndRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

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

    const handleSend = async () => {
        const text = inputValue.trim();
        if (!text) return;
        setMessages(prev => [...prev, { role: 'user', text }]);
        setInputValue("");
        setIsTyping(true);

        if (!user) {
            setMessages(prev => [...prev, {
                role: 'bot',
                text: "🔐 Please log in to chat with me! I need to verify your account to provide personalized travel recommendations."
            }]);
            setIsTyping(false);
            return;
        }

        try {
            const history: ChatMessage[] = [...chatHistory, { role: 'user', content: text }];
            const response = await sendChatMessage(text, history);
            const reply = response.reply;

            setChatHistory(prev => [
                ...prev,
                { role: 'user', content: text },
                { role: 'assistant', content: reply },
            ]);

            // Try to extract place names from the reply for interactive buttons
            const placePatterns = reply.match(/\*\*([^*]+)\*\*/g);
            const places = placePatterns
                ? placePatterns.map(p => p.replace(/\*\*/g, '')).filter(p => p.length > 3 && p.length < 50).slice(0, 4)
                : [];

            setMessages(prev => [...prev, { role: 'bot', text: reply, places: places.length > 0 ? places : undefined }]);
        } catch (err) {
            logger.error(err, { context: 'Chat error' });
            setMessages(prev => [...prev, {
                role: 'bot',
                text: "Sorry, I'm having trouble connecting right now. Please try again in a moment! 🙏"
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleAddPlaceFromChat = async (placeName: string) => {
        if (!activeTripId) {
            setMessages(prev => [...prev, { role: 'bot', text: `To add "${placeName}" to your trip, please create or select a trip first in the Trip Planner.` }]);
            return;
        }
        setAddingPlace(placeName);
        try {
            await addItineraryItem(activeTripId, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                snapshotTitle: placeName,
                snapshotCategory: 'Place',
                notes: 'Added from chat',
            });
            setMessages(prev => [...prev, { role: 'bot', text: `✅ "${placeName}" has been added to your trip! You can see it in the Places step.` }]);
        } catch {
            setMessages(prev => [...prev, { role: 'bot', text: `Couldn't add "${placeName}" right now. Try adding it manually from the Explore page.` }]);
        } finally {
            setAddingPlace(null);
        }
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

    const renderChatContent = (fullscreen: boolean) => (
        <>
            {/* Header */}
            <div className={`chatbot-header bg-gradient-to-r from-primary via-primary to-primary/90 ${fullscreen ? 'px-6 py-4' : 'p-4'} text-white flex justify-between items-center flex-shrink-0`}>
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center backdrop-blur-sm">
                        <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className={`font-bold font-display ${fullscreen ? 'text-base' : 'text-sm'}`}>Piyoway AI</h3>
                        <p className="chatbot-status-text text-[10px] opacity-80 flex items-center gap-1.5">
                            <span className="chatbot-status-dot w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                            Online • Ready to help
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setIsMaximized(!isMaximized)}
                        className="p-1.5 hover:bg-white/15 rounded-xl transition-colors"
                        title={isMaximized ? 'Exit fullscreen' : 'Fullscreen'}
                    >
                        {isMaximized
                            ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-80"><polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" /><line x1="14" y1="10" x2="21" y2="3" /><line x1="3" y1="21" x2="10" y2="14" /></svg>
                            : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-80"><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></svg>
                        }
                    </button>
                    <button onClick={() => { closeChat(); setIsMaximized(false); }} className="p-1.5 hover:bg-white/15 rounded-xl transition-colors">
                        <X className="w-4 h-4 opacity-80" />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className={`chatbot-messages flex-1 overflow-y-auto space-y-4 ${fullscreen ? 'p-6' : 'p-4'}`}>
                <div className={fullscreen ? 'max-w-3xl mx-auto space-y-4' : 'space-y-4'}>
                    {messages.map((msg, i) => (
                        <div key={i}>
                            <div className={`flex items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                {msg.role === 'bot' && (
                                    <div className={`${fullscreen ? 'w-8 h-8' : 'w-7 h-7'} rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mb-1`}>
                                        <MessageCircle className={`${fullscreen ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-primary`} />
                                    </div>
                                )}
                                <div className={`max-w-[80%] px-3.5 py-2.5 ${fullscreen ? 'text-base' : 'text-sm'} leading-relaxed ${msg.role === 'user'
                                    ? 'chatbot-user-msg bg-primary text-white rounded-xl rounded-br-md shadow-sm'
                                    : 'chatbot-bot-msg bg-base-200 border border-base-content/8 rounded-xl rounded-bl-md shadow-sm text-base-content/80'
                                    }`}>
                                    {msg.text}
                                    {/* Login button for unauthenticated users */}
                                    {msg.role === 'bot' && msg.text.includes('🔐') && !user && (
                                        <Link href="/login" className="mt-2 flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-xl text-xs font-bold w-fit hover:bg-primary/90 transition-colors">
                                            <LogIn className="w-3 h-3" /> Sign In to Chat
                                        </Link>
                                    )}
                                </div>
                            </div>
                            {/* Interactive place buttons from AI response */}
                            {msg.places && msg.places.length > 0 && activeTripId && (
                                <div className={`${fullscreen ? 'pl-10' : 'pl-9'} flex flex-wrap gap-1.5 mt-2`}>
                                    {msg.places.map((place, pi) => (
                                        <button key={pi} onClick={() => handleAddPlaceFromChat(place)}
                                            disabled={addingPlace === place}
                                            className="flex items-center gap-1 px-2.5 py-1.5 bg-primary/10 text-primary rounded-xl text-[10px] font-semibold hover:bg-primary hover:text-white transition-all border border-primary/20">
                                            <Plus className="w-3 h-3" /> {place}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Typing indicator */}
                    {isTyping && (
                        <div className="flex items-end gap-2">
                            <div className={`${fullscreen ? 'w-8 h-8' : 'w-7 h-7'} rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mb-1`}>
                                <MessageCircle className={`${fullscreen ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-primary`} />
                            </div>
                            <div className="chatbot-bot-msg bg-base-200 border border-base-content/8 rounded-xl rounded-bl-md shadow-sm px-4 py-3">
                                <div className="flex gap-1.5">
                                    <span className="chatbot-typing-dot w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="chatbot-typing-dot w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="chatbot-typing-dot w-2 h-2 bg-base-content/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Suggestions (only show initially) */}
                    {messages.length === 1 && (
                        <div className={`${fullscreen ? 'pl-10' : 'pl-9'} flex flex-wrap gap-1.5`}>
                            {getSuggestions().map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => { setInputValue(s); inputRef.current?.focus(); }}
                                    className={`chatbot-suggestion ${fullscreen ? 'text-xs px-4 py-2' : 'text-[10px] px-3 py-1.5'} font-semibold bg-base-100 border border-base-content/12 rounded-xl text-primary hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className={`chatbot-input-area bg-base-100 border-t border-base-content/8 flex-shrink-0 ${fullscreen ? 'px-6 py-4' : 'p-3'}`}>
                <div className={`flex items-center gap-2 ${fullscreen ? 'max-w-3xl mx-auto' : ''}`}>
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Ask anything about Sri Lanka..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        className={`chatbot-input flex-1 px-4 ${fullscreen ? 'py-3 text-base' : 'py-2.5 text-sm'} bg-base-200/50 border border-base-content/10 rounded-xl text-base-content focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-base-content/35`}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        className={`chatbot-send-btn ${fullscreen ? 'w-12 h-12' : 'w-10 h-10'} bg-primary text-white rounded-xl shadow-md hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center flex-shrink-0`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width={fullscreen ? 18 : 16} height={fullscreen ? 18 : 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                    </button>
                </div>
                <p className={`chatbot-disclaimer ${fullscreen ? 'text-[10px]' : 'text-[9px]'} text-center text-base-content/30 mt-2`}>AI can make mistakes. Verify important info.</p>
            </div>
        </>
    );

    return (
        <>
            {/* Fullscreen Mode */}
            <AnimatePresence>
                {isOpen && isMaximized && (
                    <motion.div
                        key="fullscreen"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm items-stretch justify-stretch p-0 md:items-center md:justify-center md:p-8 ${hideOnMobile ? 'hidden md:flex' : 'flex'}`}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                            className="chatbot-panel w-screen h-[100dvh] md:w-full md:h-full max-w-none md:max-w-5xl bg-base-100 flex flex-col rounded-none md:rounded-xl overflow-hidden shadow-2xl border-0 md:border md:border-base-content/10"
                        >
                            {renderChatContent(true)}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Compact Floating Panel + FAB */}
            <div className={`fixed bottom-24 md:bottom-6 right-4 md:right-6 z-[120] flex-col items-end gap-4 pointer-events-none ${hideOnMobile ? 'hidden md:flex' : 'flex'}`}>
                <AnimatePresence>
                    {isOpen && !isMaximized && (
                        <motion.div
                            key="compact"
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            className="chatbot-panel bg-base-100 rounded-xl shadow-2xl border border-base-content/10 w-[calc(100vw-2rem)] max-w-sm md:w-96 md:max-w-none overflow-hidden pointer-events-auto flex flex-col max-h-[70vh] md:max-h-[600px]"
                        >
                            {renderChatContent(false)}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* FAB Toggle Button — hidden when fullscreen */}
                {!isMaximized && (
                    <button
                        onClick={toggleChat}
                        className="chatbot-fab group w-14 h-14 bg-primary text-white rounded-full shadow-xl shadow-primary/25 flex items-center justify-center hover:scale-110 transition-transform cursor-pointer pointer-events-auto relative"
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
                    </button>
                )}
            </div>
        </>
    );
};
