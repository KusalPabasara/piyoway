'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  deleteAdminDiscoverItem,
  DiscoverCategory,
  DiscoverContentItem,
  DiscoverStatus,
  getAdminDiscoverItems,
  setAdminDiscoverItemStatus,
} from '../../../services/discover.service';
import { AdminDiscoverEditModal } from '../../../components/admin/AdminDiscoverEditModal';

type AdminDiscoverItem = DiscoverContentItem & { status: DiscoverStatus };

const CATEGORY_OPTIONS: Array<{ label: string; value: Uppercase<DiscoverCategory> }> = [
  { label: 'Experience', value: 'EXPERIENCE' },
  { label: 'Culture', value: 'CULTURE' },
  { label: 'Cuisine', value: 'CUISINE' },
  { label: 'Event', value: 'EVENT' },
];

export default function AdminDiscoverPage() {
  const [items, setItems] = useState<AdminDiscoverItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DiscoverStatus | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<Uppercase<DiscoverCategory> | ''>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminDiscoverItems(categoryFilter || undefined, statusFilter || undefined, appliedQuery || undefined);
      setItems(data.items || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load discover content');
    } finally {
      setLoading(false);
    }
  }, [appliedQuery, categoryFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this discover item?')) return;
    try {
      await deleteAdminDiscoverItem(id);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to delete discover item');
    }
  };

  const handleToggleStatus = async (item: AdminDiscoverItem) => {
    const nextStatus: DiscoverStatus = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await setAdminDiscoverItemStatus(item.id, nextStatus);
      await load();
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    }
  };

  const statusBadgeClass = (status: DiscoverStatus) => (
    status === 'PUBLISHED'
      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200/70'
      : 'bg-amber-100 text-amber-700 border border-amber-200/70'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-base-content">Discover Content</h1>
          <p className="mt-1 text-sm text-base-content/50">Manage culture, cuisine, event, and experience stories shown on the Discover pages.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            className="input input-bordered"
            placeholder="Search title or place"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setAppliedQuery(query.trim());
            }}
          />
          <select className="select select-bordered" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as Uppercase<DiscoverCategory> | '')}>
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select className="select select-bordered" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as DiscoverStatus | '')}>
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
          <button type="button" className="btn btn-primary" onClick={() => setAppliedQuery(query.trim())}>Filter</button>
          <button
            type="button"
            className="btn bg-base-content text-base-100 hover:bg-base-content/90 border-none"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            New Story
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-base-content">Consistent Editing Flow</h2>
            <p className="mt-1 text-sm text-base-content/55">
              Discover content now uses the same multi-step modal editing pattern as the other admin entry points instead of a separate inline page form.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-semibold text-base-content/75 transition-colors hover:bg-base-200"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            Create Discover Item
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Location</th>
                <th>Tags</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center"><span className="loading loading-spinner loading-md" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-base-content/50">No discover items found</td></tr>
              ) : items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="font-semibold">{item.title}</div>
                    <div className="text-xs text-base-content/50">{item.slug}</div>
                  </td>
                  <td className="capitalize">{item.category}</td>
                  <td>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusBadgeClass(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>{item.location || '-'}</td>
                  <td className="max-w-[220px] truncate text-sm text-base-content/60">{item.tags.join(', ') || '-'}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-base-300 bg-base-100 px-3 py-1.5 text-xs font-semibold text-base-content/75 transition-colors hover:bg-base-200"
                        onClick={() => setEditingId(item.id)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100"
                        onClick={() => handleToggleStatus(item)}
                      >
                        {item.status === 'PUBLISHED' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {item.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminDiscoverEditModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        itemId={null}
        onSaveSuccess={() => {
          setIsCreateModalOpen(false);
          load();
        }}
      />

      {editingId && (
        <AdminDiscoverEditModal
          isOpen={Boolean(editingId)}
          onClose={() => setEditingId(null)}
          itemId={editingId}
          onSaveSuccess={() => {
            setEditingId(null);
            load();
          }}
        />
      )}
    </div>
  );
}
