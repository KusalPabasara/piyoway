import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover Galle — Experiences, Culture & Cuisine",
  description:
    "Discover the best experiences, cultural highlights, local cuisine and events in Galle, Sri Lanka. AI-powered recommendations tailored to you.",
  alternates: { canonical: "https://piyoway.com/discover" },
  openGraph: {
    url: "https://piyoway.com/discover",
    title: "Discover Galle — Experiences, Culture & Cuisine | Piyoway",
    description: "Discover the best experiences, cultural highlights and local cuisine in Galle.",
  },
};

export default function DiscoverLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
