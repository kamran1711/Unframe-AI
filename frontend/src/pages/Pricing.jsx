import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  Crown,
  Layers,
  Star,
  Download,
  Flame
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import UpgradeModal from '../components/UpgradeModal';

export default function Pricing() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { isLight } = useTheme();
  const [billingCycle, setBillingCycle] = useState('annual'); // 'monthly' | 'annual'
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const headingColor = isLight ? 'text-[#111114]' : 'text-white';
  const mutedColor = isLight ? 'text-slate-600' : 'text-slate-400';
  const cardBg = isLight ? 'bg-white border-black/10 shadow-sm' : 'bg-[#14151b] border-white/10 shadow-xl';

  const faqs = [
    {
      q: 'How do studio credits work?',
      a: 'One credit cleans one standard resolution image with neural inpainting or text editing. A lossless 4K export or deep multi-object batch process consumes 2 credits. Perspective document scanning to PDF uses 1 credit per page.'
    },
    {
      q: 'Do unused credits roll over to the next month?',
      a: 'Yes! On all Pro and Studio Agency subscription plans, unused monthly credits roll over for up to 90 days. Top-up credit packs never expire.'
    },
    {
      q: 'Can I cancel or switch my plan at any time?',
      a: 'Absolutely. You can cancel, pause, or switch tiers with one click from your Studio Dashboard. Your active credits remain valid until the end of your billing cycle.'
    },
    {
      q: 'Are my uploaded photographs private and secure?',
      a: 'Yes. We strictly adhere to a zero-retention policy. Your photos are encrypted in transit and in memory, processed in isolated secure sandboxes, and are never used to train public AI models.'
    },
    {
      q: 'Do you offer a refund policy?',
      a: 'We offer an unconditional 14-day money-back guarantee. If you are not completely satisfied with the studio results, contact support for a prompt refund.'
    }
  ];

  return (
    <div
      className={`min-h-screen font-['Manrope',sans-serif] transition-colors ${
        isLight ? 'bg-[#F7F7F8] text-[#111114]' : 'bg-[#0c0d10] text-slate-100'
      }`}
    >
      <UpgradeModal isOpen={isUpgradeOpen} onClose={() => setIsUpgradeOpen(false)} />

      {/* HEADER BAR */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-all ${
          isLight ? 'bg-white/80 border-black/5' : 'bg-[#121318]/80 border-white/5'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E6005A] to-[#ff4081] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className={`font-[800] text-lg tracking-tight ${headingColor}`}>Unframe AI</span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E6005A]/10 text-[#E6005A]">
              Pricing
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <Link
              to="/editor"
              className={`hidden sm:inline-flex h-9 px-4 rounded-full border text-xs font-bold items-center transition-all ${
                isLight
                  ? 'border-black/10 hover:border-black/25 text-[#111114]'
                  : 'border-white/10 hover:border-white/25 text-white'
              }`}
            >
              Studio Editor
            </Link>

            {user ? (
              <button
                onClick={() => setIsUpgradeOpen(true)}
                className="h-9 px-4 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Upgrade Plan</span>
              </button>
            ) : (
              <Link
                to="/signup"
                className="h-9 px-4 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span>Start for Free</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="pt-16 pb-12 text-center px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#E6005A]/10 text-[#E6005A] border border-[#E6005A]/20 mb-4">
          <Flame className="w-3.5 h-3.5" />
          <span>Simple, Credit-Backed Studio Pricing</span>
        </div>

        <h1 className={`text-3xl sm:text-5xl md:text-6xl font-[800] tracking-tight leading-[1.1] ${headingColor}`}>
          Clean more photos. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E6005A] via-[#ff2f7c] to-[#ff7597]">
            Pay only for what you touch.
          </span>
        </h1>

        <p className={`mt-4 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed ${mutedColor}`}>
          Start free with 30 studio credits. Upgrade for lossless 4K export, high-speed batch decluttering, and team collaboration.
        </p>

        {/* BILLING CYCLE SELECTOR */}
        <div className="mt-8 flex items-center justify-center">
          <div
            className={`p-1.5 rounded-2xl border flex items-center gap-1 text-xs font-bold ${
              isLight ? 'bg-white border-black/10 shadow-sm' : 'bg-[#15161d] border-white/10 shadow-inner'
            }`}
          >
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                billingCycle === 'annual'
                  ? 'bg-[#E6005A] text-white shadow-md'
                  : isLight
                  ? 'text-slate-600 hover:text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Yearly Billing</span>
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-black/25 text-white">
                SAVE 20%
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-[#E6005A] text-white shadow-md'
                  : isLight
                  ? 'text-slate-600 hover:text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
          </div>
        </div>
      </section>

      {/* 3 TIER CARDS GRID */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {/* TIER 1: FREE STARTER */}
          <div className={`p-8 rounded-[32px] border flex flex-col justify-between ${cardBg}`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Starter Plan
                </span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-500/10 text-slate-400">
                  Free Forever
                </span>
              </div>
              <h3 className={`text-2xl font-[800] ${headingColor}`}>Free Starter</h3>
              <p className={`text-xs mt-1.5 min-h-[36px] ${mutedColor}`}>
                For occasional cleanups, testing inpainting quality, and quick fixes.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className={`text-4xl font-[800] ${headingColor}`}>$0</span>
                <span className="text-xs text-slate-400">/ forever</span>
              </div>

              <div className="mt-3 text-xs font-bold text-[#E6005A]">
                30 Free Starter Credits
              </div>

              <div className="mt-8 space-y-3.5 border-t pt-6 border-inherit">
                {[
                  '30 initial inpainting credits',
                  'Standard resolution canvas',
                  '1-click smart brush eraser',
                  'Photo to scan single-page view',
                  'Community support & documentation'
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className={mutedColor}>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                onClick={() => navigate(user ? '/editor' : '/signup')}
                className={`w-full py-3.5 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                  isLight
                    ? 'border-black/15 hover:border-black/30 text-black hover:bg-black/5'
                    : 'border-white/15 hover:border-white/30 text-white hover:bg-white/5'
                }`}
              >
                {user ? 'Continue with Free Starter' : 'Start Free (No Card)'}
              </button>
            </div>
          </div>

          {/* TIER 2: PRO CREATOR (FEATURED / MOST POPULAR) */}
          <div
            className={`p-8 rounded-[32px] border-2 border-[#E6005A] flex flex-col justify-between relative shadow-2xl ${
              isLight
                ? 'bg-white shadow-[0_20px_50px_rgba(230,0,90,0.12)]'
                : 'bg-gradient-to-b from-[#1a131b] via-[#161720] to-[#14151b] shadow-[0_20px_60px_rgba(230,0,90,0.25)]'
            }`}
          >
            {/* Most popular glowing badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#E6005A] to-[#ff2f7c] text-white text-[11px] font-black uppercase tracking-wider shadow-md">
              Most Popular
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#E6005A]">
                  Pro Tier
                </span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E6005A]/15 text-[#E6005A]">
                  Best Value
                </span>
              </div>
              <h3 className={`text-2xl font-[800] ${headingColor}`}>Pro Creator</h3>
              <p className={`text-xs mt-1.5 min-h-[36px] ${mutedColor}`}>
                For professional photographers, creative directors, and realtors.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className={`text-4xl font-[800] ${headingColor}`}>
                  ${billingCycle === 'annual' ? '15' : '19'}
                </span>
                <span className="text-xs text-slate-400">
                  / month {billingCycle === 'annual' && '(billed annually)'}
                </span>
              </div>

              <div className="mt-3 text-xs font-bold text-[#E6005A]">
                500 Neural Credits / Month
              </div>

              <div className="mt-8 space-y-3.5 border-t pt-6 border-inherit">
                {[
                  '500 monthly neural credits (rollover up to 90d)',
                  'Lossless 4K & Ultra-HD Exports (keep raw PPI)',
                  'Batch Photo Editor (up to 25 photos at once)',
                  'Document Photo to Scan: multi-page PDF compilation',
                  'Priority CUDA GPU Queue (< 0.5s inference)',
                  'Commercial licensing & zero watermarks',
                  'Priority email & ticket support'
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs font-medium">
                    <Check className="w-4 h-4 text-[#E6005A] shrink-0 stroke-[2.5]" />
                    <span className={headingColor}>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                onClick={() => setIsUpgradeOpen(true)}
                className="w-full py-3.5 rounded-2xl bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(230,0,90,0.35)] hover:shadow-[0_6px_22px_rgba(230,0,90,0.45)] transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Upgrade to Pro Creator</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* TIER 3: STUDIO AGENCY */}
          <div className={`p-8 rounded-[32px] border flex flex-col justify-between ${cardBg}`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-purple-400">
                  Agency Tier
                </span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-400">
                  Full Power
                </span>
              </div>
              <h3 className={`text-2xl font-[800] ${headingColor}`}>Studio Team</h3>
              <p className={`text-xs mt-1.5 min-h-[36px] ${mutedColor}`}>
                For media teams, agencies, and e-commerce studios with high output volume.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className={`text-4xl font-[800] ${headingColor}`}>
                  ${billingCycle === 'annual' ? '39' : '49'}
                </span>
                <span className="text-xs text-slate-400">
                  / month {billingCycle === 'annual' && '(billed annually)'}
                </span>
              </div>

              <div className="mt-3 text-xs font-bold text-purple-400">
                2,500 Neural Credits / Month
              </div>

              <div className="mt-8 space-y-3.5 border-t pt-6 border-inherit">
                {[
                  '2,500 monthly neural credits',
                  'Unlimited batch workspace (up to 100 images)',
                  'Full REST API access for automated pipelines',
                  '5 Team Seats with shared credit pool',
                  'Custom watermark & brand preset library',
                  'Dedicated Slack channel & 99.9% SLA guarantee'
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span className={mutedColor}>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                onClick={() => setIsUpgradeOpen(true)}
                className={`w-full py-3.5 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                  isLight
                    ? 'border-purple-500/30 hover:border-purple-500 text-purple-700 hover:bg-purple-50'
                    : 'border-purple-500/40 hover:border-purple-500 text-purple-300 hover:bg-purple-500/10'
                }`}
              >
                Get Studio Team
              </button>
            </div>
          </div>
        </div>

        {/* PAY-AS-YOU-GO TOP-UP PACKS */}
        <div className={`mt-12 p-8 rounded-[32px] border ${cardBg}`}>
          <div className="max-w-2xl mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E6005A]">
              Pay As You Go
            </span>
            <h3 className={`text-xl font-[800] mt-1 ${headingColor}`}>
              Need one-off credits without a subscription?
            </h3>
            <p className={`text-xs mt-1 ${mutedColor}`}>
              Top-up packs never expire. Buy once and use them across any session.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => setIsUpgradeOpen(true)}
              className={`p-4 rounded-2xl border cursor-pointer hover:border-[#E6005A] transition-all ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'
              }`}
            >
              <div className="text-xs text-slate-400">100 Credits</div>
              <div className={`text-xl font-[800] mt-1 ${headingColor}`}>$9</div>
              <div className="text-[10px] text-emerald-500 font-semibold mt-1">9¢ per photo</div>
            </div>

            <div
              onClick={() => setIsUpgradeOpen(true)}
              className={`p-4 rounded-2xl border cursor-pointer border-[#E6005A]/40 hover:border-[#E6005A] transition-all relative ${
                isLight ? 'bg-slate-50' : 'bg-[#E6005A]/5'
              }`}
            >
              <div className="absolute top-2 right-2 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#E6005A] text-white">
                Best Pack
              </div>
              <div className="text-xs text-[#E6005A] font-bold">300 Credits</div>
              <div className={`text-xl font-[800] mt-1 ${headingColor}`}>$24</div>
              <div className="text-[10px] text-emerald-500 font-semibold mt-1">8¢ per photo</div>
            </div>

            <div
              onClick={() => setIsUpgradeOpen(true)}
              className={`p-4 rounded-2xl border cursor-pointer hover:border-[#E6005A] transition-all ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/5'
              }`}
            >
              <div className="text-xs text-slate-400">1,000 Credits</div>
              <div className={`text-xl font-[800] mt-1 ${headingColor}`}>$59</div>
              <div className="text-[10px] text-emerald-500 font-semibold mt-1">5.9¢ per photo</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-10">
          <h2 className={`text-2xl sm:text-3xl font-[800] tracking-tight ${headingColor}`}>
            Frequently Asked Questions
          </h2>
          <p className={`mt-2 text-xs sm:text-sm ${mutedColor}`}>
            Have questions about billing or credits? We’re here to help.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border overflow-hidden transition-all ${
                isLight ? 'bg-white border-black/5' : 'bg-[#15161d] border-white/5'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className={`text-sm font-bold ${headingColor}`}>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openFaq === idx && (
                <div className={`px-4 sm:px-5 pb-5 text-xs leading-relaxed ${mutedColor}`}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div
          className={`p-10 rounded-[32px] border text-center relative overflow-hidden ${
            isLight
              ? 'bg-gradient-to-r from-white to-[#fcf0f5] border-black/10 shadow-lg'
              : 'bg-gradient-to-r from-[#171822] to-[#20131b] border-white/10 shadow-2xl'
          }`}
        >
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <h3 className={`text-3xl font-[800] tracking-tight ${headingColor}`}>
              Ready to unframe your photography?
            </h3>
            <p className={`text-xs sm:text-sm ${mutedColor}`}>
              Start with 30 free credits. Transform cluttered photos into pristine commercial visuals in under a second.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => navigate(user ? '/editor' : '/signup')}
                className="h-11 px-7 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(230,0,90,0.35)] transition-all cursor-pointer"
              >
                <span>{user ? 'Open Studio Editor' : 'Start Free (30 Credits)'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className={`py-12 border-t text-center text-xs transition-colors ${
          isLight ? 'bg-white border-black/5 text-slate-500' : 'bg-[#0f1014] border-white/5 text-slate-500'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-[#E6005A] text-white flex items-center justify-center">
              <Sparkles className="w-3 h-3" />
            </div>
            <span className={`font-bold ${headingColor}`}>Unframe AI Studio</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-[11px]">
            <Link to="/privacy" className="hover:text-[#E6005A] transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#E6005A] transition-colors">Terms of Service</Link>
            <Link to="/editor" className="hover:text-[#E6005A] transition-colors">Studio Editor</Link>
          </div>
          <p>© {new Date().getFullYear()} Unframe AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
