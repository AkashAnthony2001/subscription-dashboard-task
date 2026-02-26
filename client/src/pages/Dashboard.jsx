import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/authSlice.js';
import api from '../api/axios.js';

const statusColors = {
  ACTIVE: { dot: 'bg-green-400', badge: 'bg-green-500/15 text-green-400 border-green-500/30', label: 'Active' },
  EXPIRED: { dot: 'bg-red-400', badge: 'bg-red-500/15 text-red-400 border-red-500/30', label: 'Expired' },
  CANCELLED: { dot: 'bg-yellow-400', badge: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30', label: 'Cancelled' },
};

function StatCard({ label, value, sub, icon }) {
  return (
    <div className="rounded-2xl border border-white/10 p-5" style={{ background: 'rgba(30,41,59,0.6)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-slate-400 text-sm font-medium">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const user = useSelector(selectUser);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/my-subscription')
      .then(({ data }) => setSubscription(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const daysRemaining = subscription
    ? Math.max(0, Math.ceil((new Date(subscription.endDate) - new Date()) / (1000 * 60 * 60 * 24)))
    : 0;

  const progressPercent = subscription
    ? Math.round(((subscription.plan.duration - daysRemaining) / subscription.plan.duration) * 100)
    : 0;

  const status = subscription ? statusColors[subscription.status] || statusColors.ACTIVE : null;

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">
            Welcome back, <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>{user?.name}</span> 👋
          </h1>
          <p className="text-slate-400">Here&apos;s an overview of your subscription</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !subscription ? (
          /* No Subscription */
          <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center" style={{ background: 'rgba(30,41,59,0.4)' }}>
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, rgba(76,110,245,0.2), rgba(124,58,237,0.2))' }}>
              <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">No Active Subscription</h2>
            <p className="text-slate-400 mb-8 max-w-sm mx-auto">Choose a plan to unlock all features and start your journey.</p>
            <Link to="/plans" id="browse-plans-btn"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold transition-all hover:opacity-90 hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Browse Plans
            </Link>
          </div>
        ) : (
          <>
            {/* Status Banner */}
            <div className="rounded-2xl border border-white/10 p-6 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              style={{ background: 'linear-gradient(135deg, rgba(76,110,245,0.15), rgba(124,58,237,0.10))' }}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-xl font-bold text-white">{subscription.plan.name} Plan</h2>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm">${subscription.plan.price}/
                    {subscription.plan.duration >= 365 ? 'year' : subscription.plan.price === 0 ? 'free' : 'month'}
                  </p>
                </div>
              </div>
              <Link to="/plans" className="px-5 py-2.5 rounded-xl text-sm font-medium text-white border border-white/20 hover:border-blue-500/50 hover:bg-white/5 transition-all">
                Change Plan
              </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatCard label="Days Remaining" value={daysRemaining} sub={subscription.status === 'EXPIRED' ? 'Expired' : 'until renewal'} icon="📅" />
              <StatCard label="Monthly Price" value={`$${subscription.plan.price}`} sub="per billing period" icon="💳" />
              <StatCard label="Plan Duration" value={`${subscription.plan.duration}d`} sub="billing cycle" icon="⏱️" />
              <StatCard label="Start Date" value={new Date(subscription.startDate).toLocaleDateString()} sub="subscription started" icon="🗓️" />
            </div>

            {/* Progress Bar */}
            <div className="rounded-2xl border border-white/10 p-6 mb-6" style={{ background: 'rgba(30,41,59,0.6)' }}>
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-slate-300">Billing Period Progress</span>
                <span className="text-sm text-slate-400">{progressPercent}% used</span>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-2">
                <div className="h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPercent}%`,
                    background: progressPercent > 80 ? '#ef4444' : 'linear-gradient(90deg, #4c6ef5, #7c3aed)'
                  }} />
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-500">{new Date(subscription.startDate).toLocaleDateString()}</span>
                <span className="text-xs text-slate-500">{new Date(subscription.endDate).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Features */}
            <div className="rounded-2xl border border-white/10 p-6" style={{ background: 'rgba(30,41,59,0.6)' }}>
              <h3 className="text-lg font-semibold text-white mb-4">Plan Features</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {subscription.plan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                    <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                      <svg className="w-3.5 h-3.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-slate-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
