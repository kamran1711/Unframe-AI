import React, { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function CookieBanner() {
  const { isLight } = useTheme();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('unframe_cookie_consent');
    if (!consent) {
      // Show banner after 1.2s delay for smooth entrance
      const timer = setTimeout(() => setIsVisible(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('unframe_cookie_consent', 'accepted');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Cookie consent banner"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in slide-in-from-bottom-5 font-['Manrope',sans-serif]"
    >
      <div
        className={`p-4 rounded-2xl border shadow-2xl backdrop-blur-xl flex flex-col gap-3 ${
          isLight
            ? 'bg-white/95 border-black/10 text-[#111114] shadow-[0_10px_30px_rgba(0,0,0,0.1)]'
            : 'bg-[#15161c]/95 border-white/10 text-slate-100 shadow-[0_15px_40px_rgba(0,0,0,0.7)]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#E6005A]/15 text-[#E6005A] flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-xs">Privacy & Cookies</span>
          </div>

          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close cookie banner"
            className="text-slate-400 hover:text-slate-200 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          We use strictly essential cookies and secure memory caching to keep your studio session active and preserve inpainting resolution. We never sell your data or train public models on your photos.{' '}
          <Link to="/privacy" className="text-[#E6005A] underline font-semibold">
            Learn more
          </Link>.
        </p>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleAccept}
            className="flex-1 py-1.5 px-3 rounded-xl bg-[#E6005A] hover:bg-[#d90055] text-white text-[11px] font-extrabold shadow-sm transition-all cursor-pointer"
          >
            Accept & Continue
          </button>
          <button
            type="button"
            onClick={() => setIsVisible(false)}
            className={`py-1.5 px-3 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
              isLight
                ? 'border-black/10 hover:bg-black/5 text-[#111114]'
                : 'border-white/10 hover:bg-white/5 text-slate-300'
            }`}
          >
            Dismiss
          </button>
        </div>
      </div>
    </aside>
  );
}
