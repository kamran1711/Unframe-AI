import React from 'react';
import { SceneId } from '../data/clearcrowdsData';

interface EditorialSceneProps {
  scene: SceneId;
  variant: 'before' | 'after';
  scanColorMode?: 'color' | 'grayscale' | 'bw';
  customText?: { headline?: string; date?: string; price?: string };
  className?: string;
}

export const EditorialScene: React.FC<EditorialSceneProps> = ({
  scene,
  variant,
  scanColorMode = 'color',
  customText,
  className = 'h-full w-full block',
}) => {
  const isBefore = variant === 'before';

  switch (scene) {
    case 'remove-crowds':
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={isBefore ? 'Crowded European piazza before cleanup' : 'Empty sunlit European piazza after crowd removal'}>
          <defs>
            <linearGradient id="sky-piazza" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6ea4d6" />
              <stop offset="55%" stopColor="#b5d3ec" />
              <stop offset="100%" stopColor="#f2e7d8" />
            </linearGradient>
            <linearGradient id="stone-facade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e7dac7" />
              <stop offset="100%" stopColor="#cfbda3" />
            </linearGradient>
            <linearGradient id="piazza-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9cebe" />
              <stop offset="50%" stopColor="#c7baa7" />
              <stop offset="100%" stopColor="#b1a28d" />
            </linearGradient>
            <linearGradient id="fountain-water" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#89c4d8" />
              <stop offset="100%" stopColor="#4f8fa6" />
            </linearGradient>
          </defs>
          {/* Sky */}
          <rect width="800" height="600" fill="url(#sky-piazza)" />
          {/* Classical facade backdrop */}
          <rect x="0" y="95" width="800" height="245" fill="url(#stone-facade)" />
          <rect x="0" y="90" width="800" height="16" fill="#dfd0ba" />
          <rect x="0" y="106" width="800" height="6" fill="#bfa98b" />
          {/* Colonnade arches */}
          {[55, 175, 295, 415, 535, 655].map((x) => (
            <g key={x}>
              <path d={`M ${x} 340 L ${x} 210 A 42 42 0 0 1 ${x + 84} 210 L ${x + 84} 340 Z`} fill="#8b7d6b" opacity="0.58" />
              <path d={`M ${x + 10} 340 L ${x + 10} 215 A 32 32 0 0 1 ${x + 74} 215 L ${x + 74} 340 Z`} fill="#544b40" opacity="0.45" />
              <rect x={x + 18} y="128" width="48" height="36" rx="2" fill="#7c7368" opacity="0.65" />
              <rect x={x + 22} y="132" width="40" height="28" fill="#a2b4c2" opacity="0.5" />
            </g>
          ))}
          {/* Piazza cobblestone ground */}
          <rect x="0" y="340" width="800" height="260" fill="url(#piazza-floor)" />
          {/* Perspective paving lines */}
          {[-240, -120, 0, 120, 240, 360, 480, 600, 720, 840, 960].map((bx, i) => (
            <line key={i} x1="400" y1="340" x2={bx} y2="600" stroke="#9d8d78" strokeWidth="1.2" opacity="0.4" />
          ))}
          {[370, 408, 455, 512, 578].map((y, i) => (
            <line key={i} x1="0" y1={y} x2="800" y2={y} stroke="#9d8d78" strokeWidth="1" opacity="0.35" />
          ))}
          {/* Warm sunlight diagonal cast */}
          <polygon points="480,95 800,95 800,600 180,600" fill="#fff4d6" opacity="0.16" />
          {/* Central Travertine Fountain */}
          <ellipse cx="400" cy="430" rx="160" ry="38" fill="#8f816d" opacity="0.32" />
          <ellipse cx="400" cy="418" rx="146" ry="34" fill="#e8dfd2" stroke="#c3b49f" strokeWidth="3" />
          <ellipse cx="400" cy="412" rx="130" ry="26" fill="url(#fountain-water)" />
          <rect x="380" y="315" width="40" height="96" rx="6" fill="#e4d9c8" stroke="#c6b7a2" strokeWidth="2" />
          <ellipse cx="400" cy="346" rx="66" ry="15" fill="#ede4d7" stroke="#c8b9a4" strokeWidth="2" />
          <ellipse cx="400" cy="296" rx="34" ry="9" fill="#f1e9de" stroke="#c8b9a4" strokeWidth="2" />
          {/* Water arcs */}
          <path d="M 400 265 Q 372 285 360 342" fill="none" stroke="#eef8fc" strokeWidth="3" opacity="0.85" />
          <path d="M 400 265 Q 428 285 440 342" fill="none" stroke="#eef8fc" strokeWidth="3" opacity="0.85" />
          <path d="M 342 348 Q 318 378 310 412" fill="none" stroke="#e4f5fb" strokeWidth="2.5" opacity="0.8" />
          <path d="M 458 348 Q 482 378 490 412" fill="none" stroke="#e4f5fb" strokeWidth="2.5" opacity="0.8" />

          {/* Main Subject Couple on Left-Center (preserved in BOTH before & after!) */}
          <g transform="translate(268, 392)">
            <ellipse cx="18" cy="126" rx="28" ry="8" fill="#5e5244" opacity="0.28" />
            {/* Person keeping the shot */}
            <circle cx="18" cy="14" r="13" fill="#e0b596" />
            <path d="M 6 12 Q 18 -4 31 12 Q 26 2 18 2 Q 10 2 6 12 Z" fill="#2d231d" />
            <path d="M 2 32 Q 18 24 34 32 L 38 82 L -2 82 Z" fill="#23374d" />
            <rect x="5" y="80" width="11" height="44" rx="4" fill="#d9d1c5" />
            <rect x="20" y="80" width="11" height="44" rx="4" fill="#d9d1c5" />
          </g>

          {/* CROWD LAYER — ONLY IN BEFORE */}
          {isBefore && (
            <g>
              {[
                { x: 96, y: 368, s: 1.05, top: '#d94848', bot: '#2b3240' },
                { x: 158, y: 356, s: 0.92, top: '#f0b429', bot: '#3e4c59' },
                { x: 205, y: 344, s: 0.82, top: '#3b82f6', bot: '#1f2933' },
                { x: 354, y: 382, s: 1.08, top: '#10b981', bot: '#262b33' },
                { x: 438, y: 362, s: 0.95, top: '#ef4444', bot: '#1e293b' },
                { x: 506, y: 388, s: 1.18, top: '#e11d48', bot: '#18181b' },
                { x: 572, y: 354, s: 0.9, top: '#6366f1', bot: '#334155' },
                { x: 636, y: 378, s: 1.12, top: '#f97316', bot: '#27272a' },
                { x: 695, y: 360, s: 0.94, top: '#14b8a6', bot: '#1e293b' },
                { x: 482, y: 342, s: 0.78, top: '#ec4899', bot: '#3f3f46' },
                { x: 322, y: 346, s: 0.76, top: '#eab308', bot: '#27272a' },
              ].map((p, idx) => (
                <g key={idx} transform={`translate(${p.x}, ${p.y}) scale(${p.s})`}>
                  <ellipse cx="16" cy="118" rx="22" ry="6" fill="#3a3228" opacity="0.3" />
                  <circle cx="16" cy="14" r="11.5" fill="#d7a889" />
                  <path d="M 5 11 Q 16 -2 27 11" fill="#2c2420" />
                  <path d="M 2 30 Q 16 23 30 30 L 34 74 L -2 74 Z" fill={p.top} />
                  {/* Backpack or phone camera */}
                  {idx % 2 === 0 && <rect x="28" y="34" width="10" height="24" rx="4" fill="#27272a" />}
                  {idx % 3 === 1 && <rect x="-12" y="18" width="12" height="18" rx="2" fill="#18181b" />}
                  <rect x="4" y="72" width="10" height="42" rx="4" fill={p.bot} />
                  <rect x="18" y="72" width="10" height="42" rx="4" fill={p.bot} />
                </g>
              ))}
            </g>
          )}
        </svg>
      );

    case 'room-declutter':
    case 'virtual-staging':
    case 'real-estate-enhance':
    case 'warm-lighting': {
      const isWarm = scene === 'warm-lighting' && !isBefore;
      const isStaging = scene === 'virtual-staging';
      const isEnhance = scene === 'real-estate-enhance';
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={isBefore ? 'Interior room before cleanup' : 'Clean bright interior room after editing'}>
          <defs>
            <linearGradient id={`wall-${scene}-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isBefore && (isEnhance || scene === 'warm-lighting') ? '#bfc4cc' : isWarm ? '#f8eedf' : '#f4f1ec'} />
              <stop offset="100%" stopColor={isBefore && (isEnhance || scene === 'warm-lighting') ? '#a7adb8' : isWarm ? '#ecdcbe' : '#e5dfd6'} />
            </linearGradient>
            <linearGradient id={`floor-${scene}-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isWarm ? '#d1a36b' : isBefore && isEnhance ? '#8c7e70' : '#c7a47b'} />
              <stop offset="100%" stopColor={isWarm ? '#b3824b' : isBefore && isEnhance ? '#6e6256' : '#a9845c'} />
            </linearGradient>
          </defs>
          {/* Back wall */}
          <rect width="800" height="415" fill={`url(#wall-${scene}-${variant})`} />
          {/* Left wall perspective */}
          <polygon points="0,0 130,50 130,415 0,490" fill={isWarm ? '#eddcc1' : '#e2dcd2'} />
          {/* Ceiling */}
          <polygon points="0,0 800,0 800,50 130,50" fill={isWarm ? '#fbf4e8' : '#f8f6f2'} />
          {/* Hardwood floor */}
          <polygon points="0,490 130,415 800,415 800,600 0,600" fill={`url(#floor-${scene}-${variant})`} />
          {/* Floor planks */}
          {[440, 472, 508, 548, 588].map((y, i) => (
            <line key={i} x1="0" y1={y} x2="800" y2={y} stroke="#7c5d3b" strokeWidth="1" opacity="0.28" />
          ))}
          {/* Large architectural window */}
          <rect x="465" y="78" width="275" height="252" fill={isBefore && isEnhance ? '#7f93a8' : '#d8ecf8'} stroke="#d5cfc6" strokeWidth="10" />
          <line x1="602" y1="78" x2="602" y2="330" stroke="#e4dfd7" strokeWidth="8" />
          <line x1="465" y1="204" x2="740" y2="204" stroke="#e4dfd7" strokeWidth="6" />
          {/* Window sunlight glow */}
          <polygon
            points="465,330 740,330 620,565 260,565"
            fill={isWarm ? '#ffd98a' : '#fff8e7'}
            opacity={isBefore && (isEnhance || scene === 'warm-lighting') ? 0.08 : isWarm ? 0.34 : 0.24}
          />
          {/* Minimalist framed wall art */}
          {(!isStaging || !isBefore) && (
            <g>
              <rect x="210" y="120" width="155" height="115" fill="#fffdf9" stroke="#36322d" strokeWidth="4" />
              <circle cx="268" cy="175" r="28" fill="#d8b998" opacity="0.85" />
              <path d="M 278 210 Q 315 148 345 210 Z" fill="#2d343d" opacity="0.8" />
            </g>
          )}
          {/* Linen Rug */}
          {(!isStaging || !isBefore) && (
            <polygon points="150,468 650,468 725,575 85,575" fill="#ede7dd" stroke="#d9d0c2" strokeWidth="2" />
          )}
          {/* Modern Neutral Sofa (hidden in Virtual Staging BEFORE to show empty -> staged room!) */}
          {(!isStaging || !isBefore) && (
            <g>
              <rect x="175" y="305" width="335" height="132" rx="16" fill="#e7e1d7" stroke="#cdc4b6" strokeWidth="2" />
              <rect x="195" y="352" width="145" height="62" rx="10" fill="#efeae1" stroke="#d3cabd" strokeWidth="1.5" />
              <rect x="345" y="352" width="145" height="62" rx="10" fill="#efeae1" stroke="#d3cabd" strokeWidth="1.5" />
              <rect x="165" y="335" width="32" height="102" rx="10" fill="#ded7cc" />
              <rect x="492" y="335" width="32" height="102" rx="10" fill="#ded7cc" />
              {/* Accent pillows */}
              <rect x="206" y="328" width="48" height="42" rx="8" fill="#c7956d" transform="rotate(-6 230 349)" />
              <rect x="434" y="330" width="46" height="40" rx="8" fill="#8b9482" transform="rotate(5 457 350)" />
              {/* Sofa wooden legs */}
              <rect x="184" y="436" width="10" height="22" rx="2" fill="#6b5138" />
              <rect x="496" y="436" width="10" height="22" rx="2" fill="#6b5138" />
            </g>
          )}
          {/* Oak Coffee Table */}
          {(!isStaging || !isBefore) && (
            <g>
              <rect x="235" y="458" width="230" height="18" rx="4" fill="#b4895d" />
              <rect x="252" y="476" width="10" height="54" fill="#8f6841" />
              <rect x="438" y="476" width="10" height="54" fill="#8f6841" />
              {/* Ceramic vase with olive branch */}
              <path d="M 338 458 Q 332 430 342 414 L 358 414 Q 368 430 362 458 Z" fill="#f2eee6" stroke="#d2cabd" strokeWidth="1.5" />
              <path d="M 350 414 Q 344 388 330 374 M 350 414 Q 360 390 372 378" stroke="#5f7053" strokeWidth="2.5" fill="none" />
              <ellipse cx="330" cy="374" rx="8" ry="4" fill="#6f8261" transform="rotate(-24 330 374)" />
              <ellipse cx="372" cy="378" rx="8" ry="4" fill="#6f8261" transform="rotate(20 372 378)" />
            </g>
          )}
          {/* Warm floor lamp on right */}
          {(!isStaging || !isBefore) && (
            <g>
              <line x1="655" y1="220" x2="655" y2="448" stroke="#2c2926" strokeWidth="4" />
              <ellipse cx="655" cy="448" rx="26" ry="7" fill="#2c2926" />
              <polygon points="628,220 682,220 672,165 638,165" fill={isWarm ? '#fff2c9' : '#f5efe2'} stroke="#d5cbb9" strokeWidth="1.5" />
              {isWarm && <circle cx="655" cy="218" r="76" fill="#ffcf70" opacity="0.22" />}
            </g>
          )}

          {/* CLUTTER LAYER — ONLY IN BEFORE for Room Declutter */}
          {isBefore && scene === 'room-declutter' && (
            <g>
              {/* Moving cardboard boxes */}
              <g transform="translate(545, 368)">
                <rect x="0" y="0" width="96" height="84" fill="#c49562" stroke="#8f663c" strokeWidth="2" />
                <polygon points="0,0 18,-18 114,-18 96,0" fill="#d3a673" stroke="#8f663c" strokeWidth="2" />
                <line x1="48" y1="0" x2="48" y2="84" stroke="#9e7448" strokeWidth="2" />
                <rect x="14" y="16" width="24" height="14" fill="#f3eee6" />
              </g>
              <g transform="translate(612, 412)">
                <rect x="0" y="0" width="72" height="60" fill="#b78652" stroke="#855d34" strokeWidth="2" />
                <rect x="8" y="10" width="20" height="10" fill="#ef4444" opacity="0.8" />
              </g>
              {/* Tossed laundry / jacket over sofa */}
              <path d="M 278 336 Q 318 310 364 344 Q 380 375 342 396 Q 294 404 274 378 Z" fill="#3b5b8a" stroke="#253b5c" strokeWidth="2" />
              <path d="M 412 365 Q 456 355 486 382 Q 490 412 440 418 Q 398 408 412 365 Z" fill="#cf4b4b" />
              {/* Scattered mugs, takeout box, papers & cables on coffee table & floor */}
              <rect x="255" y="438" width="22" height="20" rx="3" fill="#2d6a4f" />
              <rect x="288" y="446" width="38" height="12" rx="2" fill="#e9c46a" />
              <rect x="382" y="440" width="44" height="18" rx="2" fill="#ffffff" stroke="#d1d5db" strokeWidth="1.5" />
              <rect x="394" y="430" width="16" height="28" rx="3" fill="#ef4444" />
              {/* Tangled power strip & cords on floor */}
              <path d="M 105 510 Q 152 490 185 524 T 268 532 T 340 548" fill="none" stroke="#18181b" strokeWidth="3.5" />
              <rect x="150" y="518" width="42" height="12" rx="3" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.5" />
              {/* Scattered magazines & sneaker */}
              <rect x="495" y="510" width="58" height="40" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" transform="rotate(14 524 530)" />
              <rect x="468" y="522" width="54" height="36" fill="#bfdbfe" stroke="#3b82f6" strokeWidth="1.5" transform="rotate(-11 495 540)" />
              <path d="M 118 462 L 156 462 L 166 476 L 114 476 Z" fill="#1f2937" />
              <path d="M 122 476 L 166 476 L 166 482 L 122 482 Z" fill="#ffffff" />
            </g>
          )}
          {/* Dim cool cast for Before Enhance / Warm Lighting */}
          {isBefore && (isEnhance || scene === 'warm-lighting') && (
            <rect width="800" height="600" fill="#2c3e58" opacity="0.24" />
          )}
        </svg>
      );
    }

    case 'photo-to-scan': {
      const scanFilter =
        !isBefore && scanColorMode === 'grayscale'
          ? 'grayscale(100%) contrast(1.12)'
          : !isBefore && scanColorMode === 'bw'
          ? 'grayscale(100%) contrast(1.85) brightness(1.06)'
          : 'none';
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} style={{ filter: scanFilter }} role="img" aria-label={isBefore ? 'Angled smartphone photo of document on wooden desk with shadow' : 'Clean straightened scanned document'}>
          <defs>
            <linearGradient id="desk-wood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9d734b" />
              <stop offset="50%" stopColor="#845c38" />
              <stop offset="100%" stopColor="#6c492a" />
            </linearGradient>
            <linearGradient id="phone-shadow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1c1917" stopOpacity="0.48" />
              <stop offset="70%" stopColor="#1c1917" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#1c1917" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* Background: Wood Desk in Before, Pure White Paper Margin in After */}
          <rect width="800" height="600" fill={isBefore ? 'url(#desk-wood)' : '#f3f3f5'} />
          {isBefore && (
            <g opacity="0.22">
              {[40, 120, 210, 310, 420, 520].map((y) => (
                <line key={y} x1="0" y1={y} x2="800" y2={y + 18} stroke="#3b2310" strokeWidth="3" />
              ))}
              {/* Coffee ring / pen on desk edge */}
              <rect x="692" y="130" width="12" height="190" rx="6" fill="#27272a" transform="rotate(14 698 225)" />
            </g>
          )}
          {/* Document Page — slightly rotated/warm in Before, crisp pure white centered in After */}
          <g transform={isBefore ? 'translate(400 300) rotate(-3.2) skewX(2) scale(0.86) translate(-400 -300)' : 'translate(0 0)'}>
            <rect
              x="130"
              y="36"
              width="540"
              height="528"
              rx={isBefore ? 3 : 0}
              fill={isBefore ? '#efe6d5' : '#ffffff'}
              stroke={isBefore ? '#c4b8a3' : '#e4e4e7'}
              strokeWidth="2"
            />
            {/* Document Header */}
            <rect x="172" y="80" width="136" height="18" rx="2" fill={isBefore ? '#3f3a34' : '#111114'} />
            <rect x="172" y="108" width="210" height="8" rx="1" fill={isBefore ? '#7c7469' : '#52525b'} />
            <rect x="524" y="80" width="104" height="24" rx="3" fill={isBefore ? '#c84b76' : '#e6005a'} />
            <text x="576" y="96" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              INVOICE #4082
            </text>
            <line x1="172" y1="142" x2="628" y2="142" stroke={isBefore ? '#b8ad9c' : '#d4d4d8'} strokeWidth="1.5" />

            {/* Address Columns */}
            <text x="172" y="170" fill={isBefore ? '#4a453e' : '#18181b'} fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              BILLED TO
            </text>
            <text x="172" y="190" fill={isBefore ? '#5c554d' : '#3f3f46'} fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">
              Northside Architectural Studio
            </text>
            <text x="172" y="208" fill={isBefore ? '#70685e' : '#52525b'} fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
              412 Mercer St, Suite 400
            </text>

            <text x="456" y="170" fill={isBefore ? '#4a453e' : '#18181b'} fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              STATEMENT DATE
            </text>
            <text x="456" y="190" fill={isBefore ? '#5c554d' : '#3f3f46'} fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">
              November 24, 2026
            </text>
            <text x="456" y="208" fill={isBefore ? '#70685e' : '#52525b'} fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
              Terms: Net 15 Days
            </text>

            {/* Line Items Table */}
            <rect x="172" y="236" width="456" height="30" fill={isBefore ? '#dfd5c3' : '#f4f4f5'} />
            <text x="184" y="255" fill={isBefore ? '#3f3a34' : '#111114'} fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              DESCRIPTION
            </text>
            <text x="470" y="255" fill={isBefore ? '#3f3a34' : '#111114'} fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              QTY
            </text>
            <text x="562" y="255" fill={isBefore ? '#3f3a34' : '#111114'} fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              AMOUNT
            </text>

            {[
              { name: 'Site Survey & Floorplan Scan', qty: '1', amt: '$1,240.00', y: 294 },
              { name: 'Interior Elevation Photography', qty: '18', amt: '$1,890.00', y: 332 },
              { name: 'Lighting & Perspective Calibration', qty: '4', amt: '$640.00', y: 370 },
              { name: 'Archival PDF Package Delivery', qty: '1', amt: '$280.00', y: 408 },
            ].map((row) => (
              <g key={row.name}>
                <text x="184" y={row.y} fill={isBefore ? '#443f39' : '#18181b'} fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif">
                  {row.name}
                </text>
                <text x="476" y={row.y} fill={isBefore ? '#5c554d' : '#3f3f46'} fontSize="12" fontFamily="JetBrains Mono, monospace">
                  {row.qty}
                </text>
                <text x="556" y={row.y} fill={isBefore ? '#443f39' : '#18181b'} fontSize="12" fontFamily="JetBrains Mono, monospace">
                  {row.amt}
                </text>
                <line x1="172" y1={row.y + 14} x2="628" y2={row.y + 14} stroke={isBefore ? '#d1c7b6' : '#e4e4e7'} strokeWidth="1" />
              </g>
            ))}

            {/* Total */}
            <text x="454" y="464" fill={isBefore ? '#4a453e' : '#111114'} fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              TOTAL DUE
            </text>
            <text x="546" y="464" fill={isBefore ? '#2d2925' : '#111114'} fontSize="15" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              $4,050.00
            </text>

            {/* Handwritten signature */}
            <path d="M 184 510 Q 210 486 226 512 T 264 504 T 308 508" fill="none" stroke={isBefore ? '#2e4172' : '#1d4ed8'} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="172" y1="526" x2="320" y2="526" stroke={isBefore ? '#a79e8e' : '#a1a1aa'} strokeWidth="1" />
            <text x="172" y="542" fill={isBefore ? '#70685e' : '#71717a'} fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
              Authorized Signature
            </text>

            {/* Harsh Hand & Phone Shadow ONLY IN BEFORE */}
            {isBefore && (
              <path
                d="M 130 275 Q 290 250 385 335 Q 465 405 670 435 L 670 564 L 130 564 Z"
                fill="url(#phone-shadow)"
              />
            )}
          </g>
        </svg>
      );
    }

    case 'product-relight':
    case 'remove-shadow':
    case 'reflection-removal': {
      const isShadow = scene === 'remove-shadow';
      const isReflection = scene === 'reflection-removal';
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={isBefore ? 'Product photo with uneven lighting and harsh shadows' : 'Clean studio-lit product photo'}>
          <defs>
            <linearGradient id={`bg-prod-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isBefore ? '#cfd1d6' : '#f4f2ee'} />
              <stop offset="100%" stopColor={isBefore ? '#b8bcc4' : '#e8e4dc'} />
            </linearGradient>
            <linearGradient id={`table-prod-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isBefore ? '#c4bfb6' : '#ebe6de'} />
              <stop offset="100%" stopColor={isBefore ? '#a9a297' : '#dcd5c9'} />
            </linearGradient>
            <linearGradient id="ceramic-body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#f3efe9" />
              <stop offset="100%" stopColor="#d7d0c5" />
            </linearGradient>
          </defs>
          {/* Backdrop */}
          <rect width="800" height="415" fill={`url(#bg-prod-${variant})`} />
          {/* Travertine counter */}
          <rect x="0" y="415" width="800" height="185" fill={`url(#table-prod-${variant})`} />
          <line x1="0" y1="415" x2="800" y2="415" stroke="#c8c0b4" strokeWidth="2" />
          {/* Soft studio contact shadows */}
          <ellipse cx="355" cy="472" rx="115" ry="20" fill="#706659" opacity={isBefore ? 0.42 : 0.2} />
          <ellipse cx="536" cy="482" rx="56" ry="12" fill="#706659" opacity={isBefore ? 0.38 : 0.18} />

          {/* Matte Ceramic Pour-Over Carafe */}
          <path d="M 308 165 L 402 165 L 434 456 Q 436 472 414 472 L 296 472 Q 274 472 276 456 Z" fill="url(#ceramic-body)" stroke="#cbc3b7" strokeWidth="2" />
          {/* Carafe handle */}
          <path d="M 405 215 Q 466 215 466 290 Q 466 365 422 375" fill="none" stroke="#e4ded5" strokeWidth="18" strokeLinecap="round" />
          <path d="M 405 215 Q 466 215 466 290 Q 466 365 422 375" fill="none" stroke="#c8bfb2" strokeWidth="2" strokeLinecap="round" />
          {/* Oak collar */}
          <path d="M 299 248 L 411 248 L 418 308 L 292 308 Z" fill="#b7885a" stroke="#966c42" strokeWidth="1.5" />
          {/* Carafe lid */}
          <ellipse cx="355" cy="165" rx="47" ry="10" fill="#b7885a" />
          <circle cx="355" cy="150" r="14" fill="#9e7348" />

          {/* Matching Ceramic Cup */}
          <path d="M 488 378 L 584 378 L 574 474 Q 572 484 558 484 L 514 484 Q 500 484 498 474 Z" fill="url(#ceramic-body)" stroke="#cbc3b7" strokeWidth="2" />
          <ellipse cx="536" cy="378" rx="48" ry="9" fill="#523724" />
          {/* Glossy reflection glare on carafe ONLY IN BEFORE for reflection-removal */}
          {isBefore && isReflection && (
            <g opacity="0.72">
              <polygon points="318,190 344,190 330,442 296,442" fill="#ffffff" />
              <rect x="352" y="205" width="18" height="220" rx="9" fill="#93c5fd" opacity="0.65" />
              <rect x="506" y="392" width="14" height="72" rx="7" fill="#ffffff" />
            </g>
          )}
          {/* Harsh Venetian blind / hand shadows ONLY IN BEFORE */}
          {isBefore && (isShadow || scene === 'product-relight') && (
            <g>
              <polygon points="0,40 800,260 800,335 0,115" fill="#18181b" opacity="0.34" />
              <polygon points="0,190 800,410 800,485 0,265" fill="#18181b" opacity="0.34" />
              <polygon points="0,340 800,560 800,600 0,415" fill="#18181b" opacity="0.34" />
              {scene === 'product-relight' && <rect width="800" height="600" fill="#1e293b" opacity="0.22" />}
            </g>
          )}
        </svg>
      );
    }

    case 'edit-date':
    case 'edit-text': {
      const headline = customText?.headline ?? (isBefore ? 'AUTUMN DESIGN' : 'WINTER DESIGN');
      const dateStr = customText?.date ?? (isBefore ? 'OCT 14 — 2025' : 'NOV 28 — 2026');
      const priceStr = customText?.price ?? (isBefore ? '$48 PASS' : '$32 PASS');
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={isBefore ? 'Exhibition poster with original date and text' : 'Exhibition poster with cleanly edited text'}>
          <rect width="800" height="600" fill="#d9d5ce" />
          {/* Gallery concrete wall texture */}
          <rect x="0" y="0" width="800" height="600" fill="#232226" opacity="0.06" />
          {/* Framed Swiss Exhibition Poster */}
          <rect x="178" y="34" width="444" height="532" fill="#141417" stroke="#2d2c32" strokeWidth="10" />
          <rect x="192" y="48" width="416" height="504" fill="#f5f1e8" />
          {/* Bold Bauhaus Geometric Art inside Poster */}
          <rect x="220" y="182" width="360" height="232" fill="#18181c" />
          <circle cx="332" cy="298" r="78" fill="#e6005a" />
          <polygon points="410,378 492,218 552,378" fill="#f5f1e8" />
          <rect x="220" y="182" width="112" height="116" fill="#2d4f8f" opacity="0.72" />

          {/* Top Poster Headline */}
          <text x="220" y="114" fill="#111114" fontSize="38" fontWeight="800" letterSpacing="-1.2" fontFamily="Plus Jakarta Sans, sans-serif">
            {headline}
          </text>
          <text x="220" y="150" fill="#52525b" fontSize="18" fontWeight="600" letterSpacing="2" fontFamily="Plus Jakarta Sans, sans-serif">
            MODERN ARCHITECTURE SHOWCASE
          </text>

          {/* Bottom Poster Date & Price */}
          <line x1="220" y1="444" x2="580" y2="444" stroke="#111114" strokeWidth="2" />
          <text x="220" y="486" fill={isBefore ? '#111114' : '#e6005a'} fontSize="28" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
            {dateStr}
          </text>
          <text x="580" y="486" textAnchor="end" fill="#111114" fontSize="24" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            {priceStr}
          </text>
          <text x="220" y="520" fill="#52525b" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            GALLERY NORTH · MAIN ATRIUM · 10:00 — 19:00
          </text>
        </svg>
      );
    }

    case 'remove-glasses':
    case 'remove-emoji': {
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={isBefore ? 'Portrait before glasses or sticker removal' : 'Clean editorial portrait after removal'}>
          <defs>
            <linearGradient id="portrait-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d8c8b8" />
              <stop offset="50%" stopColor="#b9a491" />
              <stop offset="100%" stopColor="#8c7a6b" />
            </linearGradient>
            <radialGradient id="skin-tone" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#f3cfb6" />
              <stop offset="100%" stopColor="#dba98a" />
            </radialGradient>
          </defs>
          {/* Soft bokeh café background */}
          <rect width="800" height="600" fill="url(#portrait-bg)" />
          <circle cx="140" cy="140" r="88" fill="#fff6e0" opacity="0.22" />
          <circle cx="670" cy="180" r="110" fill="#ffe8c2" opacity="0.18" />
          <circle cx="610" cy="430" r="74" fill="#fff3d6" opacity="0.16" />

          {/* Back hair */}
          <path d="M 272 245 Q 260 105 400 92 Q 540 105 528 245 L 545 450 L 255 450 Z" fill="#2c211c" />
          {/* Shoulders & knit sweater */}
          <path d="M 188 600 Q 225 462 340 442 L 460 442 Q 575 462 612 600 Z" fill="#27323f" />
          <path d="M 342 442 Q 400 486 458 442" fill="#e5d8c8" />
          {/* Neck */}
          <rect x="358" y="380" width="84" height="86" rx="34" fill="#d9a687" />
          {/* Face */}
          <ellipse cx="400" cy="272" rx="108" ry="132" fill="url(#skin-tone)" />
          {/* Hair framing */}
          <path d="M 290 232 Q 305 112 400 112 Q 495 112 510 232 Q 486 154 400 156 Q 320 156 290 232 Z" fill="#2c211c" />
          {/* Brows & Expressive Eyes */}
          <path d="M 326 234 Q 352 222 378 232" fill="none" stroke="#3a2a22" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 422 232 Q 448 222 474 234" fill="none" stroke="#3a2a22" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="352" cy="260" rx="18" ry="11" fill="#ffffff" />
          <circle cx="354" cy="260" r="7.5" fill="#3a2b22" />
          <circle cx="357" cy="257" r="2.4" fill="#ffffff" />
          <ellipse cx="448" cy="260" rx="18" ry="11" fill="#ffffff" />
          <circle cx="446" cy="260" r="7.5" fill="#3a2b22" />
          <circle cx="449" cy="257" r="2.4" fill="#ffffff" />
          {/* Nose & warm smile */}
          <path d="M 400 264 L 394 306 Q 400 314 408 308" fill="none" stroke="#c38e70" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 366 340 Q 400 368 434 340" fill="none" stroke="#b9635a" strokeWidth="6" strokeLinecap="round" />

          {/* GLASSES + LENS GLARE ONLY IN BEFORE */}
          {isBefore && scene === 'remove-glasses' && (
            <g>
              <rect x="308" y="232" width="82" height="58" rx="16" fill="#d4ecff" fillOpacity="0.45" stroke="#18181b" strokeWidth="7" />
              <rect x="410" y="232" width="82" height="58" rx="16" fill="#d4ecff" fillOpacity="0.45" stroke="#18181b" strokeWidth="7" />
              <path d="M 390 256 Q 400 248 410 256" fill="none" stroke="#18181b" strokeWidth="7" />
              {/* Diagonal bright lens glare */}
              <polygon points="322,238 352,238 332,284 314,284" fill="#ffffff" opacity="0.65" />
              <polygon points="424,238 454,238 434,284 416,284" fill="#ffffff" opacity="0.65" />
            </g>
          )}

          {/* EMOJI STICKER OVERLAY ONLY IN BEFORE */}
          {isBefore && scene === 'remove-emoji' && (
            <g transform="translate(518, 128)">
              <circle cx="44" cy="44" r="44" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
              <circle cx="29" cy="34" r="5" fill="#18181b" />
              <circle cx="59" cy="34" r="5" fill="#18181b" />
              <path d="M 26 54 Q 44 70 62 54" fill="none" stroke="#18181b" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
        </svg>
      );
    }

    case 'dust-removal':
    case 'remove-wires': {
      const isWires = scene === 'remove-wires';
      return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={isBefore ? 'Scenic coastal view with wires or dust artifacts' : 'Clean crisp scenic view'}>
          <defs>
            <linearGradient id="coast-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f83b8" />
              <stop offset="65%" stopColor="#9ec2df" />
              <stop offset="100%" stopColor="#f5dec4" />
            </linearGradient>
            <linearGradient id="coast-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e678f" />
              <stop offset="100%" stopColor="#1b435e" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#coast-sky)" />
          <rect x="0" y="380" width="800" height="220" fill="url(#coast-sea)" />
          {/* Sun & horizon reflection */}
          <circle cx="585" cy="215" r="44" fill="#fff4d6" opacity="0.92" />
          <ellipse cx="585" cy="430" rx="95" ry="12" fill="#ffe7b5" opacity="0.34" />
          {/* Coastal headland & lighthouse */}
          <path d="M 0 390 Q 150 310 315 358 Q 375 376 420 390 Z" fill="#46574c" />
          <rect x="214" y="266" width="24" height="74" fill="#f7f5f0" />
          <rect x="210" y="256" width="32" height="12" fill="#d93848" />
          <polygon points="212,256 226,238 240,256" fill="#d93848" />
          {/* Sailboat */}
          <polygon points="480,392 480,336 516,386" fill="#ffffff" />
          <path d="M 468 394 L 522 394 L 512 406 L 476 406 Z" fill="#27272a" />

          {/* POWER WIRES ONLY IN BEFORE */}
          {isBefore && isWires && (
            <g stroke="#18181b" fill="none">
              <path d="M -20 120 Q 380 245 820 96" strokeWidth="3.2" />
              <path d="M -20 165 Q 400 285 820 142" strokeWidth="2.8" />
              <path d="M -20 225 Q 410 330 820 198" strokeWidth="2.4" />
              <rect x="688" y="45" width="16" height="400" fill="#27272a" stroke="none" />
              <rect x="650" y="102" width="92" height="10" fill="#27272a" stroke="none" />
            </g>
          )}

          {/* SENSOR DUST & SCRATCH SPECKS ONLY IN BEFORE */}
          {isBefore && !isWires && (
            <g>
              {[
                { cx: 148, cy: 112, r: 9 },
                { cx: 292, cy: 165, r: 6 },
                { cx: 432, cy: 96, r: 11 },
                { cx: 518, cy: 148, r: 7 },
                { cx: 664, cy: 122, r: 10 },
                { cx: 368, cy: 234, r: 8 },
                { cx: 625, cy: 274, r: 6 },
                { cx: 196, cy: 204, r: 5 },
              ].map((d, i) => (
                <g key={i}>
                  <circle cx={d.cx} cy={d.cy} r={d.r} fill="#262626" opacity="0.45" />
                  <circle cx={d.cx} cy={d.cy} r={d.r * 0.45} fill="#18181b" opacity="0.6" />
                </g>
              ))}
              <path d="M 320 64 L 352 146" stroke="#ffffff" strokeWidth="1.5" opacity="0.65" />
              <path d="M 520 248 L 574 282" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
            </g>
          )}
        </svg>
      );
    }
  }
};
