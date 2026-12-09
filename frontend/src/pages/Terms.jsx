import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

export default function Terms() {
  const { isLight } = useTheme();
  const headingColor = isLight ? 'text-[#111114]' : 'text-white';
  const mutedColor = isLight ? 'text-slate-600' : 'text-slate-400';
  const cardBg = isLight ? 'bg-white border-black/5 shadow-sm' : 'bg-[#14151b] border-white/5 shadow-xl';

  return (
    <div
      className={`min-h-screen font-['Manrope',sans-serif] transition-colors py-10 px-4 sm:px-6 lg:px-8 ${
        isLight ? 'bg-[#F7F7F8] text-[#111114]' : 'bg-[#0c0d10] text-slate-100'
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 border-b border-inherit">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E6005A] to-[#ff4081] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className={`font-[800] text-lg tracking-tight ${headingColor}`}>Unframe AI</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/"
              className={`h-9 px-3.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                isLight
                  ? 'border-black/10 hover:border-black/25 text-[#111114]'
                  : 'border-white/10 hover:border-white/25 text-white'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6005A]/10 text-[#E6005A]">
            <FileText className="w-3.5 h-3.5" />
            <span>Service Agreement</span>
          </div>
          <h1 className={`text-3xl sm:text-4xl font-[800] tracking-tight ${headingColor}`}>
            Terms of Service
          </h1>
          <p className={`text-xs sm:text-sm ${mutedColor}`}>
            Last updated: November 26, 2026 • Please read these terms carefully before using Unframe AI.
          </p>
        </div>

        {/* Content Body */}
        <div className={`p-6 sm:p-10 rounded-[32px] border space-y-6 text-xs sm:text-sm leading-relaxed ${cardBg}`}>
          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>1. Acceptance of Terms</h3>
            <p className={mutedColor}>
              By accessing, browsing, or using the Unframe AI website and studio editing tools, you agree to be bound by these Terms of Service. If you do not agree to these terms, do not access or use our services.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>2. Ownership and Commercial Rights</h3>
            <p className={mutedColor}>
              You retain all ownership rights, copyrights, and intellectual property in the photographs you upload. Any cleaned, in-painted, or transformed images produced by Unframe AI are your property. You are granted full worldwide commercial rights to publish, market, print, and distribute images processed through Unframe AI.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>3. Acceptable Use Policy</h3>
            <p className={mutedColor}>
              You agree not to use Unframe AI to process, generate, or alter images that depict illegal activities, non-consensual explicit imagery, defamatory content, or malicious misrepresentation of individuals. We reserve the right to immediately terminate accounts violating these standards.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>4. Credits & Refund Policy</h3>
            <p className={mutedColor}>
              Studio accounts receive initial free credits and can purchase subscriptions or top-up credit packs. We provide a 14-day unconditional money-back guarantee for first-time subscriptions. Requests can be submitted directly via{' '}
              <a href="mailto:support@unframe.ai" className="text-[#E6005A] font-semibold underline">
                support@unframe.ai
              </a>.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>5. Disclaimer of Warranties</h3>
            <p className={mutedColor}>
              Unframe AI provides its neural inpainting and editing services "as is" and "as available". While our neural models achieve state-of-the-art visual fidelity, we do not warrant that all inpainting operations will be flawless or error-free for every photo lighting condition.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
