"use client";

import { useEffect, useState } from "react";
import { X, Plus, MapPin, Calendar } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { DiscoverItem } from "../../data/types";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AddToTripModalProps {
    isOpen: boolean;
    onClose: () => void;
    poi: DiscoverItem | null;
}

type SavedItinerary = {
    id: string;
    userId: string;
    createdAt: string;
    regionId: string;
    days: number;
    pois: any[];
};

export const AddToTripModal = ({ isOpen, onClose, poi }: AddToTripModalProps) => {
    const { user } = useAuth();
    const router = useRouter();
    const [itineraries, setItineraries] = useState<SavedItinerary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && user) {
            try {
                const saved = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
                const userItineraries = saved.filter((it: SavedItinerary) => it.userId === user.id);
                setItineraries(userItineraries);
            } catch (error) {
                console.error("Failed to parse saved_itineraries", error);
                setItineraries([]);
                // Optional: localStorage.removeItem("saved_itineraries");
            }
            setLoading(false);
        }
    }, [isOpen, user]);

    const addToItinerary = (itineraryId: string) => {
        if (!poi) return;

        let allSaved: SavedItinerary[] = [];
        try {
            allSaved = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
        } catch (error) {
            console.error("Failed to parse saved_itineraries for update", error);
            alert("Error reading trip data. Please try clearing your browser cache.");
            return;
        }
        const updated = allSaved.map((it: SavedItinerary) => {
            if (it.id === itineraryId) {
                // Check if already exists
                const exists = it.pois.some((p: any) => p.id === poi.id);
                if (exists) return it;

                return {
                    ...it,
                    pois: [...orderedPois(it.pois, poi)]
                };
            }
            return it;
        });

        localStorage.setItem("saved_itineraries", JSON.stringify(updated));
        onClose();
        // Trigger a toast or some feedback (handled by parent preferably, but alert for now)
        alert(`Added ${poi.title} to trip!`);
    };

    // Helper to just append for now
    const orderedPois = (current: any[], newPoi: any) => {
        return [...current, newPoi];
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[1001] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="bg-base-100 w-full max-w-md rounded-2xl shadow-xl relative overflow-hidden flex flex-col max-h-[80vh]">

                {/* Header */}
                <div className="p-4 border-b border-base-200 flex items-center justify-between bg-base-100">
                    <h3 className="font-bold text-lg">Add to Trip</h3>
                    <button onClick={onClose} className="btn btn-sm btn-ghost btn-circle">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 overflow-y-auto flex-1">
                    {!user ? (
                        <div className="text-center py-8">
                            <p className="mb-4 text-base-content/70">Please login to plan your trip.</p>
                            <Link href="/login" className="btn btn-primary">Login</Link>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-4 mb-6 p-3 bg-base-200/50 rounded-xl border border-base-200">
                                {poi?.image && (
                                    <img src={poi.image} alt={poi.title} className="w-16 h-16 rounded-lg object-cover" />
                                )}
                                <div>
                                    <p className="text-xs font-bold uppercase text-primary mb-1">Adding</p>
                                    <h4 className="font-bold leading-tight">{poi?.title}</h4>
                                </div>
                            </div>

                            <p className="text-sm font-bold text-base-content/50 mb-3 uppercase tracking-wider">Select a Trip</p>

                            {loading ? (
                                <div className="flex justify-center py-8"><span className="loading loading-spinner"></span></div>
                            ) : itineraries.length > 0 ? (
                                <div className="space-y-3">
                                    {itineraries.map((it) => (
                                        <button
                                            key={it.id}
                                            onClick={() => addToItinerary(it.id)}
                                            className="w-full text-left p-4 rounded-xl border border-base-200 hover:border-primary hover:bg-primary/5 transition-all group active:scale-[0.98]"
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold group-hover:text-primary transition-colors">Trip to {it.regionId}</span>
                                                <div className="w-6 h-6 rounded-full bg-base-200 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-all">
                                                    <Plus className="w-4 h-4" />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-base-content/60">
                                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {it.days} Days</span>
                                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {it.pois.length} stops</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 border-2 border-dashed border-base-200 rounded-xl">
                                    <p className="text-base-content/60 mb-4">You don't have any active trips.</p>
                                    <Link href="/planner" className="btn btn-outline btn-sm">Create New Trip</Link>
                                </div>
                            )}

                            <div className="divider text-xs text-base-content/30 my-6">OR</div>

                            <Link href="/planner" className="btn btn-primary btn-block">
                                <Plus className="w-4 h-4" /> Create New Itinerary
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
