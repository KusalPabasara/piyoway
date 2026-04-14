export type ThemePreference = "SYSTEM" | "LIGHT" | "DARK";

export const DEFAULT_THEME_PREFERENCE: ThemePreference = "SYSTEM";

export const THEME_PREFERENCE_TO_NEXT_THEME: Record<ThemePreference, string> = {
  SYSTEM: "system",
  LIGHT: "light",
  DARK: "dark",
};

export function themePreferenceToNextTheme(themePreference?: ThemePreference | null) {
  return THEME_PREFERENCE_TO_NEXT_THEME[themePreference ?? DEFAULT_THEME_PREFERENCE];
}

export function normalizeThemePreference(theme?: string | null): ThemePreference {
  switch (theme) {
    case "LIGHT":
    case "light":
    case "sltour":
      return "LIGHT";
    case "DARK":
    case "dark":
    case "sltour-dark":
      return "DARK";
    case "SYSTEM":
    case "system":
    default:
      return DEFAULT_THEME_PREFERENCE;
  }
}
