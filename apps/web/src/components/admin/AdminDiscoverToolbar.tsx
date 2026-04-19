'use client';

import { useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck, Plus, Trash2, LayoutDashboard,
  MousePointerClick, X, CheckSquare,
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { AdminDiscoverEditModal } from './AdminDiscoverEditModal';
import { deleteDiscoverItem } from '../../lib/api/discover';

interface AdminDiscoverToolbarProps {
  onRefresh?: () => void;
  onItemsDeleted?: (ids: string[]) => void;
  selectedIds?: string[];
  onToggleSelect?: () => void;
  isSelectMode?: boolean;
  onClearSelection?: () => void;
}

export function AdminDiscoverToolbar({
  onRefresh,
  onItemsDeleted,
  selectedIds = [],
  onToggleSelect,
  isSelectMode = false,
  onClearSelection,
}: AdminDiscoverToolbarProps) {
  const { user } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleBulkDelete = useCallback(async () => {
    if (!selectedIds.length) return;
    setIsDeleting(true);
    const deletedIds: string[] = [];
    try {
      for (const id of selectedIds) {
        try {
          await deleteDiscoverItem(id);
          deletedIds.push(id);
        } catch (e: any) {
          const message = String(e?.message || '').toLowerCase();
          if (message.includes('not found')) {
            deletedIds.push(id);
            continue;
          }
          throw e;
        }
      }
      if (deletedIds.length > 0) {
        onItemsDeleted?.(deletedIds);
      }
      onClearSelection?.();
      onRefresh?.();
    } catch (e: any) {
      alert(e.message || 'Failed to delete');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  }, [selectedIds, onClearSelection, onItemsDeleted, onRefresh]);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPERADMIN')) return null;

  return (
    <>
      {/* Inline horizontal toolbar — theme-optimized */}
      <div className="flex items-center gap-0.5 bg-base-200/70 dark:bg-neutral/90 backdrop-blur-md rounded-full p-1.5 shadow-lg border border-base-300/40 dark:border-white/[0.06] shrink-0 transition-colors">
        {/* Admin badge */}
        <div className="flex items-center justify-center w-8 h-8 rounded-full" title="Admin Mode">
          <ShieldCheck className="w-4 h-4 text-amber-500 dark:text-amber-400" />
        </div>

        {/* Add new discover item */}
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center justify-center w-8 h-8 rounded-full text-green-600 dark:text-green-400 hover:bg-green-500/20 hover:text-green-700 dark:hover:text-green-300 transition-all"
          title="Add New Discover Item"
        >
          <Plus className="w-4 h-4" />
        </button>

        {/* Select mode toggle */}
        <button
          onClick={onToggleSelect}
          className={`flex items-center justify-center w-8 h-8 rounded-full transition-all ${isSelectMode
            ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400'
            : 'text-base-content/50 dark:text-white/60 hover:bg-base-300/50 dark:hover:bg-white/10 hover:text-base-content dark:hover:text-white'
            }`}
          title={isSelectMode ? 'Exit Select Mode' : 'Select Items'}
        >
          {isSelectMode ? <CheckSquare className="w-4 h-4" /> : <MousePointerClick className="w-4 h-4" />}
        </button>

        {/* Delete — only when items selected */}
        <AnimatePresence>
          {isSelectMode && selectedIds.length > 0 && (
            <motion.button
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 32, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center justify-center w-8 h-8 rounded-full text-red-600 dark:text-red-400 hover:bg-red-500/20 dark:hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300 transition-all overflow-hidden"
              title={`Delete ${selectedIds.length} selected`}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Trash2 className="w-4 h-4 shrink-0" />
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Separator */}
        <div className="w-px h-4 bg-base-300/40 dark:bg-white/15 mx-0.5" />

        {/* Dashboard */}
        <Link
          href="/admin"
          className="flex items-center justify-center w-8 h-8 rounded-full text-base-content/50 dark:text-white/60 hover:bg-base-300/50 dark:hover:bg-white/10 hover:text-base-content dark:hover:text-white transition-all"
          title="Dashboard"
        >
          <LayoutDashboard className="w-4 h-4" />
        </Link>
      </div>

      {/* Selection count bar */}
      {isSelectMode && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-x-0 bottom-6 z-[220] flex justify-center px-4 pointer-events-none">
          <div className="pointer-events-auto inline-flex max-w-full items-center gap-3 bg-base-100/95 dark:bg-neutral/95 backdrop-blur-md text-base-content dark:text-white text-sm font-semibold px-5 py-3 rounded-full shadow-xl border border-base-300/30 dark:border-white/[0.08]">
            <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="whitespace-nowrap">{selectedIds.length} selected</span>
            {selectedIds.length > 0 && (
              <>
                <div className="w-px h-4 bg-base-300/40 dark:bg-white/15 shrink-0" />
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                  className="flex items-center gap-1.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  Delete
                </button>
              </>
            )}
            <div className="w-px h-4 bg-base-300/40 dark:bg-white/15 shrink-0" />
            <button
              onClick={onToggleSelect}
              className="flex items-center gap-1.5 text-base-content/60 dark:text-white/60 hover:text-base-content dark:hover:text-white transition-colors whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
              Cancel
            </button>
          </div>
        </div>,
        document.body,
      )}

      {/* Delete Confirmation Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showDeleteConfirm && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[400] bg-black/50 backdrop-blur-[2px]"
                onClick={() => setShowDeleteConfirm(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-0 z-[401] flex items-center justify-center p-4 pointer-events-none"
              >
                <div className="bg-base-100 rounded-2xl shadow-2xl max-w-sm w-full p-6 pointer-events-auto" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-error/20 flex items-center justify-center">
                      <Trash2 className="w-5 h-5 text-error" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-base-content">Delete {selectedIds.length} item{selectedIds.length > 1 ? 's' : ''}?</h3>
                      <p className="text-xs text-base-content/50">This action cannot be undone.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-base-content/60 hover:bg-base-200/50 transition-all"
                      disabled={isDeleting}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      disabled={isDeleting}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* Create Modal */}
      <AdminDiscoverEditModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        itemId={null}
        onSaveSuccess={() => {
          onRefresh?.();
          setIsCreateModalOpen(false);
        }}
      />
    </>
  );
}
