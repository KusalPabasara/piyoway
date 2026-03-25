'use client';

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Pencil } from 'lucide-react';
import { AdminPoiEditModal } from './AdminPoiEditModal';

interface AdminPoiActionsProps {
  poiId: string;
  poiTitle: string;
  onRefresh?: () => void;
  variant?: 'card' | 'detail';
}

export function AdminPoiActions({ poiId, poiTitle, onRefresh, variant = 'card' }: AdminPoiActionsProps) {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN')) return null;

  return (
    <>
      {variant === 'card' ? (
        <button
          onClick={(e) => { e.stopPropagation(); setIsModalOpen(true); }}
          className="flex items-center gap-1.5 bg-amber-500/95 backdrop-blur-sm text-white font-bold text-xs px-3 py-2 rounded-full shadow-lg hover:bg-amber-600 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0"
          title={`Edit ${poiTitle}`}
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
          title={`Edit ${poiTitle}`}
        >
          <Pencil className="w-4 h-4" />
          Edit
        </button>
      )}

      <AdminPoiEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        poiId={poiId || null}
        onSaveSuccess={() => onRefresh?.()}
      />
    </>
  );
}
