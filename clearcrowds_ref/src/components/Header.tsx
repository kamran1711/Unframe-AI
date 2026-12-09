import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { FEATURE_MENU_GROUPS, SceneId } from '../data/clearcrowdsData';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenEditor: (scene?: SceneId, title?: string) => void;
  onOpenPricing: () => void;
  onNavigateSection: (id: string) => void;
}

export const ClearCrowdsLogoMark: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px]">
    <rect width="32" height="32" rx="8" fill="#e6005a" />
    <path
      d="M21.4 12.1C20.2 10.2 18.2 9 15.8 9C12.0 9 9 12.1 9 16C9 19.9 12.0 23 15.8 23C18.3 23 20.4 21.7 21.5 19.7"
      stroke="#ffffff"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <circle cx="21.5" cy="16" r="2.2" fill="#ffffff" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onOpenEditor,
  onOpenPricing,
  onNavigateSection,
}) => {
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setFeaturesOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFeaturesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <>
      <header
        className="sticky top-0 z-50 backdrop-blur-[18px] transition-colors"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--cc2-bg) 90%, transparent)',
        }}
      >
        <div className="cc2-shell relative flex min-h-[64px] items-center justify-between gap-7">
          {/* Brand Zone */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex shrink-0 items-center gap-2.5 text-[1.02rem] font-extrabold tracking-tight text-[var(--cc2-text)] whitespace-nowrap"
          >
            <ClearCrowdsLogoMark size={28} />
            <span>ClearCrowds</span>
          </a>

          {/* Center Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:block mx-auto text-[0.9rem] font-semibold text-[var(--cc2-muted)]"
          >
            <ul className="m-0 flex list-none items-center gap-3 p-0">
              <li ref={menuRef} className="static">
                <button
                  type="button"
                  aria-expanded={featuresOpen}
                  aria-haspopup="true"
                  onClick={() => setFeaturesOpen((o) => !o)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    featuresOpen
                      ? 'bg-[var(--cc2-subtle)] text-[var(--cc2-text)]'
                      : 'text-[var(--cc2-muted)] hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)]'
                  }`}
                >
                  <span>Features</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      featuresOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* 5-Column Features Mega Menu matching ClearCrowds FeatureMenu_panel */}
                {featuresOpen && (
                  <div
                    className="absolute right-0 top-[calc(100%+10px)] z-50 max-h-[calc(100dvh-110px)] w-[min(1120px,calc(100vw-48px))] overflow-y-auto rounded-[16px] border border-[var(--cc2-line)] bg-[var(--cc2-surface)] px-7 pt-7 shadow-[0_18px_48px_rgba(17,17,20,0.16)]"
                  >
                    <div className="grid grid-cols-3 gap-x-4 gap-y-6 pb-6 xl:grid-cols-5">
                      {FEATURE_MENU_GROUPS.map((group) => (
                        <div key={group.heading}>
                          <p className="mb-3 px-2.5 text-[13px] font-bold text-[var(--cc2-muted)]">
                            {group.heading}
                          </p>
                          <ul className="m-0 list-none p-0">
                            {group.items.map((item) => (
                              <li key={item.slug}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFeaturesOpen(false);
                                    onOpenEditor(item.scene, item.label);
                                  }}
                                  className="block w-full rounded-[9px] px-2.5 py-2 text-left text-[14px] font-semibold leading-snug text-[var(--cc2-text)] transition-colors hover:bg-[var(--cc2-subtle)] cursor-pointer"
                                >
                                  {item.label}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFeaturesOpen(false);
                        onNavigateSection('product-suite');
                      }}
                      className="flex min-h-[58px] w-full items-center justify-between border-t border-[var(--cc2-line)] px-2.5 py-3.5 text-[15px] font-bold text-[var(--cc2-accent)] transition-colors hover:text-[var(--cc2-text)] cursor-pointer"
                    >
                      <span>View all features</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </li>

              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('industries')}
                  className="inline-flex min-h-[40px] items-center rounded-full px-3 text-[var(--cc2-muted)] transition-colors hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Templates
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('remove-showcase')}
                  className="inline-flex min-h-[40px] items-center rounded-full px-3 text-[var(--cc2-muted)] transition-colors hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Presets
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className="inline-flex min-h-[40px] items-center rounded-full px-3 text-[var(--cc2-muted)] transition-colors hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Pricing
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('faq')}
                  className="inline-flex min-h-[40px] items-center rounded-full px-3 text-[var(--cc2-muted)] transition-colors hover:bg-[var(--cc2-subtle)] hover:text-[var(--cc2-text)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Blog
                </button>
              </li>
            </ul>
          </nav>

          {/* Right Actions Zone */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="hidden lg:inline-grid h-10 w-10 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] transition-colors hover:bg-[var(--cc2-subtle-strong)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenEditor('remove-crowds', 'ClearCrowds Studio')}
              className="hidden lg:inline-flex cc2-button cc2-button--primary !min-h-[40px] !px-[17px]"
            >
              Start for Free
            </button>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-grid lg:hidden h-10 w-10 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation matching ClearCrowds .cc-mobile-nav */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-[340px] flex-col bg-[var(--cc2-surface)] text-[var(--cc2-text)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--cc2-line)] px-5 py-4">
              <span className="text-base font-bold">Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center rounded-full bg-[var(--cc2-subtle)] text-[var(--cc2-text)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-5 py-5" aria-label="Mobile navigation">
              <ul className="m-0 grid list-none gap-1 p-0">
                {[
                  { label: 'Features', action: () => onNavigateSection('product-suite') },
                  { label: 'Edit Text', action: () => onNavigateSection('editorial-text') },
                  { label: 'Remove Tools', action: () => onNavigateSection('remove-showcase') },
                  { label: 'Photo to Scan', action: () => onNavigateSection('photo-to-scan') },
                  { label: 'Templates & Presets', action: () => onNavigateSection('industries') },
                  { label: 'Pricing', action: onOpenPricing },
                  { label: 'FAQ', action: () => onNavigateSection('faq') },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        link.action();
                      }}
                      className="flex min-h-[46px] w-full items-center justify-between rounded-xl px-3 text-left text-[15px] font-semibold text-[var(--cc2-text)] hover:bg-[var(--cc2-subtle)] cursor-pointer"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 text-[var(--cc2-muted)]" />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="grid gap-3 border-t border-[var(--cc2-line)] p-5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenEditor('remove-crowds', 'ClearCrowds Studio');
                }}
                className="cc2-button cc2-button--primary w-full"
              >
                <span>Start for Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between pt-2 text-sm">
                <span className="font-semibold text-[var(--cc2-muted)]">Theme</span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cc2-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--cc2-text)] cursor-pointer"
                >
                  {theme === 'light' ? (
                    <>
                      <Sun className="h-3.5 w-3.5" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
