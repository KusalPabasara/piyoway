'use client';

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, LayoutDashboard, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export function AdminToolbar() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (!user || user.role !== 'ADMIN') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed top-[88px] left-4 z-[55]"
      >
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-neutral/90 backdrop-blur-sm text-white shadow-lg hover:bg-neutral transition-all"
            title="Admin Mode"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-1 bg-neutral/90 backdrop-blur-sm text-white text-xs font-bold px-1 py-1 rounded-full shadow-lg">
            <div className="flex items-center gap-1.5 pl-2.5 pr-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-white/90">Admin</span>
            </div>
            <div className="w-px h-4 bg-white/20" />
            <Link
              href="/admin"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full hover:bg-white/10 transition-all"
            >
              <LayoutDashboard className="w-3 h-3" />
              <span>Dashboard</span>
            </Link>
            <button
              onClick={() => setCollapsed(true)}
              className="flex items-center justify-center w-6 h-6 rounded-full hover:bg-white/10 transition-all"
              title="Collapse"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
