import type { Metadata } from "next";
import { headers } from 'next/headers';
import { parse } from 'next-useragent';

export const metadata: Metadata = {
  title: "Piyoway — Your Galle Travel Guide",
  description:
    "Discover the best places to visit in Galle, Sri Lanka. Explore beaches, the historic fort, local food, events and build a personalised itinerary.",
  alternates: { canonical: "https://piyoway.com" },
  openGraph: {
    url: "https://piyoway.com",
    title: "Piyoway — Your Galle Travel Guide",
    description: "Discover the best of Galle, Sri Lanka — beaches, heritage, food and more.",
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
