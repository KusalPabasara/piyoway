import type { Metadata } from "next";
import { headers } from 'next/headers';
import { parse } from 'next-useragent';

export const metadata: Metadata = {
  title: "Piyoway — Sri Lanka Travel Guide & AI Itinerary Planner",
  description:
    "Your AI-powered travel guide for Sri Lanka. Explore Galle Fort, beaches, local food and plan a personalised itinerary in minutes. Find hotels, guides & visa info.",
  alternates: { canonical: "https://piyoway.com" },
  keywords: [
    "Sri Lanka travel guide", "AI travel planner Sri Lanka", "Galle travel guide",
    "Sri Lanka itinerary", "things to do in Sri Lanka", "Sri Lanka tourism",
    "visit Sri Lanka", "Galle Fort", "best beaches in Sri Lanka", "Sri Lanka Visa",
  ],
  openGraph: {
    url: "https://piyoway.com",
    title: "Piyoway — Sri Lanka Travel Guide & AI Itinerary Planner",
    description: "AI-powered travel guide for Sri Lanka. Explore Galle, find hotels, guides & plan your perfect itinerary.",
  },
};
import { Header, Chatbot } from '../components/layout/Navigation';
import { LandingPage } from '../components/home/LandingPage';
import { MobileLandingPage } from '../components/mobile/MobileLandingPage';

export default function Home() {
  const reqHeaders = headers();
  const userAgentStr = reqHeaders.get('user-agent') || '';
  const ua = parse(userAgentStr);

  if (ua.isMobile) {
    return <MobileLandingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-base-100 selection:bg-secondary/30 selection:text-primary font-sans">
      <Header />

      <main className="flex-1 relative">
        <LandingPage />
      </main>

      <Chatbot currentPage="landing" />
    </div>
  );
}
