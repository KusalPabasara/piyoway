import Link from "next/link";
import { PageHeader } from "../../components/ui/PageHeader";
import { getApiBaseUrl } from "../../lib/api-client";

type PoiListItem = {
  id: string;
  title: string;
  shortDesc: string | null;
  bestTime: string | null;
  durationMin: number | null;
  warnings: string[];
  equipment: string[];
  category: {
    slug: string;
    name: string;
  };
};

type PoiListResponse = {
  region: {
    id: string;
    slug: string;
    name: string;
  };
  items: PoiListItem[];
  page: number;
  limit: number;
  total: number;
};

async function fetchPois(): Promise<PoiListResponse> {
  const response = await fetch(`${getApiBaseUrl()}/regions/galle/pois?page=1&limit=20`, {
    cache: "no-store"
  });

  const payload = await response.json();
  if (!response.ok || !payload.success) {
    throw new Error(payload?.error?.message || "Failed to load POIs");
  }

  return payload.data as PoiListResponse;
}

export default async function PoisPage() {
  const data = await fetchPois();

  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <PageHeader
          title="Galle POIs"
          subtitle={`Browse attractions, timings, and practical notes in ${data.region.name}.`}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((poi) => (
            <article key={poi.id} className="rounded-box border border-base-300 bg-base-200 p-4 shadow-sm">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">{poi.category.name}</p>
              <h2 className="text-lg font-semibold">{poi.title}</h2>
              <p className="mt-2 text-sm text-base-content/80">{poi.shortDesc || "No description yet."}</p>

              <div className="mt-4 space-y-1 text-xs text-base-content/75">
                <p>Best time: {poi.bestTime || "N/A"}</p>
                <p>Duration: {poi.durationMin ? `${poi.durationMin} min` : "N/A"}</p>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-base-content/70">Warnings: {poi.warnings.length}</span>
                <Link href={`/pois/${poi.id}`} className="btn btn-primary btn-sm">
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
