"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTripCartStore } from "../store/tripCartStore";
import { logger } from "../lib/logger";
import { authenticatedFetch, getApiBaseUrl } from "../lib/api-client";
import { normalizeThemePreference, type ThemePreference } from "../lib/theme-preference";

type User = {
    id: string;
    email: string;
    role: string;
    country?: string;
    name?: string | null;
    avatarUrl?: string | null;
    themePreference?: ThemePreference | null;
};

type AuthContextType = {
    user: User | null;
    loading: boolean;
    login: (accessToken: string, refreshToken: string, user: User) => void;
    updateUser: (updates: Partial<User>) => void;
    logout: () => void;
    isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check localStorage on mount
        const storedUser = localStorage.getItem("user");
        const token = localStorage.getItem("accessToken");

        if (storedUser && token) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                logger.error(error, { context: "Failed to parse user from localStorage" });
                localStorage.removeItem("user");
                localStorage.removeItem("accessToken");
            }
        }

        const syncUserFromServer = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await authenticatedFetch(`${getApiBaseUrl()}/users/me`, {
                    method: "GET",
                    cache: "no-store",
                });

                const result = await response.json();
                if (result.success && result.data) {
                    const data = result.data as {
                        id: string;
                        email: string;
                        role: string;
                        profile?: {
                            fullName?: string | null;
                            country?: string | null;
                            themePreference?: string | null;
                            profilePhotoUrl?: string | null;
                        } | null;
                        oauthAccounts?: { avatarUrl?: string | null }[];
                    };

                    const nextUser: User = {
                        id: data.id,
                        email: data.email,
                        role: data.role,
                        country: data.profile?.country || undefined,
                        name: data.profile?.fullName || null,
                        avatarUrl: data.profile?.profilePhotoUrl || data.oauthAccounts?.[0]?.avatarUrl || null,
                        themePreference: normalizeThemePreference(data.profile?.themePreference),
                    };

                    localStorage.setItem("user", JSON.stringify(nextUser));
                    setUser(nextUser);
                }
            } catch (error) {
                logger.error(error, { context: "Failed to sync user session from server" });
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            void syncUserFromServer();
            return;
        }

        setLoading(false);
    }, []);

    const login = (accessToken: string, refreshToken: string, userData: User) => {
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("user", JSON.stringify(userData));
        // Set cookie for middleware access if needed
        document.cookie = `role=${userData.role}; Path=/; Max-Age=86400; SameSite=Lax`;

        setUser(userData);
    };

    const updateUser = (updates: Partial<User>) => {
        setUser((prev) => {
            if (!prev) return prev;

            const nextUser = { ...prev, ...updates };
            localStorage.setItem("user", JSON.stringify(nextUser));
            return nextUser;
        });
    };

    const logout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        document.cookie = "role=; Path=/; Max-Age=0";
        setUser(null);
        useTripCartStore.getState().resetCart();
        router.push("/");
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, updateUser, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
