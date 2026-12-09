import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft, ShieldCheck, Lock, EyeOff, Server, FileText } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

export default function Privacy() {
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
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Zero-Retention Privacy Standard</span>
          </div>
          <h1 className={`text-3xl sm:text-4xl font-[800] tracking-tight ${headingColor}`}>
            Privacy Policy
          </h1>
          <p className={`text-xs sm:text-sm ${mutedColor}`}>
            Last updated: November 26, 2026 • Effective immediately across all Unframe AI services.
          </p>
        </div>

        {/* 3 Privacy Highlights Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className={`p-4 rounded-2xl border ${cardBg}`}>
            <EyeOff className="w-5 h-5 text-[#E6005A] mb-2" />
            <h4 className={`font-bold text-xs ${headingColor}`}>Zero Model Training</h4>
            <p className={`text-[11px] mt-1 ${mutedColor}`}>
              Your uploaded photographs are never used to train public or foundation AI models.
            </p>
          </div>
          <div className={`p-4 rounded-2xl border ${cardBg}`}>
            <Lock className="w-5 h-5 text-emerald-500 mb-2" />
            <h4 className={`font-bold text-xs ${headingColor}`}>256-Bit Encryption</h4>
            <p className={`text-[11px] mt-1 ${mutedColor}`}>
              All file transfers are protected with TLS 1.3 encryption in transit and AES-256 in memory.
            </p>
          </div>
          <div className={`p-4 rounded-2xl border ${cardBg}`}>
            <Server className="w-5 h-5 text-purple-400 mb-2" />
            <h4 className={`font-bold text-xs ${headingColor}`}>Ephemeral Processing</h4>
            <p className={`text-[11px] mt-1 ${mutedColor}`}>
              Original inputs are stored in isolated memory pipelines and automatically purged.
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className={`p-6 sm:p-10 rounded-[32px] border space-y-6 text-xs sm:text-sm leading-relaxed ${cardBg}`}>
          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>1. Information We Collect</h3>
            <p className={mutedColor}>
              When you create an account on Unframe AI, we collect your email address, full name, and encrypted credential tokens. When you use the studio, we temporarily process the image files you upload to detect and erase crowds, text, powerlines, and unwanted objects.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>2. Image Processing & Retention</h3>
            <p className={mutedColor}>
              Unlike social platforms or public generators, Unframe AI treats user visual data as strictly confidential. Images submitted to our neural inpainting pipeline are processed on dedicated GPU inference instances, cached only for the duration of your active editing session, and deleted automatically. We do not retain, distribute, sell, or inspect user images.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>3. Payments & Billing</h3>
            <p className={mutedColor}>
              Payment transactions are processed securely through accredited payment gateways (such as Stripe). Unframe AI never stores your full credit card number, CVV, or banking credentials on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>4. GDPR & CCPA Compliance</h3>
            <p className={mutedColor}>
              Under European General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA), you retain full rights to request access to, export, or permanently delete your account profile and associated metadata at any time by contacting{' '}
              <a href="mailto:privacy@unframe.ai" className="text-[#E6005A] font-semibold underline">
                privacy@unframe.ai
              </a>.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className={`text-base font-bold ${headingColor}`}>5. Contact Information</h3>
            <p className={mutedColor}>
              If you have any questions or concerns regarding our privacy practices, please contact our Data Protection Team at{' '}
              <a href="mailto:support@unframe.ai" className="text-[#E6005A] font-semibold underline">
                support@unframe.ai
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
