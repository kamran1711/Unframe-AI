import React, { useState, useRef, useCallback } from 'react';
import { SlidersHorizontal } from 'lucide-react';

export default function ComparisonSlider({
  originalUrl,
  cleanedUrl,
  originalLabel = "Original Room",
  cleanedLabel = "Decluttered Result",
  heightClass = "h-[480px]"
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${heightClass} overflow-hidden rounded-2xl select-none shadow-2xl border border-white/[0.08] bg-[#07090e] bg-canvas-grid cursor-ew-resize`}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
      onMouseMove={handleMouseMove}
      onTouchStart={() => setIsDragging(true)}
      onTouchEnd={() => setIsDragging(false)}
      onTouchMove={handleTouchMove}
    >
      {/* Cleaned Image (Bottom Layer) */}
      <img
        src={cleanedUrl}
        alt="Cleaned Room Result"
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
      />
      <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-xl bg-[#0c1220]/80 backdrop-blur-md border border-emerald-500/30 text-emerald-300 text-xs font-semibold shadow-lg">
        {cleanedLabel}
      </div>

      {/* Original Image (Top Layer clipped by slider) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ width: `${sliderPos}%` }}
      >
        <img
          src={originalUrl}
          alt="Original Room"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{
            width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%',
            maxWidth: 'none'
          }}
        />
        <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-xl bg-[#0c1220]/80 backdrop-blur-md border border-white/[0.1] text-slate-300 text-xs font-semibold shadow-lg">
          {originalLabel}
        </div>
      </div>

      {/* Draggable Divider Line with Glowing Handle */}
      <div
        className="absolute top-0 bottom-0 z-20 w-0.5 bg-gradient-to-b from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_rgba(16,185,129,0.5)] cursor-ew-resize flex items-center justify-center pointer-events-none"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="w-8 h-8 -ml-3.75 rounded-full bg-[#0c1220] shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-emerald-400/60 flex items-center justify-center text-emerald-400">
          <SlidersHorizontal className="w-3.5 h-3.5 rotate-90" />
        </div>
      </div>
    </div>
  );
}
