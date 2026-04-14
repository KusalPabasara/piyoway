"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { normalizeThemePreference, themePreferenceToNextTheme } from "../lib/theme-preference";

export function ThemeToggle({ isTransparent }: { isTransparent?: boolean }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // useEffect only runs on the client, so now we can safely show the UI
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="p-2 rounded-xl text-transparent" aria-hidden="true">
        <Sun className="h-5 w-5" />
      </button>
    );
  }

  const activeTheme = resolvedTheme || theme;
  const isDark = normalizeThemePreference(activeTheme) === "DARK";

  return (
    <button
      onClick={() => setTheme(themePreferenceToNextTheme(isDark ? "LIGHT" : "DARK"))}
      className={`p-2 rounded-xl border transition-all duration-300 ${isTransparent
          ? "border-white/20 text-white hover:bg-white/10"
          : "border-base-300/60 bg-base-200/70 text-base-content/70 hover:text-primary hover:bg-base-300/80"
        }`}
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun className="h-5 w-5" />
      ) : (
        <Moon className="h-5 w-5" />
      )}
    </button>
  );
}