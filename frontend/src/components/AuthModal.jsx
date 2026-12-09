import React, { useState, useEffect } from 'react';
import { X, Sparkles, Lock, Mail, User, ShieldCheck, ArrowRight, Loader2, Gift, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose, isLight = false, initialMode = 'login' }) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode || 'login');
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const res = await signup(email, password, fullName);
        if (res?.requiresEmailVerification) {
          setSuccessMsg('Account created! Please check your email to verify your address before signing in.');
          setMode('login');
          return;
        }
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md p-4 sm:p-6 animate-in fade-in font-['Manrope',sans-serif]"
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center py-6 sm:py-10">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-md my-auto rounded-3xl border p-5 sm:p-7 shadow-2xl relative transition-all ${
            isLight
              ? 'bg-white border-slate-200 text-slate-800'
              : 'bg-[#1b1c20] border-white/10 text-slate-100 shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
          }`}
        >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-1.5 rounded-xl border transition-colors ${isLight
            ? 'border-slate-200 text-slate-400 hover:text-slate-800 hover:bg-slate-100'
            : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center space-y-1 mb-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e6005a]/15 text-[#e6005a] border border-[#e6005a]/30 mb-1 shadow-sm">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">
            {mode === 'signup' ? 'Create Studio Account' : 'Welcome Back'}
          </h2>
          <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            {mode === 'signup'
              ? 'Get 30 free studio credits & save your project history'
              : 'Access your saved declutter projects and 4K exports'}
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className={`grid grid-cols-2 p-1 rounded-xl mb-4 border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/[0.08]'
          }`}>
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all ${mode === 'login'
              ? isLight
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-[#e6005a] text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
              }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(null); setSuccessMsg(null); }}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all ${mode === 'signup'
              ? isLight
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-[#e6005a] text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
              }`}
          >
            Create Account
          </button>
        </div>

        {/* Success / Verification Alert */}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-medium animate-in fade-in flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-medium animate-in fade-in">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className={`block text-[11px] font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Jane Realtor"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-[#e6005a] ${isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                    : 'bg-black/30 border-white/10 text-slate-100 placeholder-slate-500'
                    }`}
                />
              </div>
            </div>
          )}

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="realtor@studio.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-[#e6005a] ${isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-black/30 border-white/10 text-slate-100 placeholder-slate-500'
                  }`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-[11px] font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-[#e6005a] ${isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-black/30 border-white/10 text-slate-100 placeholder-slate-500'
                  }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white font-bold text-xs shadow-lg shadow-[#e6005a]/30 transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{mode === 'signup' ? 'Claim 30 Free Credits & Sign Up' : 'Sign In to Studio'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>

          {/* Toggle Between Sign In and Sign Up */}
          <div className="pt-2 text-center text-xs">
            {mode === 'login' ? (
              <p className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setErrorMsg(null); }}
                  className="font-bold text-[#e6005a] hover:underline cursor-pointer ml-1 inline-flex items-center space-x-1"
                >
                  <span>Sign Up & get 30 free credits →</span>
                </button>
              </p>
            ) : (
              <p className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErrorMsg(null); }}
                  className="font-bold text-[#e6005a] hover:underline cursor-pointer ml-1"
                >
                  Sign in here →
                </button>
              </p>
            )}
          </div>
        </form>

        {/* Benefits Footnote */}
        <div className={`mt-5 pt-4 border-t flex items-center justify-center space-x-1.5 text-[10px] ${isLight ? 'border-slate-200 text-slate-500' : 'border-white/[0.08] text-slate-400'
          }`}>
          <ShieldCheck className="w-3.5 h-3.5 text-[#e6005a]" />
          <span>Supabase PostgreSQL Security • Row Level Encryption</span>
        </div>
      </div>
    </div>
  </div>
  );
}
