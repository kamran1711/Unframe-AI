import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Sliders,
  CheckCircle2,
  Loader2,
  Layers,
  Star
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

export default function Auth({ defaultMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, signup, user, profile, logout } = useAuth();
  const { isLight } = useTheme();

  // Mode can come from props, route path (/login vs /signup), or ?mode=
  const initialMode =
    searchParams.get('mode') ||
    (location.pathname.includes('signup') ? 'signup' : defaultMode);

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [isHoveringPreview, setIsHoveringPreview] = useState(false);

  const redirectUrl = searchParams.get('redirect') || '/editor';

  // Sync mode with route if path changes
  useEffect(() => {
    if (location.pathname === '/signup') {
      setMode('signup');
    } else if (location.pathname === '/login') {
      setMode('login');
    }
  }, [location.pathname]);

  // Periodic sinusoidal animation for the preview slider
  useEffect(() => {
    let animId;
    let startTime = Date.now();
    const animate = () => {
      if (!isHoveringPreview) {
        const elapsed = Date.now() - startTime;
        const wave = Math.sin(elapsed / 900);
        setSliderPos(50 + 25 * wave);
      }
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isHoveringPreview]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please provide both email and password.');
        }
        const res = await signup(email.trim(), password, fullName.trim());
        if (res?.requiresEmailVerification) {
          setSuccessMsg('Account created! Please check your email to verify your address before signing in.');
          setMode('login');
          return;
        }
      } else {
        if (!email.trim() || !password.trim()) {
          throw new Error('Please enter your email and password.');
        }
        await login(email.trim(), password);
      }
      navigate(redirectUrl, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen py-6 sm:py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-between transition-colors font-['Manrope',sans-serif] ${
        isLight
          ? 'bg-[#F2F3F6] text-[#111114]'
          : 'bg-[#0b0c0f] text-slate-100'
      }`}
    >
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 left-1/4 w-[600px] h-[600px] rounded-full bg-[#E6005A]/[0.08] blur-[150px]" />
        <div className="absolute -bottom-32 right-1/4 w-[600px] h-[600px] rounded-full bg-[#E6005A]/[0.08] blur-[160px]" />
      </div>

      {/* ========================================================================= */}
      {/* TOP FLOATING NAVIGATION CARD */}
      {/* ========================================================================= */}
      <header className="relative z-10 max-w-6xl w-full mx-auto mb-6">
        <div
          className={`px-4 sm:px-6 py-3 rounded-2xl sm:rounded-full border shadow-sm backdrop-blur-xl flex items-center justify-between transition-all ${
            isLight
              ? 'bg-white/80 border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.04)]'
              : 'bg-[#14151a]/80 border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.3)]'
          }`}
        >
          {/* Logo Card Pill */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E6005A] to-[#ff4081] flex items-center justify-center text-white shadow-[0_2px_10px_rgba(230,0,90,0.35)] group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-[800] text-base tracking-tight">Unframe AI</span>
              <span className="hidden sm:inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E6005A]/10 text-[#E6005A] border border-[#E6005A]/20">
                Studio
              </span>
            </div>
          </Link>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              to="/"
              className={`h-9 px-3.5 rounded-xl sm:rounded-full border text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                isLight
                  ? 'border-black/10 hover:border-black/25 text-[#111114] hover:bg-black/[0.04]'
                  : 'border-white/10 hover:border-white/25 text-white/90 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN CARDS DECK: DUAL ROUNDED CARDS CONTAINER */}
      {/* ========================================================================= */}
      <main className="relative z-10 max-w-6xl w-full mx-auto my-auto flex flex-col lg:flex-row items-stretch gap-6">
        {/* ===================================================================== */}
        {/* CARD 1: VISUAL STUDIO SHOWCASE CARD (Left on Desktop) */}
        {/* ===================================================================== */}
        <section
          className={`hidden lg:flex flex-1 flex-col justify-between p-8 xl:p-10 rounded-[32px] border shadow-xl relative overflow-hidden transition-all ${
            isLight
              ? 'bg-gradient-to-br from-white via-[#fafafc] to-[#f4f2f7] border-black/[0.07] shadow-[0_20px_50px_rgba(0,0,0,0.06)]'
              : 'bg-gradient-to-br from-[#16171e] via-[#121318] to-[#181119] border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.6)]'
          }`}
        >
          {/* Subtle interior card glow */}
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[#E6005A]/10 blur-[100px] pointer-events-none" />

          {/* Header Card Section */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#E6005A]/10 text-[#E6005A] border border-[#E6005A]/20 mb-3.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Neural Inpainting Engine</span>
            </div>

            <h2 className="text-3xl xl:text-[34px] font-[800] tracking-tight leading-[1.18]">
              Perfection inside <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6005A] via-[#ff2f7c] to-[#ff7597]">
                every single frame.
              </span>
            </h2>

            <p className={`mt-2.5 text-xs sm:text-[13px] leading-relaxed max-w-[440px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Erase unwanted crowds, powerlines, reflections, and objects while preserving 100% full original image resolution.
            </p>
          </div>

          {/* Interactive Before/After Wiper Card (Rounded Card inside Card) */}
          <div className="relative z-10 my-6">
            <div
              className={`relative rounded-2xl overflow-hidden border shadow-xl aspect-[16/10] max-w-[480px] select-none ${
                isLight ? 'border-black/10 bg-slate-200' : 'border-white/10 bg-[#191a20]'
              }`}
              onMouseEnter={() => setIsHoveringPreview(true)}
              onMouseLeave={() => setIsHoveringPreview(false)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
                setSliderPos((x / rect.width) * 100);
              }}
            >
              {/* Background: Clean After Image */}
              <img
                src="/assets/images/1-after-52cc48f2f745-800.webp"
                alt="After Cleaned"
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/assets/images/after-compare-769ca13526af-960.webp';
                }}
              />

              {/* Foreground: Original Before Image with dynamic clip */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
              >
                <img
                  src="/assets/images/1-before-85afcd51ab8a-800.webp"
                  alt="Before Original"
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/assets/images/before-6084951f6d9d-960.webp';
                  }}
                />
              </div>

              {/* Slider Divider Line & Thumb */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-[#111114] shadow-lg flex items-center justify-center text-[10px] font-black border border-black/10">
                  <Sliders className="w-3.5 h-3.5 text-[#E6005A]" />
                </div>
              </div>

              {/* Overlay Badges */}
              <div className="absolute top-3 left-3 z-30 pointer-events-none">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide bg-black/60 text-white backdrop-blur-md">
                  Cleaned
                </span>
              </div>
              <div className="absolute top-3 right-3 z-30 pointer-events-none">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide bg-[#E6005A]/80 text-white backdrop-blur-md">
                  Original
                </span>
              </div>
              <div className="absolute bottom-3 left-3 right-3 z-30 pointer-events-none flex items-center justify-between text-[11px] text-white/90 font-semibold bg-black/50 px-3.5 py-1.5 rounded-xl backdrop-blur-md">
                <span>Autonomous Inpainting Wiper</span>
                <span className="text-[#E6005A] font-extrabold">Instant Retouch</span>
              </div>
            </div>
          </div>

          {/* Three Feature Cards Pill Row */}
          <div className="relative z-10 grid grid-cols-3 gap-3">
            <div
              className={`p-3.5 rounded-2xl border transition-all ${
                isLight
                  ? 'bg-white/90 border-black/[0.06] shadow-sm'
                  : 'bg-white/[0.03] border-white/[0.06]'
              }`}
            >
              <div className="text-[#E6005A] font-extrabold text-base">30 Free</div>
              <div className={`text-[11px] font-bold mt-0.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Starter Credits
              </div>
              <div className={`text-[9.5px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                No card required
              </div>
            </div>

            <div
              className={`p-3.5 rounded-2xl border transition-all ${
                isLight
                  ? 'bg-white/90 border-black/[0.06] shadow-sm'
                  : 'bg-white/[0.03] border-white/[0.06]'
              }`}
            >
              <div className="text-[#E6005A] font-extrabold text-base">4K Export</div>
              <div className={`text-[11px] font-bold mt-0.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Lossless Output
              </div>
              <div className={`text-[9.5px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                Original PPI kept
              </div>
            </div>

            <div
              className={`p-3.5 rounded-2xl border transition-all ${
                isLight
                  ? 'bg-white/90 border-black/[0.06] shadow-sm'
                  : 'bg-white/[0.03] border-white/[0.06]'
              }`}
            >
              <div className="text-[#E6005A] font-extrabold text-base">&lt; 0.8s</div>
              <div className={`text-[11px] font-bold mt-0.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Fast Latency
              </div>
              <div className={`text-[9.5px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                CUDA pipeline
              </div>
            </div>
          </div>

          {/* Testimonial Card */}
          <div
            className={`mt-6 p-4 rounded-2xl border backdrop-blur-sm ${
              isLight
                ? 'bg-white/80 border-black/[0.06] text-[#111114]'
                : 'bg-white/[0.03] border-white/[0.06] text-slate-200'
            }`}
          >
            <div className="flex items-center gap-1 text-[#E6005A] mb-1.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-current" />
              ))}
            </div>
            <p className="text-xs italic leading-relaxed">
              “Unframe AI removed 23 tourists and powerlines from our resort photoshoot in 30 seconds. Absolutely seamless quality.”
            </p>
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#E6005A] to-purple-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                ER
              </div>
              <div>
                <div className="text-[11px] font-bold">Elena Rostova</div>
                <div className={`text-[9px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  Head of Photography @ Lumina Media
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================== */}
        {/* CARD 2: INTERACTIVE AUTH ACTION CARD (Right on Desktop) */}
        {/* ===================================================================== */}
        <section
          className={`w-full lg:w-[480px] xl:w-[500px] flex flex-col justify-between p-5 sm:p-8 xl:p-10 rounded-[28px] sm:rounded-[32px] border shadow-2xl relative transition-all ${
            isLight
              ? 'bg-white border-black/[0.07] shadow-[0_20px_50px_rgba(0,0,0,0.08)]'
              : 'bg-[#15161c] border-white/[0.09] shadow-[0_25px_60px_rgba(0,0,0,0.7)]'
          }`}
        >
          <div>
            {/* Card Header & Badge */}
            <div className="mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E6005A]/15 to-[#ff4081]/15 text-[#E6005A] border border-[#E6005A]/30 flex items-center justify-center mb-4 shadow-sm">
                <Sparkles className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-[28px] font-[800] tracking-tight leading-tight">
                {mode === 'signup' ? 'Create Studio Account' : 'Welcome Back'}
              </h1>
              <p className={`mt-1.5 text-xs sm:text-[13px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {mode === 'signup'
                  ? 'Start with 30 free credits. Zero setup, no credit card required.'
                  : 'Access your saved declutter projects, presets, and 4K exports.'}
              </p>
            </div>

            {/* If user is already authenticated, show friendly switcher badge */}
            {user && (
              <div
                className={`p-3 sm:p-3.5 rounded-2xl border mb-5 flex items-center justify-between gap-3 text-xs ${
                  isLight
                    ? 'bg-amber-500/10 border-amber-500/25 text-amber-900'
                    : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <User className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="truncate">
                    Currently signed in: <strong>{profile?.full_name || user.email}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to="/editor"
                    className="font-extrabold text-[#E6005A] hover:underline"
                  >
                    Open Studio →
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 font-bold transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {/* Segmented Mode Switcher Card */}
            <div
              className={`grid grid-cols-2 p-1.5 rounded-2xl mb-5 border transition-all ${
                isLight ? 'bg-[#ebebee] border-black/[0.05]' : 'bg-[#0f1013] border-white/[0.06]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                  mode === 'login'
                    ? isLight
                      ? 'bg-white text-[#111114] shadow-sm'
                      : 'bg-[#E6005A] text-white shadow-md'
                    : isLight
                    ? 'text-slate-600 hover:text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                  mode === 'signup'
                    ? isLight
                      ? 'bg-white text-[#111114] shadow-sm'
                      : 'bg-[#E6005A] text-white shadow-md'
                    : isLight
                    ? 'text-slate-600 hover:text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Success / Email Verification Alert Card */}
            {successMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 text-xs font-semibold animate-in fade-in flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Error Alert Card */}
            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-500 text-xs font-semibold animate-in fade-in flex items-start gap-2.5">
                <span className="shrink-0 mt-0.5">⚠️</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form Fields Card Stack */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Elena Vance"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 rounded-2xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#E6005A]/30 focus:border-[#E6005A] transition-all ${
                        isLight
                          ? 'bg-slate-50/80 border-slate-200 text-slate-900 placeholder-slate-400'
                          : 'bg-[#0f1014] border-white/10 text-slate-100 placeholder-slate-500'
                      }`}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="name@studio.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-2xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#E6005A]/30 focus:border-[#E6005A] transition-all ${
                      isLight
                        ? 'bg-slate-50/80 border-slate-200 text-slate-900 placeholder-slate-400'
                        : 'bg-[#0f1014] border-white/10 text-slate-100 placeholder-slate-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={`block text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Password
                  </label>
                  {mode === 'login' && (
                    <span
                      onClick={() => alert('Password reset link sent to registered email in production.')}
                      className="text-[11px] font-semibold text-[#E6005A] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-11 py-3 rounded-2xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#E6005A]/30 focus:border-[#E6005A] transition-all ${
                      isLight
                        ? 'bg-slate-50/80 border-slate-200 text-slate-900 placeholder-slate-400'
                        : 'bg-[#0f1014] border-white/10 text-slate-100 placeholder-slate-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Primary Submit CTA Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-4 rounded-2xl bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(230,0,90,0.35)] hover:shadow-[0_6px_22px_rgba(230,0,90,0.45)] transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : mode === 'signup' ? (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Sign In to Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Switch Prompt */}
            <div className="mt-5 text-center">
              <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {mode === 'signup' ? (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMsg(null);
                      }}
                      className="font-extrabold text-[#E6005A] hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </>
                ) : (
                  <>
                    New to Unframe AI?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setErrorMsg(null);
                      }}
                      className="font-extrabold text-[#E6005A] hover:underline cursor-pointer"
                    >
                      Create Free Account
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Bottom Security Card Pill */}
          <div
            className={`mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-2.5 text-[11px] ${
              isLight ? 'border-slate-100 text-slate-500' : 'border-white/[0.06] text-slate-500'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>256-bit SSL Encrypted</span>
            </div>
            <div>
              <span>No watermarks • High-res exports</span>
            </div>
          </div>
        </section>
      </main>

      {/* ========================================================================= */}
      {/* FOOTER */}
      {/* ========================================================================= */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto mt-6 text-center text-[11px]">
        <p className={`${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
          © {new Date().getFullYear()} Unframe AI Studio. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
