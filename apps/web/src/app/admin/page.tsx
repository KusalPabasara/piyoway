import { PageHeader } from "../../components/ui/PageHeader";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-base-100 text-base-content">
      <section className="mx-auto max-w-5xl px-6 py-10">
        <PageHeader title="Admin Dashboard" subtitle="Protected route skeleton for content moderation." />
        <div className="rounded-box border border-base-300 bg-base-200 p-6">
          <p className="text-sm">
            Next steps: add auth integration, role-based server checks, and content CRUD pages.
          </p>
        </div>
      </section>
    </main>
  );
}
