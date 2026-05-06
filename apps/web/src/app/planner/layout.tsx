import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Itinerary Planner — Sri Lanka & Galle",
  description:
    "Build a personalised AI-powered day-by-day itinerary for Sri Lanka. Tell us your travel style, budget and interests — we'll plan the perfect trip to Galle, Colombo, Kandy, Ella or Sigiriya.",
  alternates: { canonical: "https://piyoway.com/planner" },
  keywords: [
    "AI travel planner Sri Lanka", "smart itinerary Sri Lanka", "personalized travel planner",
    "AI tourism Sri Lanka", "Sri Lanka itinerary", "Galle itinerary",
    "Sri Lanka holiday packages", "AI travel guide Sri Lanka",
  ],
  openGraph: {
    url: "https://piyoway.com/planner",
    title: "AI Itinerary Planner — Sri Lanka & Galle | Piyoway",
    description: "Build a personalised AI-powered itinerary for Galle, Colombo, Kandy, Ella or Sigiriya.",
  },
};

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
