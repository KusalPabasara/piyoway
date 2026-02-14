export default function HomePage() {
  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-4xl font-bold">Piyoway Tourist Guide</h1>
        <p className="mt-3 text-lg text-base-content/80">
          Galle MVP scaffold is ready. Next steps: auth, content browsing, itinerary generation.
        </p>
        <div className="mt-8 flex gap-3">
          <button className="btn btn-primary">Start MVP</button>
          <button className="btn btn-secondary">View Docs</button>
        </div>
      </section>
    </main>
  );
}
