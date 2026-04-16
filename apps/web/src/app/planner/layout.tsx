import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plan Your Galle Itinerary",
  description:
    "Build a personalised day-by-day itinerary for Galle, Sri Lanka. Tell us your travel style, budget and interests — we'll handle the rest.",
  alternates: { canonical: "https://piyoway.com/planner" },
  openGraph: {
    url: "https://piyoway.com/planner",
    title: "Plan Your Galle Itinerary | Piyoway",
    description: "Build a personalised day-by-day itinerary for Galle, Sri Lanka.",
  },
};

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
