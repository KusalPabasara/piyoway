"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { REGIONS } from "../../data/MockData";
import { Calendar, MapPin, ArrowRight, Trash2, ArrowLeft } from "lucide-react";
import { ImageWithFallback } from "../../components/common/ImageWithFallback";

type SavedItinerary = {
  id: string;
  userId: string;
  createdAt: string;
  regionId: string;
  days: number;
  pois: any[]; // Using any for simplicity in mock
};

export default function ItineraryListPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [itineraries, setItineraries] = useState<SavedItinerary[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login"); // Redirect to login if not authenticated
    } else if (user) {
      // Load itineraries from local storage
      // In a real app, this would be an API call: GET /itineraries
      let allSaved: SavedItinerary[] = [];
      try {
        allSaved = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
      } catch (e) {
        console.error("Failed to parse itineraries", e);
      }
      const userItineraries = allSaved.filter((it: SavedItinerary) => it.userId === user.id);

      // Sort by newest first
      userItineraries.sort((a: SavedItinerary, b: SavedItinerary) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setItineraries(userItineraries);
    }
  }, [user, loading, router]);

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this itinerary?")) {
      const allSaved = JSON.parse(localStorage.getItem("saved_itineraries") || "[]");
      const updated = allSaved.filter((it: SavedItinerary) => it.id !== id);
      localStorage.setItem("saved_itineraries", JSON.stringify(updated));
      setItineraries(itineraries.filter(it => it.id !== id));
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-base-100 text-base-content pb-20">
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <Link href="/profile" className="btn btn-ghost btn-sm gap-2 pl-0 hover:bg-transparent hover:text-primary">
            <ArrowLeft className="w-4 h-4" /> Back to Profile
          </Link>
        </div>
        <PageHeader title="My Trips" subtitle="Your saved itineraries and future adventures." />

        {itineraries.length === 0 ? (
          <div className="mt-12 text-center rounded-box border border-dashed border-base-300 bg-base-200 p-12">
            <MapPin className="mx-auto w-12 h-12 text-base-content/20 mb-4" />
            <h3 className="text-lg font-bold">No trips planned yet</h3>
            <p className="text-base-content/60 mt-2 mb-6">Start planning your dream vacation in Sri Lanka today.</p>
            <Link href="/planner" className="btn btn-primary">
              Plan a New Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {itineraries.map((itinerary) => {
              const region = REGIONS.find(r => r.id === itinerary.regionId) || REGIONS[0];

              return (
                <div key={itinerary.id} className="card bg-base-100 shadow-sm border border-base-200 hover:shadow-md transition-all group overflow-hidden">
                  <figure className="h-40 relative">
                    <ImageWithFallback src={region.image} alt={region.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3 text-white">
                      <p className="font-bold flex items-center gap-1">
                        <MapPin className="w-4 h-4" /> {region.name}
                      </p>
                    </div>
                  </figure>
                  <div className="card-body p-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg">{itinerary.days} Days in {region.name}</h3>
                        <p className="text-xs text-base-content/50 mt-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Created {new Date(itinerary.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-base-content/70 mt-2 line-clamp-2">
                      Includes {itinerary.pois.length} stops like {itinerary.pois.slice(0, 2).map(p => p.name).join(", ")}...
                    </p>

                    <div className="card-actions justify-between items-center mt-4 pt-4 border-t border-base-200">
                      <button
                        onClick={() => handleDelete(itinerary.id)}
                        className="btn btn-ghost btn-xs text-error hover:bg-error/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <Link href={`/itinerary/${itinerary.id}`} className="btn btn-sm btn-primary">
                        View Details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add New Card */}
            <Link href="/planner" className="card bg-base-200/50 border border-dashed border-base-300 hover:bg-base-200 transition-colors flex items-center justify-center min-h-[300px] cursor-pointer group">
              <div className="text-center">
                <div className="w-12 h-12 bg-base-300 group-hover:bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3 transition-colors">
                  <span className="text-2xl text-base-content/40 group-hover:text-primary transition-colors">+</span>
                </div>
                <p className="font-bold text-base-content/60 group-hover:text-primary transition-colors">Plan Another Trip</p>
              </div>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
