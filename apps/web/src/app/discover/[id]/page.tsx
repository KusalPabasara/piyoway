"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  AlertTriangle, ArrowLeft, Bus, Calendar, Car, ChevronRight,
  Clock, DollarSign, Flame, Info, Landmark, MapPin, Navigation,
  Share2, ShoppingBag, Sparkles, Star, Train, Utensils, Map,
} from "lucide-react";
import { Header, Footer, Chatbot } from "../../../components/layout/Navigation";
import { MobilePoweredBy } from "../../../components/mobile/MobilePoweredBy";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { DiscoverContentItem, getAdminDiscoverItemBySlug, getDiscoverItem, getDiscoverItems } from "../../../services/discover.service";
import { useAuth } from "../../../context/AuthContext";
import { AdminDiscoverActions } from "../../../components/admin/AdminDiscoverActions";
import { AdminDiscoverQuickActions } from "../../../components/admin/AdminDiscoverQuickActions";

const DetailMap = dynamic(() => import("./DetailMap"), { ssr: false });

const CATEGORY_LABEL: Record<string, string> = {
  experience: "Experiences",
  culture: "Culture & Heritage",
  cuisine: "Cuisine",
  event: "Events & Festivals",
};

const CATEGORY_ICON: Record<string, React.ReactNode> = {
  experience: <Sparkles className="w-4 h-4" />,
  culture: <Landmark className="w-4 h-4" />,
  cuisine: <Utensils className="w-4 h-4" />,
  event: <Calendar className="w-4 h-4" />,
};

