"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { CATEGORIES } from "../../data/MockData";
import { Save, User as UserIcon, MapPin, Compass, Heart } from "lucide-react";

type UserProfile = {
    fullName: string;
    country: string;
    travelStyle: string;
    interests: string[];
};

export default function ProfilePage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile>({
        fullName: "",
        country: "",
        travelStyle: "Solo",
        interests: [],
    });
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        } else if (user) {
            // Load profile from local storage if exists
            const savedProfile = localStorage.getItem(`profile_${user.id}`);
            if (savedProfile) {
                setProfile(JSON.parse(savedProfile));
            }
        }
    }, [user, loading, router]);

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

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));

        localStorage.setItem(`profile_${user.id}`, JSON.stringify(profile));
        setMessage("Profile updated successfully!");
        setIsSaving(false);

        // Clear message after 3 seconds
        setTimeout(() => setMessage(""), 3000);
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
            <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
                <PageHeader title="My Profile" subtitle="Manage your personal details and travel preferences." />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                    {/* Sidebar / User Info Card */}
                    <div className="lg:col-span-1">
                        <div className="card bg-base-200 shadow-sm border border-base-300">
                            <div className="card-body items-center text-center">
                                <div className="avatar placeholder mb-4">
                                    <div className="bg-primary text-primary-content rounded-full w-24 text-3xl font-bold">
                                        {user.email.charAt(0).toUpperCase()}
                                    </div>
                                </div>
                                <h2 className="card-title text-xl">{profile.fullName || "Traveler"}</h2>
                                <p className="text-sm text-base-content/70">{user.email}</p>
                                <div className="badge badge-secondary badge-outline mt-2">{user.role}</div>

                                <div className="divider my-4"></div>

                                <div className="w-full text-left space-y-3">
                                    <div className="flex items-center gap-3 text-sm">
                                        <MapPin className="w-4 h-4 text-primary" />
                                        <span>{profile.country || "Country not set"}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <Compass className="w-4 h-4 text-primary" />
                                        <span>{profile.travelStyle} Traveler</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <Heart className="w-4 h-4 text-primary" />
                                        <span>{profile.interests.length} Interests</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Edit Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSave} className="card bg-base-100 shadow-sm border border-base-300">
                            <div className="card-body">
                                <h3 className="card-title text-lg mb-4 flex items-center gap-2">
                                    <UserIcon className="w-5 h-5 text-primary" />
                                    Edit Profile
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text">Full Name</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="input input-bordered"
                                            placeholder="e.g. John Doe"
                                            value={profile.fullName}
                                            onChange={e => setProfile({ ...profile, fullName: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text">Country of Origin</span>
                                        </label>
                                        <select
                                            className="select select-bordered"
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

                                    <div className="form-control md:col-span-2">
                                        <label className="label">
                                            <span className="label-text">Travel Style</span>
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {["Solo", "Couple", "Family", "Group", "Backpacker", "Luxury"].map(style => (
                                                <button
                                                    type="button"
                                                    key={style}
                                                    onClick={() => setProfile({ ...profile, travelStyle: style })}
                                                    className={`btn btn-sm ${profile.travelStyle === style ? 'btn-primary' : 'btn-ghost border-base-300'}`}
                                                >
                                                    {style}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="form-control mt-4">
                                    <label className="label">
                                        <span className="label-text">Interests</span>
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {CATEGORIES.map(cat => (
                                            <button
                                                type="button"
                                                key={cat.id}
                                                onClick={() => toggleInterest(cat.id)}
                                                className={`btn btn-sm justify-start normal-case ${profile.interests.includes(cat.id)
                                                        ? 'btn-accent text-white'
                                                        : 'btn-ghost border-base-300'
                                                    }`}
                                            >
                                                {profile.interests.includes(cat.id) && "✓"} {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {message && (
                                    <div className="alert alert-success mt-4 py-2 text-sm">
                                        <Save className="w-4 h-4" />
                                        <span>{message}</span>
                                    </div>
                                )}

                                <div className="card-actions justify-end mt-6">
                                    <button type="submit" className="btn btn-primary" disabled={isSaving}>
                                        {isSaving ? <span className="loading loading-spinner loading-xs"></span> : <Save className="w-4 h-4" />}
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </main>
    );
}
