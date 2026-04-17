import { useState, useEffect } from "react";
import { X, Plus, MapPin, Calendar, Check, AlertCircle, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { PoiItem } from "../../services/content.service";
import { useTripCartStore, StoreTripData } from "../../store/tripCartStore";
import { CartItemType } from "../planner/tripCartTypes";
import { useAuth } from "../../context/AuthContext";
import { getUserItineraries, createItinerary, addItineraryItem } from "../../services/trip.service";
import { logger } from "../../lib/logger";

interface AddToTripModalProps {
    isOpen: boolean;
    onClose: () => void;
    poi: PoiItem | null;
}

export const AddToTripModal = ({ isOpen, onClose, poi }: AddToTripModalProps) => {
    const { trips, activeTripId, createTrip, addItem, setTrips } = useTripCartStore();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const router = useRouter();

    // UI State
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const [newTripName, setNewTripName] = useState("");
    const [newDuration, setNewDuration] = useState(3);
    const [newTravelers, setNewTravelers] = useState(2);
    const [errorMsg, setErrorMsg] = useState("");
    const [successTripId, setSuccessTripId] = useState<string | null>(null);
    const [isLoadingTrips, setIsLoadingTrips] = useState(false);

    const mapCategoryToType = (category: string): CartItemType => {
        if (category === 'restaurant' || category === 'food') return 'restaurant';
        if (category === 'accommodation') return 'accommodation';
        if (category === 'experience' || category === 'activity') return 'experience';
        return 'destination';
    };

    // Fetch user itineraries when modal opens
    useEffect(() => {
        if (isOpen && isAuthenticated) {
            setIsLoadingTrips(true);
            getUserItineraries().then((backendTrips: any[]) => {
                // Map backend model to StoreTripData format
                const mappedTrips: StoreTripData[] = backendTrips.map(t => ({
                    id: t.id,
                    name: t.title,
                    durationDays: t.daysCount,
                    travelers: 2, // Default fallback
                    maxItemsCapacity: t.daysCount * 3,
                    currentStep: 2,
                    tripStyle: t.preferencesSnapshot?.travelStyle ? [t.preferencesSnapshot.travelStyle] : [],
                    items: t.items?.map((item: any) => ({
                        id: item.poiId || item.id,
                        type: 'destination',
                        title: item.notes || "Item",
                        location: 'Sri Lanka',
                        day: item.dayNumber,
                        time: item.timeBlock
                    })) || []
                }));
                // Only overwrite if we actually fetched something to prevent flashing
                if (mappedTrips.length > 0 || trips.length > 0) {
                    setTrips(mappedTrips);
                }
            }).catch((err) => logger.error(err, { context: 'Failed to load trips' })).finally(() => setIsLoadingTrips(false));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, isAuthenticated]);

    // Handle login redirect
    const handleLoginRedirect = () => {
        onClose();
        // Store the current URL to redirect back after login
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
        }
        router.push('/login');
    };

    if (!isOpen || !poi) return null;

    const handleCreateAndAdd = async () => {
        setErrorMsg("");
        if (!isAuthenticated) {
            setErrorMsg("Please log in to create and save trips.");
            return;
        }
        if (!newTripName.trim()) {
            setErrorMsg("Please enter a trip name");
            return;
        }
        if (newDuration < 1) {
            setErrorMsg("Duration must be at least 1 day");
            return;
        }

        try {
            // 1. Create the new trip via API (MVP: always use 'galle' region)
            const newItin = await createItinerary({
                regionSlug: 'galle',
                title: newTripName,
                daysCount: newDuration,
                preferencesSnapshot: { travelStyle: 'SOLO' }
            });

            // 2. Add the item with snapshot data (poiId not in DB)
            // dayNumber: 0 means unscheduled - user will assign in Organize step
            await addItineraryItem(newItin.id, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                notes: poi.title,
                snapshotTitle: poi.title,
                snapshotImageUrl: poi.image,
                snapshotLocation: poi.location || poi.region || 'Sri Lanka',
                snapshotCategory: poi.category,
            });

            // 3. Sync local state
            createTrip(newTripName, newDuration, newTravelers, [], newItin.id);
            addItem({
                id: poi.id,
                type: mapCategoryToType(poi.category),
                title: poi.title,
                location: poi.location || poi.region || 'Sri Lanka',
                image: poi.image,
                rating: poi.rating,
                price: poi.price,
                latitude: poi.coordinates?.lat,
                longitude: poi.coordinates?.lng,
                category: poi.category,
            }, newItin.id);
            setSuccessTripId(newItin.id);
            setTimeout(() => {
                onClose();
                setSuccessTripId(null);
                setIsCreatingNew(false);
            }, 1000);
        } catch (err: any) {
            setErrorMsg(err.message || "Failed to create trip and add item");
        }
    };

    const handleAddToExisting = async (tripId: string) => {
        setErrorMsg("");
        if (!isAuthenticated) {
            setErrorMsg("Please log in to add items.");
            return;
        }

        try {
            // Use snapshot data since poiId is not in DB
            // dayNumber: 0 means unscheduled - user will assign in Organize step
            await addItineraryItem(tripId, {
                dayNumber: 0,
                timeBlock: 'MORNING',
                notes: poi.title,
                snapshotTitle: poi.title,
                snapshotImageUrl: poi.image,
                snapshotLocation: poi.location || poi.region || 'Sri Lanka',
                snapshotCategory: poi.category,
            });

            const result = addItem({
                id: poi.id,
                type: mapCategoryToType(poi.category),
                title: poi.title,
                location: poi.location || poi.region || 'Sri Lanka',
                image: poi.image,
                rating: poi.rating,
                price: poi.price,
                latitude: poi.coordinates?.lat,
                longitude: poi.coordinates?.lng,
                category: poi.category,
            }, tripId);

            if (result.success) {
                setSuccessTripId(tripId);
                setTimeout(() => {
                    onClose();
                    setSuccessTripId(null);
                }, 1000);
            } else {
                if (result.error === 'CAPACITY_REACHED') {
                    const trip = trips.find(t => t.id === tripId);
                    setErrorMsg(`Capacity Reached! A ${trip?.durationDays}-day trip can only hold ${trip?.maxItemsCapacity} core items.`);
                } else if (result.error === 'ALREADY_EXISTS') {
                    setErrorMsg("This item is already in this trip.");
                } else {
                    setErrorMsg(result.error || "Failed to add item to local state");
                }
            }
        } catch (err: any) {
            setErrorMsg(err.message || "Failed to add item to remote trip");
        }
    };

    // Derived states
    const hasTrips = trips.length > 0;
    const showCreationForm = isCreatingNew || !hasTrips;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />

            <div className="bg-base-200/95 supports-[backdrop-filter]:bg-base-200/85 backdrop-blur-xl border border-base-300/70 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {/* Header Image */}
                <div className="h-32 relative">
                    <img
                        src={poi.image}
                        alt={poi.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-base-content/80 via-base-content/35 to-transparent" />
                    <h3 className="absolute bottom-3 left-4 right-14 sm:bottom-4 sm:left-6 sm:right-16 text-base sm:text-xl font-bold font-display text-white leading-tight truncate">
                        Add {poi.title}
                    </h3>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center border border-base-100/30 bg-base-content/35 hover:bg-base-content/55 text-base-100 backdrop-blur-md transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 bg-base-100/85">
                    {errorMsg && (
                        <div className="mb-4 bg-error/10 text-error px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    {/* VIEW 0: LOGIN REQUIRED */}
                    {!authLoading && !isAuthenticated && (
                        <div className="text-center py-6 space-y-4">
                            <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                                <LogIn className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-base-content mb-2">Login Required</h4>
                                <p className="text-sm text-base-content/60 leading-relaxed">
                                    Please log in to save places to your trip cart. Your personalized itineraries will be saved to your account.
                                </p>
                            </div>
                            <div className="flex flex-col gap-3 pt-2">
                                <button
                                    onClick={handleLoginRedirect}
                                    className="btn btn-primary w-full rounded-xl"
                                >
                                    <LogIn className="w-4 h-4" /> Sign In to Continue
                                </button>
                                <p className="text-xs text-base-content/50">
                                    Don&apos;t have an account?{" "}
                                    <button
                                        onClick={() => {
                                            onClose();
                                            router.push('/register');
                                        }}
                                        className="text-primary font-bold hover:underline"
                                    >
                                        Create one for free
                                    </button>
                                </p>
                            </div>
                        </div>
                    )}

                    {/* VIEW 1: LOADING TRIPS */}
                    {isAuthenticated && isLoadingTrips && (
                        <div className="text-center py-8">
                            <div className="loading loading-spinner loading-lg text-primary"></div>
                            <p className="text-sm text-base-content/60 mt-3">Loading your trips...</p>
                        </div>
                    )}

                    {/* VIEW 2: SELECT EXISTING TRIP */}
                    {isAuthenticated && !isLoadingTrips && !showCreationForm && (
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-base-content/50 uppercase tracking-widest mb-2">Select a Trip</h4>

                            <div className="max-h-60 overflow-y-auto space-y-2 pr-2 hide-scrollbar">
                                {trips.map(trip => {
                                    const isFull = trip.items.length >= trip.maxItemsCapacity;
                                    const isSuccess = successTripId === trip.id;
                                    const isAlreadyAdded = trip.items.some(i => i.id === poi.id);

                                    return (
                                        <button
                                            key={trip.id}
                                            onClick={() => !isFull && !isAlreadyAdded && handleAddToExisting(trip.id)}
                                            disabled={isFull || isAlreadyAdded || isSuccess}
                                            className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all ${isSuccess
                                                ? "bg-success/10 border-success text-success"
                                                : isAlreadyAdded
                                                    ? "bg-base-200 border-base-200 opacity-60"
                                                    : isFull
                                                        ? "bg-base-200 border-base-200 opacity-50 cursor-not-allowed"
                                                        : "bg-base-100/90 border-base-300 hover:border-primary hover:shadow-md"
                                                }`}
                                        >
                                            <div className="min-w-0 pr-4">
                                                <div className="font-bold truncate">{trip.name}</div>
                                                <div className="text-xs mt-1 flex gap-3 text-base-content/60">
                                                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {trip.durationDays} Days</span>
                                                    <span className={`flex items-center gap-1 ${isFull ? 'text-error font-medium' : ''}`}>
                                                        <MapPin className="w-3 h-3" /> {trip.items.length}/{trip.maxItemsCapacity} Items
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-base-200">
                                                {isSuccess ? <Check className="w-4 h-4 text-success" /> :
                                                    isAlreadyAdded ? <Check className="w-4 h-4 text-base-content/30" /> :
                                                        <Plus className="w-4 h-4 text-primary" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="pt-2">
                                <button
                                    onClick={() => { setErrorMsg(""); setIsCreatingNew(true); }}
                                    className="w-full btn btn-outline btn-primary rounded-xl"
                                >
                                    <Plus className="w-4 h-4" /> Create New Trip
                                </button>
                            </div>
                        </div>
                    )}

                    {/* VIEW 3: CREATE NEW TRIP INLINE */}
                    {isAuthenticated && !isLoadingTrips && showCreationForm && (
                        <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                            {hasTrips && (
                                <button
                                    onClick={() => { setErrorMsg(""); setIsCreatingNew(false); }}
                                    className="text-xs font-bold text-primary hover:underline flex items-center gap-1 mb-2"
                                >
                                    ← Back to My Trips
                                </button>
                            )}

                            <h4 className="text-lg font-bold">Name your new trip</h4>
                            <p className="text-sm text-base-content/60 leading-relaxed mb-4">
                                Let&apos;s create a new trip container. You can add places to it now and organize the exact itinerary later.
                            </p>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-base-content/70 ml-1 mb-1 block">Trip Name</label>
                                    <input
                                        type="text"
                                        className="input input-bordered w-full rounded-xl focus:ring-2 focus:ring-primary/20"
                                        placeholder="e.g. Summer Vacation, Honeymoon..."
                                        value={newTripName}
                                        onChange={(e) => setNewTripName(e.target.value)}
                                        autoFocus
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-base-content/70 ml-1 mb-1 block">Duration (Days)</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="1" max="30"
                                                className="input input-bordered w-full rounded-xl pl-10 focus:ring-2 focus:ring-primary/20"
                                                value={newDuration}
                                                onChange={(e) => setNewDuration(parseInt(e.target.value) || 1)}
                                            />
                                            <Calendar className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-base-content/70 ml-1 mb-1 block">Travelers</label>
                                        <select
                                            className="select select-bordered w-full rounded-xl focus:ring-2 focus:ring-primary/20"
                                            value={newTravelers}
                                            onChange={(e) => setNewTravelers(parseInt(e.target.value))}
                                        >
                                            <option value={1}>1 Person</option>
                                            <option value={2}>2 People</option>
                                            <option value={3}>3 People</option>
                                            <option value={4}>4 People</option>
                                            <option value={5}>5+ People</option>
                                        </select>
                                    </div>
                                </div>

                                <button
                                    onClick={handleCreateAndAdd}
                                    disabled={successTripId !== null}
                                    className={`w-full btn rounded-xl mt-4 ${successTripId !== null ? 'btn-success text-white' : 'btn-primary'}`}
                                >
                                    {successTripId !== null ? (
                                        <><Check className="w-5 h-5" /> Created & Added!</>
                                    ) : (
                                        <><Plus className="w-5 h-5" /> Create Trip & Add {poi.title}</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