const normalizeSlug = (value: string) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function DiscoverDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const slug = params?.id;
  const { user } = useAuth();

  const [item, setItem] = useState<DiscoverContentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPERADMIN";

  const loadItem = async (currentSlug: string) => {
    const data = isAdmin ? await getAdminDiscoverItemBySlug(currentSlug) : await getDiscoverItem(currentSlug);
    setItem(data);
  };

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const data = isAdmin ? await getAdminDiscoverItemBySlug(slug) : await getDiscoverItem(slug);
        if (active) setItem(data);
      } catch {
        try {
          const list = await getDiscoverItems();
          const target = decodeURIComponent(String(slug));
          const normalizedTarget = normalizeSlug(target);
          const matched = (list.items || []).find((entry: DiscoverContentItem) => {
            const entrySlug = entry.slug || normalizeSlug(entry.title || entry.id);
            return (
              entrySlug === target ||
              normalizeSlug(entrySlug) === normalizedTarget ||
              normalizeSlug(entry.id) === normalizedTarget ||
              normalizeSlug(entry.title) === normalizedTarget
            );
          });
          if (active) setItem(matched || null);
        } catch {
          if (active) setItem(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, [isAdmin, slug]);

  // ── Derived values ───────────────────────────────────────────────────

  const categoryLabel = useMemo(() => {
    if (!item) return "Discover";
    return CATEGORY_LABEL[item.category] || item.category;
  }, [item]);

  const recommendations = item?.recommendations || item?.stayRecommendations || [];
  const nearbyPlaces = item?.nearbyPlaces || item?.importantPlaces || [];
  const isCuisine = item?.category === "cuisine";
  const isEvent = item?.category === "event";
  const isCulture = item?.category === "culture";
  const isExperience = item?.category === "experience";

  const recommendationTitle = isCuisine
    ? "Where to Try It"
    : isExperience
      ? "Where to Stay"
      : "Related Places";

  const aboutTitle = isEvent
    ? "About this Festival"
    : isCuisine
      ? "About this Dish"
      : isCulture
        ? "About this Heritage Experience"
        : "About this Experience";

  const transportLabels: Record<string, { label: string; icon: typeof Car }> = {
    PICKME: { label: "PickMe", icon: Car },
    UBER: { label: "Uber", icon: Car },
    LOCAL_BUS: { label: "Local Bus", icon: Bus },
    TRAIN: { label: "Train", icon: Train },
  };

  const nearbyIcons: Record<string, React.ReactNode> = {
    landmark: <Landmark className="w-4 h-4 text-primary" />,
    religious: <Sparkles className="w-4 h-4 text-secondary" />,
    service: <Navigation className="w-4 h-4 text-accent" />,
    market: <ShoppingBag className="w-4 h-4 text-secondary" />,
  };

  // ── Map markers ──────────────────────────────────────────────────────

  const allMapMarkers = useMemo(() => {
    if (!item) return [];
    const markers: { lat: number; lng: number; name: string }[] = [];

    // Main location
    if (item.coordinates?.lat && item.coordinates?.lng) {
      markers.push({ lat: item.coordinates.lat, lng: item.coordinates.lng, name: item.title });
    }

    // Recommendation locations
    recommendations.forEach((rec) => {
      if (rec.lat && rec.lng) {
        markers.push({ lat: rec.lat, lng: rec.lng, name: rec.name });
      }
    });

    // Nearby places
    nearbyPlaces.forEach((place) => {
      if (place.lat && place.lng) {
        markers.push({ lat: place.lat, lng: place.lng, name: place.name });
      }
    });

    return markers;
  }, [item, recommendations, nearbyPlaces]);

  // ── Share handler ────────────────────────────────────────────────────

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

  // ── Category-specific visibility helpers ─────────────────────────────

  const showTransport = !isCuisine;
  const showSpiceLevel = isCuisine && item?.spiceLevel;
  const showEventDate = isEvent && (item?.date || item?.month);
  const showDuration = !!item?.duration;
  const showBestTime = !!item?.bestTime;
  const showSafety = !!(item?.safety || item?.warnings?.length);

  // Long description truncation
  const longDesc = item?.longDescription || "";
  const isLongText = longDesc.length > 400;
  const displayDescription = isLongText && !showFullDescription
    ? longDesc.slice(0, 400) + "..."
    : longDesc;

  // ── Loading / Not Found states ───────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-base-100 font-sans text-base-content">
        <Header hideThemeToggle hideMobileMenu />
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
        <div className="hidden md:block"><Footer /></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-base-100 font-sans text-base-content">
        <Header hideThemeToggle hideMobileMenu />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <h1 className="text-2xl font-bold font-display">Not Found</h1>
          <p className="text-sm text-base-content/60">This discover content could not be found.</p>
          <button onClick={() => router.push("/discover")} className="btn btn-primary btn-sm rounded-full">
            Back to Discover
          </button>
        </div>
        <div className="hidden md:block"><Footer /></div>
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-base-100 font-sans text-base-content">
      <Header hideThemeToggle hideMobileMenu />

      {/* ── Hero Section ──────────────────────────────────────────────── */}
      <section className="relative h-[55vh] md:h-[75vh] overflow-hidden">
        <ImageWithFallback src={item.image} alt={item.title} className="w-full h-full object-cover" sizes="100vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

        {/* Top bar */}
        <div className="absolute top-20 md:top-24 left-0 right-0 max-w-7xl mx-auto px-4 md:px-8 z-10 flex items-center justify-between">
          <button
            onClick={() => router.push("/discover")}
            className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-xs md:text-sm font-semibold hover:bg-white/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-2 ml-auto">
            {isAdmin && item?.id ? (
              <AdminDiscoverActions itemId={item.id} itemTitle={item.title} variant="detail" onRefresh={() => window.location.reload()} />
            ) : null}
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-xs md:text-sm font-semibold hover:bg-white/20 transition-all"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>

        {/* Hero text */}
        <div className="absolute bottom-0 left-0 right-0 z-10 max-w-7xl mx-auto px-4 md:px-8 pb-8 text-white">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-white/60 text-xs mb-3">
            <button onClick={() => router.push("/discover")} className="hover:text-white/90 transition-colors">Discover</button>
            <ChevronRight className="w-3 h-3" />
            <button onClick={() => router.push(`/discover?category=${item.category}`)} className="hover:text-white/90 transition-colors">{categoryLabel}</button>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white/80 truncate max-w-[200px]">{item.title}</span>
          </div>
          <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/85 text-white mb-3">
            {CATEGORY_ICON[item.category]}
            {categoryLabel}
          </p>
          <h1 className="text-3xl md:text-5xl font-bold font-display leading-tight mb-2">{item.title}</h1>
          {item.subtitle && <p className="text-white/85 text-sm md:text-lg max-w-3xl">{item.subtitle}</p>}
        </div>
      </section>

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className={isAdmin ? "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 lg:items-start" : ""}>
          <div className="space-y-6">

            {/* ── Quick Info Chips ─────────────────────────────────────── */}
            <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
              <div className="flex flex-wrap gap-2.5 mb-6">
                {item.location && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                    <MapPin className="w-4 h-4 text-primary" />
                    {item.location}
                  </span>
                )}
                {showDuration && (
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
                {showBestTime && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200 text-sm font-semibold text-base-content/80">
                    <Calendar className="w-4 h-4 text-primary" />
                    Best time: {item.bestTime}
                  </span>
                )}
                {showSpiceLevel && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-sm font-semibold text-orange-700">
                    <Flame className="w-4 h-4" />
                    {item.spiceLevel}
                  </span>
                )}
                {showEventDate && item.date && (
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

              {/* Season / District info cards - only show relevant ones */}
              {(item.month || item.district) && (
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
                </div>
              )}

              {/* ── About Section ────────────────────────────────────── */}
              <div className="space-y-3 mb-6">
                <h2 className="text-xl font-bold font-display text-base-content/90">{aboutTitle}</h2>
                <p className="text-base font-medium leading-relaxed text-base-content/85">{item.shortDescription}</p>
                {item.longDescription && item.longDescription !== item.shortDescription ? (
                  <div>
                    <p className="text-base-content/75 leading-relaxed whitespace-pre-line">{displayDescription}</p>
                    {isLongText && (
                      <button
                        onClick={() => setShowFullDescription(!showFullDescription)}
                        className="mt-2 text-primary text-sm font-semibold hover:underline"
                      >
                        {showFullDescription ? "Show less" : "Read more"}
                      </button>
                    )}
                  </div>
                ) : null}
              </div>

              {/* ── Highlights ────────────────────────────────────────── */}
              {item.highlights?.length ? (
                <div className="mb-6">
                  <h2 className="font-bold text-lg mb-3">Highlights</h2>
                  <div className="grid gap-2 md:grid-cols-2">
                    {item.highlights.map((h, i) => (
                      <div key={`${h}-${i}`} className="flex items-start gap-2.5 rounded-xl border border-base-300/40 bg-base-200/30 p-3">
                        <div className="mt-0.5 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Sparkles className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-sm text-base-content/80">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* ── Tips ──────────────────────────────────────────────── */}
              {item.tips?.length ? (
                <div className="mb-6">
                  <h2 className="font-bold text-lg mb-3">
                    {isCuisine ? "Food Tips" : "Travel Tips"}
                  </h2>
                  <div className="space-y-2">
                    {item.tips.map((t, i) => (
                      <div key={`${t}-${i}`} className="flex items-start gap-2.5 p-3 rounded-xl bg-info/5 border border-info/10">
                        <Info className="w-4 h-4 text-info mt-0.5 shrink-0" />
                        <span className="text-sm text-base-content/75">{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>

            {/* ── Safety & Warnings Section ────────────────────────────── */}
            {showSafety && (
              <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
                <h2 className="flex items-center gap-2 text-lg font-bold text-base-content/90 mb-4">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  Safety & Warnings
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {item.safety ? (
                    <div className="rounded-2xl border border-warning/15 bg-warning/5 p-5">
                      <h3 className="mb-2 text-sm font-bold text-base-content/80">Safety Information</h3>
                      <p className="text-sm leading-7 text-base-content/75">{item.safety}</p>
                    </div>
                  ) : null}
                  {item.warnings?.length ? (
                    <div className="rounded-2xl border border-warning/15 bg-warning/5 p-5">
                      <h3 className="mb-2 text-sm font-bold text-base-content/80">Warnings</h3>
                      <ul className="space-y-2 text-sm text-base-content/75">
                        {item.warnings.map((warning, index) => (
                          <li key={`${warning}-${index}`} className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                            <span>{warning}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            )}

            {/* ── Getting There / Transport Section (not for cuisine) ── */}
            {showTransport && (item.transportModes?.length || item.transportTips?.length || item.gettingThere) ? (
              <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
                <h2 className="flex items-center gap-2 text-lg font-bold text-base-content/90 mb-4">
                  <Navigation className="w-5 h-5 text-primary" />
                  Getting There
                </h2>

                {item.gettingThere ? (
                  <p className="text-sm leading-7 text-base-content/75 mb-4">{item.gettingThere}</p>
                ) : null}

                {item.transportModes?.length ? (
                  <div className="mb-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-2">Available Transport</p>
                    <div className="flex flex-wrap gap-2">
                      {item.transportModes.map((mode) => {
                        const transport = transportLabels[mode];
                        if (!transport) return null;
                        const Icon = transport.icon;
                        return (
                          <span key={mode} className="inline-flex items-center gap-2 rounded-xl border border-base-300/60 bg-base-200/40 px-3 py-2 text-sm font-semibold text-base-content/75">
                            <Icon className="w-4 h-4 text-primary" />
                            {transport.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {item.transportTips?.length ? (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-1">Transport Tips</p>
                    {item.transportTips.map((tip, index) => (
                      <div key={`${tip}-${index}`} className="flex items-start gap-2 text-sm text-base-content/75">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {/* ── Recommendations Section ──────────────────────────────── */}
            {recommendations.length ? (
              <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
                <h2 className="flex items-center gap-2 text-lg font-bold text-base-content/90 mb-4">
                  {isCuisine ? <Utensils className="w-5 h-5 text-secondary" /> : <MapPin className="w-5 h-5 text-primary" />}
                  {recommendationTitle}
                </h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {recommendations.map((recommendation, index) => (
                    <div key={`${recommendation.name}-${index}`} className="rounded-2xl border border-base-300/60 bg-base-200/30 p-5 hover:shadow-md transition-shadow">
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <h4 className="font-bold text-base text-base-content/90">{recommendation.name}</h4>
                        {recommendation.priceLevel ? (
                          <span className="text-xs font-bold uppercase text-primary bg-primary/10 px-2 py-0.5 rounded-full">{recommendation.priceLevel}</span>
                        ) : null}
                      </div>
                      <div className="mb-2 flex flex-wrap gap-2 text-xs font-semibold text-base-content/55">
                        <span className="rounded-full bg-base-100 px-2.5 py-1">{recommendation.type.replace(/_/g, " ")}</span>
                        {recommendation.distance ? <span className="rounded-full bg-base-100 px-2.5 py-1">{recommendation.distance}</span> : null}
                      </div>
                      {recommendation.location || recommendation.district ? (
                        <p className="mb-2 text-sm text-base-content/65 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {[recommendation.location, recommendation.district].filter(Boolean).join(", ")}
                        </p>
                      ) : null}
                      {recommendation.notes ? (
                        <p className="text-sm leading-6 text-base-content/75">{recommendation.notes}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* ── Nearby Places Section ────────────────────────────────── */}
            {nearbyPlaces.length ? (
              <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
                <h2 className="flex items-center gap-2 text-lg font-bold text-base-content/90 mb-4">
                  <MapPin className="w-5 h-5 text-primary" />
                  Important Places Nearby
                </h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {nearbyPlaces.map((place, index) => (
                    <div key={`${place.name}-${index}`} className="flex gap-3 rounded-2xl border border-base-300/60 bg-base-200/30 p-5 hover:shadow-md transition-shadow">
                      <div className="mt-0.5 rounded-xl bg-base-100 p-2.5 shrink-0">
                        {nearbyIcons[place.type] || <MapPin className="w-4 h-4 text-primary" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-base text-base-content/90">{place.name}</p>
                        <p className="mt-1 text-xs font-semibold uppercase text-base-content/45">{place.type}</p>
                        {place.distance ? <p className="mt-2 text-sm text-base-content/65">{place.distance}</p> : null}
                        {place.description ? <p className="mt-2 text-sm leading-6 text-base-content/75">{place.description}</p> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* ── Map Section ─────────────────────────────────────────── */}
            {allMapMarkers.length > 0 && (
              <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
                <h2 className="flex items-center gap-2 text-lg font-bold text-base-content/90 mb-4">
                  <Map className="w-5 h-5 text-primary" />
                  Location
                </h2>
                <div className="rounded-2xl overflow-hidden border border-base-300/40">
                  <DetailMap markers={allMapMarkers} />
                </div>
                {item.coordinates?.lat && item.coordinates?.lng && (
                  <div className="mt-3 flex justify-end">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${item.coordinates.lat},${item.coordinates.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
                    >
                      <Navigation className="w-4 h-4" />
                      Open in Google Maps
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* ── Tags ────────────────────────────────────────────────── */}
            {item.tags?.length ? (
              <div className="flex flex-wrap gap-2 pt-2">
                {item.tags.map((tag) => (
                  <span key={tag} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* ── Right Sidebar (Admin) ─────────────────────────────────── */}
          {isAdmin && item?.id ? (
            <div className="space-y-6 lg:sticky lg:top-28 lg:self-start mt-6 lg:mt-0">
              <AdminDiscoverQuickActions
                itemId={item.id}
                itemTitle={item.title}
                status={item.status}
                onRefresh={async () => {
                  if (!slug) return;
                  setLoading(true);
                  try {
                    await loadItem(slug);
                  } finally {
                    setLoading(false);
                  }
                }}
              />
            </div>
          ) : null}
        </div>
      </main>

      <MobilePoweredBy />
      <div className="hidden md:block"><Footer /></div>
      <Chatbot currentPage="discover" />
    </div>
  );
}
