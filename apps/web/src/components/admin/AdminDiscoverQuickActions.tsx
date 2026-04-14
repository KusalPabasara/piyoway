'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Pencil, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AdminDiscoverEditModal } from './AdminDiscoverEditModal';
import { deleteDiscoverItem, toggleDiscoverStatus } from '../../lib/api/discover';

interface AdminDiscoverQuickActionsProps {
  itemId: string;
  itemTitle: string;
  status?: 'DRAFT' | 'PUBLISHED';
  onRefresh: () => void;
}

export function AdminDiscoverQuickActions({
  itemId,
  itemTitle,
  status = 'PUBLISHED',
  onRefresh,
}: AdminDiscoverQuickActionsProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN')) return null;

  const isPublished = status === 'PUBLISHED';

  const handleToggle = async () => {
    setToggling(true);
    try {
      await toggleDiscoverStatus(itemId, status);
      onRefresh();
    } catch (e: any) {
      alert(`Failed: ${e.message}`);
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${itemTitle}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteDiscoverItem(itemId);
      router.push('/discover');
    } catch (e: any) {
      alert(`Failed: ${e.message}`);
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-base-100/95 backdrop-blur-md border border-base-300/60 rounded-2xl p-4 shadow-lg">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-base-content/80 uppercase tracking-wider">Admin Actions</span>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            isPublished ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' : 'bg-amber-500/15 text-amber-600 border-amber-500/30'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isPublished ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {isPublished ? 'Visible' : 'Hidden'}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-1 btn btn-sm bg-primary text-white hover:bg-primary/90 rounded-xl gap-1.5 text-xs font-semibold"
          >
            <Pencil className="w-3 h-3" />
            Edit
          </button>
          <button
            onClick={handleToggle}
            disabled={toggling}
            className="flex-1 btn btn-sm btn-outline border-base-300 text-base-content/80 hover:bg-base-200 hover:border-base-300 rounded-xl gap-1.5 text-xs font-semibold"
          >
            {toggling ? (
              <span className="loading loading-spinner loading-xs" />
            ) : isPublished ? (
              <EyeOff className="w-3 h-3" />
            ) : (
              <Eye className="w-3 h-3" />
            )}
            {isPublished ? 'Hide' : 'Publish'}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-sm btn-outline border-error/40 text-error hover:bg-error/10 hover:border-error/60 rounded-xl gap-1.5 text-xs font-semibold"
          >
            {deleting ? <span className="loading loading-spinner loading-xs" /> : <Trash2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <AdminDiscoverEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        itemId={itemId}
        onSaveSuccess={() => {
          setIsModalOpen(false);
          onRefresh();
        }}
      />
    </>
  );
}
