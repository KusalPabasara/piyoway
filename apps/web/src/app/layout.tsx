import type { Metadata } from "next";
import "./globals.css";
import { Inter, Poppins, Montserrat, Playball } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const playball = Playball({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-playball",
  display: "swap",
});

const BASE_URL = "https://piyoway.com";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Piyoway — Discover Galle, Sri Lanka",
    template: "%s | Piyoway",
  },
  description:
    "Your smart tourist guide for Galle, Sri Lanka. Explore historic forts, beaches, food, events and plan the perfect itinerary in minutes.",
  keywords: [
    "Galle", "Sri Lanka", "tourist guide", "Galle Fort", "travel", "itinerary",
    "beaches", "things to do in Galle", "Piyoway",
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
    title: "Piyoway — Discover Galle, Sri Lanka",
    description:
      "Smart tourist guide for Galle, Sri Lanka. Explore POIs, beaches, food and build your perfect itinerary.",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Piyoway — Discover Galle, Sri Lanka",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Piyoway — Discover Galle, Sri Lanka",
    description:
      "Smart tourist guide for Galle, Sri Lanka. Explore POIs, beaches, food and build your perfect itinerary.",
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
    <html lang="en" suppressHydrationWarning
      className={`${inter.variable} ${poppins.variable} ${montserrat.variable} ${playball.variable}`}>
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
