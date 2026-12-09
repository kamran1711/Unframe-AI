import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Check,
  Zap,
  ShieldCheck,
  CreditCard,
  Crown,
  Layers,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function UpgradeModal({ isOpen, onClose }) {
  const { user, profile, addCredits } = useAuth();
  const { isLight } = useTheme();
  const [selectedPlan, setSelectedPlan] = useState('pro'); // 'pro' | 'pack' | 'agency'
  const [billingCycle, setBillingCycle] = useState('annual'); // 'monthly' | 'annual'
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  if (!isOpen) return null;

  const handleSimulatedCheckout = async () => {
    setIsProcessing(true);
    // Simulate instantaneous payment processing
    setTimeout(() => {
      let creditsToAdd = 500;
      let newTier = 'Pro Creator';
      if (selectedPlan === 'pack') {
        creditsToAdd = 250;
        newTier = profile?.tier || 'Free';
      } else if (selectedPlan === 'agency') {
        creditsToAdd = 2500;
        newTier = 'Studio Agency';
      }

      if (addCredits) {
        addCredits(creditsToAdd, newTier);
      }
      setIsProcessing(false);
      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        onClose();
      }, 1600);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md p-4 sm:p-6 animate-in fade-in font-['Manrope',sans-serif]"
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center py-6 sm:py-10">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-xl my-auto rounded-3xl border p-5 sm:p-8 shadow-2xl relative transition-all ${
            isLight
              ? 'bg-white border-black/10 text-[#111114]'
              : 'bg-[#15161c] border-white/10 text-slate-100 shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
          }`}
        >
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-[#E6005A]/15 blur-[90px] pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl border transition-colors cursor-pointer ${isLight
            ? 'border-black/10 text-slate-500 hover:text-black hover:bg-black/5'
            : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
        >
          <X className="w-4 h-4" />
        </button>

        {successMsg ? (
          <div className="py-12 text-center space-y-3 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-2xl font-[800] tracking-tight">Studio Account Upgraded!</h3>
            <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Credits have been credited to your account. 4K lossless exports are unlocked.
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="space-y-1.5 mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#E6005A]/15 text-[#E6005A] border border-[#E6005A]/30 mb-1">
                <Crown className="w-3.5 h-3.5" />
                <span>Upgrade Unframe AI Studio</span>
              </div>
              <h2 className="text-2xl font-[800] tracking-tight">
                Unlock 4K Export & Batch Inpainting
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                Current balance: <span className="font-bold text-[#E6005A]">{profile?.credits_remaining ?? 30} credits</span>. Pick a plan or top-up pack to continue without interruption.
              </p>
            </div>

            {/* Cycle Selector */}
            <div className="flex items-center justify-center mb-5">
              <div
                className={`p-1 rounded-xl border flex items-center gap-1 text-xs font-bold ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/10'
                  }`}
              >
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${billingCycle === 'annual'
                    ? 'bg-[#E6005A] text-white shadow-sm'
                    : isLight
                      ? 'text-slate-600'
                      : 'text-slate-400'
                    }`}
                >
                  Yearly Billing (-20%)
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${billingCycle === 'monthly'
                    ? 'bg-[#E6005A] text-white shadow-sm'
                    : isLight
                      ? 'text-slate-600'
                      : 'text-slate-400'
                    }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* Plan Cards Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {/* Pro Creator Plan */}
              <div
                onClick={() => setSelectedPlan('pro')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all relative ${selectedPlan === 'pro'
                  ? 'border-[#E6005A] bg-[#E6005A]/5 ring-2 ring-[#E6005A]/30'
                  : isLight
                    ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
              >
                <div className="absolute top-2 right-2 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#E6005A] text-white">
                  Popular
                </div>
                <div className="font-extrabold text-sm">Pro Creator</div>
                <div className="mt-2 text-xl font-[800]">
                  ${billingCycle === 'annual' ? '15' : '19'}
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
                <div className="text-[11px] font-semibold text-[#E6005A] mt-1">500 Credits/mo</div>
                <div className={`text-[10px] mt-2 space-y-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <div>✓ Lossless 4K Export</div>
                  <div>✓ Batch of 25 Photos</div>
                  <div>✓ Priority GPU Queue</div>
                </div>
              </div>

              {/* Instant Credit Pack */}
              <div
                onClick={() => setSelectedPlan('pack')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${selectedPlan === 'pack'
                  ? 'border-[#E6005A] bg-[#E6005A]/5 ring-2 ring-[#E6005A]/30'
                  : isLight
                    ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
              >
                <div className="font-extrabold text-sm">Credit Pack</div>
                <div className="mt-2 text-xl font-[800]">
                  $19
                  <span className="text-xs font-normal text-slate-400"> once</span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-500 mt-1">250 Top-Up Credits</div>
                <div className={`text-[10px] mt-2 space-y-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <div>✓ No recurring bill</div>
                  <div>✓ Never expire</div>
                  <div>✓ Instant top-up</div>
                </div>
              </div>

              {/* Studio Agency Plan */}
              <div
                onClick={() => setSelectedPlan('agency')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${selectedPlan === 'agency'
                  ? 'border-[#E6005A] bg-[#E6005A]/5 ring-2 ring-[#E6005A]/30'
                  : isLight
                    ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
              >
                <div className="font-extrabold text-sm">Studio Team</div>
                <div className="mt-2 text-xl font-[800]">
                  ${billingCycle === 'annual' ? '39' : '49'}
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
                <div className="text-[11px] font-semibold text-purple-400 mt-1">2,500 Credits/mo</div>
                <div className={`text-[10px] mt-2 space-y-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <div>✓ 100 Batch Workspace</div>
                  <div>✓ Commercial API</div>
                  <div>✓ 5 Team Seats</div>
                </div>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              type="button"
              onClick={handleSimulatedCheckout}
              disabled={isProcessing}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(230,0,90,0.35)] hover:shadow-[0_6px_22px_rgba(230,0,90,0.45)] transition-all cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Activating Plan...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>
                    Confirm & Activate{' '}
                    {selectedPlan === 'pro'
                      ? 'Pro Creator ($15/mo)'
                      : selectedPlan === 'pack'
                        ? '250 Credits Pack ($19)'
                        : 'Studio Team ($39/mo)'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Footer Trust Elements */}
            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-inherit">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>256-Bit SSL Encrypted Checkout</span>
              </div>
              <div>Cancel anytime • 14-day refund policy</div>
            </div>
          </>
        )}
      </div>
    </div>
  </div>
  );
}
