"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes";
import { useTheme } from "next-themes";

function SystemThemeSync() {
  const { setTheme } = useTheme();

  React.useEffect(() => {
    // Always track device preference instead of a persisted manual override.
    setTheme("system");
  }, [setTheme]);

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
      <SystemThemeSync />
      {children}
    </NextThemesProvider>
  );
}