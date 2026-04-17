/**
 * Detects whether the current browser is a restricted in-app browser (IAB)
 * where Facebook OAuth is blocked (Facebook's own IAB, Instagram, LINE, etc.).
 *
 * Facebook explicitly prevents their OAuth flow from running inside their own
 * in-app browser since 2019. Users must open the site in Safari/Chrome instead.
 */
export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /FBAN|FBAV|FBIOS|FBDV|FB_IAB/.test(ua) || // Facebook
    /Instagram/.test(ua) ||                     // Instagram
    /\bLine\b/.test(ua) ||                      // LINE
    /\bSnapchat\b/.test(ua) ||                  // Snapchat
    /\bTwitter\b/.test(ua) ||                   // Twitter/X
    /\bLinkedIn\b/.test(ua) ||                  // LinkedIn
    (/\bwv\b/.test(ua) && /Android/.test(ua))   // Generic Android WebView
  );
}

/**
 * Returns true when the device is a mobile (phone-size screen).
 * Used to only show the IAB warning on mobile form factors.
 */
export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}
