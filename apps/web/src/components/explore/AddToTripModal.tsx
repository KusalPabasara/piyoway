import { useState } from "react";
import { X, Plus, MapPin, Calendar, Clock, Check, AlertCircle } from "lucide-react";
import { DiscoverItem } from "../../data/types";
import { useTripCartStore } from "../../store/tripCartStore";
import { CartItemType } from "../planner/tripCartTypes";

interface AddToTripModalProps {
    isOpen: boolean;
    onClose: () => void;
    poi: DiscoverItem | null;
}

export const AddToTripModal = ({ isOpen, onClose, poi }: AddToTripModalProps) => {
    const { trips, activeTripId, createTrip, addItem } = useTripCartStore();

    // UI State
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const [newTripName, setNewTripName] = useState("");
    const [newDuration, setNewDuration] = useState(3);
    const [newTravelers, setNewTravelers] = useState(2);
    const [errorMsg, setErrorMsg] = useState("");
    const [successTripId, setSuccessTripId] = useState<string | null>(null);

    if (!isOpen || !poi) return null;

    const mapCategoryToType = (category: string): CartItemType => {
        if (category === 'restaurant' || category === 'food') return 'restaurant';
        if (category === 'accommodation') return 'accommodation';
        if (category === 'experience' || category === 'activity') return 'experience';
        return 'destination';
    };

    const handleCreateAndAdd = () => {
        setErrorMsg("");
        if (!newTripName.trim()) {
            setErrorMsg("Please enter a trip name");
            return;
        }
        if (newDuration < 1) {
            setErrorMsg("Duration must be at least 1 day");
            return;
        }

        // 1. Create the new trip container
        const newTripId = createTrip(newTripName, newDuration, newTravelers);

        // 2. Immediately add the item to this specific new trip
        const result = addItem({
            id: poi.id,
            type: mapCategoryToType(poi.category),
            title: poi.title,
            location: poi.location || poi.region || 'Sri Lanka',
            image: poi.image,
            rating: poi.rating,
            price: poi.price
        }, newTripId);

        if (result.success) {
            setSuccessTripId(newTripId);
            setTimeout(() => {
                onClose();
                setSuccessTripId(null);
                setIsCreatingNew(false);
            }, 1000);
        } else {
            setErrorMsg(result.error || "Failed to add item");
        }
    };

    const handleAddToExisting = (tripId: string) => {
        setErrorMsg("");
        const result = addItem({
            id: poi.id,
            type: mapCategoryToType(poi.category),
            title: poi.title,
            location: poi.location || poi.region || 'Sri Lanka',
            image: poi.image,
            rating: poi.rating,
            price: poi.price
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
                setErrorMsg(result.error || "Failed to add item");
            }
        }
    };

    // Derived states
    const hasTrips = trips.length > 0;
    const showCreationForm = isCreatingNew || !hasTrips;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-neutral/60 backdrop-blur-sm" onClick={onClose} />

            <div className="bg-base-100 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {/* Header Image */}
                <div className="h-32 relative">
                    <img
                        src={poi.image}
                        alt={poi.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral/90 to-transparent" />
                    <h3 className="absolute bottom-4 left-6 text-xl font-bold font-display text-white pr-12 truncate">
                        Add {poi.title}
                    </h3>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 w-8 h-8 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    {errorMsg && (
                        <div className="mb-4 bg-error/10 text-error px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    {/* VIEW 1: SELECT EXISTING TRIP */}
                    {!showCreationForm && (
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
                                                            : "bg-base-100 border-base-300 hover:border-primary hover:shadow-md"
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

                    {/* VIEW 2: CREATE NEW TRIP INLINE */}
                    {showCreationForm && (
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
                                Let's create a new trip container. You can add places to it now and organize the exact itinerary later.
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
