'use client';
import React, { useState, useEffect } from 'react';
import { Minus, Plus, Calendar, MapPin, CheckCircle2, Navigation, Trash2, Edit3, X, Check, ChevronUp } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { getUserItineraries, deleteItinerary, updateItinerary, checkDuplicateTripName } from '../../../services/trip.service';
import { StoreTripData } from '../../../store/tripCartStore';
import { logger } from '../../../lib/logger';

interface TripSetupStepProps {
    initialName?: string;
    initialDays?: number;
    initialSelectedTripId?: string | null;
    onUpdate: (name: string, days: number) => void;
    onSelectExisting?: (tripId: string, tripData?: { id: string; name: string; days: number; items: any[] }) => void;
    onCreateSubmit?: () => void;
    isCreating?: boolean;
    onViewModeChange?: (mode: 'list' | 'create') => void;
}

export const TripSetupStep = ({
    initialName = '',
    initialDays = 3,
    initialSelectedTripId = null,
    onUpdate,
    onSelectExisting,
    onCreateSubmit,
    isCreating = false,
    onViewModeChange
}: TripSetupStepProps) => {
    const { isAuthenticated, loading } = useAuth();

    // Form State
    const [name, setName] = useState(initialName);
    const [days, setDays] = useState(initialDays);

    // Dashboard State
    const [backendTrips, setBackendTrips] = useState<StoreTripData[]>([]);
    const [isLoadingTrips, setIsLoadingTrips] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'create'>('list');
    const [selectedTripId, setSelectedTripId] = useState<string | null>(initialSelectedTripId);

    // Edit State
    const [editingTripId, setEditingTripId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editDays, setEditDays] = useState(3);
    const [isUpdating, setIsUpdating] = useState(false);

    // Delete State
    const [deletingTripId, setDeletingTripId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Duplicate validation State
    const [duplicateError, setDuplicateError] = useState<string | null>(null);
    const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);

    // Fetch Trips on Mount
    useEffect(() => {
        if (loading) return; // Wait for auth state to be resolved from localStorage
        if (isAuthenticated) {
            setIsLoadingTrips(true);
            getUserItineraries().then((responsePayload: any) => {
                // Ensure it's an array to prevent crash. Sometimes API throws a single object or {data: []} based on unwrapping
                const tripsFromApi: any[] = Array.isArray(responsePayload) ? responsePayload : (Array.isArray(responsePayload?.data) ? responsePayload.data : []);
                const mappedTrips: StoreTripData[] = tripsFromApi.map(t => ({
                    id: t.id,
                    name: t.title,
                    durationDays: t.daysCount,
                    travelers: 2,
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
                setBackendTrips(mappedTrips);

                // Default to list mode
            }).catch((err: any) => {
                // Silently ignore auth errors (401) — user will be redirected by api-client
                if (!String(err?.message).includes('401') && !String(err?.message).includes('Session expired') && !String(err?.message).includes('logged in')) {
                    logger.error(err, { context: 'Failed to load trips' });
                }
            }).finally(() => setIsLoadingTrips(false));
        } else {
            setIsLoadingTrips(false);
            // Default to list mode
        }
    }, [isAuthenticated, loading]);

    const handleNameChange = (newName: string) => {
        setName(newName);
        onUpdate(newName, days);
    };

    const handleDaysChange = (newDays: number) => {
        setDays(newDays);
        onUpdate(name, newDays);
    };

    // Handle existing selection
    const handleSelectClick = (tripId: string) => {
        if (selectedTripId === tripId) {
            // Deselect
            setSelectedTripId(null);
            if (onSelectExisting) onSelectExisting("", undefined);
        } else {
            setSelectedTripId(tripId);
            const tripObj = backendTrips.find(t => t.id === tripId);
            if (onSelectExisting) onSelectExisting(tripId, tripObj ? {
                id: tripObj.id,
                name: tripObj.name,
                days: tripObj.durationDays,
                items: tripObj.items
            } : undefined);
        }
    };

    // Refetch trips helper
    const refetchTrips = async () => {
        setIsLoadingTrips(true);
        try {
            const responsePayload: any = await getUserItineraries();
            const tripsFromApi: any[] = Array.isArray(responsePayload) ? responsePayload : (Array.isArray(responsePayload?.data) ? responsePayload.data : []);
            const mappedTrips: StoreTripData[] = tripsFromApi.map(t => ({
                id: t.id,
                name: t.title,
                durationDays: t.daysCount,
                travelers: 2,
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
            setBackendTrips(mappedTrips);
        } catch (err) {
            logger.error(err, { context: 'Failed to refetch trips' });
        } finally {
            setIsLoadingTrips(false);
        }
    };

    // Handle delete trip
    const handleDeleteTrip = async (tripId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (deletingTripId === tripId) {
            // Confirm delete
            setIsDeleting(true);
            try {
                await deleteItinerary(tripId);
                // Clear selection if deleted trip was selected
                if (selectedTripId === tripId) {
                    setSelectedTripId(null);
                    if (onSelectExisting) onSelectExisting("", undefined);
                }
                await refetchTrips();
            } catch (err) {
                logger.error(err, { context: 'Failed to delete trip' });
            } finally {
                setIsDeleting(false);
                setDeletingTripId(null);
            }
        } else {
            // Show confirmation
            setDeletingTripId(tripId);
            setEditingTripId(null); // Close any edit form
        }
    };

    // Cancel delete
    const handleCancelDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        setDeletingTripId(null);
    };

    // Handle edit toggle
    const handleEditToggle = (trip: StoreTripData, e: React.MouseEvent) => {
        e.stopPropagation();
        if (editingTripId === trip.id) {
            setEditingTripId(null);
        } else {
            setEditingTripId(trip.id);
            setEditName(trip.name);
            setEditDays(trip.durationDays);
            setDeletingTripId(null); // Close any delete confirmation
            setDuplicateError(null);
        }
    };

    // Handle save edit
    const handleSaveEdit = async (tripId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!editName.trim()) return;

        setIsUpdating(true);
        try {
            // Check for duplicate name
            const isDuplicate = await checkDuplicateTripName(editName.trim(), tripId);
            if (isDuplicate) {
                setDuplicateError('A trip with this name already exists');
                setIsUpdating(false);
                return;
            }

            await updateItinerary(tripId, {
                title: editName.trim(),
                daysCount: editDays
            });
            setEditingTripId(null);
            setDuplicateError(null);
            await refetchTrips();
        } catch (err) {
            logger.error(err, { context: 'Failed to update trip' });
        } finally {
            setIsUpdating(false);
        }
    };

    // Check duplicate name on create
    const handleCreateNameChange = async (newName: string) => {
        setName(newName);
        onUpdate(newName, days);
        setDuplicateError(null);

        if (newName.trim().length > 0) {
            setIsCheckingDuplicate(true);
            try {
                const isDuplicate = await checkDuplicateTripName(newName.trim());
                if (isDuplicate) {
                    setDuplicateError('A trip with this name already exists');
                }
            } catch (err) {
                logger.error(err, { context: 'Failed to check duplicate name on input' });
            } finally {
                setIsCheckingDuplicate(false);
            }
        }
    };

    // Wrapped create submit with duplicate check
    const handleCreateSubmit = async () => {
        if (duplicateError || !name.trim()) return;

        setIsCheckingDuplicate(true);
        try {
            const isDuplicate = await checkDuplicateTripName(name.trim());
            if (isDuplicate) {
                setDuplicateError('A trip with this name already exists');
                return;
            }
            if (onCreateSubmit) onCreateSubmit();
        } catch (err) {
            logger.error(err, { context: 'Failed to check duplicate name on submit' });
        } finally {
            setIsCheckingDuplicate(false);
        }
    };

    return (
        <div className="w-full">
            <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary mb-2">Let&apos;s craft your journey</h2>
                <p className="text-sm sm:text-base text-base-content/75">
                    {viewMode === 'list' ? 'Select an active trip to continue organizing.' : "Tell us what you're looking for, and we'll help you organize it perfectly."}
                </p>
            </div>

            {/* View Toggles */}
            <div className="flex justify-center mb-8">
                <div className="inline-flex bg-base-200/70 border border-base-300/60 p-1 rounded-2xl">
                    <button
                        onClick={() => {
                            setViewMode('list');
                            onViewModeChange?.('list');
                            onUpdate("", 3);
                            if (onSelectExisting && selectedTripId) {
                                const tripObj = backendTrips.find(t => t.id === selectedTripId);
                                onSelectExisting(selectedTripId, tripObj ? { id: tripObj.id, name: tripObj.name, days: tripObj.durationDays, items: tripObj.items } : undefined);
                            } else if (onSelectExisting) {
                                onSelectExisting("", undefined);
                            }
                        }}
                        className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-base-100 border border-base-300/70 shadow-sm text-primary' : 'text-base-content/75 hover:text-base-content'}`}
                    >
                        My Trips ({backendTrips.length})
                    </button>
                    <button
                        onClick={() => { setViewMode('create'); onViewModeChange?.('create'); setSelectedTripId(null); setDuplicateError(null); if (onSelectExisting) onSelectExisting("", undefined); onUpdate(name, days); }}
                        className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${viewMode === 'create' ? 'bg-base-100 border border-base-300/70 shadow-sm text-primary' : 'text-base-content/75 hover:text-base-content'}`}
                    >
                        Create New Trip
                    </button>
                </div>
            </div>

            {/* DASHBOARD: LIST VIEW */}
            {viewMode === 'list' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {isLoadingTrips && (
                        <div className="col-span-1 md:col-span-2 py-12 flex justify-center">
                            <span className="loading loading-spinner text-primary loading-lg"></span>
                        </div>
                    )}

                    {!isLoadingTrips && backendTrips.map(trip => {
                        const isSelected = selectedTripId === trip.id;
                        const isEditing = editingTripId === trip.id;
                        const isConfirmingDelete = deletingTripId === trip.id;

                        return (
                            <div
                                key={trip.id}
                                className={`group relative bg-base-100 rounded-3xl border-2 transition-all duration-300 overflow-hidden ${isSelected ? 'border-primary shadow-md shadow-primary/10 bg-primary/5' : 'border-base-200 hover:border-primary/30 hover:shadow-sm'}`}
                            >
                                {/* Main Card Content - Clickable */}
                                <div
                                    onClick={() => !isEditing && !isConfirmingDelete && handleSelectClick(trip.id)}
                                    className={`p-6 ${!isEditing && !isConfirmingDelete ? 'cursor-pointer' : ''}`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isSelected ? 'bg-primary text-white' : 'bg-primary/10 text-primary group-hover:bg-primary/20'}`}>
                                                <Navigation className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-base-content">{trip.name}</h3>
                                                <div className="text-xs font-semibold text-base-content/50 uppercase tracking-wider mt-0.5">Sri Lanka</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {/* Edit Button */}
                                            <button
                                                onClick={(e) => handleEditToggle(trip, e)}
                                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isEditing ? 'bg-primary/20 text-primary' : 'bg-base-200/70 text-base-content/60 hover:text-primary hover:bg-primary/10'}`}
                                                title="Edit trip"
                                            >
                                                {isEditing ? <ChevronUp className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                                            </button>
                                            {/* Delete Button */}
                                            <button
                                                onClick={(e) => handleDeleteTrip(trip.id, e)}
                                                disabled={isDeleting && isConfirmingDelete}
                                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isConfirmingDelete ? 'bg-error text-white' : 'bg-base-200/70 text-base-content/60 hover:text-error hover:bg-error/10'}`}
                                                title={isConfirmingDelete ? "Click again to confirm" : "Delete trip"}
                                            >
                                                {isDeleting && isConfirmingDelete ? (
                                                    <span className="loading loading-spinner loading-xs"></span>
                                                ) : (
                                                    <Trash2 className="w-4 h-4" />
                                                )}
                                            </button>
                                            {/* Selection Indicator */}
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary' : 'border-base-300'}`}>
                                                {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Delete Confirmation Message */}
                                    {isConfirmingDelete && (
                                        <div className="mb-4 p-3 bg-error/10 rounded-xl flex items-center justify-between animate-in fade-in duration-200">
                                            <span className="text-sm font-medium text-error">Click delete again to confirm</span>
                                            <button
                                                onClick={handleCancelDelete}
                                                className="text-xs font-bold text-base-content/60 hover:text-base-content px-2 py-1 rounded-lg hover:bg-base-200"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-6 mt-2">
                                        <div className="flex items-center gap-2 text-base-content/60 text-sm">
                                            <Calendar className="w-4 h-4 text-primary/60" />
                                            <span className="font-medium">{trip.durationDays} Days</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-base-content/60 text-sm">
                                            <MapPin className="w-4 h-4 text-primary/60" />
                                            <span className={`font-medium ${trip.items.length >= trip.maxItemsCapacity ? 'text-warning' : ''}`}>
                                                {trip.items.length}/{trip.maxItemsCapacity} Places
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Expandable Edit Form */}
                                {isEditing && (
                                    <div className="border-t border-base-300/60 p-6 bg-base-200/35 animate-in slide-in-from-top-2 duration-200" onClick={(e) => e.stopPropagation()}>
                                        <div className="space-y-4">
                                            {/* Edit Name */}
                                            <div>
                                                <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-2 block">
                                                    Trip Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => { setEditName(e.target.value); setDuplicateError(null); }}
                                                    className="w-full bg-base-100 border border-base-300/70 rounded-xl px-4 py-2.5 text-base-content font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                                    placeholder="Trip name..."
                                                />
                                                {duplicateError && (
                                                    <p className="text-xs text-error mt-1.5">{duplicateError}</p>
                                                )}
                                            </div>

                                            {/* Edit Days */}
                                            <div>
                                                <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-2 block">
                                                    Duration <span className="text-base-content/40 normal-case">(3 places per day)</span>
                                                </label>
                                                <div className="flex items-center gap-4">
                                                    {(() => {
                                                        const minDays = Math.max(1, Math.ceil(trip.items.length / 3));
                                                        const canDecrease = editDays > minDays;
                                                        return (
                                                            <button
                                                                onClick={() => canDecrease && setEditDays(editDays - 1)}
                                                                disabled={!canDecrease}
                                                                className={`w-9 h-9 rounded-xl bg-base-100 border border-base-300/70 flex items-center justify-center transition-colors ${canDecrease ? 'text-base-content/70 hover:text-primary hover:border-primary' : 'text-base-content/30 cursor-not-allowed'}`}
                                                                title={!canDecrease && trip.items.length > 0 ? `Can't reduce below ${minDays} days with ${trip.items.length} places` : ''}
                                                            >
                                                                <Minus className="w-4 h-4" />
                                                            </button>
                                                        );
                                                    })()}
                                                    <div className="text-base font-bold w-16 text-center">
                                                        {editDays} Days
                                                    </div>
                                                    <button
                                                        onClick={() => setEditDays(Math.min(30, editDays + 1))}
                                                        className="w-9 h-9 rounded-xl bg-base-100 border border-base-300/70 flex items-center justify-center text-base-content/70 hover:text-primary hover:border-primary transition-colors"
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <p className="text-xs text-base-content/50 mt-2">
                                                    Capacity: {editDays * 3} places ({trip.items.length} used)
                                                </p>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center gap-3 pt-2">
                                                <button
                                                    onClick={(e) => handleSaveEdit(trip.id, e)}
                                                    disabled={isUpdating || !editName.trim() || !!duplicateError}
                                                    className="flex-1 btn btn-primary btn-sm rounded-xl"
                                                >
                                                    {isUpdating ? (
                                                        <span className="loading loading-spinner loading-xs"></span>
                                                    ) : (
                                                        <>
                                                            <Check className="w-4 h-4" />
                                                            <span>Save Changes</span>
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setEditingTripId(null); setDuplicateError(null); }}
                                                    className="btn btn-ghost btn-sm rounded-xl"
                                                >
                                                    <X className="w-4 h-4" />
                                                    <span>Cancel</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {!isLoadingTrips && (
                        <div
                            onClick={() => { setViewMode('create'); setSelectedTripId(null); setDuplicateError(null); if (onSelectExisting) onSelectExisting(""); onUpdate(name, days); }}
                            className="cursor-pointer group bg-base-200/60 rounded-3xl p-6 border-2 border-dashed border-base-300 hover:border-primary/50 hover:bg-base-200 transition-all duration-300 flex flex-col items-center justify-center text-center min-h-[140px]"
                        >
                            <div className="w-12 h-12 rounded-full bg-base-100 border border-base-300/70 shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <Plus className="w-6 h-6 text-primary" />
                            </div>
                            <h3 className="font-bold text-base-content group-hover:text-primary transition-colors">Start a New Journey</h3>
                        </div>
                    )}

                    {/* Selection hint */}
                    {!isLoadingTrips && backendTrips.length > 0 && !selectedTripId && (
                        <div className="col-span-1 md:col-span-2 text-center py-4 animate-in fade-in duration-300">
                            <p className="text-sm text-base-content/75 flex items-center justify-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-primary/60" />
                                <span>Select a trip above to continue, or create a new one</span>
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* OLD FORM: CREATE VIEW */}
            {viewMode === 'create' && (
                <div className="bg-base-100 rounded-3xl p-8 shadow-sm border border-base-200 animate-in fade-in zoom-in-95 duration-300">
                    <div className="space-y-8">
                        <div>
                            <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-3 block">
                                Trip Name
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => handleCreateNameChange(e.target.value)}
                                    className={`w-full bg-base-200/50 border-0 rounded-xl px-4 py-3.5 text-base-content font-semibold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-base-content/30 ${duplicateError ? 'ring-2 ring-error/30' : ''}`}
                                    placeholder="e.g. Summer Vacation, Honeymoon..."
                                    autoFocus
                                />
                                {isCheckingDuplicate && (
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 loading loading-spinner loading-xs text-primary"></span>
                                )}
                            </div>
                            {duplicateError && (
                                <p className="text-xs text-error mt-2">{duplicateError}</p>
                            )}
                        </div>

                        <div>
                            <label className="text-xs font-bold text-base-content/50 tracking-wider uppercase mb-3 block">
                                How Many Days? <span className="text-base-content/40 normal-case">(3 places per day)</span>
                            </label>
                            <div className="flex items-center gap-6">
                                <button
                                    onClick={() => handleDaysChange(Math.max(1, days - 1))}
                                    className="w-10 h-10 rounded-xl bg-base-100 flex items-center justify-center text-base-content/60 hover:text-primary transition-colors"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <div className="text-xl font-bold w-20 text-center">
                                    {days} Days
                                </div>
                                <button
                                    onClick={() => handleDaysChange(Math.min(30, days + 1))}
                                    className="w-10 h-10 rounded-xl bg-base-100 flex items-center justify-center text-base-content/60 hover:text-primary transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-xs text-base-content/50 mt-3">
                                You can add up to {days * 3} places to this trip
                            </p>
                        </div>

                        {/* Local Create Button */}
                        <div className="pt-4 flex justify-end">
                            <button
                                onClick={handleCreateSubmit}
                                disabled={!name.trim() || !!duplicateError || isCheckingDuplicate || isCreating}
                                className="btn btn-primary px-8 rounded-xl shadow-md shadow-primary/20"
                            >
                                {(isCheckingDuplicate || isCreating) ? (
                                    <span className="loading loading-spinner loading-sm"></span>
                                ) : (
                                    <>
                                        <span className="font-bold">Create Trip</span>
                                        <Navigation className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
