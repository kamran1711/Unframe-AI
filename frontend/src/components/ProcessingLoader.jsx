import React from 'react';
import { Loader2, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function ProcessingLoader({ step = "inpainting", title }) {
  const isDocScan = step === "scanning";
  const defaultTitle = isDocScan
    ? "Document Scan & Perspective Enhancement"
    : "Unframe AI Neural Reconstruction";
  const displayTitle = title || defaultTitle;

  const defaultSteps = [
    { key: "uploading", label: "Uploading Photograph" },
    { key: "detecting", label: "Identifying Clutter Objects (Grounding DINO)" },
    { key: "segmenting", label: "Computing Precision Mask Boundaries" },
    { key: "inpainting", label: "LaMa Neural Inpainting & Background Synthesis" },
    { key: "finalizing", label: "LAB Color Calibration & Texture Refinement" },
  ];

  const scanSteps = [
    { key: "detecting", label: "Detecting Document Geometry & 4 Corners" },
    { key: "scanning", label: "4-Corner Perspective Deskew & Un-warping" },
    { key: "finalizing", label: "De-shadowing & Adaptive High-Contrast Tuning" },
  ];

  const steps = isDocScan ? scanSteps : defaultSteps;
  const currentIdx = steps.findIndex(s => s.key === step);
  const activeIdx = currentIdx === -1 ? (isDocScan ? 1 : 3) : currentIdx;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-['Manrope',sans-serif]">
      <div className="bg-[#16171b]/95 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-white/[0.1] text-center animate-in fade-in zoom-in-95 duration-200 backdrop-blur-2xl">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#e6005a]/15 text-[#e6005a] flex items-center justify-center border border-[#e6005a]/30 shadow-[0_0_24px_rgba(230,0,90,0.25)]">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>

        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="mt-1 text-xs text-slate-400">
          Reconstructing continuous perspective, lighting, and textures.
        </p>

        {/* Pipeline Progress Steps */}
        <div className="mt-6 space-y-2.5 text-left">
          {steps.map((s, idx) => {
            const isDone = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            return (
              <div
                key={s.key}
                className={`flex items-center space-x-3 text-xs p-2.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-[#e6005a]/10 border-[#e6005a]/30 text-white font-semibold shadow-[0_0_12px_rgba(230,0,90,0.15)]'
                    : isDone
                    ? 'border-transparent text-slate-300'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#e6005a] shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-[#e6005a] animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-white/[0.15] shrink-0" />
                )}
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-white/[0.08] text-[11px] text-slate-400 flex items-center justify-center space-x-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#e6005a] inline mr-1" />
          <span>Full-resolution preservation • 100% texture continuity</span>
        </div>
      </div>
    </div>
  );
}
