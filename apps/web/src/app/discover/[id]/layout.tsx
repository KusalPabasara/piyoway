import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover — Galle Experience | Piyoway",
  description:
    "In-depth guide to experiences, culture, cuisine and events in Galle, Sri Lanka.",
  openGraph: {
    title: "Discover Galle | Piyoway",
    description: "In-depth guide to experiences, culture, cuisine and events in Galle.",
  },
};

export default function DiscoverDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
