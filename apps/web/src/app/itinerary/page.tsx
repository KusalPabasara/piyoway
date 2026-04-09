"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { Header, Footer } from "../../components/layout/Navigation";
import { ThemeToggle } from "../../components/ThemeToggle";
import { getUserItineraries, deleteItinerary } from "../../services/trip.service";
import { Calendar, MapPin, ArrowRight, Trash2, ArrowLeft, Plus, Loader2, Users, Navigation as NavIcon } from "lucide-react";
import { usePois } from "../../hooks/usePois";
import { logger } from "../../lib/logger";

type BackendItinerary = {
  id: string;
  title: string;
  daysCount: number;
  travelers: number;
  travelPace: string;
  budget: string;
  status: string;
  createdAt: string;
  region?: { name: string; slug: string };
  items: Array<{
    id: string;
    snapshotTitle?: string;
    snapshotImageUrl?: string;
    snapshotCategory?: string;
    poiId?: string;
    poi?: { title: string; images?: string[] };
  }>;
};

function getTripImage(trip: BackendItinerary, pois: { title: string; image: string }[]): string {
  for (const item of trip.items) {
    const title = item.poi?.title || item.snapshotTitle || '';
    const localPoi = pois.find(p => p.title.toLowerCase() === title.toLowerCase());
    if (localPoi?.image) return localPoi.image;
    if (item.snapshotImageUrl && !item.snapshotImageUrl.includes('/pois/')) return item.snapshotImageUrl;
  }
  return '/images/attractions/Galle_Fort.webp';
}

function getItemNames(trip: BackendItinerary): string {
  const names = trip.items
    .slice(0, 3)
    .map(item => item.poi?.title || item.snapshotTitle || '')
    .filter(Boolean);
  if (names.length === 0) return 'No places added yet';
  return names.join(', ') + (trip.items.length > 3 ? ` +${trip.items.length - 3} more` : '');
}

