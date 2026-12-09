import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Layers, Monitor, Smartphone } from 'lucide-react';
import { SceneId, SUITE_TABS, SuiteTabId } from '../data/clearcrowdsData';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { EditorialScene } from './EditorialScenes';

interface ProductSuiteSectionProps {
  onOpenEditor: (scene?: SceneId, title?: string) => void;
}

const BATCH_ITEMS: { id: string; name: string; scene: SceneId; preset: string }[] = [
  { id: 'b1', name: 'living-room-01.jpg', scene: 'room-declutter', preset: 'Room Declutter' },
  { id: 'b2', name: 'piazza-rome-04.jpg', scene: 'remove-crowds', preset: 'Remove Crowds' },
  { id: 'b3', name: 'carafe-studio-09.jpg', scene: 'product-relight', preset: 'Relight & Clean' },
  { id: 'b4', name: 'loft-interior-12.jpg', scene: 'warm-lighting', preset: 'Warm Lighting' },
];

export const ProductSuiteSection: React.FC<ProductSuiteSectionProps> = ({ onOpenEditor }) => {
  const [activeTabId, setActiveTabId] = useState<SuiteTabId>('batch');

  // Batch tab interactive state
  const [selectedBatchIdx, setSelectedBatchIdx] = useState(0);
  const [batchApplied, setBatchApplied] = useState(true);
  const [deviceView, setDeviceView] = useState<'pc' | 'phone'>('pc');

  // Edit Text tab interactive state
  const [ocrHeadline, setOcrHeadline] = useState('WINTER DESIGN');
  const [ocrDate, setOcrDate] = useState('NOV 28 — 2026');
  const [ocrPrice, setOcrPrice] = useState('$32 PASS');

  // Poster Agent tab interactive state
  const [posterStyle, setPosterStyle] = useState<'editorial' | 'minimal' | 'launch'>('editorial');

  // Remove tab interactive state
  const [removePreset, setRemovePreset] = useState<SceneId>('remove-crowds');

  const activeTab = SUITE_TABS.find((t) => t.id === activeTabId) || SUITE_TABS[0];

  return (
    <section
      id="product-suite"
      className="py-[clamp(64px,7vw,108px)] scroll-mt-16"
    >
      <div className="cc2-shell">
        <div className="grid grid-cols-1 gap-9 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-[clamp(36px,5vw,72px)] items-start">
          {/* Left sticky vertical tab nav matching .cc2-feature-nav */}
          <nav
            aria-label="Features"
            className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar lg:sticky lg:top-24 lg:grid lg:content-start lg:gap-2 lg:overflow-visible lg:pb-0"
          >
            {SUITE_TABS.map((tab) => {
              const isActive = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`min-h-[46px] shrink-0 whitespace-nowrap rounded-full px-[18px] text-left text-[0.94rem] font-semibold transition-colors cursor-pointer lg:w-full ${
                    isActive
                      ? 'bg-[var(--cc2-subtle-strong)] text-[var(--cc2-text)]'
                      : 'bg-transparent text-[var(--cc2-muted)] hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)]'
                  }`}
                >
                  {tab.navLabel}
                </button>
              );
            })}
          </nav>

          {/* Right Stage matching .cc2-suite__stage (copy on top, media below on desktop) */}
          <div className="flex min-w-0 flex-col gap-6">
            {/* Top Copy Block */}
            <div className="grid grid-cols-1 items-end gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(230px,0.44fr)] xl:gap-10">
              <div>
                <h2 className="cc2-display-section text-[var(--cc2-text)]">
                  {activeTab.title}
                </h2>
                <p className="mt-4 max-w-[60ch] text-[1rem] leading-[1.7] text-[var(--cc2-muted)]">
                  {activeTab.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenEditor(activeTab.scene, activeTab.navLabel)}
                    className="cc2-button cc2-button--primary"
                  >
                    <span>Start for Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenEditor(activeTab.scene, activeTab.title)}
                    className="cc2-button cc2-button--secondary"
                  >
                    <span>{activeTab.detailsLabel}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Hairline-divided interactive bullet links matching .cc2-suite__copy ul */}
              <ul className="m-0 hidden list-none gap-3 p-0 text-[0.94rem] text-[var(--cc2-muted)] sm:grid">
                {activeTab.bullets.map((b, i) => (
                  <li
                    key={i}
                    className="border-t border-[var(--cc2-line)] pt-3 leading-[1.55]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenEditor(b.presetScene, activeTab.navLabel)}
                      className="text-left transition-colors hover:text-[var(--cc2-text)] cursor-pointer"
                    >
                      {b.text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Dark-Framed Demo Media Stage matching .cc2-demo-media */}
            <div className="relative overflow-hidden rounded-[14px] bg-[#101014] text-[#f6f6f7] border border-white/10">
              {activeTabId === 'batch' && (
                <div className="flex flex-col">
                  {/* Workspace top bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <Layers className="h-3.5 w-3.5 text-[#f20a61]" />
                        <span>Batch Workspace · 4 photos</span>
                      </span>
                      <span className="hidden sm:inline text-zinc-400">
                        {BATCH_ITEMS[selectedBatchIdx].name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center rounded-lg bg-white/8 p-0.5">
                        <button
                          type="button"
                          onClick={() => setDeviceView('pc')}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            deviceView === 'pc' ? 'bg-white text-[#111114]' : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          <Monitor className="h-3.5 w-3.5" />
                          <span>PC</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeviceView('phone')}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            deviceView === 'phone' ? 'bg-white text-[#111114]' : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          <Smartphone className="h-3.5 w-3.5" />
                          <span>Phone</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setBatchApplied((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          batchApplied
                            ? 'bg-[#f20a61] text-white'
                            : 'bg-white/12 text-white hover:bg-white/20'
                        }`}
                      >
                        {batchApplied && <Check className="h-3.5 w-3.5" />}
                        <span>{batchApplied ? 'Cleanup Applied (4/4)' : 'Apply Cleanup to All'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Main workspace canvas */}
                  <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-[minmax(0,1fr)_220px] md:h-[420px]">
                    {/* Active photo preview */}
                    <div className="relative flex items-center justify-center overflow-hidden rounded-[10px] bg-[#18181d] min-h-[260px]">
                      <div
                        className={`relative h-full transition-all duration-200 ${
                          deviceView === 'phone'
                            ? 'w-[220px] my-3 rounded-[22px] border-4 border-zinc-700 overflow-hidden shadow-2xl'
                            : 'w-full'
                        }`}
                      >
                        <BeforeAfterSlider
                          key={`${BATCH_ITEMS[selectedBatchIdx].id}-${batchApplied}`}
                          scene={BATCH_ITEMS[selectedBatchIdx].scene}
                          initialPosition={batchApplied ? 22 : 82}
                          showCornerLabels
                          compactHandle={deviceView === 'phone'}
                          className="h-full w-full"
                        />
                      </div>
                    </div>

                    {/* Batch filmstrip list */}
                    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-1 md:overflow-y-auto no-scrollbar">
                      {BATCH_ITEMS.map((item, idx) => {
                        const selected = idx === selectedBatchIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedBatchIdx(idx)}
                            className={`group flex items-center gap-2.5 rounded-[10px] border p-2 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#f20a61] bg-white/10'
                                : 'border-white/10 bg-white/4 hover:bg-white/8'
                            }`}
                          >
                            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-zinc-900">
                              <EditorialScene
                                scene={item.scene}
                                variant={batchApplied ? 'after' : 'before'}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-white">
                                {item.preset}
                              </p>
                              <p className="truncate text-[11px] text-zinc-400">
                                {batchApplied ? 'Cleaned · Ready' : 'Original'}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTabId === 'edit-text' && (
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(240px,0.75fr)] md:h-[468px]">
                  <div className="relative min-h-[300px] overflow-hidden bg-[#18181d]">
                    <EditorialScene
                      scene="edit-text"
                      variant="after"
                      customText={{
                        headline: ocrHeadline || 'WINTER DESIGN',
                        date: ocrDate || 'NOV 28 — 2026',
                        price: ocrPrice || '$32 PASS',
                      }}
                    />
                  </div>
                  <div className="flex flex-col justify-between border-t border-white/10 bg-[#141418] p-5 md:border-l md:border-t-0">
                    <div>
                      <p className="text-xs font-semibold text-zinc-400">
                        OCR Detected Regions · 3 fields
                      </p>
                      <h3 className="mt-1 text-base font-bold text-white">
                        Edit text directly on the poster
                      </h3>

                      <div className="mt-5 grid gap-3.5">
                        <label className="grid gap-1.5 text-xs font-semibold text-zinc-300">
                          <span>Title line</span>
                          <input
                            type="text"
                            value={ocrHeadline}
                            onChange={(e) => setOcrHeadline(e.target.value)}
                            maxLength={20}
                            className="rounded-lg border border-white/15 bg-white/6 px-3 py-2 text-sm font-medium text-white focus:border-[#f20a61] focus:outline-none"
                          />
                        </label>
                        <label className="grid gap-1.5 text-xs font-semibold text-zinc-300">
                          <span>Event date</span>
                          <input
                            type="text"
                            value={ocrDate}
                            onChange={(e) => setOcrDate(e.target.value)}
                            maxLength={18}
                            className="rounded-lg border border-white/15 bg-white/6 px-3 py-2 text-sm font-medium text-white focus:border-[#f20a61] focus:outline-none"
                          />
                        </label>
                        <label className="grid gap-1.5 text-xs font-semibold text-zinc-300">
                          <span>Ticket price</span>
                          <input
                            type="text"
                            value={ocrPrice}
                            onChange={(e) => setOcrPrice(e.target.value)}
                            maxLength={14}
                            className="rounded-lg border border-white/15 bg-white/6 px-3 py-2 text-sm font-medium text-white focus:border-[#f20a61] focus:outline-none"
                          />
                        </label>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setOcrHeadline('SPRING EXPO');
                        setOcrDate('MAY 12 — 2027');
                        setOcrPrice('$24 PASS');
                      }}
                      className="mt-4 w-full rounded-full bg-white/10 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/18 cursor-pointer"
                    >
                      Try another example copy
                    </button>
                  </div>
                </div>
              )}

              {activeTabId === 'poster-agent' && (
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.3fr)_260px] md:h-[468px]">
                  <div className="relative flex items-center justify-center bg-[#18181d] p-6 min-h-[300px]">
                    <div
                      className={`relative grid w-full max-w-[520px] aspect-[4/3] overflow-hidden rounded-xl shadow-2xl transition-colors duration-200 ${
                        posterStyle === 'editorial'
                          ? 'bg-[#f4efe6] text-[#111114]'
                          : posterStyle === 'minimal'
                          ? 'bg-[#121216] text-white'
                          : 'bg-[#e8edf2] text-[#0f172a]'
                      }`}
                    >
                      <div className="absolute inset-0">
                        <EditorialScene scene="product-relight" variant="after" />
                      </div>
                      <div
                        className={`relative z-10 flex flex-col justify-between p-6 ${
                          posterStyle === 'minimal'
                            ? 'bg-gradient-to-t from-black/75 via-black/25 to-black/40 text-white'
                            : 'bg-gradient-to-t from-black/55 via-transparent to-black/20 text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold tracking-wide">
                          <span>KOVA CERAMICS</span>
                          <span>COLLECTION 04</span>
                        </div>
                        <div>
                          <p className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                            {posterStyle === 'editorial'
                              ? 'Morning Pour, Refined.'
                              : posterStyle === 'minimal'
                              ? 'Matte Stoneware Series'
                              : 'Autumn Studio Drop · 20% Off'}
                          </p>
                          <p className="mt-1 text-xs text-white/85">
                            Cleaned & relit with ClearCrowds Poster Agent
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between border-t border-white/10 bg-[#141418] p-5 md:border-l md:border-t-0">
                    <div>
                      <p className="text-xs font-semibold text-zinc-400">Layout Direction</p>
                      <h3 className="mt-1 text-base font-bold text-white">Poster Agent Presets</h3>
                      <div className="mt-4 grid gap-2">
                        {[
                          { id: 'editorial' as const, label: 'Editorial Feature', sub: 'Warm studio lighting & clean caption' },
                          { id: 'minimal' as const, label: 'Minimal Monochrome', sub: 'High-contrast scrim & bold headline' },
                          { id: 'launch' as const, label: 'Seasonal Campaign', sub: 'Conversion-focused drop framing' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPosterStyle(opt.id)}
                            className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                              posterStyle === opt.id
                                ? 'border-[#f20a61] bg-white/10 text-white'
                                : 'border-white/10 bg-white/4 text-zinc-300 hover:bg-white/8'
                            }`}
                          >
                            <p className="text-sm font-bold">{opt.label}</p>
                            <p className="mt-0.5 text-xs text-zinc-400">{opt.sub}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenEditor('product-relight', 'Poster Agent')}
                      className="cc2-button cc2-button--primary mt-4 w-full !min-h-[40px]"
                    >
                      Open in Poster Agent
                    </button>
                  </div>
                </div>
              )}

              {activeTabId === 'remove' && (
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                    <span className="text-xs font-semibold text-zinc-300">
                      Drag slider to inspect removal precision
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Crowds', scene: 'remove-crowds' as SceneId },
                        { label: 'Room Clutter', scene: 'room-declutter' as SceneId },
                        { label: 'Shadows', scene: 'remove-shadow' as SceneId },
                        { label: 'Power Lines', scene: 'remove-wires' as SceneId },
                      ].map((item) => (
                        <button
                          key={item.scene}
                          type="button"
                          onClick={() => setRemovePreset(item.scene)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                            removePreset === item.scene
                              ? 'bg-[#f20a61] text-white'
                              : 'bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-[340px] md:h-[416px]">
                    <BeforeAfterSlider
                      key={removePreset}
                      scene={removePreset}
                      initialPosition={50}
                      showCornerLabels
                      className="h-full w-full"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
