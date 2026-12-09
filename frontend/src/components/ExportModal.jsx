import React, { useState } from 'react';
import {
  X,
  Download,
  FileImage,
  Sparkles,
  Sliders,
  Check,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ExportModal({ isOpen, onClose, onDownload, imageUrl, filename = 'unframe_export' }) {
  const { isLight } = useTheme();
  const [format, setFormat] = useState('png'); // 'png' | 'jpg' | 'webp'
  const [resolution, setResolution] = useState('4k'); // '1x' | '4k' | 'web'
  const [quality, setQuality] = useState(100);
  const [stripExif, setStripExif] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleConfirmDownload = async () => {
    setIsExporting(true);

    try {
      if (onDownload) {
        await onDownload({ format, resolution, quality, stripExif });
      } else if (imageUrl) {
        // Direct browser fallback download
        const a = document.createElement('a');
        a.href = imageUrl;
        a.download = `${filename}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } finally {
      setIsExporting(false);
      onClose();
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
          className={`w-full max-w-lg my-auto rounded-3xl border p-5 sm:p-7 shadow-2xl relative transition-all ${
            isLight
              ? 'bg-white border-black/10 text-[#111114]'
              : 'bg-[#15161c] border-white/10 text-slate-100 shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
          }`}
        >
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

        {/* Header */}
        <div className="space-y-1 mb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#E6005A]/15 text-[#E6005A] border border-[#E6005A]/30 mb-1">
            <Download className="w-3.5 h-3.5" />
            <span>Studio Export Engine</span>
          </div>
          <h2 className="text-xl font-[800] tracking-tight">Export Clean Visual</h2>
          <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Select file encoding, output resolution, and privacy preservation.
          </p>
        </div>

        {/* Format Selector Pills */}
        <div className="space-y-1.5 mb-4">
          <label className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            Output Format
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'png', name: 'PNG', desc: 'Lossless & transparent' },
              { id: 'jpg', name: 'JPG', desc: 'Web photography' },
              { id: 'webp', name: 'WEBP', desc: 'Ultra-compact next-gen' }
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${format === f.id
                  ? 'border-[#E6005A] bg-[#E6005A]/5 ring-2 ring-[#E6005A]/30'
                  : isLight
                    ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                  }`}
              >
                <div className="font-extrabold text-xs flex items-center justify-between">
                  <span>{f.name}</span>
                  {format === f.id && <Check className="w-3.5 h-3.5 text-[#E6005A]" />}
                </div>
                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {f.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Resolution Scale Options */}
        <div className="space-y-1.5 mb-4">
          <label className={`text-xs font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            Resolution Scale
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: '4k', name: '4K Ultra HD', scale: '2x (Up to 3840px)' },
              { id: '1x', name: 'Original', scale: '1x Native PPI' },
              { id: 'web', name: 'Web Balanced', scale: '0.5x Fast Preview' }
            ].map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setResolution(r.id)}
                className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${resolution === r.id
                  ? 'border-[#E6005A] bg-[#E6005A]/5 ring-2 ring-[#E6005A]/30'
                  : isLight
                    ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                  }`}
              >
                <div className="font-extrabold text-[11px]">{r.name}</div>
                <div className={`text-[9.5px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {r.scale}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Quality Slider (for JPG & WEBP) */}
        {format !== 'png' && (
          <div className="space-y-1.5 mb-4">
            <div className="flex justify-between text-xs font-bold">
              <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>Compression Quality</span>
              <span className="text-[#E6005A]">{quality}%</span>
            </div>
            <input
              type="range"
              min="60"
              max="100"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-[#E6005A] cursor-pointer"
            />
          </div>
        )}

        {/* Privacy EXIF Stripping Checkbox */}
        <div
          onClick={() => setStripExif(!stripExif)}
          className={`p-3 rounded-2xl border flex items-center justify-between mb-5 cursor-pointer ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.03] border-white/10'
            }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <div>
              <div className="text-xs font-bold">Strip GPS & Device Metadata</div>
              <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Removes camera serial numbers and location coordinates for privacy.
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={stripExif}
            onChange={() => { }}
            className="w-4 h-4 accent-[#E6005A] cursor-pointer"
          />
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleConfirmDownload}
          disabled={isExporting}
          className="w-full py-3.5 px-4 rounded-2xl bg-[#E6005A] hover:bg-[#d90055] text-white text-xs font-[800] flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(230,0,90,0.35)] hover:shadow-[0_6px_22px_rgba(230,0,90,0.45)] transition-all cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>
            {isExporting ? 'Packaging Export...' : `Download ${format.toUpperCase()} (${resolution.toUpperCase()})`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
  );
}
