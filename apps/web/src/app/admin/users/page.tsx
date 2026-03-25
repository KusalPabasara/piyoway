'use client';

import { useEffect, useState, useCallback } from 'react';
import { getAdminUsers, updateUserRole, deleteAdminUser } from '../../../services/admin.service';
import { useAuth } from '../../../context/AuthContext';

interface AdminUser {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  profile?: {
    fullName?: string;
    travelStyle?: string;
    budgetRange?: string;
  };
  _count?: {
    itineraries: number;
    reviews: number;
  };
}

const ROLES = ['TOURIST', 'MODERATOR', 'ADMIN', 'SUPERADMIN'];

const ROLE_STYLES: Record<string, string> = {
  SUPERADMIN: 'bg-amber-100 text-amber-700 border border-amber-200',
  ADMIN: 'bg-primary/10 text-primary',
  MODERATOR: 'bg-accent/10 text-accent',
  TOURIST: 'bg-base-200/80 text-base-content/50',
};

const AVATAR_COLORS = [
  'from-primary/20 to-primary/10 text-primary',
  'from-accent/20 to-accent/10 text-accent',
  'from-secondary/20 to-secondary/10 text-secondary',
  'from-blue-100 to-blue-50 text-blue-600',
  'from-purple-100 to-purple-50 text-purple-600',
];

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const limit = 20;

  // Role permission helpers
  const canModifyUser = (targetUserRole: string) => {
    if (currentUser?.role === 'SUPERADMIN') return true;
    // ADMIN cannot modify ADMIN or SUPERADMIN users
    return targetUserRole !== 'ADMIN' && targetUserRole !== 'SUPERADMIN';
  };

  const getAvailableRoles = () => {
    if (currentUser?.role === 'SUPERADMIN') return ROLES;
    // ADMIN can only assign TOURIST or MODERATOR
    return ['TOURIST', 'MODERATOR'];
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminUsers(page, limit, search || undefined, roleFilter || undefined);
      setUsers(data.users);
      setTotal(data.total);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setActionLoading(userId);
    try {
      await updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch (e: any) {
      alert(`Failed to update role: ${e.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`Delete user "${user.email}"? This cannot be undone.`)) return;
    setActionLoading(user.id);
    try {
      await deleteAdminUser(user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setTotal((t) => t - 1);
    } catch (e: any) {
      alert(`Failed to delete: ${e.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="admin-users-page space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-display font-bold text-base-content tracking-tight">User Management</h1>
        <p className="text-sm text-base-content/50">Manage user accounts, roles, and permissions</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 max-w-xs">
            <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="Search by email..."
              className="admin-users-filter-input w-full rounded-xl border border-black/[0.08] bg-white pl-10 pr-4 py-2.5 text-[13px] text-base-content placeholder:text-base-content/30 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="admin-users-filter-select rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-[13px] text-base-content focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all cursor-pointer"
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <span className="text-[12px] font-medium text-base-content/40 tabular-nums">
          {total} user{total !== 1 ? 's' : ''} total
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 font-medium">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="admin-users-table-shell rounded-2xl bg-white border border-black/[0.04] shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/[0.04]">
                <th className="px-6 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">User</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Role</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden md:table-cell">Style</th>
                <th className="px-4 py-3.5 text-center text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden sm:table-cell">Trips</th>
                <th className="px-4 py-3.5 text-center text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden sm:table-cell">Reviews</th>
                <th className="px-4 py-3.5 text-left text-[10px] font-bold text-base-content/40 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                <th className="px-4 py-3.5 text-right text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <span className="loading loading-spinner loading-md text-primary" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-base-200/50 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-base-content/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                        </svg>
                      </div>
                      <p className="text-sm text-base-content/40">No users found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u, i) => (
                  <tr key={u.id} className={`admin-users-row transition-colors ${i < users.length - 1 ? 'border-b border-black/[0.03]' : ''}`}>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} text-xs font-bold`}>
                          {u.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-base-content">
                            {u.profile?.fullName || u.email.split('@')[0]}
                          </p>
                          <p className="text-[11px] text-base-content/40">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        className={`rounded-lg border-0 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 ${ROLE_STYLES[u.role] || 'bg-base-200 text-base-content/50'
                          } admin-users-role-select ${actionLoading === u.id || !canModifyUser(u.role) ? 'opacity-50 cursor-not-allowed' : ''}`}
                        value={u.role}
                        disabled={actionLoading === u.id || !canModifyUser(u.role)}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        title={!canModifyUser(u.role) ? 'Only SUPERADMIN can modify this user' : undefined}
                      >
                        {canModifyUser(u.role) ? (
                          getAvailableRoles().map((r) => <option key={r} value={r}>{r}</option>)
                        ) : (
                          <option value={u.role}>{u.role}</option>
                        )}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className="text-[12px] text-base-content/50">{u.profile?.travelStyle || '—'}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                      <span className="inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-md bg-primary/[0.06] text-primary text-[11px] font-bold">
                        {u._count?.itineraries ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                      <span className="inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-md bg-secondary/[0.08] text-secondary text-[11px] font-bold">
                        {u._count?.reviews ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <span className="text-[12px] text-base-content/40">
                        {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        className={`admin-users-delete-btn inline-flex items-center justify-center w-8 h-8 rounded-lg text-base-content/30 transition-all ${canModifyUser(u.role) ? 'hover:bg-red-50 hover:text-red-500' : 'opacity-30 cursor-not-allowed'
                          }`}
                        disabled={actionLoading === u.id || !canModifyUser(u.role)}
                        onClick={() => handleDelete(u)}
                        title={!canModifyUser(u.role) ? 'Only SUPERADMIN can delete this user' : 'Delete user'}
                      >
                        {actionLoading === u.id ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center pt-2">
          <div className="flex items-center gap-1">
            <button
              className="admin-users-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) p = i + 1;
              else if (page <= 3) p = i + 1;
              else if (page >= totalPages - 2) p = totalPages - 4 + i;
              else p = page - 2 + i;
              return (
                <button
                  key={p}
                  className={`admin-users-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-[13px] font-semibold transition-all ${p === page
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-base-content/50 hover:bg-white hover:text-base-content hover:shadow-soft'
                    }`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              );
            })}
            <button
              className="admin-users-page-btn flex items-center justify-center w-9 h-9 rounded-xl text-base-content/40 hover:bg-white hover:text-base-content hover:shadow-soft transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
