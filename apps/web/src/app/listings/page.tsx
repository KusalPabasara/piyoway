import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "../../components/ui/PageHeader";
import { getApiBaseUrl } from "../../lib/api-client";

export const metadata: Metadata = {
  title: "Hotels, Guides & Rentals in Galle",
  description:
    "Browse hotels, tour guides and vehicle rentals available in Galle, Sri Lanka. Find the right accommodation and services for your trip.",
  alternates: { canonical: "https://piyoway.com/listings" },
  openGraph: {
    url: "https://piyoway.com/listings",
    title: "Hotels, Guides & Rentals in Galle | Piyoway",
    description: "Browse hotels, tour guides and vehicle rentals in Galle, Sri Lanka.",
  },
};

type ListingItem = {
  id: string;
  type: "HOTEL" | "GUIDE" | "RENTAL";
  name: string;
  contact: string | null;
  pricingRange: string | null;
  description: string;
};

type ListingsResponse = {
  region: {
    slug: string;
    name: string;
  };
  items: ListingItem[];
  total: number;
};

async function fetchListings(): Promise<ListingsResponse> {
  const response = await fetch(`${getApiBaseUrl()}/regions/galle/listings?page=1&limit=20`, {
    cache: "no-store"
  });

  const payload = await response.json();
  if (!response.ok || !payload.success) {
    throw new Error(payload?.error?.message || "Failed to fetch listings");
  }

  return payload.data as ListingsResponse;
}

export default async function ListingsPage() {
  const data = await fetchListings();

  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <PageHeader title="Listings" subtitle={`Hotels, guides, and rentals in ${data.region.name}.`} />

        {data.items.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-300 p-6 text-sm text-base-content/70">
            No listings available yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((listing) => (
              <article key={listing.id} className="rounded-box border border-base-300 bg-base-200 p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">{listing.type}</p>
                <h2 className="mt-1 text-lg font-semibold">{listing.name}</h2>
                <p className="mt-2 text-sm text-base-content/80">{listing.description}</p>
                <p className="mt-2 text-xs text-base-content/70">Contact: {listing.contact || "N/A"}</p>
                <p className="mt-1 text-xs text-base-content/70">Pricing: {listing.pricingRange || "N/A"}</p>
                <div className="mt-4">
                  <Link href={`/listings/${listing.id}`} className="btn btn-primary btn-sm">
                    View details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
