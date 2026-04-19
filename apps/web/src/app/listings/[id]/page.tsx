import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Bus,
  Clock,
  DollarSign,
  Globe,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  UserRound,
} from "lucide-react";
import { getApiBaseUrl } from "../../../lib/api-client";
import { Header, Footer, FooterLegalBar, Chatbot } from "../../../components/layout/Navigation";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";

type ListingDetail = {
  id: string;
  type: "HOTEL" | "GUIDE" | "RENTAL";
  name: string;
  image: string | null;
  languages: string[];
  specialization: string | null;
  specializationAreas: string[];
  workingAreas: string[];
  islandWide: boolean;
  experience: string | null;
  experienceStartYear: number | null;
  rating: number | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  contactPreference: string | null;
  contact: string | null;
  bio: string | null;
  pricingAmount: number | null;
  pricingCurrency: string | null;
  pricingUnit: string | null;
  pricingRange: string | null;
  description: string;
  region: {
    slug: string;
    name: string;
  };
};

async function fetchListing(id: string): Promise<ListingDetail> {
  const response = await fetch(`${getApiBaseUrl()}/listings/${id}`, {
    cache: "no-store"
  });

  const payload = await response.json();
  if (!response.ok || !payload.success) {
    throw new Error(payload?.error?.message || "Failed to load listing detail");
  }

  return payload.data as ListingDetail;
}

const TYPE_LABEL: Record<ListingDetail["type"], string> = {
  GUIDE: "Guide",
  HOTEL: "Hotel",
  RENTAL: "Transport",
};

const TYPE_HERO: Record<ListingDetail["type"], string> = {
  GUIDE: "/images/experiences/stilt_fishing.webp",
  HOTEL: "/images/experiences/tea_trails.webp",
  RENTAL: "/images/experiences/train.webp",
};

const TYPE_ICON: Record<ListingDetail["type"], React.ReactNode> = {
  GUIDE: <UserRound className="h-4 w-4" />,
  HOTEL: <Building2 className="h-4 w-4" />,
  RENTAL: <Bus className="h-4 w-4" />,
};

const cleanPhone = (value?: string | null) => String(value || "").replace(/[^+\d]/g, "");

