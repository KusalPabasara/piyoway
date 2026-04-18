"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../context/AuthContext";
import { PageHeader } from "../../../components/ui/PageHeader";
import { REGIONS } from "../../../data";
import type { PoiItem } from "../../../services/content.service";
import { Calendar, MapPin, Clock, Star, Share2, Printer, ArrowLeft } from "lucide-react";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { toast } from "react-hot-toast";
import { logger } from "../../../lib/logger";

type SavedItinerary = {
    id: string;
    userId: string;
    createdAt: string; // ISO date
    regionId: string;
    days: number;
    pois: PoiItem[];
};

export default function ItineraryDetailPage({ params }: { params: { id: string } }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [itinerary, setItinerary] = useState<SavedItinerary | null>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login"); // Redirect to login
        } else if (user) {
            // Load itineraries
            let allSaved: SavedItinerary[] = [];
            try {
                allSaved = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
            } catch (e) {
                logger.error(e, { context: 'Failed to parse itineraries' });
            }
            const found = allSaved.find((it: SavedItinerary) => it.id === params.id && it.userId === user.id);

            if (found) {
                setItinerary(found);
            } else {
                // Not found or not owned by user
                setTimeout(() => router.push("/itinerary"), 100);
            }
        }
    }, [user, loading, router, params.id]);

    const handleShare = async () => {
        if (!itinerary) return;

        const region = REGIONS.find((r) => r.id === itinerary.regionId) || { name: "Sri Lanka", id: "" };
        const description = `This is my ${itinerary.days}-day itinerary for ${region.name}, exploring places like ${itinerary.pois.slice(0, 3).map(p => p.title).join(', ')}${itinerary.pois.length > 3 ? ' and more' : ''}.`;
        
        // Interactive greeting format
        const greeting = `Hey! Check out my trip plan for ${region.name} 🇱🇰✨`;
        const shareText = `${greeting}\n\n${description}\n\nCheck it out here: `;

        const shareData = {
            title: `My Trip to ${region.name}`,
            text: shareText,
            url: window.location.href,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                logger.error(err, { context: 'Error sharing' });
            }
        } else {
            navigator.clipboard.writeText(`${shareText}${window.location.href}`);
            toast.success("Link copied to clipboard!");
        }
    };

    const handleModify = () => {
        if (!itinerary) return;
        // In a real app, we might pass the ID to load it
        // For now, we'll just redirect to the planner
        // Assuming the planner can load from a query param or we set it in local storage as "current_draft"
        localStorage.setItem("current_draft_itinerary", JSON.stringify(itinerary));
        router.push("/planner?loadDraft=true");
    };

    if (loading || !user || !itinerary) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-base-100">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    const region = REGIONS.find(r => r.id === itinerary.regionId) || REGIONS[0];

    return (
        <main className="min-h-screen bg-base-100 text-base-content pb-20">
            <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
                <div className="mb-6">
                    <Link href="/profile" className="btn btn-ghost btn-sm gap-2 pl-0 hover:bg-transparent hover:text-primary">
                        <ArrowLeft className="w-4 h-4" /> Back to Profile
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-base-200 pb-8 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold font-display">{itinerary.days} Days in {region.name}</h1>
                        <p className="text-base-content/60 mt-2 flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Created {new Date(itinerary.createdAt).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {itinerary.pois.length} stops</span>
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button onClick={() => window.print()} className="btn btn-outline btn-sm gap-2">
                            <Printer className="w-4 h-4" /> Print
                        </button>
                        <button
                            onClick={handleShare}
                            className="btn btn-primary btn-sm gap-2"
                        >
                            <Share2 className="w-4 h-4" /> Share
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Itinerary Timeline */}
                    <div className="md:col-span-2 space-y-6">
                        {itinerary.pois.map((poi: PoiItem, index: number) => (
                            <div key={index} className="flex gap-4 group">
                                <div className="flex flex-col items-center">
                                    <div className="w-8 h-8 rounded-full bg-primary text-primary-content flex items-center justify-center font-bold text-sm shrink-0 shadow-md z-10">
                                        {index + 1}
                                    </div>
                                    {index < itinerary.pois.length - 1 && (
                                        <div className="w-0.5 h-full bg-base-300 group-hover:bg-primary/20 transition-colors my-2" />
                                    )}
                                </div>

                                <Link href={`/explore/${poi.id}`} className="flex-1 card card-side bg-base-100 border border-base-200 hover:shadow-lg transition-all p-4 cursor-pointer">
                                    <figure className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 rounded-xl overflow-hidden relative">
                                        <ImageWithFallback src={poi.image} alt={poi.title} className="w-full h-full object-cover" />
                                    </figure>
                                    <div className="card-body p-0 pl-4 py-1">
                                        <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{poi.title}</h3>
                                        <div className="flex flex-wrap gap-3 text-xs text-base-content/60 mt-1">
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {poi.duration}</span>
                                            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-secondary fill-secondary" /> {poi.rating}</span>
                                            <span className="badge badge-sm badge-ghost">{poi.category}</span>
                                        </div>
                                        <p className="text-sm mt-2 line-clamp-2">{poi.shortDescription}</p>
                                    </div>
                                </Link>
                            </div>
                        ))}

                        <div className="flex gap-4 opacity-50">
                            <div className="flex flex-col items-center">
                                <div className="w-8 h-8 rounded-full bg-base-300 flex items-center justify-center font-bold text-sm shrink-0">
                                    🏁
                                </div>
                            </div>
                            <div className="py-1">
                                <p className="font-bold">End of Trip</p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Info */}
                    <div className="lg:col-span-1">
                        <div className="card bg-base-200 border border-base-300 sticky top-24">
                            <div className="card-body p-6">
                                <h3 className="font-bold text-lg mb-4">Trip Summary</h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between pb-2 border-b border-base-content/10">
                                        <span className="opacity-70">Destination</span>
                                        <span className="font-semibold">{region.name}</span>
                                    </div>
                                    <div className="flex justify-between pb-2 border-b border-base-content/10">
                                        <span className="opacity-70">Duration</span>
                                        <span className="font-semibold">{itinerary.days} Days</span>
                                    </div>
                                    <div className="flex justify-between pb-2 border-b border-base-content/10">
                                        <span className="opacity-70">Experiences</span>
                                        <span className="font-semibold">{itinerary.pois.length} Places</span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <button onClick={handleModify} className="btn btn-outline btn-block btn-sm">
                                        Modify Plan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </section>
        </main>
    );
}
