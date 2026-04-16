import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "POI — Explore Galle | Piyoway",
  description:
    "Detailed guide to points of interest in Galle, Sri Lanka — history, tips, opening times and nearby services.",
  openGraph: {
    title: "Explore Galle — Point of Interest | Piyoway",
    description: "Detailed guide to a point of interest in Galle, Sri Lanka.",
  },
};

export default function ExploreDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
