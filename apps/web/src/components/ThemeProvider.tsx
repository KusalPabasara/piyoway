"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const themeValueMap = {
    sltour: "sltour",
    "sltour-dark": "sltour-dark",
    light: "sltour",
    dark: "sltour-dark",
    system: "sltour", // resolved at runtime by next-themes based on OS preference
    ...(props.value ?? {}),
  };

  return (
    <NextThemesProvider
      {...props}
      themes={props.themes ?? ["sltour", "sltour-dark", "light", "dark"]}
      value={themeValueMap}
    >
      {children}
    </NextThemesProvider>
  );
}