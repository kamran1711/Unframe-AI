import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Globe,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import {
  DIFFERENCE_POINTS,
  FAQ_ITEMS,
  INDUSTRIES,
  LANGUAGES,
  SceneId,
  WATERFALL_ROW_1,
  WATERFALL_ROW_2,
} from './data/clearcrowdsData';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { ClearCrowdsLogoMark, Header } from './components/Header';
import {
  EditorialTextSection,
  PhotoToScanSection,
  RemoveShowcaseSection,
} from './components/InteractiveStages';
import { ProductSuiteSection } from './components/ProductSuiteSection';
import { PricingModal, StudioModal, SupportDevModal } from './components/StudioModal';

const AppleIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.97 1.08.08 2.16-.54 2.83-1.34z" />
  </svg>
);

const PlayStoreIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M3.61 1.814L13.793 12 3.61 22.186a1.48 1.48 0 0 1-.61-1.2V3.014c0-.49.24-.927.61-1.2zm11.24 11.24l2.737 2.737-11.584 6.535 8.847-9.272zm3.814-2.152l1.824 1.03c.683.385.683 1.351 0 1.736l-1.824 1.03-3.08-3.08 3.08-3.08v.001l0 2.363zM6.003 1.674l11.584 6.535-2.737 2.737L6.003 1.674z" />
  </svg>
);

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [waterfallPaused, setWaterfallPaused] = useState(false);

  // Interactive modals state
  const [editorState, setEditorState] = useState<{
    open: boolean;
    scene: SceneId;
    title: string;
  }>({ open: false, scene: 'remove-crowds', title: 'ClearCrowds Studio' });

  const [pricingOpen, setPricingOpen] = useState(false);
  const [supportModal, setSupportModal] = useState<{
    open: boolean;
    tab: 'developers' | 'contact';
  }>({ open: false, tab: 'contact' });

  // FAQ state
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0]);

  // Footer language selector state
  const [language, setLanguage] = useState('English');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  // Quiet feedback notice for mobile app / policy links
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
  }, [theme]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const openEditor = (scene: SceneId = 'remove-crowds', title = 'ClearCrowds Studio') => {
    setEditorState({ open: true, scene, title });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <main
      id="top"
      data-theme={theme}
      className="cc-home-v2 min-h-screen bg-[var(--cc2-bg)] text-[var(--cc2-text)] transition-colors duration-200"
    >
      {/* Top Sticky Navigation */}
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenEditor={openEditor}
        onOpenPricing={() => setPricingOpen(true)}
        onNavigateSection={scrollToSection}
      />

      {/* 1. HERO SECTION */}
      <section className="pt-[clamp(48px,5vw,76px)] pb-[clamp(58px,6vw,88px)]">
        <div className="cc2-shell max-w-[860px] text-center">
          <h1 className="cc2-display-hero mx-auto text-[var(--cc2-text)]">
            Any photo. Fixed in one click.
          </h1>
          <p className="mx-auto mt-6 max-w-[690px] text-[clamp(1rem,1.4vw,1.18rem)] leading-[1.7] text-[var(--cc2-muted)]">
            Use AI to clean, retouch, and transform photos into the look you want, without opening a complex editor.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 sm:gap-[18px]">
            <button
              type="button"
              onClick={() => openEditor('remove-crowds', 'ClearCrowds Photo Editor')}
              className="cc2-button cc2-button--primary"
            >
              <span>Start for Free</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex flex-wrap items-center justify-center gap-3" aria-label="Download ClearCrowds app">
              <button
                type="button"
                onClick={() => showNotice('ClearCrowds for iOS is available on the App Store.')}
                className="cc2-button cc2-button--secondary"
              >
                <AppleIcon className="h-4 w-4" />
                <span>App Store</span>
              </button>
              <button
                type="button"
                onClick={() => showNotice('ClearCrowds for Android is available on Google Play.')}
                className="cc2-button cc2-button--secondary"
              >
                <PlayStoreIcon className="h-4 w-4" />
                <span>Google Play</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dual-Track Counter-Scrolling Before/After Waterfall matching .cc2-waterfall */}
        <div
          className="cc2-waterfall mt-[clamp(38px,5vw,64px)] grid gap-3.5 overflow-hidden"
          data-paused={waterfallPaused ? 'true' : 'false'}
        >
          {/* Row 1 */}
          <div className="cc2-waterfall-track">
            {[...WATERFALL_ROW_1, ...WATERFALL_ROW_1].map((card, i) => (
              <figure
                key={`${card.id}-${i}`}
                className="relative m-0 w-[clamp(220px,21vw,310px)] shrink-0 aspect-[4/3] overflow-hidden rounded-[14px] bg-[var(--cc2-surface)]"
              >
                <BeforeAfterSlider
                  scene={card.scene}
                  initialPosition={card.initialPos}
                  compactHandle
                  ariaLabel={card.label}
                  actionAriaLabel={card.label}
                  onActionClick={() => openEditor(card.scene, card.label)}
                  onInteractChange={setWaterfallPaused}
                  className="h-full w-full"
                />
              </figure>
            ))}
          </div>

          {/* Row 2 (reverse direction) */}
          <div className="cc2-waterfall-track cc2-waterfall-track--reverse">
            {[...WATERFALL_ROW_2, ...WATERFALL_ROW_2].map((card, i) => (
              <figure
                key={`${card.id}-${i}`}
                className="relative m-0 w-[clamp(220px,21vw,310px)] shrink-0 aspect-[4/3] overflow-hidden rounded-[14px] bg-[var(--cc2-surface)]"
              >
                <BeforeAfterSlider
                  scene={card.scene}
                  initialPosition={card.initialPos}
                  compactHandle
                  ariaLabel={card.label}
                  actionAriaLabel={card.label}
                  onActionClick={() => openEditor(card.scene, card.label)}
                  onInteractChange={setWaterfallPaused}
                  className="h-full w-full"
                />
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 2. PRODUCT SUITE SECTION */}
      <ProductSuiteSection onOpenEditor={openEditor} />

      {/* 3. EDITORIAL FEATURE: EDIT TEXT */}
      <EditorialTextSection onOpenEditor={openEditor} />

      {/* 4. REMOVE SHOWCASE */}
      <RemoveShowcaseSection onOpenEditor={openEditor} />

      {/* 5. PHOTO TO SCAN */}
      <PhotoToScanSection onOpenEditor={openEditor} />

      {/* 6. INDUSTRIES SECTION matching .cc2-industries */}
      <section
        id="industries"
        className="bg-[var(--cc2-band)] py-[clamp(64px,7vw,98px)] scroll-mt-16"
      >
        <div className="cc2-shell">
          <h2 className="cc2-display-section max-w-[860px] text-[var(--cc2-text)]">
            Built for the work behind the image.
          </h2>

          <div className="mt-6">
            {INDUSTRIES.map((industry, rowIdx) => (
              <article
                key={industry.title}
                className={`grid grid-cols-1 items-center gap-8 py-9 lg:grid-cols-[minmax(220px,0.32fr)_minmax(0,1fr)] lg:gap-[clamp(32px,6vw,84px)] ${
                  rowIdx < INDUSTRIES.length - 1 ? 'border-b border-[var(--cc2-line)]' : ''
                }`}
              >
                <div>
                  <h3 className="cc2-heading-industry text-[var(--cc2-text)]">
                    {industry.title}
                  </h3>
                  <p className="mt-4 max-w-[44ch] text-[1rem] leading-[1.7] text-[var(--cc2-muted)]">
                    {industry.description}
                  </p>
                </div>

                {/* 3 Comparison Preset Cards */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {industry.presets.map((preset) => (
                    <div key={preset.title} className="min-w-0">
                      <div className="aspect-[4/3] overflow-hidden rounded-[12px] bg-[var(--cc2-surface)]">
                        <BeforeAfterSlider
                          scene={preset.scene}
                          initialPosition={50}
                          compactHandle
                          ariaLabel={`${preset.title} before and after comparison`}
                          className="h-full w-full"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => openEditor(preset.scene, preset.title)}
                        className="group relative mt-3 grid w-full gap-0.5 pr-7 text-left cursor-pointer"
                      >
                        <small className="text-[0.72rem] font-medium text-[var(--cc2-muted)]">
                          {preset.category}
                        </small>
                        <strong className="truncate text-[0.95rem] font-bold text-[var(--cc2-text)] transition-colors group-hover:text-[var(--cc2-accent)]">
                          {preset.title}
                        </strong>
                        <ArrowUpRight className="absolute right-0 top-1 h-4 w-4 text-[var(--cc2-accent)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DIFFERENCE SECTION matching .cc2-difference */}
      <section className="py-[clamp(64px,7vw,98px)]">
        <div className="cc2-shell grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(280px,0.56fr)_minmax(0,1fr)] lg:gap-[clamp(48px,8vw,132px)]">
          <h2 className="cc2-heading-difference text-[var(--cc2-text)]">
            Made for people who need the result, not the software.
          </h2>

          <div className="grid grid-cols-1 gap-x-9 sm:grid-cols-2">
            {DIFFERENCE_POINTS.map((point) => (
              <p
                key={point}
                className="m-0 border-t border-[var(--cc2-line)] py-6 text-[1rem] leading-[1.65] text-[var(--cc2-muted)]"
              >
                {point}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION matching .cc2-faq */}
      <section
        id="faq"
        className="bg-[var(--cc2-band)] py-[clamp(64px,7vw,98px)] scroll-mt-16"
      >
        <div className="cc2-shell">
          <h2 className="cc2-heading-feature mb-10 text-[var(--cc2-text)]">
            Frequently asked questions
          </h2>

          <div className="border-t border-[var(--cc2-line)]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndices.includes(idx);
              return (
                <div key={item.question} className="border-b border-[var(--cc2-line)]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-[1rem] font-bold text-[var(--cc2-text)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <Plus
                      className={`h-5 w-5 shrink-0 text-[var(--cc2-text)] transition-transform duration-200 ${
                        isOpen ? 'rotate-45 text-[var(--cc2-accent)]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="m-0 -mt-1 max-w-[780px] pb-6 text-[1rem] leading-[1.7] text-[var(--cc2-muted)]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setSupportModal({ open: true, tab: 'contact' })}
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 text-[0.94rem] font-bold text-[var(--cc2-text)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
          >
            Need help? Visit our help center.
          </button>
        </div>
      </section>

      {/* 9. FINAL CTA SECTION matching .cc2-final */}
      <section className="py-[clamp(84px,9vw,132px)] text-center">
        <div className="cc2-shell">
          <h2 className="cc2-display-final mx-auto max-w-[900px] text-[var(--cc2-text)]">
            Bring the photo. Leave with the finished visual.
          </h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => openEditor('remove-crowds', 'Clean a photo')}
              className="cc2-button cc2-button--primary"
            >
              <span>Clean a photo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('industries')}
              className="cc2-button cc2-button--secondary"
            >
              Explore templates
            </button>
          </div>
        </div>
      </section>

      {/* 10. FOOTER matching .cc2-footer */}
      <footer className="bg-[var(--cc2-band)] pt-[52px] pb-6">
        <div className="cc2-shell">
          <div className="grid grid-cols-2 gap-9 md:grid-cols-[minmax(240px,1.5fr)_repeat(3,minmax(120px,0.75fr))]">
            {/* Brand column */}
            <div className="col-span-2 md:col-span-1">
              <span className="inline-flex items-center gap-2.5 text-[1.02rem] font-extrabold text-[var(--cc2-text)]">
                <ClearCrowdsLogoMark size={28} />
                <span>ClearCrowds</span>
              </span>
              <p className="mt-3 max-w-[30ch] text-[0.92rem] leading-relaxed text-[var(--cc2-muted)]">
                Keep the shot. Remove the distraction.
              </p>

              {/* Featured listings text attribution (clean unboxed metadata) */}
              <div
                aria-label="ClearCrowds featured listings"
                className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[var(--cc2-muted)]"
              >
                <span>Featured on Uneed</span>
                <span aria-hidden="true">·</span>
                <span>There&apos;s An AI For That</span>
                <span aria-hidden="true">·</span>
                <span>tinyshelf</span>
              </div>
            </div>

            {/* Product column */}
            <div className="grid content-start gap-2.5">
              <strong className="mb-1 text-[0.86rem] font-bold text-[var(--cc2-text)]">
                Product
              </strong>
              <button
                type="button"
                onClick={() => scrollToSection('product-suite')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Batch Photo Editor
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('editorial-text')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Edit Text
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('photo-to-scan')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Turn a photo into a scan
              </button>
              <button
                type="button"
                onClick={() => openEditor('remove-shadow', 'Remove Shadow')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Remove Shadow
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('industries')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Templates
              </button>
            </div>

            {/* Use cases column */}
            <div className="grid content-start gap-2.5">
              <strong className="mb-1 text-[0.86rem] font-bold text-[var(--cc2-text)]">
                Use cases
              </strong>
              <button
                type="button"
                onClick={() => openEditor('room-declutter', 'Real estate photo editing')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Real estate
              </button>
              <button
                type="button"
                onClick={() => openEditor('remove-crowds', 'Creator photo cleanup')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Creators
              </button>
              <button
                type="button"
                onClick={() => openEditor('product-relight', 'Ecommerce product cleanup')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Ecommerce
              </button>
            </div>

            {/* Resources column */}
            <div className="grid content-start gap-2.5">
              <strong className="mb-1 text-[0.86rem] font-bold text-[var(--cc2-text)]">
                Resources
              </strong>
              <button
                type="button"
                onClick={() => setSupportModal({ open: true, tab: 'developers' })}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                MCP Setup
              </button>
              <button
                type="button"
                onClick={() => setSupportModal({ open: true, tab: 'developers' })}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Developers
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faq')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Blog
              </button>
              <button
                type="button"
                onClick={() => setPricingOpen(true)}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Pricing
              </button>
              <button
                type="button"
                onClick={() => setSupportModal({ open: true, tab: 'contact' })}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => showNotice('ClearCrowds for iOS is available on the App Store.')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                App Store
              </button>
              <button
                type="button"
                onClick={() => showNotice('ClearCrowds for Android is available on Google Play.')}
                className="text-left text-[0.82rem] text-[var(--cc2-muted)] transition-colors hover:text-[var(--cc2-accent)] cursor-pointer"
              >
                Google Play
              </button>
            </div>
          </div>

          {/* Footer Bottom Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--cc2-line)] pt-6 text-[0.82rem] text-[var(--cc2-muted)]">
            {/* Language Switcher */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                aria-label="Language"
                aria-expanded={langMenuOpen}
                onClick={() => setLangMenuOpen((o) => !o)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--cc2-line)] bg-transparent px-3.5 text-xs font-semibold text-[var(--cc2-text)] transition-colors hover:bg-[var(--cc2-subtle)] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{language}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {langMenuOpen && (
                <div className="absolute bottom-[calc(100%+8px)] left-0 z-30 min-w-[160px] overflow-hidden rounded-[12px] border border-[var(--cc2-line)] bg-[var(--cc2-surface)] p-1.5 shadow-lg">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        setLangMenuOpen(false);
                        showNotice(`Display language set to ${lang}`);
                      }}
                      className={`block min-h-[40px] w-full rounded-lg px-3 text-left text-xs font-semibold text-[var(--cc2-text)] transition-colors cursor-pointer ${
                        language === lang
                          ? 'bg-[var(--cc2-subtle)]'
                          : 'hover:bg-[var(--cc2-subtle)]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="flex-1 text-left sm:text-center md:text-left">
              © 2026 ClearCrowds · StarSeekAI Inc.
            </span>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setSupportModal({ open: true, tab: 'contact' })}
                className="transition-colors hover:text-[var(--cc2-text)] cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => setSupportModal({ open: true, tab: 'contact' })}
                className="transition-colors hover:text-[var(--cc2-text)] cursor-pointer"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                className="inline-grid h-10 w-10 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] transition-colors hover:bg-[var(--cc2-subtle-strong)] cursor-pointer"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <StudioModal
        open={editorState.open}
        initialScene={editorState.scene}
        title={editorState.title}
        onClose={() => setEditorState((s) => ({ ...s, open: false }))}
      />

      <PricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        onSelectPlan={(planName) => {
          setPricingOpen(false);
          openEditor('remove-crowds', `${planName} Workspace`);
        }}
      />

      <SupportDevModal
        open={supportModal.open}
        initialTab={supportModal.tab}
        onClose={() => setSupportModal((s) => ({ ...s, open: false }))}
      />

      {/* Subtle Bottom-Right Toast Notification */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-[var(--cc2-line)] bg-[var(--cc2-surface)] px-4 py-3 text-xs font-semibold text-[var(--cc2-text)] shadow-xl"
        >
          {notice}
        </div>
      )}
    </main>
  );
}
