import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/authSlice.js';
import api from '../api/axios.js';

const PLAN_COLORS = {
  Free: { gradient: 'from-slate-600 to-slate-700', badge: 'bg-slate-700 text-slate-300', ring: 'border-slate-500/30' },
  Starter: { gradient: 'from-blue-600 to-blue-700', badge: 'bg-blue-900/50 text-blue-300', ring: 'border-blue-500/40' },
  Pro: { gradient: 'from-violet-600 to-purple-700', badge: 'bg-violet-900/50 text-violet-300', ring: 'border-violet-500/40', popular: true },
  Enterprise: { gradient: 'from-amber-600 to-orange-600', badge: 'bg-amber-900/50 text-amber-300', ring: 'border-amber-500/40' },
};

export default function Plans() {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const [plans, setPlans] = useState([]);
  const [currentSub, setCurrentSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, subRes] = await Promise.all([
          api.get('/api/plans'),
          api.get('/api/my-subscription'),
        ]);
        setPlans(plansRes.data.data);
        setCurrentSub(subRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubscribe = async (planId, planName) => {
    setSubscribing(planId);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post(`/api/subscribe/${planId}`);
      setCurrentSub(data.data);
      setSuccess(`🎉 Successfully subscribed to the ${planName} plan!`);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Subscription failed. Please try again.');
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Loading plans...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-4 border border-blue-500/30 text-blue-400 bg-blue-500/10">
            Pricing Plans
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Choose your perfect plan
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Start free, scale as you grow. All plans include our core features.
          </p>
          {currentSub && (
            <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/30">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-sm font-medium">
                Currently on <strong>{currentSub.plan.name}</strong> plan
              </span>
            </div>
          )}
        </div>

        {/* Alert messages */}
        {success && (
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-xl border border-green-500/30 bg-green-500/10 text-green-400 text-center font-medium">
            {success}
          </div>
        )}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-center">
            {error}
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const colors = PLAN_COLORS[plan.name] || PLAN_COLORS.Starter;
            const isCurrent = currentSub?.plan?.id === plan.id;
            const isSubscribing = subscribing === plan.id;

            return (
              <div key={plan.id}
                className={`relative rounded-2xl border p-6 flex flex-col transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                  colors.popular ? 'border-violet-500/50 shadow-lg shadow-violet-500/10' : `${colors.ring}`
                }`}
                style={{ background: 'rgba(30,41,59,0.8)' }}>

                {colors.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #4c6ef5)' }}>
                      MOST POPULAR
                    </span>
                  </div>
                )}

                {/* Plan header */}
                <div className="mb-6">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center mb-4`}>
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white">${plan.price === 0 ? '0' : plan.price.toFixed(2)}</span>
                    {plan.price > 0 && <span className="text-slate-400 text-sm">/{plan.duration >= 365 ? 'year' : 'mo'}</span>}
                    {plan.price === 0 && <span className="text-slate-400 text-sm">/forever</span>}
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-2.5 flex-1 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <svg className="w-4 h-4 text-green-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                {isCurrent ? (
                  <div className="w-full py-3 text-center rounded-xl font-semibold text-green-400 border border-green-500/30 bg-green-500/10 text-sm">
                    ✓ Current Plan
                  </div>
                ) : (
                  <button
                    onClick={() => handleSubscribe(plan.id, plan.name)}
                    disabled={isSubscribing || !!subscribing}
                    id={`subscribe-${plan.id}`}
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                      colors.popular
                        ? 'text-white hover:opacity-90 hover:scale-[1.02]'
                        : 'text-white border border-white/20 hover:border-blue-500/50 hover:bg-white/5'
                    }`}
                    style={colors.popular ? { background: 'linear-gradient(135deg, #7c3aed, #4c6ef5)' } : {}}>
                    {isSubscribing ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Subscribing...
                      </span>
                    ) : 'Get Started'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
