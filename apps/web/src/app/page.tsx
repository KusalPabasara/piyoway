import { headers } from 'next/headers';
import { parse } from 'next-useragent';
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
