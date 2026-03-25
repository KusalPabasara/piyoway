"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { CATEGORIES, HERO_SLIDES } from "../../data";
import {
    Save, User as UserIcon, MapPin, Compass, Heart, Calendar,
    ArrowRight, Settings, Camera, Award, Globe, Link as LinkIcon, Edit3
} from "lucide-react";
import { authenticatedFetch, getApiBaseUrl } from "../../lib/api-client";
import { updateTripStatus } from "../../services/trip.service";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

type UserProfile = {
    fullName: string;
    country: string;
    travelStyle: string;
    interests: string[];
};

type Itinerary = {
    id: string;
    title: string;
    regionId: string;
    region?: { name: string; slug: string };
    status?: string; // PLANNING, ACTIVE, COMPLETED
    startDate: string;
    daysCount: number;
    createdAt: string;
    itemsCount?: number;
    _count?: { items: number };
};

type UserData = {
    id: string;
    email: string;
    role: string;
    profile: UserProfile;
    itineraries: Itinerary[];
};

export default function ProfilePage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [profile, setProfile] = useState<UserProfile>({
        fullName: "",
        country: "",
        travelStyle: "Solo",
        interests: [],
    });
    const [activeTab, setActiveTab] = useState<"trips" | "reviews" | "photos" | "settings">("trips");
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [message, setMessage] = useState("");
    const [startingTrip, setStartingTrip] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        } else if (user) {
            fetchUserData();
        }
    }, [user, loading, router]);

    const fetchUserData = async () => {
        try {
            const response = await authenticatedFetch(`${getApiBaseUrl()}/users/me`, {
                method: "GET",
                cache: "no-store",
            });
            const result = await response.json();
            if (!result.success) throw new Error(result.error?.message || 'Failed to fetch user data');
            const data = result.data as UserData;
            setUserData(data);
            if (data.profile) {
                setProfile({
                    fullName: data.profile.fullName || "",
                    country: data.profile.country || "",
                    travelStyle: data.profile.travelStyle || "Solo",
                    interests: data.profile.interests || [],
                });
            }
        } catch (error) {
            console.error("Failed to fetch user data", error);
        } finally {
            setIsLoadingData(false);
        }
    };

    const toggleInterest = (id: string) => {
        setProfile(prev => ({
            ...prev,
            interests: prev.interests.includes(id)
                ? prev.interests.filter(i => i !== id)
                : [...prev.interests, id]
        }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setIsSaving(true);
        setMessage("");

        try {
            const payload = {
                ...profile,
                travelStyle: profile.travelStyle.toUpperCase(),
            };
            const res = await authenticatedFetch(`${getApiBaseUrl()}/users/profile`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to update");

            setMessage("Profile updated successfully!");
            setTimeout(() => setMessage(""), 3000);

            // Refresh local data
            fetchUserData();
        } catch (error) {
            console.error(error);
            setMessage("Failed to save profile.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleStartTrip = async (tripId: string) => {
        setStartingTrip(true);
        try {
            await updateTripStatus(tripId, 'ACTIVE');
            router.push(`/trip/${tripId}`);
        } catch (err) {
            console.error('Failed to start trip:', err);
        } finally {
            setStartingTrip(false);
        }
    };

    if (loading || !user || isLoadingData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-base-100">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    // Logic to separate current trip from past trips
    const currentTrip = userData?.itineraries?.find(t => t.status === 'ACTIVE' || t.status === 'PLANNING')
        || userData?.itineraries?.[0]; // Fallback to first if none match

    const pastTrips = userData?.itineraries?.filter(t => t.id !== currentTrip?.id) || [];

    const coverImage = HERO_SLIDES[2].image; // Using a scenic image for cover

    return (
        <main className="min-h-screen bg-base-100 text-base-content pb-20">

            {/* 1. Cover Photo Section */}
            <div className="relative h-64 md:h-80 w-full bg-neutral-900">
                <Image
                    src={coverImage}
                    alt="Cover"
                    fill
                    className="object-cover opacity-60"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                {/* Back Navigation */}
                <Link href="/" className="absolute top-4 left-4 btn btn-sm btn-ghost text-white bg-black/30 hover:bg-black/50 backdrop-blur-sm gap-2 z-20 border-none">
                    <ArrowRight className="w-4 h-4 rotate-180" />
                    Back to Home
                </Link>

                {/* Edit Cover Button Mock */}
                <button className="absolute bottom-4 right-4 btn btn-sm btn-ghost text-white bg-black/30 hover:bg-black/50 backdrop-blur-sm gap-2">
                    <Camera className="w-4 h-4" />
                    Edit Cover
                </button>
            </div>

            <div className="mx-auto max-w-6xl px-4 sm:px-6 relative">

                {/* 2. Profile Header (Overlapping) */}
                <div className="flex flex-col md:flex-row items-end -mt-16 md:-mt-20 mb-8 gap-6 relative z-10">

                    {/* Avatar */}
                    <div className="avatar">
                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-base-100 bg-white shadow-xl relative overflow-hidden">
                            <div className="w-full h-full bg-primary flex items-center justify-center text-primary-content text-5xl font-bold">
                                {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                            </div>
                        </div>
                    </div>

                    {/* Basic Info */}
                    <div className="flex-1 pb-2 text-center md:text-left">
                        <h1 className="text-3xl font-bold font-display text-base-content">{profile.fullName || "Traveler"}</h1>
                        <p className="text-base-content/60 text-sm font-medium">@{user.email.split('@')[0]}</p>
                    </div>

                    {/* Main CTA */}
                    <Link href="/planner" className="btn btn-primary rounded-full font-bold shadow-lg shadow-primary/20 mb-4 md:mb-2">
                        <Compass className="w-4 h-4 mr-1" />
                        Plan a Trip
                    </Link>
                </div>

                {/* 3. Navigation Tabs */}
                <div className="border-b border-base-200 mb-8 overflow-x-auto">
                    <div className="flex space-x-8 min-w-max">
                        <button
                            onClick={() => setActiveTab("trips")}
                            className={`pb-4 px-2 font-medium text-sm transition-colors relative ${activeTab === "trips" ? "text-primary font-bold" : "text-base-content/60 hover:text-base-content"}`}
                        >
                            <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Trips</span>
                            {activeTab === "trips" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                        </button>
                        <button
                            onClick={() => setActiveTab("reviews")}
                            className={`pb-4 px-2 font-medium text-sm transition-colors relative ${activeTab === "reviews" ? "text-primary font-bold" : "text-base-content/60 hover:text-base-content"}`}
                        >
                            <span className="flex items-center gap-2"><Edit3 className="w-4 h-4" /> Reviews</span>
                            {activeTab === "reviews" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                        </button>
                        <button
                            onClick={() => setActiveTab("photos")}
                            className={`pb-4 px-2 font-medium text-sm transition-colors relative ${activeTab === "photos" ? "text-primary font-bold" : "text-base-content/60 hover:text-base-content"}`}
                        >
                            <span className="flex items-center gap-2"><Camera className="w-4 h-4" /> Photos</span>
                            {activeTab === "photos" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                        </button>
                        <button
                            onClick={() => setActiveTab("settings")}
                            className={`pb-4 px-2 font-medium text-sm transition-colors relative ${activeTab === "settings" ? "text-primary font-bold" : "text-base-content/60 hover:text-base-content"}`}
                        >
                            <span className="flex items-center gap-2"><Settings className="w-4 h-4" /> Settings</span>
                            {activeTab === "settings" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* 4. Left Sidebar (Intro & Stats) */}
                    <div className="lg:col-span-1 space-y-6">

                        {/* Intro Card */}
                        <div className="card bg-base-100 border border-base-200 shadow-sm">
                            <div className="card-body p-6">
                                <h3 className="font-bold text-lg mb-4 text-base-content">Intro</h3>

                                <div className="space-y-4 text-sm">
                                    <div className="flex items-center gap-3 text-base-content/70">
                                        <MapPin className="w-5 h-5 text-base-content/40" />
                                        <span>From <span className="font-semibold text-base-content transform-cpu">{profile.country || "Earth"}</span></span>
                                    </div>
                                    <div className="flex items-center gap-3 text-base-content/70">
                                        <Calendar className="w-5 h-5 text-base-content/40" />
                                        <span>Joined February 2026</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-base-content/70">
                                        <Globe className="w-5 h-5 text-base-content/40" />
                                        <span>{profile.travelStyle} Traveler</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-base-content/70">
                                        <LinkIcon className="w-5 h-5 text-base-content/40" />
                                        <span className="text-primary hover:underline cursor-pointer">Add website</span>
                                    </div>
                                </div>

                                <button onClick={() => setActiveTab("settings")} className="btn btn-outline btn-sm w-full mt-6 rounded-lg font-normal">
                                    Edit Details
                                </button>
                            </div>
                        </div>

                        {/* Achievements / Badges Mock */}
                        <div className="card bg-base-100 border border-base-200 shadow-sm">
                            <div className="card-body p-6">
                                <h3 className="font-bold text-lg mb-4 text-base-content">Achievements</h3>
                                <div className="flex flex-wrap gap-3">
                                    <div className="tooltip" data-tip="Early Bird">
                                        <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                                            <Award className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="tooltip" data-tip="Reviewer">
                                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 opacity-50 grayscale">
                                            <Edit3 className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <div className="tooltip" data-tip="Photographer">
                                        <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 opacity-50 grayscale">
                                            <Camera className="w-6 h-6" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 5. Main Content Area */}
                    <div className="lg:col-span-2">

                        {/* Tab Content: TRIPS */}
                        {activeTab === "trips" && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {currentTrip ? (
                                    <>
                                        <h2 className="text-xl font-bold font-display flex items-center gap-2">
                                            Current Trip
                                        </h2>
                                        {/* Hero Trip Card */}
                                {(() => {
                                    const isActive = currentTrip.status === 'ACTIVE';
                                    const isCompleted = currentTrip.status === 'COMPLETED';
                                    const isPlanning = !isActive && !isCompleted;
                                    const statusLabel = isActive ? 'ACTIVE' : isCompleted ? 'COMPLETED' : 'PLANNING';
                                    const statusClass = isActive ? 'badge-success' : isCompleted ? 'badge-neutral' : 'badge-primary';

                                    return (
                                        <div className="card bg-base-100 border border-base-200 shadow-sm overflow-hidden">
                                            <div className="grid grid-cols-1 md:grid-cols-3">
                                                <div className="h-48 md:h-auto bg-neutral/10 relative">
                                                    <Image src="/images/placeholder.svg" alt="Sri Lanka" fill className="object-cover" />
                                                </div>
                                                <div className="col-span-2 p-6 flex flex-col justify-between">
                                                    <div>
                                                        <div className={`badge ${statusClass} badge-sm mb-2`}>{statusLabel}</div>
                                                        <h3 className="text-2xl font-bold mb-1">{currentTrip.title || `Trip to ${currentTrip.region?.name || 'Sri Lanka'}`}</h3>
                                                        <p className="text-base-content/60 text-sm">
                                                            {new Date(currentTrip.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })} • {currentTrip.daysCount} Days
                                                            {(currentTrip._count?.items || currentTrip.itemsCount) ? ` • ${currentTrip._count?.items || currentTrip.itemsCount} places` : ''}
                                                        </p>
                                                    </div>
                                                    <div className="mt-4 flex items-center gap-2">
                                                        {isPlanning && (
                                                            <>
                                                                <button onClick={() => handleStartTrip(currentTrip.id)} disabled={startingTrip} className="btn btn-primary btn-sm gap-1">
                                                                    {startingTrip ? <span className="loading loading-spinner loading-xs" /> : <Compass className="w-4 h-4" />}
                                                                    Start Trip
                                                                </button>
                                                                <Link href={`/planner?trip=${currentTrip.id}`} className="btn btn-outline btn-sm gap-1">
                                                                    <Edit3 className="w-4 h-4" /> Edit
                                                                </Link>
                                                            </>
                                                        )}
                                                        {isActive && (
                                                            <>
                                                                <Link href={`/trip/${currentTrip.id}`} className="btn btn-primary btn-sm gap-1">
                                                                    <Compass className="w-4 h-4" /> Continue Trip
                                                                </Link>
                                                                <Link href={`/planner?trip=${currentTrip.id}`} className="btn btn-outline btn-sm gap-1">
                                                                    <Edit3 className="w-4 h-4" /> Edit
                                                                </Link>
                                                            </>
                                                        )}
                                                        {isCompleted && (
                                                            <Link href={`/trip/${currentTrip.id}`} className="btn btn-outline btn-sm gap-1">
                                                                <MapPin className="w-4 h-4" /> View Trip
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}

                                        {/* Past Trips List */}
                                        <div className="mt-8">
                                            <h2 className="text-lg font-bold font-display mb-4">Past Trips</h2>
                                            {pastTrips.length > 0 ? (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {pastTrips.map(trip => {
                                                        const tIsActive = trip.status === 'ACTIVE';
                                                        const tIsCompleted = trip.status === 'COMPLETED';
                                                        const tIsPlanning = !tIsActive && !tIsCompleted;
                                                        return (
                                                            <div key={trip.id} className="card bg-base-100 border border-base-200 hover:border-primary/50 transition-colors p-4">
                                                                <div className="flex items-start gap-3">
                                                                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary shrink-0">
                                                                        <MapPin className="w-6 h-6" />
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="font-bold text-sm">{trip.title || `Trip to ${trip.region?.name || 'Sri Lanka'}`}</div>
                                                                        <div className="text-xs text-base-content/60 mt-1">{new Date(trip.createdAt).toLocaleDateString()} • {trip.daysCount} days{(trip._count?.items || trip.itemsCount) ? ` • ${trip._count?.items || trip.itemsCount} places` : ''}</div>
                                                                        <div className="flex items-center gap-2 mt-2">
                                                                            {tIsPlanning && (
                                                                                <>
                                                                                    <button onClick={() => handleStartTrip(trip.id)} className="btn btn-primary btn-xs gap-1">Start Trip</button>
                                                                                    <Link href={`/planner?trip=${trip.id}`} className="btn btn-outline btn-xs gap-1">Edit</Link>
                                                                                </>
                                                                            )}
                                                                            {tIsActive && (
                                                                                <>
                                                                                    <Link href={`/trip/${trip.id}`} className="btn btn-primary btn-xs gap-1">Continue</Link>
                                                                                    <Link href={`/planner?trip=${trip.id}`} className="btn btn-outline btn-xs gap-1">Edit</Link>
                                                                                </>
                                                                            )}
                                                                            {tIsCompleted && (
                                                                                <Link href={`/trip/${trip.id}`} className="btn btn-outline btn-xs gap-1">View</Link>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-base-content/60 italic">No past trips yet.</p>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-12 bg-base-100 border border-base-200 rounded-2xl dashed">
                                        <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Compass className="w-8 h-8 text-base-content/40" />
                                        </div>
                                        <h3 className="font-bold text-lg">No trips planned yet</h3>
                                        <p className="text-base-content/60 mb-6 max-w-xs mx-auto">Start exploring the best of Sri Lanka and create your first itinerary today.</p>
                                        <Link href="/planner" className="btn btn-primary btn-sm">Start Planning</Link>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tab Content: REVIEWS (Placeholder) */}
                        {activeTab === "reviews" && (
                            <div className="text-center py-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="max-w-md mx-auto">
                                    <h3 className="text-xl font-bold mb-2">Write your first review</h3>
                                    <p className="text-base-content/60 mb-6">Share your experiences to help other travelers plan their perfect trip.</p>
                                    <Link href="/explore" className="btn btn-outline btn-sm">Find places to review</Link>
                                </div>
                            </div>
                        )}

                        {/* Tab Content: PHOTOS (Placeholder) */}
                        {activeTab === "photos" && (
                            <div className="text-center py-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="max-w-md mx-auto">
                                    <Camera className="w-12 h-12 text-base-content/20 mx-auto mb-4" />
                                    <h3 className="text-xl font-bold mb-2">No photos uploaded</h3>
                                    <p className="text-base-content/60">Post photos of your adventures to inspire others.</p>
                                </div>
                            </div>
                        )}

                        {/* Tab Content: SETTINGS */}
                        {activeTab === "settings" && (
                            <form onSubmit={handleSave} className="card bg-base-100 border border-base-200 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="card-body">
                                    <h3 className="card-title text-lg mb-6 pb-4 border-b border-base-200">
                                        Edit Profile Details
                                    </h3>

                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-semibold">Full Name</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="input input-bordered w-full max-w-md"
                                                placeholder="e.g. John Doe"
                                                value={profile.fullName}
                                                onChange={e => setProfile({ ...profile, fullName: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-semibold">Country of Origin</span>
                                            </label>
                                            <select
                                                className="select select-bordered w-full max-w-md"
                                                value={profile.country}
                                                onChange={e => setProfile({ ...profile, country: e.target.value })}
                                            >
                                                <option value="" disabled>Select your country</option>
                                                <option value="UK">United Kingdom</option>
                                                <option value="France">France</option>
                                                <option value="Germany">Germany</option>
                                                <option value="Australia">Australia</option>
                                                <option value="India">India</option>
                                                <option value="China">China</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-semibold">Travel Style</span>
                                            </label>
                                            <div className="flex flex-wrap gap-2">
                                                {["Solo", "Couple", "Family", "Group", "Backpacker", "Luxury"].map(style => (
                                                    <button
                                                        type="button"
                                                        key={style}
                                                        onClick={() => setProfile({ ...profile, travelStyle: style })}
                                                        className={`btn btn-sm ${profile.travelStyle === style ? 'btn-neutral text-white' : 'btn-outline border-base-300 text-base-content/70 hover:bg-base-200 hover:text-base-content hover:border-base-300'}`}
                                                    >
                                                        {style}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="form-control">
                                            <label className="label">
                                                <span className="label-text font-semibold">Interests</span>
                                            </label>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                {CATEGORIES.map(cat => (
                                                    <button
                                                        type="button"
                                                        key={cat.id}
                                                        onClick={() => toggleInterest(cat.id)}
                                                        className={`btn btn-sm justify-start normal-case ${profile.interests.includes(cat.id)
                                                            ? 'btn-accent text-white'
                                                            : 'btn-ghost border-base-300 bg-base-200/50'
                                                            }`}
                                                    >
                                                        {profile.interests.includes(cat.id) && "✓"} {cat.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {message && (
                                        <div className="alert alert-success mt-6 py-2 text-sm rounded-lg">
                                            <Save className="w-4 h-4" />
                                            <span>{message}</span>
                                        </div>
                                    )}

                                    <div className="card-actions justify-end mt-8 pt-4 border-t border-base-200">
                                        <button type="button" onClick={() => setActiveTab('trips')} className="btn btn-ghost">Cancel</button>
                                        <button type="submit" className="btn btn-primary" disabled={isSaving}>
                                            {isSaving ? <span className="loading loading-spinner loading-xs"></span> : "Save Changes"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
