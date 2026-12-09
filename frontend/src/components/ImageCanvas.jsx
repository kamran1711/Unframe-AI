import React, { useRef, useEffect, useState, useCallback, useImperativeHandle, forwardRef } from 'react';

/**
 * ImageCanvas (ClearCrowds Inspired):
 * - Displays original room photograph
 * - Overlays Grounding DINO detection bounding boxes with subtle neon glow
 * - Overlays segmentation masks & brush strokes in a translucent coral/crimson tint
 * - Exports exact binary mask (white = remove, black = keep) for backend inpainting
 * - Supports undo/redo (Ctrl+Z / Ctrl+Y), keyboard tool switching (B/E/V)
 * - Custom circular brush cursor that scales with zoom and brush size
 * - Peek Original support (hides mask while peeking)
 */
const ImageCanvas = forwardRef(function ImageCanvas({
  imageUrl,
  detections = [],
  selectedBoxIds = [],
  tool = 'brush', // 'select' | 'brush' | 'eraser' | 'smart-select'
  brushSize = 25,
  zoom = 1,
  onToggleBoxSelect,
  maskCanvasRef,
  onMaskChange,
  onToolChange,
  onPointClick,
  onHistoryChange,
  cropPreset = null, // e.g. { ratio: 1/1, label: 'Amazon 1:1' }
  isPeeking = false,
  theme = 'dark',
  originalImageUrl = null,
  splitCompare = false,
  imageAdjustments = { brightness: 100, contrast: 100, saturate: 100, warmth: 0, rotate: 0 }
}, ref) {
  const containerRef = useRef(null);
  const imageCanvasRef = useRef(null);
  const displayMaskCanvasRef = useRef(null);
  const internalBinaryMaskCanvasRef = useRef(null);

  const [splitPos, setSplitPos] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [clickRipple, setClickRipple] = useState({ x: 0, y: 0, active: false });

  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100, visible: false });

  // Undo/Redo history stacks
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const MAX_HISTORY = 40;

  const notifyHistoryState = useCallback(() => {
    if (onHistoryChange) {
      onHistoryChange({
        canUndo: historyIndexRef.current > 0,
        canRedo: historyIndexRef.current < historyRef.current.length - 1
      });
    }
  }, [onHistoryChange]);

  const saveHistorySnapshot = useCallback(() => {
    const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
    const dmc = displayMaskCanvasRef.current;
    if (!bmc || !dmc) return;

    const bctx = bmc.getContext('2d');
    const dctx = dmc.getContext('2d');
    const binarySnapshot = bctx.getImageData(0, 0, bmc.width, bmc.height);
    const displaySnapshot = dctx.getImageData(0, 0, dmc.width, dmc.height);

    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push({ binary: binarySnapshot, display: displaySnapshot });

    if (historyRef.current.length > MAX_HISTORY) {
      historyRef.current.shift();
    }
    historyIndexRef.current = historyRef.current.length - 1;
    notifyHistoryState();
  }, [maskCanvasRef, notifyHistoryState]);

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const { binary, display } = historyRef.current[historyIndexRef.current];

    const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
    const dmc = displayMaskCanvasRef.current;
    if (!bmc || !dmc) return;

    bmc.getContext('2d').putImageData(binary, 0, 0);
    dmc.getContext('2d').putImageData(display, 0, 0);
    notifyHistoryState();
    if (onMaskChange) onMaskChange();
  }, [maskCanvasRef, onMaskChange, notifyHistoryState]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const { binary, display } = historyRef.current[historyIndexRef.current];

    const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
    const dmc = displayMaskCanvasRef.current;
    if (!bmc || !dmc) return;

    bmc.getContext('2d').putImageData(binary, 0, 0);
    dmc.getContext('2d').putImageData(display, 0, 0);
    notifyHistoryState();
    if (onMaskChange) onMaskChange();
  }, [maskCanvasRef, onMaskChange, notifyHistoryState]);

  useImperativeHandle(ref, () => ({
    clearMask() {
      const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
      const dmc = displayMaskCanvasRef.current;
      if (!bmc || !dmc) return;
      const bctx = bmc.getContext('2d');
      bctx.fillStyle = '#000000';
      bctx.fillRect(0, 0, bmc.width, bmc.height);
      const dctx = dmc.getContext('2d');
      dctx.clearRect(0, 0, dmc.width, dmc.height);
      saveHistorySnapshot();
      if (onMaskChange) onMaskChange();
    },
    undo() { handleUndo(); },
    redo() { handleRedo(); },
    async applyPointMask(maskUrl) {
      const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
      const dmc = displayMaskCanvasRef.current;
      if (!bmc || !dmc) return;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = maskUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const bctx = bmc.getContext('2d');
      bctx.globalCompositeOperation = 'source-over';
      bctx.drawImage(img, 0, 0);

      // Render to display mask in ClearCrowds pink (#e6005a) with opacity
      const dctx = dmc.getContext('2d');
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = img.width;
      tempCanvas.height = img.height;
      const tctx = tempCanvas.getContext('2d');
      tctx.drawImage(img, 0, 0);
      const imgData = tctx.getImageData(0, 0, img.width, img.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 100) { // White mask pixel
          d[i] = 230;     // R
          d[i+1] = 0;     // G
          d[i+2] = 90;    // B
          d[i+3] = 125;   // Alpha (ClearCrowds tint)
        } else {
          d[i+3] = 0;     // Transparent
        }
      }
      tctx.putImageData(imgData, 0, 0);
      dctx.globalCompositeOperation = 'source-over';
      dctx.drawImage(tempCanvas, 0, 0);

      saveHistorySnapshot();
      if (onMaskChange) onMaskChange();
    }
  }));

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const ctrl = isMac ? e.metaKey : e.ctrlKey;

      if (ctrl && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'b':
          if (onToolChange) onToolChange('brush');
          break;
        case 'w':
          if (onToolChange) onToolChange('smart-select');
          break;
        case 'e':
          if (onToolChange) onToolChange('eraser');
          break;
        case 'v':
          if (onToolChange) onToolChange('select');
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, onToolChange]);

  // Load image
  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });

      const ic = imageCanvasRef.current;
      if (ic) {
        ic.width = img.naturalWidth;
        ic.height = img.naturalHeight;
        const ctx = ic.getContext('2d');
        ctx.drawImage(img, 0, 0);
      }

      let bmc = maskCanvasRef ? maskCanvasRef.current : internalBinaryMaskCanvasRef.current;
      if (!bmc) {
        bmc = document.createElement('canvas');
        if (maskCanvasRef) maskCanvasRef.current = bmc;
        internalBinaryMaskCanvasRef.current = bmc;
      }
      bmc.width = img.naturalWidth;
      bmc.height = img.naturalHeight;
      const bctx = bmc.getContext('2d');
      bctx.fillStyle = '#000000';
      bctx.fillRect(0, 0, bmc.width, bmc.height);

      const dmc = displayMaskCanvasRef.current;
      if (dmc) {
        dmc.width = img.naturalWidth;
        dmc.height = img.naturalHeight;
        const dctx = dmc.getContext('2d');
        dctx.clearRect(0, 0, dmc.width, dmc.height);
      }

      historyRef.current = [];
      historyIndexRef.current = -1;
      setTimeout(() => saveHistorySnapshot(), 50);

      if (onMaskChange) onMaskChange();
    };
  }, [imageUrl]);

  const getCanvasCoords = (e) => {
    const dmc = displayMaskCanvasRef.current;
    if (!dmc) return { x: 0, y: 0 };
    const rect = dmc.getBoundingClientRect();
    const scaleX = dmc.width / rect.width;
    const scaleY = dmc.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const getScreenCoords = (e) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDraw = (e) => {
    if (tool === 'select') return;
    if (e.button === 1 || e.shiftKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (tool === 'smart-select') {
      const { x, y } = getCanvasCoords(e);
      if (naturalSize.width > 0 && naturalSize.height > 0) {
        const normX = Math.max(0, Math.min(1, x / naturalSize.width));
        const normY = Math.max(0, Math.min(1, y / naturalSize.height));
        const sc = getScreenCoords(e);
        setClickRipple({ x: sc.x, y: sc.y, active: true });
        setTimeout(() => setClickRipple(prev => ({ ...prev, active: false })), 700);
        if (onPointClick) {
          onPointClick({ normX, normY, pixelX: x, pixelY: y });
        }
      }
      return;
    }

    setIsDrawing(true);
    const { x, y } = getCanvasCoords(e);
    draw(x, y, true);
  };

  const draw = (x, y, isFirstPoint = false) => {
    const dmc = displayMaskCanvasRef.current;
    const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
    if (!dmc || !bmc) return;

    const dctx = dmc.getContext('2d');
    const bctx = bmc.getContext('2d');

    dctx.lineWidth = brushSize;
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';

    bctx.lineWidth = brushSize;
    bctx.lineCap = 'round';
    bctx.lineJoin = 'round';

    if (tool === 'brush') {
      dctx.globalCompositeOperation = 'source-over';
      dctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
      dctx.fillStyle = 'rgba(239, 68, 68, 0.45)';

      bctx.globalCompositeOperation = 'source-over';
      bctx.strokeStyle = '#ffffff';
      bctx.fillStyle = '#ffffff';
    } else if (tool === 'eraser') {
      dctx.globalCompositeOperation = 'destination-out';
      dctx.strokeStyle = 'rgba(0,0,0,1)';
      dctx.fillStyle = 'rgba(0,0,0,1)';

      bctx.globalCompositeOperation = 'source-over';
      bctx.strokeStyle = '#000000';
      bctx.fillStyle = '#000000';
    }

    if (isFirstPoint) {
      dctx.beginPath();
      dctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      dctx.fill();
      dctx.beginPath();
      dctx.moveTo(x, y);

      bctx.beginPath();
      bctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      bctx.fill();
      bctx.beginPath();
      bctx.moveTo(x, y);
    } else {
      dctx.lineTo(x, y);
      dctx.stroke();

      bctx.lineTo(x, y);
      bctx.stroke();
    }

    if (onMaskChange) onMaskChange();
  };

  const handleMouseMove = (e) => {
    if (tool === 'brush' || tool === 'eraser') {
      const sc = getScreenCoords(e);
      setCursorPos({ x: sc.x, y: sc.y, visible: true });
    }

    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }
    if (!isDrawing) return;
    const { x, y } = getCanvasCoords(e);
    draw(x, y, false);
  };

  const handleSplitPointerDown = (e) => {
    e.stopPropagation();
    setIsDraggingSplit(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSplitPointerMove = (e) => {
    if (!isDraggingSplit || !imageCanvasRef.current) return;
    const rect = imageCanvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSplitPos(Math.min(95, Math.max(5, (x / rect.width) * 100)));
  };

  const handleSplitPointerUp = () => {
    setIsDraggingSplit(false);
  };

  const handleMouseLeave = () => {
    setCursorPos(prev => ({ ...prev, visible: false }));
    if (isDrawing) {
      setIsDrawing(false);
      const dmc = displayMaskCanvasRef.current;
      const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
      if (dmc) dmc.getContext('2d').closePath();
      if (bmc) bmc.getContext('2d').closePath();
      saveHistorySnapshot();
    }
    if (isPanning) {
      setIsPanning(false);
    }
  };

  const stopDraw = () => {
    if (isDrawing) {
      setIsDrawing(false);
      const dmc = displayMaskCanvasRef.current;
      const bmc = maskCanvasRef?.current || internalBinaryMaskCanvasRef.current;
      if (dmc) dmc.getContext('2d').closePath();
      if (bmc) bmc.getContext('2d').closePath();
      saveHistorySnapshot();
    }
    if (isPanning) {
      setIsPanning(false);
    }
  };

  const handleMouseEnter = () => {
    setCursorPos(prev => ({ ...prev, visible: true }));
  };

  const getBoxStyle = (box) => {
    let [x1, y1, x2, y2] = box;
    if (x1 <= 1.0 && y1 <= 1.0 && naturalSize.width > 0) {
      return {
        left: `${x1 * 100}%`,
        top: `${y1 * 100}%`,
        width: `${(x2 - x1) * 100}%`,
        height: `${(y2 - y1) * 100}%`
      };
    }
    if (naturalSize.width > 0) {
      return {
        left: `${(x1 / naturalSize.width) * 100}%`,
        top: `${(y1 / naturalSize.height) * 100}%`,
        width: `${((x2 - x1) / naturalSize.width) * 100}%`,
        height: `${((y2 - y1) / naturalSize.height) * 100}%`
      };
    }
    return {};
  };

  const getBrushScreenRadius = () => {
    const dmc = displayMaskCanvasRef.current;
    if (!dmc) return brushSize / 2;
    const rect = dmc.getBoundingClientRect();
    const scale = rect.width / (dmc.width || 1);
    return (brushSize / 2) * scale * zoom;
  };

  const cursorRadius = getBrushScreenRadius();

  return (
    <div
      ref={containerRef}
      onMouseDown={startDraw}
      onMouseMove={handleMouseMove}
      onMouseUp={stopDraw}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      className={`relative w-full h-full overflow-hidden select-none flex items-center justify-center transition-colors ${
        theme === 'light' ? 'bg-[#f1f3f7] bg-canvas-grid-light' : 'bg-[#07090e] bg-canvas-grid'
      }`}
      style={{ cursor: (tool === 'brush' || tool === 'eraser') ? 'none' : (tool === 'smart-select' ? 'crosshair' : 'default') }}
    >
      {/* Click ripple animation for SAM 2 point selection */}
      {clickRipple.active && (
        <div
          className="pointer-events-none absolute z-50 rounded-full border-2 border-[#e6005a] bg-[#e6005a]/30 animate-ping"
          style={{
            left: clickRipple.x - 20,
            top: clickRipple.y - 20,
            width: 40,
            height: 40,
          }}
        />
      )}

      {/* Custom glowing brush/eraser cursor */}
      {cursorPos.visible && (tool === 'brush' || tool === 'eraser') && (
        <div
          className="pointer-events-none absolute z-50 rounded-full border-2 transition-none"
          style={{
            left: cursorPos.x - cursorRadius,
            top: cursorPos.y - cursorRadius,
            width: cursorRadius * 2,
            height: cursorRadius * 2,
            borderColor: tool === 'brush' ? 'rgba(239,68,68,0.95)' : 'rgba(56,189,248,0.95)',
            backgroundColor: tool === 'brush' ? 'rgba(239,68,68,0.1)' : 'rgba(56,189,248,0.08)',
            boxShadow: tool === 'brush' ? '0 0 12px rgba(239,68,68,0.5)' : '0 0 12px rgba(56,189,248,0.5)',
          }}
        />
      )}

      <div
        className="relative origin-center transition-transform duration-75 shadow-2xl rounded-2xl"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${imageAdjustments?.rotate || 0}deg)`,
          filter: `brightness(${imageAdjustments?.brightness || 100}%) contrast(${imageAdjustments?.contrast || 100}%) saturate(${imageAdjustments?.saturate || 100}%) ${imageAdjustments?.warmth ? (imageAdjustments.warmth > 0 ? `sepia(${imageAdjustments.warmth}%)` : `hue-rotate(${imageAdjustments.warmth * 0.5}deg)`) : ''}`,
          maxWidth: '92%',
          maxHeight: '92%'
        }}
      >
        {/* Layer 1: Base Image */}
        <canvas
          ref={imageCanvasRef}
          className="block w-full h-auto max-w-full max-h-[82vh] rounded-2xl object-contain shadow-2xl"
        />

        {/* Layer 1b: Split Compare Overlay (Shows Original Image on the left) */}
        {splitCompare && (originalImageUrl || imageUrl) && (
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl will-change-[clip-path]"
            style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
          >
            <img
              src={originalImageUrl || imageUrl}
              alt="Original Unedited"
              className="block w-full h-auto max-w-full max-h-[82vh] rounded-2xl object-contain pointer-events-none"
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider shadow-lg">
              Before
            </div>
          </div>
        )}

        {/* Layer 1c: Draggable Split Handle & Divider Line */}
        {splitCompare && (
          <div
            onPointerDown={handleSplitPointerDown}
            onPointerMove={handleSplitPointerMove}
            onPointerUp={handleSplitPointerUp}
            onPointerCancel={handleSplitPointerUp}
            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-40 touch-none flex items-center justify-center shadow-[0_0_12px_rgba(0,0,0,0.7)]"
            style={{ left: `${splitPos}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-white text-[#111114] shadow-xl border border-black/10 flex items-center justify-center text-[11px] font-extrabold cursor-ew-resize select-none">
              ‹ ›
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#e6005a] text-[10px] font-bold text-white uppercase tracking-wider shadow-md pointer-events-none">
              Cleaned
            </div>
          </div>
        )}

        {/* Layer 2: Display Mask Canvas (Hidden if user is holding Peek Original or Split Compare is active) */}
        <canvas
          ref={displayMaskCanvasRef}
          style={{ display: (isPeeking || splitCompare) ? 'none' : 'block' }}
          className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none"
        />

        {/* Multi-Format Crop Guide Overlay */}
        {cropPreset && naturalSize.width > 0 && (
          <div className="absolute inset-0 pointer-events-none rounded-2xl border-2 border-dashed border-[#e6005a]/80 shadow-[0_0_20px_rgba(230,0,90,0.3)] flex items-center justify-center">
            <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-[#1b1c20]/90 backdrop-blur-md border border-[#e6005a]/50 text-[10px] font-bold text-white shadow-lg flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-[#e6005a] animate-pulse" />
              <span>{cropPreset.label} ({cropPreset.aspect})</span>
            </div>
          </div>
        )}

        {/* Layer 3: Interactive Bounding Boxes Overlay (Hidden if user is holding Peek Original) */}
        {!isPeeking && detections.map((det) => {
          const isSelected = selectedBoxIds.includes(det.id);
          const boxStyle = getBoxStyle(det.box);

          return (
            <div
              key={det.id}
              onClick={(e) => {
                e.stopPropagation();
                if (onToggleBoxSelect) onToggleBoxSelect(det.id);
              }}
              style={boxStyle}
              className={`absolute border-2 transition-all cursor-pointer rounded-lg ${
                isSelected
                  ? 'border-emerald-400 bg-emerald-500/25 ring-2 ring-emerald-400/80 shadow-[0_0_15px_rgba(16,185,129,0.35)]'
                  : det.is_clutter
                  ? 'border-amber-400/90 bg-amber-400/15 hover:border-amber-300 hover:bg-amber-400/25 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'border-blue-400/70 bg-blue-400/5 hover:border-blue-300'
              }`}
            >
              <div
                className={`absolute -top-6 left-0 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-md whitespace-nowrap ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                    : det.is_clutter
                    ? 'bg-amber-500 text-slate-900 font-extrabold'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {det.label} ({Math.round(det.confidence * 100)}%)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default ImageCanvas;