export default function ItineraryListPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [itineraries, setItineraries] = useState<BackendItinerary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const { pois } = usePois();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(max-width: 1023px)");
    const handleMedia = (event: MediaQueryList | MediaQueryListEvent) => setIsMobileView(event.matches);

    handleMedia(mediaQuery);

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMedia);
      return () => mediaQuery.removeEventListener("change", handleMedia);
    }

    mediaQuery.addListener(handleMedia);
    return () => mediaQuery.removeListener(handleMedia);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      loadTrips();
    }
  }, [user, authLoading, router]);

  const loadTrips = async () => {
    setIsLoading(true);
    try {
      const data = await getUserItineraries();
      setItineraries(Array.isArray(data) ? data : []);
    } catch (err) {
      logger.error(err, { context: 'Failed to load trips' });
      setItineraries([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId === id) {
      try {
        await deleteItinerary(id);
        setItineraries(prev => prev.filter(it => it.id !== id));
      } catch (err) {
        logger.error(err, { context: 'Failed to delete trip' });
      }
      setDeletingId(null);
    } else {
      setDeletingId(id);
    }
  };

  const handleHeaderBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
      return;
    }
    router.push('/');
  };

  if (authLoading || !user) {
    return (
      <>
        {!isMobileView && <Header />}
        {isMobileView && (
          <div className="sticky top-0 z-50 border-b border-base-300/40 bg-base-100/88 backdrop-blur-2xl">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
              <button type="button" onClick={handleHeaderBack} className="btn btn-ghost btn-sm gap-2 rounded-xl">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
              <p className="text-sm font-bold uppercase tracking-wider text-base-content/65">My Trips</p>
              <div className="flex items-center justify-center">
                <ThemeToggle />
              </div>
            </div>
          </div>
        )}
        <div className={`min-h-screen flex items-center justify-center bg-base-100 ${isMobileView ? 'pt-8 pb-8' : 'pt-20'}`}>
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      </>
    );
  }

  const statusColors: Record<string, string> = {
    ACTIVE: 'badge-success',
    DRAFT: 'badge-warning',
    COMPLETED: 'badge-info',
    ARCHIVED: 'badge-ghost',
  };

  return (
    <>
      {!isMobileView && <Header />}
      {isMobileView && (
        <div className="sticky top-0 z-50 border-b border-base-300/40 bg-base-100/88 backdrop-blur-2xl">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
            <button type="button" onClick={handleHeaderBack} className="btn btn-ghost btn-sm gap-2 rounded-xl">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <p className="text-sm font-bold uppercase tracking-wider text-base-content/65">My Trips</p>
            <div className="flex items-center justify-center">
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
      <main className={`min-h-screen bg-base-100 text-base-content ${isMobileView ? 'pt-4 pb-8' : 'pt-20 pb-20'}`}>
        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <div className={`mb-6 ${isMobileView ? 'hidden' : ''}`}>
            <Link href="/profile" className="btn btn-ghost btn-sm gap-2 pl-0 hover:bg-transparent hover:text-primary">
              <ArrowLeft className="w-4 h-4" /> Back to Profile
            </Link>
          </div>

          <div className={`flex items-center justify-between mb-8 ${isMobileView ? 'mb-5' : ''}`}>
            <div>
              <h1 className={`${isMobileView ? 'text-2xl' : 'text-3xl'} font-bold font-display`}>My Trips</h1>
              <p className="text-base-content/60 mt-1">Your saved itineraries and future adventures.</p>
            </div>
            <Link href="/planner" className="btn btn-primary btn-sm gap-2">
              <Plus className="w-4 h-4" /> New Trip
            </Link>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
              <p className="text-base-content/50">Loading your trips...</p>
            </div>
          ) : itineraries.length === 0 ? (
            <div className="mt-8 text-center rounded-box border border-dashed border-base-300 bg-base-200/50 p-12">
              <MapPin className="mx-auto w-12 h-12 text-base-content/20 mb-4" />
              <h3 className="text-lg font-bold">No trips planned yet</h3>
              <p className="text-base-content/60 mt-2 mb-6">Start planning your dream vacation in Sri Lanka today.</p>
              <Link href="/planner" className="btn btn-primary">
                Plan a New Trip
              </Link>
            </div>
          ) : (
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${isMobileView ? 'gap-4' : 'gap-6'}`}>
              {itineraries.map((trip) => (
                <div key={trip.id} className="card bg-base-100 shadow-sm border border-base-200 hover:shadow-md transition-all group overflow-hidden">
                  <figure className="h-40 relative">
                    <img
                      src={getTripImage(trip, pois)}
                      alt={trip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { (e.target as HTMLImageElement).src = '/images/placeholder.svg'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="font-bold text-lg truncate">{trip.title}</h3>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`badge badge-sm ${statusColors[trip.status] || 'badge-ghost'} text-[10px]`}>
                        {trip.status}
                      </span>
                    </div>
                  </figure>
                  <div className="card-body p-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-base-content/50">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {trip.daysCount} Days</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {trip.travelers}</span>
                      <span className="flex items-center gap-1"><NavIcon className="w-3 h-3" /> {trip.items.length} places</span>
                    </div>

                    <p className="text-sm text-base-content/60 mt-2 line-clamp-2">{getItemNames(trip)}</p>

                    <p className="text-[10px] text-base-content/40 mt-1">
                      Created {new Date(trip.createdAt).toLocaleDateString()}
                    </p>

                    <div className="card-actions justify-between items-center mt-3 pt-3 border-t border-base-200">
                      {deletingId === trip.id ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleDelete(trip.id)} className="btn btn-error btn-xs">Confirm</button>
                          <button onClick={() => setDeletingId(null)} className="btn btn-ghost btn-xs">Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDelete(trip.id)}
                          className="btn btn-ghost btn-xs text-error hover:bg-error/10"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <Link href={`/trip/${trip.id}`} className="btn btn-sm btn-primary">
                        View Trip <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              {/* Add New Card */}
              <Link href="/planner" className="card bg-base-200/50 border border-dashed border-base-300 hover:bg-base-200 transition-colors flex items-center justify-center min-h-[300px] cursor-pointer group">
                <div className="text-center">
                  <div className="w-12 h-12 bg-base-300 group-hover:bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3 transition-colors">
                    <Plus className="w-5 h-5 text-base-content/40 group-hover:text-primary transition-colors" />
                  </div>
                  <p className="font-bold text-base-content/60 group-hover:text-primary transition-colors">Plan Another Trip</p>
                </div>
              </Link>
            </div>
          )}
        </section>
      </main>
      {!isMobileView && <Footer />}
    </>
  );
}
