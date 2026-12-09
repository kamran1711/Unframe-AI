import React, { useState } from 'react';
import {
  Check,
  ShieldCheck,
  Wand2,
  RefreshCw,
  Sliders,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Palette,
  Layers,
  SlidersHorizontal,
  Info
} from 'lucide-react';

export default function DetectionPanel({
  detections = [],
  selectedIds = [],
  onToggleSelect,
  onSelectAllClutter,
  onClearAll,
  onProcess,
  onReDetect,
  isDetecting = false,
  isProcessing = false,
  dilationPixels = 3,
  onDilationChange,
  customPrompt = '',
  onCustomPromptChange,
  confidenceThreshold = 0.28,
  onConfidenceThresholdChange,
  // Advanced Refinement Props
  colorCorrection = true,
  onColorCorrectionChange,
  colorCorrectionStrength = 0.3,
  onColorCorrectionStrengthChange,
  textureRefinement = true,
  onTextureRefinementChange,
  textureRefinementStrength = 0.25,
  onTextureRefinementStrengthChange,
  surfaceType = 'auto',
  onSurfaceTypeChange
}) {
  const [localPrompt, setLocalPrompt] = useState(customPrompt);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const clutterItems = detections.filter(d => d.is_clutter);
  const permanentItems = detections.filter(d => !d.is_clutter);

  const quickPrompts = [
    "cardboard boxes",
    "wires & cables",
    "shoes & clothes",
    "plastic bags",
    "bottles & trash",
    "pet toys & bed",
    "gym equipment"
  ];

  const handlePromptSubmit = (e) => {
    e.preventDefault();
    if (onCustomPromptChange) {
      onCustomPromptChange(localPrompt);
    }
    if (onReDetect) {
      onReDetect(localPrompt);
    }
  };

  const handleChipClick = (chip) => {
    setLocalPrompt(chip);
    if (onCustomPromptChange) {
      onCustomPromptChange(chip);
    }
    if (onReDetect) {
      onReDetect(chip);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0b0f19]/95 backdrop-blur-2xl border-l border-white/[0.08] text-slate-200 select-none">
      {/* Header */}
      <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
              Detected Clutter
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {clutterItems.length}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Grounding DINO • SAM 2 • LaMa Inpaint
          </p>
        </div>

        <button
          onClick={() => onReDetect && onReDetect(localPrompt)}
          disabled={isDetecting}
          title="Re-run Detection"
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isDetecting ? 'animate-spin text-emerald-400' : ''}`} />
        </button>
      </div>

      {/* Conversational Prompt Search Bar (ClearCrowds Style) */}
      <div className="p-3 bg-[#07090e]/60 border-b border-white/[0.08] space-y-2.5">
        <form onSubmit={handlePromptSubmit} className="relative flex items-center">
          <Search className="w-3.5 h-3.5 absolute left-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search clutter (e.g. pet bowl, boxes)..."
            value={localPrompt}
            onChange={(e) => setLocalPrompt(e.target.value)}
            className="w-full pl-8 pr-16 py-1.5 text-xs bg-[#0c1220] border border-white/[0.1] rounded-xl focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30 text-slate-100 placeholder-slate-500 shadow-inner"
          />
          <button
            type="submit"
            disabled={isDetecting}
            className="absolute right-1.5 px-2 py-0.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-[10px] font-semibold transition-colors disabled:opacity-50"
          >
            Detect
          </button>
        </form>

        {/* Quick Clutter Chips */}
        <div className="flex flex-wrap gap-1">
          {quickPrompts.slice(0, 5).map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleChipClick(chip)}
              className="text-[10px] px-2 py-0.5 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/40 hover:bg-emerald-500/10 text-slate-300 hover:text-white transition-all"
            >
              +{chip}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Select Actions */}
      <div className="px-4 py-2 bg-white/[0.02] border-b border-white/[0.06] flex items-center justify-between text-xs">
        <button
          onClick={onSelectAllClutter}
          className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
        >
          Select All ({clutterItems.length})
        </button>
        <button
          onClick={onClearAll}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          Deselect All
        </button>
      </div>

      {/* Detected Objects List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {detections.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            {isDetecting ? (
              <div className="flex flex-col items-center">
                <RefreshCw className="w-5 h-5 animate-spin text-emerald-400 mb-2" />
                <span>Scanning room for clutter with Grounding DINO...</span>
              </div>
            ) : (
              <div className="space-y-1">
                <Sparkles className="w-6 h-6 mx-auto text-slate-500" />
                <p className="font-medium text-slate-300">No clutter detected</p>
                <p className="text-[11px] text-slate-500">
                  Type a prompt above or paint directly using the brush tool in the dock.
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {clutterItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => onToggleSelect(item.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.12)]'
                      : 'border-white/[0.06] bg-[#0c1220]/60 hover:border-white/[0.12] hover:bg-[#11192e]/80'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 overflow-hidden">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-emerald-500 border-emerald-400 text-black font-bold'
                          : 'border-white/[0.2] bg-white/[0.04]'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>

                    <div className="truncate">
                      <p className="font-medium text-slate-100 capitalize truncate text-xs">
                        {item.label}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {Math.round(item.confidence * 100)}% confidence
                      </span>
                    </div>
                  </div>

                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20 shrink-0">
                    Clutter
                  </span>
                </div>
              );
            })}

            {/* Permanent Furniture (Protected by Default) */}
            {permanentItems.length > 0 && (
              <div className="mt-4 pt-3 border-t border-white/[0.08]">
                <div className="flex items-center text-[11px] text-slate-400 font-semibold mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  Preserved Architectural Fixtures
                </div>
                {permanentItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-xs text-slate-400 mb-1"
                  >
                    <span className="capitalize font-medium text-[11px]">{item.label}</span>
                    <span className="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded font-medium">
                      Preserved
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Advanced Refinement Drawer (LAB Color Correction & Texture Continuity) */}
      <div className="border-t border-white/[0.08] bg-[#07090e]/80">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.03] transition-colors"
        >
          <div className="flex items-center space-x-2">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            <span>Advanced Refinement (Color & Texture)</span>
          </div>
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {showAdvanced && (
          <div className="p-3 border-t border-white/[0.08] space-y-3 bg-[#0c1220]/90 text-xs">
            {/* Color Correction Toggle & Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-1.5 cursor-pointer font-medium text-slate-200">
                  <Palette className="w-3.5 h-3.5 text-blue-400" />
                  <span>OpenCV LAB Color Correction</span>
                </label>
                <input
                  type="checkbox"
                  checked={colorCorrection}
                  onChange={(e) => onColorCorrectionChange && onColorCorrectionChange(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-emerald-500/40 bg-slate-900 border-white/[0.2] cursor-pointer"
                />
              </div>
              {colorCorrection && (
                <div className="pl-5 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Correction Strength:</span>
                    <span className="font-mono text-blue-400 font-semibold">{Math.round(colorCorrectionStrength * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={colorCorrectionStrength}
                    onChange={(e) => onColorCorrectionStrengthChange && onColorCorrectionStrengthChange(parseFloat(e.target.value))}
                    className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Texture Refinement Toggle, Slider & Surface Type */}
            <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-1.5 cursor-pointer font-medium text-slate-200">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Surface Texture Refinement</span>
                </label>
                <input
                  type="checkbox"
                  checked={textureRefinement}
                  onChange={(e) => onTextureRefinementChange && onTextureRefinementChange(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-emerald-500/40 bg-slate-900 border-white/[0.2] cursor-pointer"
                />
              </div>
              {textureRefinement && (
                <div className="pl-5 space-y-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Refinement Strength:</span>
                      <span className="font-mono text-emerald-400 font-semibold">{Math.round(textureRefinementStrength * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={textureRefinementStrength}
                      onChange={(e) => onTextureRefinementStrengthChange && onTextureRefinementStrengthChange(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Surface Category:</label>
                    <select
                      value={surfaceType}
                      onChange={(e) => onSurfaceTypeChange && onSurfaceTypeChange(e.target.value)}
                      className="w-full py-1.5 px-2 text-xs bg-[#07090e] border border-white/[0.1] rounded-xl focus:outline-none focus:border-emerald-500 text-slate-200"
                    >
                      <option value="auto">Automatic (Gradient Analysis)</option>
                      <option value="wooden_floor">Wooden Floor (Directional Grain)</option>
                      <option value="tiles">Tiled Floor (Grid & Grout Lines)</option>
                      <option value="wall">Painted Wall (Plaster Grain)</option>
                      <option value="fabric">Fabric & Upholstery (Micro-weave)</option>
                      <option value="general">General Surface</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Dilation & Sensitivity Settings + Sticky Action Button */}
      <div className="p-3.5 border-t border-white/[0.08] bg-[#07090e]/95 space-y-2.5">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <div className="flex justify-between text-[10px] text-slate-400 font-medium mb-1">
              <span>Sensitivity</span>
              <span className="font-mono text-emerald-400">{Math.round(confidenceThreshold * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.15"
              max="0.60"
              step="0.05"
              value={confidenceThreshold}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (onConfidenceThresholdChange) onConfidenceThresholdChange(val);
                if (onReDetect) onReDetect(localPrompt, val);
              }}
              className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-slate-400 font-medium mb-1">
              <span>Shadow Dilate</span>
              <span className="font-mono text-emerald-400">+{dilationPixels}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="8"
              value={dilationPixels}
              onChange={(e) => onDilationChange && onDilationChange(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Primary Glowing Action Button */}
        <button
          onClick={onProcess}
          disabled={selectedIds.length === 0 || isProcessing}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.45)] active:scale-[0.98] transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center space-x-2"
        >
          <Wand2 className="w-4 h-4 text-emerald-200" />
          <span>Remove Selected Clutter ({selectedIds.length})</span>
        </button>

        <p className="text-[10px] text-center text-slate-500 flex items-center justify-center space-x-1">
          <ShieldCheck className="w-3 h-3 text-emerald-500/80 inline mr-1" />
          <span>Architectural integrity preserved</span>
        </p>
      </div>
    </div>
  );
}
