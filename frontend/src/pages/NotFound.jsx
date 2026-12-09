import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft, Wand2, Compass } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

export default function NotFound() {
  const { isLight } = useTheme();
  const headingColor = isLight ? 'text-[#111114]' : 'text-white';
  const mutedColor = isLight ? 'text-slate-600' : 'text-slate-400';

  return (
    <div
      className={`min-h-screen flex flex-col justify-between font-['Manrope',sans-serif] transition-colors p-6 sm:p-10 ${
        isLight ? 'bg-[#F7F7F8] text-[#111114]' : 'bg-[#0c0d10] text-slate-100'
      }`}
    >
      {/* Top Header */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E6005A] to-[#ff4081] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className={`font-[800] text-lg tracking-tight ${headingColor}`}>Unframe AI</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Center 404 Card */}
      <main className="my-auto max-w-lg w-full mx-auto text-center space-y-6">
        <div
          className={`p-10 rounded-[36px] border shadow-2xl relative overflow-hidden ${
            isLight ? 'bg-white border-black/10' : 'bg-[#14151b] border-white/10'
          }`}
        >
          <div className="w-20 h-20 rounded-3xl bg-[#E6005A]/10 text-[#E6005A] border border-[#E6005A]/20 flex items-center justify-center mx-auto mb-4">
            <Compass className="w-10 h-10 animate-spin-slow" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full text-xs font-black bg-[#E6005A]/10 text-[#E6005A] uppercase tracking-wider mb-2">
            Error 404
          </div>

          <h1 className={`text-3xl font-[800] tracking-tight ${headingColor}`}>
            Lost Outside the Frame
          </h1>

          <p className={`text-xs sm:text-sm leading-relaxed ${mutedColor} max-w-sm mx-auto`}>
            The visual or page you are looking for has been removed, decluttered, or never existed in this frame.
          </p>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/editor"
              className="h-11 px-6 rounded-2xl bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] inline-flex items-center gap-2 shadow-md shadow-[#E6005A]/30 transition-all cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              <span>Open Studio Editor</span>
            </Link>

            <Link
              to="/"
              className={`h-11 px-5 rounded-2xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'border-black/10 hover:border-black/25 text-[#111114] hover:bg-black/5'
                  : 'border-white/10 hover:border-white/25 text-white hover:bg-white/5'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Unframe AI Studio.
      </footer>
    </div>
  );
}
