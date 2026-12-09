import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import { PRICING_TIERS, SceneId } from '../data/clearcrowdsData';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface StudioModalProps {
  open: boolean;
  initialScene: SceneId;
  title: string;
  onClose: () => void;
}

const STUDIO_PRESETS: { id: SceneId; label: string }[] = [
  { id: 'remove-crowds', label: 'Remove Crowds' },
  { id: 'room-declutter', label: 'Room Declutter' },
  { id: 'photo-to-scan', label: 'Photo to Scan' },
  { id: 'remove-shadow', label: 'Remove Shadow' },
  { id: 'edit-text', label: 'Edit Text' },
  { id: 'remove-glasses', label: 'Remove Glasses' },
  { id: 'product-relight', label: 'Relight Product' },
  { id: 'warm-lighting', label: 'Warm Lighting' },
];

export const StudioModal: React.FC<StudioModalProps> = ({
  open,
  initialScene,
  title,
  onClose,
}) => {
  const [scene, setScene] = useState<SceneId>(initialScene);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadFilter, setUploadFilter] = useState<'clean' | 'scan-bw' | 'warm' | 'bright'>('clean');
  const [sliderPos, setSliderPos] = useState(50);
  const [exported, setExported] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setScene(initialScene);
  }, [initialScene]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setSliderPos(50);
  };

  const getCssFilter = () => {
    switch (uploadFilter) {
      case 'scan-bw':
        return 'grayscale(100%) contrast(1.65) brightness(1.08)';
      case 'warm':
        return 'saturate(1.18) sepia(0.18) brightness(1.06)';
      case 'bright':
        return 'brightness(1.16) contrast(1.08)';
      default:
        return 'contrast(1.1) brightness(1.06) saturate(1.08)';
    }
  };

  const handleExport = () => {
    if (uploadedUrl) {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.filter = getCssFilter();
          ctx.drawImage(img, 0, 0);
          const link = document.createElement('a');
          link.download = `clearcrowds-${uploadFilter}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
      };
      img.src = uploadedUrl;
    }
    setExported(true);
    setTimeout(() => setExported(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-[20px] border border-[var(--cc2-line)] bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--cc2-line)] px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold tracking-tight">{title}</h3>
            <p className="text-xs text-[var(--cc2-muted)]">
              Preview before/after cleanup or upload your own photo to adjust and export.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close workspace"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] hover:bg-[var(--cc2-subtle-strong)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[240px_minmax(0,1fr)]">
          {/* Left preset sidebar */}
          <div className="border-b border-[var(--cc2-line)] p-4 md:border-b-0 md:border-r">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--cc2-line)] bg-[var(--cc2-bg)] px-3 py-3 text-xs font-bold text-[var(--cc2-text)] transition-colors hover:border-[var(--cc2-accent)] cursor-pointer"
            >
              <Upload className="h-4 w-4 text-[var(--cc2-accent)]" />
              <span>{uploadedUrl ? 'Replace uploaded photo' : 'Upload your own photo'}</span>
            </button>

            {uploadedUrl ? (
              <div className="mt-4">
                <p className="mb-2 text-xs font-bold text-[var(--cc2-muted)]">Cleanup mode</p>
                <div className="grid gap-1.5">
                  {[
                    { id: 'clean' as const, label: 'Auto Clarity Enhance' },
                    { id: 'bright' as const, label: 'Shadow Lift & Relight' },
                    { id: 'warm' as const, label: 'Warm Interior Tone' },
                    { id: 'scan-bw' as const, label: 'Document Scan (B&W)' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setUploadFilter(f.id)}
                      className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        uploadFilter === f.id
                          ? 'bg-[var(--cc2-accent)] text-white'
                          : 'bg-[var(--cc2-subtle)] text-[var(--cc2-text)] hover:bg-[var(--cc2-subtle-strong)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setUploadedUrl(null)}
                    className="mt-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[var(--cc2-muted)] hover:text-[var(--cc2-text)] cursor-pointer"
                  >
                    Back to sample scenes
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <p className="mb-2 text-xs font-bold text-[var(--cc2-muted)]">Cleanup presets</p>
                <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
                  {STUDIO_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setScene(p.id)}
                      className={`rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        scene === p.id
                          ? 'bg-[var(--cc2-accent)] text-white'
                          : 'bg-transparent text-[var(--cc2-muted)] hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right live stage */}
          <div className="flex flex-col justify-between gap-4 bg-[var(--cc2-bg)] p-5">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-[var(--cc2-line)] bg-[#101014]">
              {uploadedUrl ? (
                <div className="relative h-full w-full select-none">
                  <img
                    src={uploadedUrl}
                    alt="Original uploaded photo"
                    className="h-full w-full object-contain"
                  />
                  <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
                  >
                    <img
                      src={uploadedUrl}
                      alt="Processed photo preview"
                      style={{ filter: getCssFilter() }}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={98}
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    aria-label="Comparison position"
                    className="absolute inset-x-4 bottom-4 z-20 accent-[#e6005a] cursor-ew-resize"
                  />
                </div>
              ) : (
                <BeforeAfterSlider
                  key={scene}
                  scene={scene}
                  initialPosition={50}
                  showCornerLabels
                  className="h-full w-full"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--cc2-muted)]">
                Drag the divider to compare before and after · HD watermark-free output
              </span>
              <button
                type="button"
                onClick={handleExport}
                className="cc2-button cc2-button--primary !min-h-[40px]"
              >
                {exported ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                <span>{exported ? 'Ready for download' : 'Download HD result'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PricingModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPlan: (planName: string) => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({ open, onClose, onSelectPlan }) => {
  const [cycle, setCycle] = useState<'weekly' | 'monthly' | 'annual'>('monthly');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="ClearCrowds Pricing"
    >
      <div
        className="max-h-[92vh] w-full max-w-[980px] overflow-y-auto rounded-[20px] border border-[var(--cc2-line)] bg-[var(--cc2-surface)] p-6 text-[var(--cc2-text)] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Simple credit pricing for every workflow
            </h2>
            <p className="mt-1.5 text-sm text-[var(--cc2-muted)]">
              Start with free credits, buy a one-time pack, or subscribe for batch editing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pricing"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Billing cycle segmented selector */}
        <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
          <div className="inline-flex rounded-full bg-[var(--cc2-subtle)] p-1">
            {(['weekly', 'monthly', 'annual'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCycle(c)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-colors cursor-pointer ${
                  cycle === c
                    ? 'bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-xs'
                    : 'text-[var(--cc2-muted)] hover:text-[var(--cc2-text)]'
                }`}
              >
                {c === 'annual' ? 'Annual · Save 33%' : c}
              </button>
            ))}
          </div>
          <span className="text-xs text-[var(--cc2-muted)] tabular-nums">
            Standard cleanup uses 2 credits per image
          </span>
        </div>

        {/* Tiers Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`flex flex-col justify-between rounded-[16px] border p-5 ${
                tier.highlight
                  ? 'border-[var(--cc2-accent)] bg-[var(--cc2-bg)]'
                  : 'border-[var(--cc2-line)] bg-[var(--cc2-surface)]'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-extrabold">{tier.name}</h3>
                  <span className="text-xs font-bold text-[var(--cc2-accent)] tabular-nums">
                    {tier.credits[cycle]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--cc2-muted)]">{tier.tagline}</p>

                <div className="mt-5 flex items-baseline gap-1 tabular-nums">
                  <span className="text-3xl font-extrabold tracking-tight">
                    {tier.price[cycle]}
                  </span>
                  <span className="text-xs text-[var(--cc2-muted)]">
                    {tier.id === 'pack'
                      ? 'one-time'
                      : cycle === 'weekly'
                      ? '/ week'
                      : '/ month'}
                  </span>
                </div>

                <ul className="mt-5 grid gap-2.5 border-t border-[var(--cc2-line)] pt-4 text-xs text-[var(--cc2-muted)]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cc2-accent)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(tier.name)}
                className={`mt-6 w-full cc2-button !min-h-[42px] ${
                  tier.highlight ? 'cc2-button--primary' : 'cc2-button--secondary'
                }`}
              >
                {tier.id === 'pack' ? 'Buy credits' : `Choose ${tier.name}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SupportDevModalProps {
  open: boolean;
  initialTab: 'developers' | 'contact';
  onClose: () => void;
}

export const SupportDevModal: React.FC<SupportDevModalProps> = ({
  open,
  initialTab,
  onClose,
}) => {
  const [tab, setTab] = useState<'developers' | 'contact'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  if (!open) return null;

  const cliSnippet = `$ clearcrowds edit room.jpg \\\n  --instruction "remove clutter"\n\n✓ image understood\n✓ edit completed\n→ room-clean.jpg`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(
      'clearcrowds edit room.jpg --instruction "remove clutter"'
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || message.trim().length < 6) {
      setError('Please enter a valid email address and a brief message.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Developers and Help Center"
    >
      <div
        className="w-full max-w-[620px] overflow-hidden rounded-[20px] border border-[var(--cc2-line)] bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--cc2-line)] px-6 py-4">
          <div className="inline-flex rounded-full bg-[var(--cc2-subtle)] p-1">
            <button
              type="button"
              onClick={() => setTab('developers')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'developers'
                  ? 'bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-xs'
                  : 'text-[var(--cc2-muted)]'
              }`}
            >
              API, CLI & MCP
            </button>
            <button
              type="button"
              onClick={() => setTab('contact')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'contact'
                  ? 'bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-xs'
                  : 'text-[var(--cc2-muted)]'
              }`}
            >
              Help & Contact
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-9 w-9 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {tab === 'developers' ? (
            <div>
              <h3 className="text-xl font-extrabold tracking-tight">
                Give your agents precise image editing tools.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--cc2-muted)]">
                Use the API, CLI, or Agent skill to run the same image-aware edits from your own workflow.
              </p>

              <div className="mt-5 overflow-hidden rounded-[14px] bg-[#0b0b0d] text-[#9df7c2] border border-white/10">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Terminal className="h-3.5 w-3.5" />
                    clearcrowds-cli
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/18 cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="m-0 overflow-x-auto p-5 font-mono text-[0.84rem] leading-[1.8]">
                  <code>{cliSnippet}</code>
                </pre>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-xl font-extrabold tracking-tight">
                ClearCrowds Help Center
              </h3>
              <p className="mt-1.5 text-sm text-[var(--cc2-muted)]">
                Questions about credits, batch workflows, or commercial exports? Send us a note.
              </p>

              {sent ? (
                <div className="mt-5 rounded-xl border border-[var(--cc2-line)] bg-[var(--cc2-bg)] p-5">
                  <p className="text-sm font-bold text-[var(--cc2-text)]">
                    Message received
                  </p>
                  <p className="mt-1 text-xs text-[var(--cc2-muted)]">
                    Our support team will reply to {email} shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 grid gap-3.5">
                  <label className="grid gap-1.5 text-xs font-bold text-[var(--cc2-text)]">
                    <span>Email address</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.com"
                      className="rounded-xl border border-[var(--cc2-line)] bg-[var(--cc2-bg)] px-3.5 py-2.5 text-sm text-[var(--cc2-text)] focus:border-[var(--cc2-accent)] focus:outline-none"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-bold text-[var(--cc2-text)]">
                    <span>How can we help?</span>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about the photo workflow or question..."
                      className="rounded-xl border border-[var(--cc2-line)] bg-[var(--cc2-bg)] px-3.5 py-2.5 text-sm text-[var(--cc2-text)] focus:border-[var(--cc2-accent)] focus:outline-none"
                    />
                  </label>
                  {error && <p className="text-xs font-semibold text-[var(--cc2-accent)]">{error}</p>}
                  <button type="submit" className="cc2-button cc2-button--primary w-full sm:w-fit">
                    Send message
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
