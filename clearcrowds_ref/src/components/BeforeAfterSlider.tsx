import React, { useCallback, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SceneId } from '../data/clearcrowdsData';
import { EditorialScene } from './EditorialScenes';

interface BeforeAfterSliderProps {
  scene: SceneId;
  initialPosition?: number;
  ariaLabel?: string;
  compactHandle?: boolean;
  scanColorMode?: 'color' | 'grayscale' | 'bw';
  onActionClick?: () => void;
  actionAriaLabel?: string;
  onInteractChange?: (interacting: boolean) => void;
  className?: string;
  showCornerLabels?: boolean;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  scene,
  initialPosition = 50,
  ariaLabel = 'Drag to compare before and after',
  compactHandle = false,
  scanColorMode = 'color',
  onActionClick,
  actionAriaLabel,
  onInteractChange,
  className = '',
  showCornerLabels = false,
}) => {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore clicks on the top-right action button
    if ((e.target as HTMLElement).closest('button[data-action-btn="true"]')) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    onInteractChange?.(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    onInteractChange?.(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(2, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(98, p + 4));
    }
  };

  const handleSize = compactHandle ? 40 : 54;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative select-none overflow-hidden touch-none cursor-ew-resize ${className}`}
      data-image-comparison="true"
      data-interacted={isDragging ? 'true' : 'false'}
    >
      {/* Base layer: Before (left side visible up to handle) */}
      <div className="absolute inset-0">
        <EditorialScene scene={scene} variant="before" scanColorMode={scanColorMode} />
      </div>

      {/* Clipped layer: After (right side visible from handle to 100%) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <EditorialScene scene={scene} variant="after" scanColorMode={scanColorMode} />
      </div>

      {/* Optional Before / After quiet corner captions */}
      {showCornerLabels && (
        <>
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-md bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            Before
          </span>
          <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-md bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            After
          </span>
        </>
      )}

      {/* Draggable Handle Line & Frosted Circular Grip (matches ClearCrowds __rcs-handle-button) */}
      <button
        type="button"
        role="slider"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onKeyDown={handleKeyDown}
        style={{ left: `${position}%` }}
        className="pointer-events-none absolute inset-y-0 z-10 -translate-x-1/2 flex flex-col items-center justify-center border-0 bg-transparent p-0 text-white focus-visible:outline-2 focus-visible:outline-[var(--cc2-accent)]"
      >
        <span className="w-[2px] flex-1 bg-white shadow-[0_0_4px_rgba(0,0,0,0.5)]" />
        <span
          style={{ width: handleSize, height: handleSize }}
          className="pointer-events-auto grid shrink-0 grid-flow-col place-content-center gap-1.5 rounded-full border-2 border-white bg-black/20 shadow-[0_0_6px_rgba(0,0,0,0.35)] backdrop-blur-md transition-transform duration-150 hover:scale-105"
        >
          <span
            className="block h-0 w-0"
            style={{
              borderTop: compactHandle ? '6px solid transparent' : '7px solid transparent',
              borderBottom: compactHandle ? '6px solid transparent' : '7px solid transparent',
              borderRight: compactHandle ? '8px solid #ffffff' : '9px solid #ffffff',
            }}
          />
          <span
            className="block h-0 w-0"
            style={{
              borderTop: compactHandle ? '6px solid transparent' : '7px solid transparent',
              borderBottom: compactHandle ? '6px solid transparent' : '7px solid transparent',
              borderLeft: compactHandle ? '8px solid #ffffff' : '9px solid #ffffff',
            }}
          />
        </span>
        <span className="w-[2px] flex-1 bg-white shadow-[0_0_4px_rgba(0,0,0,0.5)]" />
      </button>

      {/* Top-right white circular arrow link (matches .cc2-compare__link) */}
      {onActionClick && (
        <button
          type="button"
          data-action-btn="true"
          onClick={(e) => {
            e.stopPropagation();
            onActionClick();
          }}
          aria-label={actionAriaLabel || ariaLabel}
          className="absolute right-2 top-2 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/75 bg-white/95 text-[#111114] shadow-[0_4px_16px_rgba(0,0,0,0.22)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-[var(--cc2-accent)] cursor-pointer"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
};
