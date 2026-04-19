"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { CATEGORIES, HERO_SLIDES } from "../../data";
import { logger } from "../../lib/logger";
import {
    Save, MapPin, Compass, Calendar,
    ArrowRight, Settings, Camera, Award, Globe, Link as LinkIcon, Edit3, Users,
    Sun, Moon, Monitor
} from "lucide-react";
import { useTheme } from "next-themes";
import { authenticatedFetch, getApiBaseUrl } from "../../lib/api-client";
import { updateTripStatus } from "../../services/trip.service";
import Link from "next/link";
import Image from "next/image";
import { MobilePoweredBy } from "../../components/mobile/MobilePoweredBy";
import { DEFAULT_THEME_PREFERENCE, normalizeThemePreference, themePreferenceToNextTheme, type ThemePreference } from "../../lib/theme-preference";

type UserProfile = {
    fullName: string;
    country: string;
    travelStyle: string;
    interests: string[];
    themePreference: ThemePreference;
    profilePhotoUrl?: string;
    coverPhotoUrl?: string;
};

type Itinerary = {
    id: string;
    title: string;
    regionId: string;
    region?: { name: string; slug: string };
    status?: string; // PLANNING, ACTIVE, COMPLETED
    startDate: string;
    daysCount: number;
    travelers?: number;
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

const normalizeTripStatus = (status?: string) => (status || "PLANNING").toUpperCase();

const THEME_OPTIONS = [
    { id: 'SYSTEM', label: 'Default', description: 'Follow device theme', icon: Monitor, preview: { bg: '#f3f4f6', card: '#ffffff', text: '#111827', accent: '#2a9d8f' } },
    { id: 'LIGHT', label: 'Light', description: 'Bright daytime layout', icon: Sun, preview: { bg: '#f8f9fa', card: '#ffffff', text: '#212529', accent: '#2a9d8f' } },
    { id: 'DARK', label: 'Dark', description: 'Low-light travel mode', icon: Moon, preview: { bg: '#0f1215', card: '#151a1e', text: '#f0f4f8', accent: '#2a9d8f' } },
] as const;

export default function ProfilePage() {
    const { user, loading, updateUser } = useAuth();
    const router = useRouter();
    const { setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [profile, setProfile] = useState<UserProfile>({
        fullName: "",
        country: "",
        travelStyle: "Solo",
        interests: [],
        themePreference: DEFAULT_THEME_PREFERENCE,
    });
    const [activeTab, setActiveTab] = useState<"trips" | "reviews" | "photos" | "settings">("trips");
    const [isSaving, setIsSaving] = useState(false);
    const [isThemeSaving, setIsThemeSaving] = useState(false);
    const [isPhotoUploading, setIsPhotoUploading] = useState(false);
    const [isCoverUploading, setIsCoverUploading] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [message, setMessage] = useState("");
    const [startingTrip, setStartingTrip] = useState(false);
    const profilePhotoInputRef = useRef<HTMLInputElement | null>(null);
    const coverPhotoInputRef = useRef<HTMLInputElement | null>(null);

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
                    themePreference: normalizeThemePreference(data.profile.themePreference),
                    profilePhotoUrl: data.profile.profilePhotoUrl || "",
                    coverPhotoUrl: data.profile.coverPhotoUrl || "",
                });
            }
        } catch (error) {
            logger.error(error, { context: 'Failed to fetch user data' });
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

    const handleThemePreferenceChange = async (nextPreference: ThemePreference) => {
        if (!user || isThemeSaving || profile.themePreference === nextPreference) {
            return;
        }

        const previousPreference = profile.themePreference;
        setIsThemeSaving(true);
        setProfile((prev) => ({ ...prev, themePreference: nextPreference }));
        setTheme(themePreferenceToNextTheme(nextPreference));

        try {
            const res = await authenticatedFetch(`${getApiBaseUrl()}/users/profile`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ themePreference: nextPreference }),
            });

            if (!res.ok) {
                throw new Error("Failed to update theme preference");
            }

            const currentUser = localStorage.getItem("user");
            if (currentUser) {
                try {
                    const parsedUser = JSON.parse(currentUser) as Record<string, unknown>;
                    localStorage.setItem(
                        "user",
                        JSON.stringify({
                            ...parsedUser,
                            themePreference: nextPreference,
                        }),
                    );
                } catch (error) {
                    logger.error(error, { context: "Failed to update cached user theme preference" });
                }
            }

            window.location.reload();
        } catch (error) {
            logger.error(error, { context: "Failed to save theme preference" });
            setProfile((prev) => ({ ...prev, themePreference: previousPreference }));
            setTheme(themePreferenceToNextTheme(previousPreference));
        } finally {
            setIsThemeSaving(false);
        }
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
                themePreference: profile.themePreference,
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
            logger.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const updateCachedAvatar = (avatarUrl: string) => {
        const currentUser = localStorage.getItem("user");
        if (!currentUser) return;

        try {
            const parsedUser = JSON.parse(currentUser) as Record<string, unknown>;
            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...parsedUser,
                    avatarUrl,
                }),
            );
        } catch (error) {
            logger.error(error, { context: "Failed to update cached user avatar" });
        }
    };

    const handleProfilePhotoSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsPhotoUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await authenticatedFetch(`${getApiBaseUrl()}/users/profile/photo`, {
                method: "POST",
                body: formData,
            });

            const result = await response.json();
            if (!result.success) throw new Error(result.error?.message || "Failed to upload profile photo");

            const url = result.data?.url as string;
            if (url) {
                setProfile((prev) => ({ ...prev, profilePhotoUrl: url }));
                updateCachedAvatar(url);
                updateUser({ avatarUrl: url });
            }
        } catch (error) {
            logger.error(error, { context: "Profile photo upload failed" });
        } finally {
            if (profilePhotoInputRef.current) {
                profilePhotoInputRef.current.value = "";
            }
            setIsPhotoUploading(false);
        }
    };

    const handleCoverPhotoSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsCoverUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await authenticatedFetch(`${getApiBaseUrl()}/users/profile/cover`, {
                method: "POST",
                body: formData,
            });

            const result = await response.json();
            if (!result.success) throw new Error(result.error?.message || "Failed to upload cover photo");

            const url = result.data?.url as string;
            if (url) {
                setProfile((prev) => ({ ...prev, coverPhotoUrl: url }));
            }
        } catch (error) {
            logger.error(error, { context: "Cover photo upload failed" });
        } finally {
            if (coverPhotoInputRef.current) {
                coverPhotoInputRef.current.value = "";
            }
            setIsCoverUploading(false);
        }
    };

    const handleStartTrip = async (tripId: string) => {
        setStartingTrip(true);
        try {
            await updateTripStatus(tripId, 'ACTIVE');
            router.push(`/trip/${tripId}`);
        } catch (err) {
            logger.error(err, { context: 'Failed to start trip' });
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

    const itineraries = userData?.itineraries || [];

    // Show the most relevant saved trip first, but never hide older trips if the status is unexpected.
    const currentTrip = itineraries.find(t => {
        const status = normalizeTripStatus(t.status);
        return status === 'ACTIVE' || status === 'PLANNING';
    }) || itineraries[0] || null;

    const pastTrips = itineraries.filter(t => t.id !== currentTrip?.id);

    const coverImage = profile.coverPhotoUrl || HERO_SLIDES[2].image;

    return (
        <main className="min-h-screen bg-base-100 text-base-content pb-28 lg:pb-20">

            <div className="sticky top-0 z-50 border-b border-base-300/40 bg-base-100/88 backdrop-blur-2xl">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
                    <Link href="/" className="btn btn-ghost btn-sm gap-2 rounded-xl">
                        <ArrowRight className="h-4 w-4 rotate-180" />
                        <span className="hidden sm:inline">Back</span>
                    </Link>
                    <p className="text-sm font-bold uppercase tracking-wider text-base-content/65">My Profile</p>
                    <div className="w-10" />
                </div>
            </div>

            {/* 1. Cover Photo Section */}
            <div className="relative h-52 w-full bg-neutral-900 sm:h-64 md:h-80">
                <input
                    ref={coverPhotoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverPhotoSelected}
                />
                <Image
                    src={coverImage}
                    alt="Cover"
                    fill
                    className="object-cover opacity-60"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                <button
                    type="button"
                    onClick={() => coverPhotoInputRef.current?.click()}
                    disabled={isCoverUploading}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full border border-white/70 bg-black/65 px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-black/35 backdrop-blur-md transition hover:bg-black/80 disabled:cursor-wait disabled:opacity-80 sm:bottom-4 sm:right-4"
                >
                    <Camera className="h-4 w-4" />
                    <span>{isCoverUploading ? "Uploading..." : "Edit Cover"}</span>
                </button>
            </div>

            <div className="mx-auto max-w-6xl px-4 sm:px-6 relative">

                {/* 2. Profile Header (Overlapping) */}
                <div className="relative z-10 mb-7 -mt-14 flex flex-col items-center gap-4 sm:-mt-16 sm:mb-8 sm:gap-6 md:-mt-20 md:flex-row md:items-end">

                    {/* Avatar */}
                    <div className="avatar relative">
                        <input
                            ref={profilePhotoInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleProfilePhotoSelected}
                        />
                        <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-base-100 bg-white shadow-xl sm:h-32 sm:w-32 md:h-40 md:w-40">
                            {profile.profilePhotoUrl ? (
                                <Image src={profile.profilePhotoUrl} alt="Profile photo" fill className="object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-primary text-3xl font-bold text-primary-content sm:text-5xl">
                                    {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => profilePhotoInputRef.current?.click()}
                            disabled={isPhotoUploading}
                            className="absolute -bottom-1 -right-1 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-primary text-primary-content shadow-lg shadow-black/30 transition hover:scale-105 hover:bg-primary/90 disabled:cursor-wait disabled:opacity-80"
                            aria-label="Change profile photo"
                        >
                            <Camera className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Basic Info */}
                    <div className="flex-1 pb-1 text-center md:pb-2 md:text-left">
                        <h1 className="font-display text-2xl font-bold text-base-content sm:text-3xl">{profile.fullName || "Traveler"}</h1>
                        <p className="text-base-content/60 text-sm font-medium">@{user.email.split('@')[0]}</p>
                    </div>

                    {/* Main CTA */}
                    <Link href="/planner" className="btn btn-primary mb-0 w-full rounded-full font-bold shadow-lg shadow-primary/20 sm:w-auto sm:mb-1 md:mb-2">
                        <Compass className="w-4 h-4 mr-1" />
                        Plan a Trip
                    </Link>
                </div>

                {/* 3. Navigation Tabs */}
                <div className="mb-6 sm:mb-8">
                    <div className="rounded-2xl border border-base-300/60 bg-base-100 p-1.5 shadow-sm">
                        <div className="grid grid-cols-4 gap-1.5">
                        <button
                            onClick={() => setActiveTab("trips")}
                            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-semibold leading-tight transition-all sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${activeTab === "trips"
                                ? "bg-primary text-primary-content shadow-sm"
                                : "text-base-content/65 hover:bg-base-200/70 hover:text-base-content"
                                }`}
                        >
                            <MapPin className="h-4 w-4" />
                            <span className="whitespace-nowrap">Trips</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("reviews")}
                            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-semibold leading-tight transition-all sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${activeTab === "reviews"
                                ? "bg-primary text-primary-content shadow-sm"
                                : "text-base-content/65 hover:bg-base-200/70 hover:text-base-content"
                                }`}
                        >
                            <Edit3 className="h-4 w-4" />
                            <span className="whitespace-nowrap">Reviews</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("photos")}
                            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-semibold leading-tight transition-all sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${activeTab === "photos"
                                ? "bg-primary text-primary-content shadow-sm"
                                : "text-base-content/65 hover:bg-base-200/70 hover:text-base-content"
                                }`}
                        >
                            <Camera className="h-4 w-4" />
                            <span className="whitespace-nowrap">Photos</span>
                        </button>
                        <button
                            onClick={() => setActiveTab("settings")}
                            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-semibold leading-tight transition-all sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${activeTab === "settings"
                                ? "bg-primary text-primary-content shadow-sm"
                                : "text-base-content/65 hover:bg-base-200/70 hover:text-base-content"
                                }`}
                        >
                            <Settings className="h-4 w-4" />
                            <span className="whitespace-nowrap">Settings</span>
                        </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">

                    {/* 4. Left Sidebar (Intro & Stats) */}
                    <div className="md:col-span-1 space-y-6">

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
                    <div className="md:col-span-2">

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
                                    const tripStatus = normalizeTripStatus(currentTrip.status);
                                    const isActive = tripStatus === 'ACTIVE';
                                    const isCompleted = tripStatus === 'COMPLETED';
                                    const isPlanning = !isActive && !isCompleted;
                                    const statusLabel = isActive ? 'ACTIVE' : isCompleted ? 'COMPLETED' : 'PLANNING';
                                    const statusClass = isActive ? 'badge-success' : isCompleted ? 'badge-neutral' : 'badge-primary';

                                    return (
                                        <div className="card bg-base-100 border border-base-200 shadow-sm overflow-hidden">
                                            <div className="grid grid-cols-1 md:grid-cols-3">
                                                <div className="h-48 md:h-auto relative overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(42,157,143,0.24),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.18),transparent_36%),linear-gradient(145deg,#091016,#111827_48%,#0b1220)]">
                                                    <div className="absolute inset-0 opacity-35" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

                                                    <div className="absolute left-5 top-5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-base-content/70 backdrop-blur-md">
                                                        Travel plan
                                                    </div>

                                                    <div className="absolute inset-0 flex items-center justify-center px-6">
                                                        
                                                    </div>

                                                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 backdrop-blur-md">
                                                        <div>
                                                            <p className="text-[10px] uppercase tracking-[0.28em] text-base-content/45">Status</p>
                                                            <p className="mt-0.5 text-sm font-semibold text-primary-content/90">Trip ready to explore</p>
                                                        </div>
                                                        <div className="h-9 w-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
                                                            <Compass className="h-4.5 w-4.5 text-primary-content/80" />
                                                        </div>
                                                    </div>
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
                                                        const tripStatus = normalizeTripStatus(trip.status);
                                                        const tIsActive = tripStatus === 'ACTIVE';
                                                        const tIsCompleted = tripStatus === 'COMPLETED';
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

                                    {/* Theme Preference */}
                                    {mounted && (
                                        <div className="form-control mt-2">
                                            <label className="label">
                                                <span className="label-text font-semibold">Appearance</span>
                                            </label>
                                            <p className="text-xs text-base-content/50 mb-3">Choose your preferred theme. This applies across the entire app.</p>
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 max-w-4xl">
                                                {THEME_OPTIONS.map((opt) => {
                                                    const Icon = opt.icon;
                                                    const isActive = profile.themePreference === opt.id;
                                                    return (
                                                        <button
                                                            type="button"
                                                            key={opt.id}
                                                            onClick={() => {
                                                                void handleThemePreferenceChange(opt.id as ThemePreference);
                                                            }}
                                                            disabled={isThemeSaving}
                                                            className={`group relative flex flex-col items-center gap-3 rounded-2xl border-2 p-4 transition-all duration-200 ${
                                                                isActive
                                                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                                                                    : 'border-base-300/60 hover:border-base-300 hover:bg-base-200/40'
                                                            } ${isThemeSaving ? 'cursor-wait opacity-80' : ''}`}
                                                        >
                                                            {/* Mini preview */}
                                                            <div
                                                                className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-base-300/40 shadow-sm"
                                                                style={{ backgroundColor: opt.preview.bg }}
                                                            >
                                                                <div className="h-2.5 w-full" style={{ backgroundColor: opt.preview.accent }} />
                                                                <div className="p-2 space-y-1.5">
                                                                    <div className="h-1.5 w-3/4 rounded-full" style={{ backgroundColor: opt.preview.text, opacity: 0.6 }} />
                                                                    <div className="h-1.5 w-1/2 rounded-full" style={{ backgroundColor: opt.preview.text, opacity: 0.3 }} />
                                                                    <div className="flex gap-1 mt-1">
                                                                        <div className="h-3 w-6 rounded" style={{ backgroundColor: opt.preview.card, border: `1px solid ${opt.preview.text}22` }} />
                                                                        <div className="h-3 w-6 rounded" style={{ backgroundColor: opt.preview.card, border: `1px solid ${opt.preview.text}22` }} />
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-base-content/50'}`} />
                                                                <span className={`text-sm font-semibold ${isActive ? 'text-primary' : 'text-base-content/70'}`}>
                                                                    {opt.label}
                                                                </span>
                                                            </div>

                                                            <p className="text-center text-xs text-base-content/50">{opt.description}</p>

                                                            {isThemeSaving && isActive && (
                                                                <div className="badge badge-primary badge-sm mt-1">Saving</div>
                                                            )}

                                                            {isActive && (
                                                                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                </div>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {message && (
                                        <div className="alert alert-success mt-6 py-2 text-sm rounded-lg">
                                            <Save className="w-4 h-4" />
                                            <span>{message}</span>
                                        </div>
                                    )}

                                    <div className="card-actions justify-end mt-8 pt-4 border-t border-base-200">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('trips')}
                                            className="btn border-base-300 bg-base-200 text-base-content hover:bg-base-300"
                                        >
                                            Cancel
                                        </button>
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
        <MobilePoweredBy />
        </main>
    );
}
