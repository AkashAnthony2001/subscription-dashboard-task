import { useState, useEffect } from 'react';
import api from '../api/axios.js';

const statusConfig = {
  ACTIVE: { label: 'Active', classes: 'bg-green-500/15 text-green-400 border border-green-500/30' },
  EXPIRED: { label: 'Expired', classes: 'bg-red-500/15 text-red-400 border border-red-500/30' },
  CANCELLED: { label: 'Cancelled', classes: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30' },
};

export default function AdminSubscriptions() {
  const [data, setData] = useState({ subscriptions: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`/api/admin/subscriptions?page=${page}&limit=10`)
      .then(({ data: res }) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const filtered = data.subscriptions.filter((sub) => {
    const matchSearch = !search ||
      sub.user.name.toLowerCase().includes(search.toLowerCase()) ||
      sub.user.email.toLowerCase().includes(search.toLowerCase()) ||
      sub.plan.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || sub.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: data.pagination.total || 0,
    active: data.subscriptions.filter(s => s.status === 'ACTIVE').length,
    expired: data.subscriptions.filter(s => s.status === 'EXPIRED').length,
    cancelled: data.subscriptions.filter(s => s.status === 'CANCELLED').length,
  };

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="text-amber-400 text-sm font-semibold tracking-wide uppercase">Admin Panel</span>
          </div>
          <h1 className="text-3xl font-bold text-white">All Subscriptions</h1>
          <p className="text-slate-400 mt-1">Manage and monitor all user subscriptions</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: 'text-white', bg: 'rgba(30,41,59,0.6)' },
            { label: 'Active', value: stats.active, color: 'text-green-400', bg: 'rgba(22,163,74,0.08)' },
            { label: 'Expired', value: stats.expired, color: 'text-red-400', bg: 'rgba(239,68,68,0.08)' },
            { label: 'Cancelled', value: stats.cancelled, color: 'text-yellow-400', bg: 'rgba(234,179,8,0.08)' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/10 p-5" style={{ background: s.bg }}>
              <p className="text-slate-400 text-sm mb-1">{s.label}</p>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table Card */}
        <div className="rounded-2xl border border-white/10 overflow-hidden" style={{ background: 'rgba(30,41,59,0.6)' }}>
          {/* Filters */}
          <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users or plans..." id="admin-search"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-white placeholder-slate-500 text-sm border border-white/10 focus:outline-none focus:border-blue-500 transition-all"
                style={{ background: 'rgba(15,23,42,0.8)' }} />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} id="admin-status-filter"
              className="px-4 py-2.5 rounded-xl text-white text-sm border border-white/10 focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
              style={{ background: 'rgba(15,23,42,0.8)' }}>
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="EXPIRED">Expired</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    {['User', 'Email', 'Plan', 'Status', 'Start Date', 'End Date'].map((h) => (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-slate-500">No subscriptions found.</td>
                    </tr>
                  ) : filtered.map((sub, i) => {
                    const sc = statusConfig[sub.status] || statusConfig.ACTIVE;
                    return (
                      <tr key={sub.id} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${i % 2 === 0 ? '' : ''}`}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                              style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>
                              {sub.user.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-white text-sm font-medium">{sub.user.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-400 text-sm">{sub.user.email}</td>
                        <td className="px-5 py-4">
                          <span className="text-white text-sm font-medium">{sub.plan.name}</span>
                          <span className="ml-1.5 text-slate-500 text-xs">${sub.plan.price}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${sc.classes}`}>{sc.label}</span>
                        </td>
                        <td className="px-5 py-4 text-slate-400 text-sm">{new Date(sub.startDate).toLocaleDateString()}</td>
                        <td className="px-5 py-4 text-slate-400 text-sm">{new Date(sub.endDate).toLocaleDateString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data.pagination.totalPages > 1 && (
            <div className="p-5 border-t border-white/10 flex items-center justify-between">
              <p className="text-slate-400 text-sm">
                Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total)
              </p>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} id="admin-prev-page"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 border border-white/10 hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  ← Prev
                </button>
                <button disabled={page >= data.pagination.totalPages} onClick={() => setPage(p => p + 1)} id="admin-next-page"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 border border-white/10 hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