const formatPrice = (listing: ListingDetail) => {
  if (typeof listing.pricingAmount === "number" && listing.pricingAmount > 0) {
    const currency = listing.pricingCurrency || "USD";
    const unit = listing.pricingUnit || "service";
    return `${currency} ${listing.pricingAmount} / ${unit}`;
  }
  return listing.pricingRange || "Price on request";
};

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  try {
    const listing = await fetchListing(params.id);
    const typeLabel = TYPE_LABEL[listing.type] || "Listing";
    const description = (listing.description || "Listing detail on Piyoway").slice(0, 155);
    return {
      title: listing.name,
      description,
      alternates: { canonical: `https://piyoway.com/listings/${params.id}` },
      openGraph: {
        url: `https://piyoway.com/listings/${params.id}`,
        title: `${listing.name} — ${typeLabel} in ${listing.region.name} | Piyoway`,
        description,
      },
    };
  } catch {
    return { title: "Listing | Piyoway" };
  }
}

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const listing = await fetchListing(params.id);
  const heroImage = listing.image || TYPE_HERO[listing.type] || "/images/experiences/leopard_safari.webp";
  const heroImageClass =
    listing.type === "GUIDE"
      ? "h-full w-full object-contain object-center md:object-right"
      : "h-full w-full object-cover";
  const priceLabel = formatPrice(listing);
  const primaryPhone = cleanPhone(listing.whatsapp || listing.phone || listing.contact);
  const whatsappLink = primaryPhone ? `https://wa.me/${primaryPhone.replace(/^\+/, "")}` : null;
  const callLink = primaryPhone ? `tel:${primaryPhone}` : null;
  const mailLink = listing.email ? `mailto:${listing.email}` : null;

  return (
    <div className="min-h-screen bg-base-100 font-sans text-base-content">
      <Header hideThemeToggle hideMobileMenu />

      <section className="relative h-[50vh] md:h-[68vh] overflow-hidden">
        <ImageWithFallback src={heroImage} alt={listing.name} className={heroImageClass} sizes="100vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

        <div className="absolute top-20 md:top-24 left-0 right-0 max-w-6xl mx-auto px-4 md:px-8 z-10">
          <Link
            href="/YourServices"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/40 bg-black/45 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xl shadow-md hover:bg-black/60 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Your Services
          </Link>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 max-w-6xl mx-auto px-4 md:px-8 pb-8 text-white">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-secondary/85 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-3">
            {TYPE_ICON[listing.type]}
            {TYPE_LABEL[listing.type] || "Service"}
          </p>
          <h1 className="text-3xl md:text-5xl font-bold font-display leading-tight mb-2">{listing.name}</h1>
          <p className="text-white/85 text-sm md:text-lg max-w-3xl">{listing.description}</p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-6">
        <section className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft">
          <div className="flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1.5 text-sm font-semibold text-base-content/80">
              <MapPin className="h-4 w-4 text-primary" />
              {listing.region.name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">
              <DollarSign className="h-4 w-4" />
              {priceLabel}
            </span>
            {typeof listing.rating === "number" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1.5 text-sm font-semibold text-base-content/80">
                <Star className="h-4 w-4 text-secondary fill-secondary" />
                {listing.rating.toFixed(1)}
              </span>
            )}
            {listing.islandWide && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1.5 text-sm font-semibold text-base-content/80">
                <Globe className="h-4 w-4 text-primary" />
                Island-wide service
              </span>
            )}
            {listing.experience && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200 px-3 py-1.5 text-sm font-semibold text-base-content/80">
                <Clock className="h-4 w-4 text-primary" />
                {listing.experience}
              </span>
            )}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="rounded-3xl border border-base-300/60 bg-base-100 p-6 md:p-8 shadow-soft space-y-6">
            <div>
              <h2 className="text-xl font-bold font-display text-base-content/90 mb-2">About This Service</h2>
              <p className="text-base-content/75 leading-relaxed whitespace-pre-line">{listing.description}</p>
            </div>

            {listing.bio && (
              <div>
                <h3 className="text-lg font-bold text-base-content/90 mb-2">Provider Bio</h3>
                <p className="text-base-content/75 leading-relaxed whitespace-pre-line">{listing.bio}</p>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {listing.specialization && (
                <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-1">Specialization</p>
                  <p className="text-sm font-semibold text-base-content/80">{listing.specialization}</p>
                </div>
              )}
              {listing.contactPreference && (
                <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-1">Preferred Contact</p>
                  <p className="text-sm font-semibold text-base-content/80">{listing.contactPreference}</p>
                </div>
              )}
              {listing.specializationAreas?.length > 0 && (
                <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4 md:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-2">Specialization Areas</p>
                  <div className="flex flex-wrap gap-2">
                    {listing.specializationAreas.map((area) => (
                      <span key={area} className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {listing.workingAreas?.length > 0 && (
                <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4 md:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-2">Working Areas</p>
                  <div className="flex flex-wrap gap-2">
                    {listing.workingAreas.map((area) => (
                      <span key={area} className="rounded-full border border-base-300 bg-base-100 px-2.5 py-1 text-xs font-semibold text-base-content/80">
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {listing.languages?.length > 0 && (
                <div className="rounded-2xl border border-base-300/60 bg-base-200/40 p-4 md:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-base-content/45 mb-2">Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {listing.languages.map((language) => (
                      <span key={language} className="rounded-full border border-base-300 bg-base-100 px-2.5 py-1 text-xs font-semibold text-base-content/80">
                        {language}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>

          <aside className="rounded-3xl border border-base-300/60 bg-base-100 p-6 shadow-soft h-fit space-y-4">
            <h3 className="text-lg font-bold font-display text-base-content/90">Contact & Booking</h3>

            <div className="space-y-2 text-sm text-base-content/75">
              <p className="flex items-center gap-2"><Landmark className="h-4 w-4 text-primary/80" /> {TYPE_LABEL[listing.type]} in {listing.region.name}</p>
              <p className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary/80" /> {priceLabel}</p>
              {listing.contact && <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary/80" /> {listing.contact}</p>}
            </div>

            <div className="space-y-2">
              {whatsappLink && (
                <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-content hover:opacity-90 transition-opacity">
                  <MessageCircle className="h-4 w-4" />
                  Contact on WhatsApp
                </a>
              )}
              {callLink && (
                <a href={callLink} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-200/70 px-4 py-2.5 text-sm font-semibold text-base-content hover:bg-base-300/70 transition-colors">
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
              )}
              {mailLink && (
                <a href={mailLink} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-200/70 px-4 py-2.5 text-sm font-semibold text-base-content hover:bg-base-300/70 transition-colors">
                  <Mail className="h-4 w-4" />
                  Send Email
                </a>
              )}
            </div>

            <Link href="/YourServices" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-200/70 px-4 py-2.5 text-sm font-semibold text-base-content hover:bg-base-300/70 transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Services
            </Link>
          </aside>
        </section>
      </main>

      <div className="md:hidden"><FooterLegalBar /></div>
      <div className="hidden md:block"><Footer /></div>
      <Chatbot currentPage="guides" />
    </div>
  );
}
