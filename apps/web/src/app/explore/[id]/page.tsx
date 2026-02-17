"use client";

import { useParams, useRouter } from "next/navigation";
import { POIS } from "../../../data/MockData";
import { Header, Footer, Chatbot } from "../../../components/layout/Navigation";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { useChat } from "../../../context/ChatContext";
import {
    ArrowLeft, Star, Clock, MapPin, Calendar, Shield, AlertTriangle,
    Backpack, Hotel, UtensilsCrossed, Sparkles
} from "lucide-react";

export default function PoiDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { openChat } = useChat();

    const poi = POIS.find(p => p.id === id);

    if (!poi) {
        return (
            <>
                <Header />
                <main className="min-h-screen bg-base-100 pt-24 flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold opacity-50">Destination not found</h1>
                        <button onClick={() => router.push("/explore")} className="btn btn-primary mt-4">Back to Explore</button>
                    </div>
                </main>
                <Footer />
            </>
        );
    }

    const hotels = poi.hotels || [];
    const restaurants = (poi as Record<string, unknown>).restaurants as Array<{ name: string; cuisine: string; rating: number }> | undefined || [];

    return (
        <>
            <Header />
            <main className="min-h-screen bg-base-100 text-base-content pt-20 pb-20">

                {/* Hero Image */}
                <section className="relative h-[45vh] min-h-[350px] overflow-hidden">
                    <ImageWithFallback
                        src={poi.image}
                        alt={poi.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 max-w-7xl mx-auto">
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 text-white/70 hover:text-white text-sm mb-4 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <span className="bg-secondary text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                            {poi.category}
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-bold text-white mt-3">{poi.name}</h1>
                        <div className="flex flex-wrap items-center gap-4 mt-3 text-white/80 text-sm">
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {poi.region}</span>
                            <span className="flex items-center gap-1"><Star className="w-4 h-4 text-orange-400 fill-orange-400" /> {poi.rating}</span>
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {poi.duration}</span>
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {poi.bestTime}</span>
                            <span className="font-bold text-white">{poi.price}</span>
                        </div>
                    </div>
                </section>

                <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                        {/* Left: Main Content */}
                        <div className="lg:col-span-2 space-y-8">

                            {/* Description */}
                            <section>
                                <h2 className="text-xl font-bold mb-3">About this destination</h2>
                                <p className="text-base-content/80 leading-relaxed">{poi.description}</p>
                                <button
                                    onClick={() => openChat(`Tell me everything about ${poi.name}. Best things to do, tips, and hidden gems.`)}
                                    className="mt-4 flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 transition-colors"
                                >
                                    <Sparkles className="w-4 h-4" /> Ask AI for more details
                                </button>
                            </section>

                            {/* What to Carry */}
                            {poi.whatToCarry && (
                                <section className="bg-base-200/50 rounded-2xl p-6 border border-base-300">
                                    <h3 className="font-bold flex items-center gap-2 mb-3">
                                        <Backpack className="w-5 h-5 text-primary" /> What to Carry
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {poi.whatToCarry.map((item: string) => (
                                            <span key={item} className="bg-white px-3 py-1.5 rounded-full text-sm border border-base-300">
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Safety & Scams */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {poi.safety && (
                                    <div className="bg-green-50 border border-green-200 rounded-xl p-5">
                                        <h4 className="font-bold text-green-800 flex items-center gap-2 text-sm mb-2">
                                            <Shield className="w-4 h-4" /> Safety Tip
                                        </h4>
                                        <p className="text-green-700 text-sm">{poi.safety}</p>
                                    </div>
                                )}
                                {poi.scams && (
                                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                                        <h4 className="font-bold text-amber-800 flex items-center gap-2 text-sm mb-2">
                                            <AlertTriangle className="w-4 h-4" /> Scam Alert
                                        </h4>
                                        <p className="text-amber-700 text-sm">{poi.scams}</p>
                                    </div>
                                )}
                            </div>

                            {/* Hotels */}
                            {hotels.length > 0 && (
                                <section>
                                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                                        <Hotel className="w-5 h-5 text-secondary" /> Where to Stay
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {hotels.map((hotel) => (
                                            <div key={hotel.name} className="group bg-white rounded-xl overflow-hidden border border-base-200 shadow-sm hover:shadow-md transition-shadow">
                                                <div className="relative h-32 overflow-hidden">
                                                    <ImageWithFallback
                                                        src={hotel.image}
                                                        alt={hotel.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                                                        <Star className="w-3 h-3 text-orange-400 fill-orange-400" /> {hotel.rating}
                                                    </div>

                                                    {/* Ask AI hover on hotel card too */}
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); openChat(`Tell me about ${hotel.name} hotel near ${poi.name}. Is it good? What are the amenities?`); }}
                                                            className="flex items-center gap-1.5 bg-white/95 text-primary font-bold text-xs px-3 py-1.5 rounded-full shadow-lg"
                                                        >
                                                            <Sparkles className="w-3 h-3" /> Ask AI
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="p-3">
                                                    <h4 className="font-bold text-sm">{hotel.name}</h4>
                                                    <p className="text-primary font-bold text-xs mt-1">{hotel.price}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Restaurants */}
                            {restaurants.length > 0 && (
                                <section>
                                    <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                                        <UtensilsCrossed className="w-5 h-5 text-secondary" /> Where to Eat
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {restaurants.map((rest) => (
                                            <div key={rest.name} className="group bg-white rounded-xl p-4 border border-base-200 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
                                                <div>
                                                    <h4 className="font-bold text-sm">{rest.name}</h4>
                                                    <p className="text-xs text-base-content/60 mt-0.5">{rest.cuisine}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center gap-1 text-xs font-bold text-orange-500">
                                                        <Star className="w-3 h-3 fill-orange-400 text-orange-400" /> {rest.rating}
                                                    </span>
                                                    <button
                                                        onClick={() => openChat(`Tell me about ${rest.name} restaurant near ${poi.name}. What should I order?`)}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-primary/10 text-primary font-bold text-[10px] px-2 py-1 rounded-full"
                                                    >
                                                        <Sparkles className="w-3 h-3" /> Ask AI
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Right: Sidebar */}
                        <aside className="space-y-6">

                            {/* Quick Info Card */}
                            <div className="bg-base-200/50 rounded-2xl border border-base-300 p-6 sticky top-24">
                                <h3 className="font-bold text-lg mb-4">Quick Info</h3>
                                <dl className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <dt className="text-base-content/60">Duration</dt>
                                        <dd className="font-bold">{poi.duration}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-base-content/60">Best Time</dt>
                                        <dd className="font-bold">{poi.bestTime}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-base-content/60">Price</dt>
                                        <dd className="font-bold text-primary">{poi.price}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-base-content/60">Rating</dt>
                                        <dd className="font-bold flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 text-orange-400 fill-orange-400" /> {poi.rating}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-base-content/60">Region</dt>
                                        <dd className="font-bold">{poi.region}</dd>
                                    </div>
                                </dl>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-base-300">
                                    {poi.tags.map((tag: string) => (
                                        <span key={tag} className="text-[10px] bg-white px-2 py-1 rounded-full border border-base-300 font-medium">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* CTA Buttons */}
                                <div className="mt-6 space-y-3">
                                    <button
                                        onClick={() => openChat(`I want to plan a trip to ${poi.name}. Help me create a full day itinerary including nearby attractions.`)}
                                        className="btn btn-primary w-full gap-2"
                                    >
                                        <Sparkles className="w-4 h-4" /> Plan Trip with AI
                                    </button>
                                    <button
                                        onClick={() => router.push("/planner")}
                                        className="btn btn-outline w-full"
                                    >
                                        Open Trip Planner
                                    </button>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </main>
            <Footer />
            <Chatbot currentPage="explore" />
        </>
    );
}
