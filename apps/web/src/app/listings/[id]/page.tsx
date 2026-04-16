import type { Metadata } from "next";
import Link from "next/link";
import { getApiBaseUrl } from "../../../lib/api-client";

type ListingDetail = {
  id: string;
  type: string;
  name: string;
  contact: string | null;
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

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  try {
    const listing = await fetchListing(params.id);
    const typeLabel = listing.type.charAt(0).toUpperCase() + listing.type.slice(1).toLowerCase();
    return {
      title: listing.name,
      description: listing.description.slice(0, 155),
      alternates: { canonical: `https://piyoway.com/listings/${params.id}` },
      openGraph: {
        url: `https://piyoway.com/listings/${params.id}`,
        title: `${listing.name} — ${typeLabel} in ${listing.region.name} | Piyoway`,
        description: listing.description.slice(0, 155),
      },
    };
  } catch {
    return { title: "Listing | Piyoway" };
  }
}

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const listing = await fetchListing(params.id);

  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <Link href="/listings" className="link link-primary text-sm">
          Back to listings
        </Link>

        <header className="mt-4 rounded-box border border-base-300 bg-base-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{listing.type}</p>
          <h1 className="mt-1 text-3xl font-bold">{listing.name}</h1>
          <p className="mt-2 text-sm text-base-content/80">{listing.description}</p>
        </header>

        <div className="mt-4 rounded-box border border-base-300 bg-base-200 p-4 text-sm">
          <p>Region: {listing.region.name}</p>
          <p className="mt-1">Contact: {listing.contact || "N/A"}</p>
          <p className="mt-1">Pricing range: {listing.pricingRange || "N/A"}</p>
        </div>
      </section>
    </main>
  );
}
