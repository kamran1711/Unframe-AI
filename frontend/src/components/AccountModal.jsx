import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Crown,
  Sparkles,
  Zap,
  ShieldCheck,
  Check,
  Save,
  LogOut,
  CreditCard,
  Layers,
  ArrowRight,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AccountModal({ isOpen, onClose }) {
  const { user, profile, updateProfile, logout, openUpgradeModal } = useAuth();
  const { isLight } = useTheme();

  const [fullName, setFullName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (isOpen && user) {
      const initialName =
        profile?.full_name ||
        user?.user_metadata?.full_name ||
        (user?.email ? user.email.split('@')[0] : '');
      setFullName(initialName);
      setSaveSuccess(false);
      setErrorMsg(null);
    }
  }, [isOpen, user, profile]);

  if (!isOpen || !user) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Display name cannot be empty.');
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const { error } = await updateProfile({ full_name: fullName.trim() });
      if (error) {
        setErrorMsg(error);
      } else {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    onClose();
    await logout();
  };

  const userInitials = (fullName || user.email || 'U')
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const tierName = profile?.tier || 'Free Starter';
  const creditsRemaining = profile?.credits_remaining ?? 30;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md p-4 sm:p-6 animate-in fade-in font-['Manrope',sans-serif]"
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center py-6 sm:py-10">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-lg my-auto rounded-3xl border p-5 sm:p-8 shadow-2xl relative transition-all ${
            isLight
              ? 'bg-white border-black/10 text-[#111114]'
              : 'bg-[#15161c] border-white/10 text-slate-100 shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
          }`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-[#E6005A]/10 blur-[90px] pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className={`absolute top-5 right-5 p-2 rounded-xl border transition-colors cursor-pointer ${
              isLight
                ? 'border-black/10 text-slate-500 hover:text-black hover:bg-black/5'
                : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <X className="w-4 h-4" />
          </button>

          {/* Modal Header */}
          <div className="space-y-1.5 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#E6005A]/15 text-[#E6005A] border border-[#E6005A]/30 mb-1">
              <User className="w-3.5 h-3.5" />
              <span>Studio Member Profile</span>
            </div>
            <h2 className="text-2xl font-[800] tracking-tight">Account & Studio Settings</h2>
            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Manage your profile identity, subscription plan, and inpainting credits.
            </p>
          </div>

          {/* Profile Card Header with Avatar & Plan Badge */}
          <div
            className={`p-4 rounded-2xl border mb-6 flex items-center justify-between gap-4 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.03] border-white/10'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-[#E6005A] to-rose-400 text-white font-extrabold text-base flex items-center justify-center shadow-md shadow-[#E6005A]/25 shrink-0">
                {userInitials}
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-sm truncate">
                  {fullName || 'Studio Creator'}
                </div>
                <div className={`text-xs truncate ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {user.email}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  <span className="text-[10px] text-emerald-500 font-semibold">Active Member</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6005A]/15 text-[#E6005A] border border-[#E6005A]/30">
                <Crown className="w-3 h-3" />
                <span>{tierName}</span>
              </div>
            </div>
          </div>

          {/* Stats Bar: Credits & Tier */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div
              className={`p-3.5 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.02] border-white/10'
              }`}
            >
              <div className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Studio Credits
              </div>
              <div className="text-2xl font-[800] text-[#E6005A] mt-1 font-mono">
                {creditsRemaining}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openUpgradeModal();
                }}
                className="mt-2 text-[11px] font-bold text-[#E6005A] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>+ Add Credits</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div
              className={`p-3.5 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.02] border-white/10'
              }`}
            >
              <div className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Current Plan
              </div>
              <div className="text-lg font-[800] mt-1 truncate">
                {tierName}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openUpgradeModal();
                }}
                className="mt-2 text-[11px] font-bold text-emerald-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Upgrade Plan</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Edit Profile Form */}
          <form onSubmit={handleSaveProfile} className="space-y-4 mb-6">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {saveSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Profile updated & synchronized successfully!</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Full Name / Display Name
              </label>
              <div className="relative">
                <User className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Kamran Studio"
                  required
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-semibold transition-all outline-none ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 focus:border-[#E6005A] focus:ring-2 focus:ring-[#E6005A]/20'
                      : 'bg-[#101115] border-white/10 text-white focus:border-[#E6005A] focus:ring-2 focus:ring-[#E6005A]/20'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Email Address (Authentication ID)
              </label>
              <div className="relative">
                <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} />
                <input
                  type="email"
                  value={user.email || ''}
                  disabled
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-semibold opacity-70 cursor-not-allowed ${
                    isLight
                      ? 'bg-slate-100 border-slate-200 text-slate-600'
                      : 'bg-black/40 border-white/10 text-slate-400'
                  }`}
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 px-4 rounded-xl bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(230,0,90,0.35)] hover:shadow-[0_6px_22px_rgba(230,0,90,0.45)] transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <span>Saving Changes...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile Changes</span>
                </>
              )}
            </button>
          </form>

          {/* Action Footer: Database status & Sign Out */}
          <div className="pt-4 border-t border-inherit flex items-center justify-between text-xs">
            <div className={`flex items-center gap-1.5 text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              <Database className="w-3.5 h-3.5 text-emerald-500" />
              <span>PostgreSQL & Local Cache Synced</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="text-xs font-bold text-rose-500 hover:text-rose-600 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
