'use client';
import { Header, Footer, Chatbot } from '../components/layout/Navigation';
import { LandingPage } from '../components/home/LandingPage';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-base-100 selection:bg-secondary/30 selection:text-primary font-sans">
      <Header />

      <main className="flex-1 relative">
        <LandingPage />
      </main>

      <Footer />
      <Chatbot currentPage="landing" />
    </div>
  );
}
