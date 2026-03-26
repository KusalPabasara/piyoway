'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, Pencil, Eye, EyeOff, Trash2 } from 'lucide-react';
import { deleteAdminPoi, togglePoiStatus } from '../../services/admin.service';
import { AdminPoiEditModal } from './AdminPoiEditModal';

interface AdminQuickActionsProps {
  poiId: string;
  poiTitle: string;
  onRefresh: () => void;
}

export function AdminQuickActions({ poiId, poiTitle, onRefresh }: AdminQuickActionsProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN')) return null;

  const handleToggle = async () => {
    setToggling(true);
    try {
      await togglePoiStatus(poiId);
      onRefresh();
    } catch (e: any) {
      alert(`Failed: ${e.message}`);
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${poiTitle}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteAdminPoi(poiId);
      router.push('/explore');
    } catch (e: any) {
      alert(`Failed: ${e.message}`);
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-base-100/95 border border-base-300/70 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-warning" />
          <span className="text-xs font-bold text-base-content/80 uppercase tracking-wider">Admin Actions</span>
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
            {toggling ? <span className="loading loading-spinner loading-xs" /> : <EyeOff className="w-3 h-3" />}
            Toggle
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-sm btn-outline border-error/35 text-error hover:bg-error/10 hover:border-error/45 rounded-xl gap-1.5 text-xs font-semibold"
          >
            {deleting ? <span className="loading loading-spinner loading-xs" /> : <Trash2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <AdminPoiEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        poiId={poiId}
        onSaveSuccess={() => onRefresh()}
      />
    </>
  );
}
