import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { REMOVE_CATEGORIES, SceneId } from '../data/clearcrowdsData';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { EditorialScene } from './EditorialScenes';

interface InteractiveStagesProps {
  onOpenEditor: (scene?: SceneId, title?: string) => void;
}

export const EditorialTextSection: React.FC<InteractiveStagesProps> = ({ onOpenEditor }) => {
  const [textMode, setTextMode] = useState<'text' | 'number' | 'date'>('text');
  const [headline, setHeadline] = useState('WINTER DESIGN');
  const [price, setPrice] = useState('$32 PASS');
  const [dateValue, setDateValue] = useState('NOV 28 — 2026');

  return (
    <section
      id="editorial-text"
      className="py-[clamp(64px,7vw,98px)] bg-[var(--cc2-band)] scroll-mt-16"
    >
      <div className="cc2-shell grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(240px,0.38fr)_minmax(0,1fr)] lg:gap-[clamp(40px,7vw,108px)]">
        {/* Left Editorial Copy */}
        <div>
          <h2 className="cc2-heading-feature text-[var(--cc2-text)]">
            Change the words. Keep the photo.
          </h2>
          <p className="mt-4 max-w-[60ch] text-[1rem] leading-[1.7] text-[var(--cc2-muted)]">
            OCR finds the text. Select a word, number, or date, then replace it without rebuilding the design.
          </p>

          {/* Inline dot-separated interactive labels matching .cc2-inline-labels */}
          <div className="cc2-inline-labels mt-6" role="tablist" aria-label="Text editing modes">
            {[
              { id: 'text' as const, label: 'Edit Text' },
              { id: 'number' as const, label: 'Edit Numbers' },
              { id: 'date' as const, label: 'Dates' },
            ].map((item) => (
              <span key={item.id} className="cc2-inline-label-item">
                <button
                  type="button"
                  role="tab"
                  aria-selected={textMode === item.id}
                  onClick={() => setTextMode(item.id)}
                  className={`transition-colors cursor-pointer ${
                    textMode === item.id
                      ? 'text-[var(--cc2-text)] underline decoration-[var(--cc2-accent)] decoration-2 underline-offset-4'
                      : 'text-[var(--cc2-muted)] hover:text-[var(--cc2-text)]'
                  }`}
                >
                  {item.label}
                </button>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenEditor('edit-text', 'Edit Text in Image')}
            className="mt-6 inline-flex min-h-[46px] items-center gap-2 text-[0.94rem] font-bold text-[var(--cc2-text)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
          >
            <span>Edit Text</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Right Interactive OCR Stage matching .cc2-demo-media */}
        <figure className="m-0 overflow-hidden rounded-[14px] bg-[#101014] border border-[var(--cc2-line)]">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <EditorialScene
              scene="edit-text"
              variant="after"
              customText={{ headline, date: dateValue, price }}
            />
            {/* Interactive OCR bounding bar at bottom of stage */}
            <div className="absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#111114]/88 px-3.5 py-2.5 text-white backdrop-blur-md border border-white/12">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                <span className="text-[#f20a61] font-bold">OCR</span>
                <span>
                  {textMode === 'text'
                    ? 'Selected heading'
                    : textMode === 'number'
                    ? 'Selected number'
                    : 'Selected date'}
                </span>
              </div>
              <div className="flex flex-1 items-center justify-end gap-2">
                {textMode === 'text' && (
                  <input
                    type="text"
                    aria-label="Edit poster headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    maxLength={20}
                    className="w-full max-w-[220px] rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#f20a61] focus:outline-none"
                  />
                )}
                {textMode === 'number' && (
                  <input
                    type="text"
                    aria-label="Edit poster price"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    maxLength={14}
                    className="w-full max-w-[180px] rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-mono font-semibold text-white focus:border-[#f20a61] focus:outline-none"
                  />
                )}
                {textMode === 'date' && (
                  <input
                    type="text"
                    aria-label="Edit poster date"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                    maxLength={18}
                    className="w-full max-w-[200px] rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#f20a61] focus:outline-none"
                  />
                )}
              </div>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
};

export const RemoveShowcaseSection: React.FC<InteractiveStagesProps> = ({ onOpenEditor }) => {
  const [selectedId, setSelectedId] = useState(REMOVE_CATEGORIES[0].id);
  const currentCategory =
    REMOVE_CATEGORIES.find((c) => c.id === selectedId) || REMOVE_CATEGORIES[0];

  return (
    <section
      id="remove-showcase"
      className="py-[clamp(64px,7vw,98px)] scroll-mt-16"
    >
      <div className="cc2-shell">
        {/* Heading row matching .cc2-remove__heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end md:gap-10">
          <div>
            <h2 className="cc2-heading-feature text-[var(--cc2-text)]">
              Remove what does not belong.
            </h2>
            <p className="mt-4 max-w-[65ch] text-[1rem] leading-[1.7] text-[var(--cc2-muted)]">
              Clean people, clutter, emoji, glasses, objects, and shadows while keeping the rest of the image intact.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenEditor(currentCategory.scene, `Remove ${currentCategory.label}`)}
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 text-[0.94rem] font-bold text-[var(--cc2-text)] transition-colors hover:text-[var(--cc2-accent)] whitespace-nowrap cursor-pointer"
          >
            <span>Remove People</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Wide Interactive Comparison Stage matching .cc2-remove .cc2-demo-media (2.25/1 desktop, 4/3 mobile) */}
        <figure className="m-0 overflow-hidden rounded-[14px] bg-[#101014]">
          <div className="aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-[2.25/1]">
            <BeforeAfterSlider
              key={currentCategory.id}
              scene={currentCategory.scene}
              initialPosition={50}
              showCornerLabels
              ariaLabel={`Compare before and after removing ${currentCategory.label}`}
              className="h-full w-full"
            />
          </div>
        </figure>

        {/* Centered Inline Labels matching .cc2-inline-labels--center */}
        <div
          className="cc2-inline-labels mt-6 justify-center"
          role="tablist"
          aria-label="Removal categories"
        >
          {REMOVE_CATEGORIES.map((cat) => (
            <span key={cat.id} className="cc2-inline-label-item">
              <button
                type="button"
                role="tab"
                aria-selected={cat.id === selectedId}
                onClick={() => setSelectedId(cat.id)}
                className={`transition-colors cursor-pointer ${
                  cat.id === selectedId
                    ? 'text-[var(--cc2-text)] underline decoration-[var(--cc2-accent)] decoration-2 underline-offset-4'
                    : 'text-[var(--cc2-muted)] hover:text-[var(--cc2-text)]'
                }`}
              >
                {cat.label}
              </button>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export const PhotoToScanSection: React.FC<InteractiveStagesProps> = ({ onOpenEditor }) => {
  const [scanMode, setScanMode] = useState<'color' | 'grayscale' | 'bw'>('color');

  return (
    <section
      id="photo-to-scan"
      className="border-t border-[var(--cc2-line)] py-[clamp(64px,7vw,98px)] scroll-mt-16"
    >
      <div className="cc2-shell grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-[clamp(32px,6vw,88px)]">
        {/* Left Copy */}
        <div>
          <h2 className="cc2-heading-feature text-[var(--cc2-text)]">
            Photo to Scan: Turn a Document Photo into a Scan
          </h2>
          <p className="mt-5 max-w-[48ch] text-[1rem] leading-[1.7] text-[var(--cc2-muted)]">
            Straighten a photographed page, crop the surroundings and reduce uneven light. Choose color, grayscale or black and white, then review the result before downloading an image or a single-page PDF.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenEditor('photo-to-scan', 'Photo to Scan')}
              className="cc2-button cc2-button--primary"
            >
              <span>Turn a photo into a scan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-col items-start">
            <button
              type="button"
              onClick={() => onOpenEditor('photo-to-scan', 'Combine Scans into PDF')}
              className="inline-flex min-h-[44px] items-center gap-2 text-[0.94rem] font-bold text-[var(--cc2-text)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
            >
              <span>Combine scans into one PDF</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const faqEl = document.getElementById('faq');
                faqEl?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 text-[0.94rem] font-bold text-[var(--cc2-text)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
            >
              <span>Read the photo to scan guide</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Interactive Scan Comparison */}
        <figure className="m-0 min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[var(--cc2-muted)]">
              Output scan mode
            </span>
            <div className="inline-flex items-center gap-1 rounded-lg bg-[var(--cc2-subtle)] p-1">
              {[
                { id: 'color' as const, label: 'Color' },
                { id: 'grayscale' as const, label: 'Grayscale' },
                { id: 'bw' as const, label: 'Black & White' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setScanMode(m.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    scanMode === m.id
                      ? 'bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-xs'
                      : 'text-[var(--cc2-muted)] hover:text-[var(--cc2-text)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="aspect-[4/3] overflow-hidden rounded-[12px] bg-[#e8e3d8] border border-[var(--cc2-line)]">
            <BeforeAfterSlider
              scene="photo-to-scan"
              initialPosition={50}
              scanColorMode={scanMode}
              ariaLabel="Drag to compare the document photo and scan effect"
              className="h-full w-full"
            />
          </div>

          <figcaption className="mt-3 text-[0.82rem] leading-relaxed text-[var(--cc2-muted)]">
            Drag to compare the photo and scan effect. Illustrative example. Compare all text and marks with your original.
          </figcaption>
        </figure>
      </div>
    </section>
  );
};
