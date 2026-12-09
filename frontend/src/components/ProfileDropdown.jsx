import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, LayoutDashboard, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function ProfileDropdown() {
  const { user, session, profile, logout, openAccountModal } = useAuth();
  const { isLight } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown on route change
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!user || !session) return null;

  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;
  const displayName = profile?.full_name || user?.user_metadata?.full_name || null;
  const displayEmail = user?.email || null;

  const handleDashboard = () => {
    setOpen(false);
    navigate('/dashboard');
  };

  const handleSettings = () => {
    setOpen(false);
    openAccountModal();
  };

  const handleLogout = async () => {
    setOpen(false);
    await logout();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className={`h-9 pl-1.5 pr-2.5 rounded-full border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
          isLight
            ? 'border-[#111114]/15 bg-white hover:border-[#E6005A]/40 hover:bg-[#111114]/[0.03] text-[#111114]'
            : 'border-white/15 bg-white/[0.06] hover:border-[#E6005A]/50 hover:bg-white/[0.1] text-white'
        }`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName || 'User profile'}
            className="w-6 h-6 rounded-full object-cover"
          />
        ) : (
          <span className="w-6 h-6 rounded-full bg-[#E6005A] text-white flex items-center justify-center shadow-xs">
            <User className="w-3.5 h-3.5" />
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isLight ? 'text-slate-500' : 'text-slate-400'}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute right-0 mt-2 w-60 rounded-2xl border shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150 ${
            isLight
              ? 'bg-white border-black/10 text-[#111114] shadow-[0_12px_36px_rgba(0,0,0,0.12)]'
              : 'bg-[#15161c] border-white/10 text-slate-100 shadow-[0_16px_48px_rgba(0,0,0,0.75)]'
          }`}
        >
          {(displayName || displayEmail) && (
            <div className={`px-4 py-2.5 border-b ${isLight ? 'border-black/[0.06]' : 'border-white/[0.08]'}`}>
              {displayName && (
                <div className="text-xs font-extrabold truncate">{displayName}</div>
              )}
              {displayEmail && (
                <div className={`text-[11px] truncate ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {displayEmail}
                </div>
              )}
            </div>
          )}

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleDashboard}
              className={`w-full px-4 py-2 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                isLight
                  ? 'hover:bg-slate-100 text-slate-800'
                  : 'hover:bg-white/[0.06] text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-[#E6005A]" />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleSettings}
              className={`w-full px-4 py-2 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                isLight
                  ? 'hover:bg-slate-100 text-slate-800'
                  : 'hover:bg-white/[0.06] text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4 text-[#E6005A]" />
              <span>Settings</span>
            </button>
          </div>

          <div className={`pt-1 border-t ${isLight ? 'border-black/[0.06]' : 'border-white/[0.08]'}`}>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className={`w-full px-4 py-2 text-xs font-bold flex items-center gap-2.5 text-rose-500 transition-colors cursor-pointer ${
                isLight ? 'hover:bg-rose-50' : 'hover:bg-rose-500/10'
              }`}
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
