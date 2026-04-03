"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, DollarSign, MapPin, Navigation, Share2, Star } from "lucide-react";
import { Header, Footer, Chatbot } from "../../../components/layout/Navigation";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { DiscoverContentItem, getDiscoverItem } from "../../../services/discover.service";
import { useAuth } from "../../../context/AuthContext";
import { AdminDiscoverActions } from "../../../components/admin/AdminDiscoverActions";

const CATEGORY_LABEL: Record<string, string> = {
  experience: "Experiences",
  culture: "Culture & Heritage",
  cuisine: "Cuisine",
  event: "Events & Festivals",
};

export default function DiscoverDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const slug = params?.id;
  const { user } = useAuth();

  const [item, setItem] = useState<DiscoverContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const data = await getDiscoverItem(slug);
        if (active) setItem(data);
      } catch {
        if (active) setItem(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const categoryLabel = useMemo(() => {
    if (!item) return "Discover";
    return CATEGORY_LABEL[item.category] || item.category;
  }, [item]);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPERADMIN";

  const handleShare = async () => {
    if (!item) return;
    const text = `${item.title}\n\n${item.shortDescription}\n\n${window.location.href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // User cancelled share dialog.
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-100 font-sans text-base-content">
        <Header />
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-base-100 font-sans text-base-content">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <h1 className="text-2xl font-bold font-display">Not Found</h1>
          <p className="text-sm text-base-content/60">This discover content could not be found.</p>
          <button onClick={() => router.push("/discover")} className="btn btn-primary btn-sm rounded-full">
            Back to Discover
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100 font-sans text-base-content">
      <Header />

      <section className="relative h-[50vh] md:h-[66vh] overflow-hidden">
        <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />

        <div className="absolute top-24 left-0 right-0 max-w-7xl mx-auto px-4 md:px-8 z-10 flex items-center justify-between">
          <button
            onClick={() => router.push("/discover")}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-2">
            {isAdmin && item?.id ? (
              <AdminDiscoverActions itemId={item.id} itemTitle={item.title} variant="detail" onRefresh={() => window.location.reload()} />
            ) : null}
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 max-w-7xl mx-auto px-4 md:px-8 pb-8 text-white">
          <p className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/85 text-white mb-3">
            {categoryLabel}
          </p>
          <h1 className="text-3xl md:text-5xl font-bold font-display leading-tight mb-2">{item.title}</h1>
          {item.subtitle && <p className="text-white/85 text-sm md:text-lg max-w-3xl">{item.subtitle}</p>}
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8">
        <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
          <div className="flex flex-wrap gap-2.5 mb-5">
            {item.location && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                <MapPin className="w-4 h-4 text-primary" />
                {item.location}
              </span>
            )}
            {item.duration && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                <Clock className="w-4 h-4 text-primary" />
                {item.duration}
              </span>
            )}
            {item.rating && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                <Star className="w-4 h-4 text-secondary fill-secondary" />
                {item.rating}
              </span>
            )}
            {item.bestTime && (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                Best time: {item.bestTime}
              </span>
            )}
            {item.date && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                <Calendar className="w-4 h-4 text-primary" />
                {item.date}
              </span>
            )}
            {item.price && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-sm font-semibold text-primary">
                <DollarSign className="w-4 h-4" />
                {item.price}
              </span>
            )}
            {item.region && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                <Navigation className="w-4 h-4 text-primary" />
                {item.region}
              </span>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2 mb-6">
            {item.month && (
              <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-1">Season</p>
                <p className="text-sm font-semibold text-base-content/80">{item.month}</p>
              </div>
            )}
            {item.district && (
              <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-1">District</p>
                <p className="text-sm font-semibold text-base-content/80">{item.district}</p>
              </div>
            )}
            {item.coordinates && (
              <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4 md:col-span-2">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-1">Coordinates</p>
                    <p className="text-sm font-semibold text-base-content/80">
                      {item.coordinates.lat.toFixed(4)}, {item.coordinates.lng.toFixed(4)}
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${item.coordinates.lat},${item.coordinates.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    Open in Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 mb-5">
            <p className="text-base font-medium leading-relaxed text-base-content/85">{item.shortDescription}</p>
            {item.longDescription && item.longDescription !== item.shortDescription ? (
              <p className="text-base-content/75 leading-relaxed">{item.longDescription}</p>
            ) : null}
          </div>

          {item.highlights?.length ? (
            <div className="mb-5">
              <h2 className="font-bold text-lg mb-2">Highlights</h2>
              <ul className="list-disc pl-5 space-y-1 text-base-content/75">
                {item.highlights.map((h, i) => (
                  <li key={`${h}-${i}`}>{h}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {item.tips?.length ? (
            <div className="mb-4">
              <h2 className="font-bold text-lg mb-2">Travel Tips</h2>
              <ul className="list-disc pl-5 space-y-1 text-base-content/75">
                {item.tips.map((t, i) => (
                  <li key={`${t}-${i}`}>{t}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {item.tags?.length ? (
            <div className="flex flex-wrap gap-2 pt-2">
              {item.tags.map((tag) => (
                <span key={tag} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                  #{tag}
                </span>
              ))}
            </div>
          ) : null}
        </section>
      </main>

      <Footer />
      <Chatbot currentPage="discover" />
    </div>
  );
}
