import type { Metadata } from "next";
import "./globals.css";

const BASE_URL = "https://piyoway.com";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Piyoway — Sri Lanka Travel Guide & AI Itinerary Planner",
    template: "%s | Piyoway",
  },
  description:
    "Your AI-powered travel guide for Sri Lanka. Plan itineraries, find local guides, hotels & restaurants in Galle, Colombo, Kandy, Ella and Sigiriya. Sri Lanka visa info, transport, beaches & more.",
  keywords: [
    // Core brand & Galle
    "Piyoway", "Galle", "Galle Fort", "things to do in Galle", "Galle travel guide",
    "beaches in Galle", "Unawatuna", "Mirissa", "Hikkaduwa",
    // General Sri Lanka travel
    "Sri Lanka", "Sri Lanka travel", "Sri Lanka tourism", "travel to Sri Lanka",
    "visit Sri Lanka", "Sri Lanka itinerary", "Sri Lanka holiday packages",
    "Sri Lanka travel guide", "Sri Lanka travel tips", "Sri Lanka backpacking guide",
    // Cities & destinations
    "Colombo", "Kandy", "Ella", "Sigiriya", "Sigiriya Rock Fortress travel",
    "things to do in Sigiriya",
    // Hotels & accommodation
    "Sri Lanka hotels", "best hotels in Sri Lanka", "luxury hotels Sri Lanka",
    "budget hotels Sri Lanka", "beach resorts Sri Lanka", "boutique hotels Sri Lanka",
    "Sigiriya hotels",
    // Guides & tours
    "Sri Lanka tour guide", "private guide Sri Lanka", "local guides Sri Lanka",
    "Sigiriya guide", "tourist guide", "cultural tours Sri Lanka",
    // AI planner
    "AI travel planner Sri Lanka", "AI travel guide Sri Lanka", "smart itinerary Sri Lanka",
    "personalized travel planner", "AI tourism Sri Lanka", "itinerary",
    // Transport
    "Sri Lanka transport guide", "car hire Sri Lanka", "tuk tuk rental Sri Lanka",
    "bike rental Sri Lanka", "train travel Sri Lanka", "Sri Lanka road trip",
    // Activities & food
    "Sri Lankan food guide", "best beaches in Sri Lanka", "wildlife safari Sri Lanka",
    "adventure travel Sri Lanka", "travel",
    // Visa
    "Sri Lanka Visa",
  ],
  authors: [{ name: "Piyoway", url: BASE_URL }],
  creator: "Piyoway",
  publisher: "Piyoway",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "Piyoway",
    title: "Piyoway — Sri Lanka Travel Guide & AI Itinerary Planner",
    description:
      "AI-powered travel guide for Sri Lanka. Plan itineraries, find guides, hotels & restaurants in Galle, Colombo, Kandy, Ella and Sigiriya.",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Piyoway — Sri Lanka Travel Guide & AI Itinerary Planner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Piyoway — Sri Lanka Travel Guide & AI Itinerary Planner",
    description:
      "AI-powered travel guide for Sri Lanka. Plan itineraries, find guides, hotels & restaurants in Galle, Colombo, Kandy, Ella and Sigiriya.",
    images: ["/images/og-default.jpg"],
    creator: "@piyoway",
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/images/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: BASE_URL,
  },
};

import { AuthProvider } from "../context/AuthContext";
import { ChatProvider } from "../context/ChatContext";
import { ThemeProvider } from "../components/ThemeProvider";
import { RouteAwareFeedbackButton } from "../components/common/RouteAwareFeedbackButton";
import { RenderStabilityMode } from "../components/common/RenderStabilityMode";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400,0,0&display=swap"
        />
      </head>
      <body className="bg-base-100 text-base-content">
        <RenderStabilityMode />
        <AuthProvider>
          <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem={true} disableTransitionOnChange>
            <ChatProvider>
              {children}
              <RouteAwareFeedbackButton />
            </ChatProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
