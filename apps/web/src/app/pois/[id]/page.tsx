import Link from "next/link";
import { notFound } from "next/navigation";
import { getApiBaseUrl } from "../../../lib/api-client";
import { PoiReviewsSection } from "../../../components/reviews/PoiReviewsSection";

type PoiDetail = {
  id: string;
  title: string;
  shortDesc: string | null;
  description: string;
  bestTime: string | null;
  durationMin: number | null;
  warnings: string[];
  equipment: string[];
  priceLevel: string;
  region: {
    slug: string;
    name: string;
  };
  category: {
    slug: string;
    name: string;
  };
};

async function fetchPoi(id: string): Promise<PoiDetail | null> {
  const response = await fetch(`${getApiBaseUrl()}/pois/${id}`, {
    cache: "no-store"
  });

  const payload = await response.json();
  if (response.status === 404 || payload?.error?.message === "POI not found") {
    return null;
  }

  if (!response.ok || !payload.success) {
    throw new Error(payload?.error?.message || "Failed to load POI details");
  }

  return payload.data as PoiDetail;
}

export default async function PoiDetailPage({ params }: { params: { id: string } }) {
  const poi = await fetchPoi(params.id);
  if (!poi) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <Link href="/pois" className="link link-primary text-sm">
          Back to POI list
        </Link>

        <header className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{poi.category.name}</p>
          <h1 className="mt-1 text-3xl font-bold">{poi.title}</h1>
          <p className="mt-2 text-base-content/80">{poi.shortDesc}</p>
        </header>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-box border border-base-300 bg-base-200 p-4">
            <h2 className="text-sm font-semibold">Visit planning</h2>
            <p className="mt-2 text-sm">Best time: {poi.bestTime || "N/A"}</p>
            <p className="mt-1 text-sm">Duration: {poi.durationMin ? `${poi.durationMin} min` : "N/A"}</p>
            <p className="mt-1 text-sm">Price level: {poi.priceLevel}</p>
          </div>

          <div className="rounded-box border border-base-300 bg-base-200 p-4">
            <h2 className="text-sm font-semibold">Equipment</h2>
            <ul className="mt-2 list-inside list-disc text-sm">
              {poi.equipment.length ? poi.equipment.map((item) => <li key={item}>{item}</li>) : <li>None listed</li>}
            </ul>
          </div>
        </div>

        <article className="mt-6 rounded-box border border-base-300 bg-base-200 p-4">
          <h2 className="text-sm font-semibold">Description</h2>
          <p className="mt-2 text-sm leading-6 text-base-content/85">{poi.description}</p>
        </article>

        <article className="mt-4 rounded-box border border-warning/40 bg-warning/10 p-4">
          <h2 className="text-sm font-semibold text-warning-content">Warnings</h2>
          <ul className="mt-2 list-inside list-disc text-sm text-base-content/90">
            {poi.warnings.length ? poi.warnings.map((warning) => <li key={warning}>{warning}</li>) : <li>No warnings listed</li>}
          </ul>
        </article>

        <PoiReviewsSection poiId={poi.id} />
      </section>
    </main>
  );
}
