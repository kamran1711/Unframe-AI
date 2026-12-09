import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  LayoutDashboard,
  Wand2,
  History as HistoryIcon,
  Plus,
  User,
  LogOut,
  Crown,
  Menu,
  X
} from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const location = useLocation();
  const [health, setHealth] = useState({ status: 'checking' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    user,
    profile,
    openAuthModal,
    openUpgradeModal,
    openAccountModal,
    logout
  } = useAuth();
  const { isLight } = useTheme();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    apiService.checkHealth()
      .then(data => setHealth(data))
      .catch(() => setHealth({ status: 'offline' }));
  }, []);

  const navLinks = [
    { to: '/', label: 'Home', icon: Sparkles },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/editor', label: 'Studio Editor', icon: Wand2 },
    { to: '/pricing', label: 'Pricing', icon: Crown },
    { to: '/history', label: 'History', icon: HistoryIcon },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-xl transition-all font-['Manrope',sans-serif] ${
      isLight
        ? 'bg-white/90 border-b border-slate-200/90 text-slate-800 shadow-xs'
        : 'bg-[#0e0f12]/90 border-b border-white/[0.08] text-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-8 h-8 rounded-lg bg-[#e6005a] text-white flex items-center justify-center shadow-md shadow-[#e6005a]/25 group-hover:scale-105 transition-all">
            <img src="/assets/images/favicon.png" alt="Unframe AI Logo" className="w-5 h-5 object-contain brightness-200" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`font-extrabold text-base tracking-tight transition-colors ${
              isLight ? 'text-slate-900 group-hover:text-[#e6005a]' : 'text-white group-hover:text-[#e6005a]'
            }`}>
              Unframe AI
            </span>
            <span className={`hidden sm:inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${
              isLight ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-white/[0.06] text-slate-400 border-white/[0.08]'
            }`}>
              Studio
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-1 sm:space-x-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  active
                    ? 'bg-[#e6005a]/15 text-[#e6005a] border border-[#e6005a]/30 shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 mr-1.5 ${active ? 'text-[#e6005a]' : (isLight ? 'text-slate-400' : 'text-slate-400')}`} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Status & Action */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Global Light / Dark Mode Toggle */}
          <ThemeToggle />

          {/* Engine Status Pill (hidden on small mobile) */}
          <div className={`hidden md:flex items-center px-2.5 py-1 rounded-full border text-[11px] ${
            isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-black/40 border-white/[0.08] text-slate-300 shadow-inner'
          }`}>
            <span className="relative flex h-2 w-2 mr-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                health.status === 'healthy' ? 'bg-[#e6005a]' : 'bg-amber-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                health.status === 'healthy' ? 'bg-[#e6005a]' : 'bg-amber-500'
              }`}></span>
            </span>
            <span className="font-medium text-[11px]">
              {health.status === 'healthy' ? 'Unframe AI Online' : 'AI Offline'}
            </span>
          </div>

          {/* User Auth Status / Sign In Button */}
          {user ? (
            <div className="flex items-center space-x-2">
              <div
                onClick={openAccountModal}
                title="Manage Account Profile & Settings"
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-xs cursor-pointer hover:border-[#e6005a]/50 transition-all ${
                  isLight ? 'bg-slate-100 border-slate-200' : 'bg-white/[0.06] border-white/[0.08]'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#e6005a] to-rose-400 text-white flex items-center justify-center text-[10px] font-bold uppercase shadow-xs">
                  {(profile?.full_name || user.email || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className={`hidden sm:inline-block text-[11px] font-semibold max-w-[110px] truncate ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                  {profile?.full_name || user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : 'User')}
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    openUpgradeModal();
                  }}
                  title="Remaining studio credits (click to add)"
                  className="text-[10px] text-emerald-500 font-mono font-bold bg-emerald-500/10 hover:bg-emerald-500/20 px-1.5 py-0.5 rounded-full cursor-pointer"
                >
                  {profile?.credits_remaining ?? 30}
                </span>
              </div>
              <button
                onClick={logout}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center space-x-1.5">
              <Link
                to="/pricing"
                className={`text-xs font-semibold px-2.5 py-1.5 rounded-full transition-colors ${
                  isLight ? 'text-slate-600 hover:text-[#e6005a]' : 'text-slate-300 hover:text-white'
                }`}
              >
                Pricing
              </Link>
              <button
                onClick={() => openAuthModal('login')}
                className={`text-xs font-semibold px-2.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                  isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal('signup')}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#e6005a] to-[#d90055] hover:opacity-95 text-white text-xs font-bold shadow-md shadow-[#e6005a]/25 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Sign Up Free</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full font-mono">30</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className={`lg:hidden p-2 rounded-xl border transition-colors cursor-pointer ${
              isLight
                ? 'border-slate-200 text-slate-700 hover:bg-slate-100'
                : 'border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-b px-4 py-4 space-y-3 animate-in slide-in-from-top-3 ${
            isLight
              ? 'bg-white/95 border-slate-200 shadow-xl text-slate-800'
              : 'bg-[#121318]/95 border-white/10 shadow-2xl text-slate-100'
          }`}
        >
          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#e6005a]/15 text-[#e6005a] border border-[#e6005a]/30'
                      : isLight
                      ? 'text-slate-700 hover:bg-slate-100'
                      : 'text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2.5 text-[#e6005a]" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {user ? (
            <div className="pt-3 border-t border-inherit space-y-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAccountModal();
                }}
                className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-white/[0.04] border-white/10 text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#e6005a]" />
                  <span>{profile?.full_name || user.email}</span>
                </div>
                <span className="text-[10px] text-emerald-500 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  {profile?.credits_remaining ?? 30} Credits
                </span>
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-inherit grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                }}
                className={`py-2 rounded-xl border text-xs font-bold text-center cursor-pointer ${
                  isLight ? 'border-slate-300 text-slate-800' : 'border-white/10 text-white'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('signup');
                }}
                className="py-2 rounded-xl bg-[#e6005A] text-white text-xs font-bold text-center shadow-md cursor-pointer"
              >
                Sign Up Free (30)
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
