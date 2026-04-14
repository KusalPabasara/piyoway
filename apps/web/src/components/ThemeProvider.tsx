"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes";
import { useTheme } from "next-themes";
import { useAuth } from "../context/AuthContext";
import { themePreferenceToNextTheme } from "../lib/theme-preference";

function UserThemeSync() {
  const { user, loading } = useAuth();
  const { setTheme } = useTheme();

  React.useEffect(() => {
    if (loading) return;
    setTheme(themePreferenceToNextTheme(user?.themePreference ?? null));
  }, [loading, setTheme, user?.themePreference]);

  return null;
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const themeValueMap = {
    sltour: "sltour",
    "sltour-dark": "sltour-dark",
    light: "sltour",
    dark: "sltour-dark",
    ...(props.value ?? {}),
  };

  return (
    <NextThemesProvider
      {...props}
      themes={props.themes ?? ["sltour", "sltour-dark", "light", "dark"]}
      value={themeValueMap}
    >
      <UserThemeSync />
      {children}
    </NextThemesProvider>
  );
}