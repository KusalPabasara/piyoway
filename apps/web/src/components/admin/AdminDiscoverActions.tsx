'use client';

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Pencil } from 'lucide-react';
import { AdminDiscoverEditModal } from './AdminDiscoverEditModal';

interface AdminDiscoverActionsProps {
  itemId: string;
  itemTitle: string;
  onRefresh?: () => void;
  variant?: 'card' | 'detail';
}

export function AdminDiscoverActions({ itemId, itemTitle, onRefresh, variant = 'card' }: AdminDiscoverActionsProps) {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN')) return null;

  return (
    <>
      {variant === 'card' ? (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsModalOpen(true); }}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-amber-500/95 px-3 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-amber-600 md:opacity-0 md:group-hover:opacity-100"
          title={`Edit ${itemTitle}`}
        >
          <Pencil className="w-3 h-3" />
          Edit
        </button>
      ) : (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition-all duration-200"
          title={`Edit ${itemTitle}`}
        >
          <Pencil className="w-4 h-4" />
          Edit
        </button>
      )}

      {/* Only mount the modal when it's actually open — prevents 13+ idle modal instances */}
      {isModalOpen && (
        <AdminDiscoverEditModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          itemId={itemId || null}
          onSaveSuccess={() => {
            setIsModalOpen(false);
            onRefresh?.();
          }}
        />
      )}
    </>
  );
}
