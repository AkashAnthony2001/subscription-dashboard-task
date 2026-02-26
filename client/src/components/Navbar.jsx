import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectUser, selectIsAdmin, selectIsAuthenticated } from '../store/authSlice.js';
import api from '../api/axios.js';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try { await api.post('/api/auth/logout'); } catch (_) {}
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = isAuthenticated
    ? [
        { label: 'Plans', to: '/plans' },
        { label: 'Dashboard', to: '/dashboard' },
        ...(isAdmin ? [{ label: 'Admin', to: '/admin/subscriptions' }] : []),
      ]
    : [];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10" style={{ background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(12px)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>S</div>
            <span className="text-white font-semibold text-lg">SubManager</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Menu / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-all duration-200">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                    style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-medium">{user?.name}</p>
                    <p className="text-slate-400 text-xs">{user?.role}</p>
                  </div>
                  <svg className={`w-4 h-4 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-12 w-48 rounded-xl border border-white/10 shadow-2xl overflow-hidden"
                    style={{ background: '#1e293b' }}>
                    <div className="p-3 border-b border-white/10">
                      <p className="text-white text-sm font-medium">{user?.name}</p>
                      <p className="text-slate-400 text-xs truncate">{user?.email}</p>
                    </div>
                    <div className="p-1">
                      <Link to="/dashboard" onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                        Dashboard
                      </Link>
                      <button onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all">
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">Login</Link>
                <Link to="/register" className="px-4 py-2 text-sm text-white rounded-lg transition-all duration-200 hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #4c6ef5, #7c3aed)' }}>Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            onClick={() => setMobileOpen(!mobileOpen)}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 pb-4 pt-2">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
                className={`block px-4 py-3 text-sm font-medium rounded-lg mx-1 my-0.5 transition-all ${
                  isActive(link.to) ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                }`}>
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <button onClick={handleLogout} className="block w-full text-left px-4 py-3 text-sm text-red-400 hover:text-red-300 rounded-lg mx-1 transition-all">
                Logout
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
