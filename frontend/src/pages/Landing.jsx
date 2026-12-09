import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Upload,
  CheckCircle2,
  Sparkles,
  Camera,
  Layers,
  ChevronDown,
  FileText,
  Menu,
  X
} from 'lucide-react';
import { apiService } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import ProfileDropdown from '../components/ProfileDropdown';

// Waterfall Card with interactive & periodic auto-wiping Before/After Slider
function WaterfallCard({ item }) {
  const [pos, setPos] = useState(item.initialPos || 50);
  const [isInteracting, setIsInteracting] = useState(false);
  const cardRef = useRef(null);
  const clipRef = useRef(null);
  const lineRef = useRef(null);
  const animRef = useRef(null);
  const isInteractingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const idleResumeTimerRef = useRef(null);
  const phaseOffsetRef = useRef(Math.random() * 2500);

  isInteractingRef.current = isInteracting;

  // Periodic wiper animation
  useEffect(() => {
    let startTime = Date.now() + phaseOffsetRef.current;

    const animate = () => {
      if (!isInteractingRef.current && isVisibleRef.current) {
        const elapsed = Date.now() - startTime;
        // Smooth sine wave sweeping between 25% and 75%
        const wave = Math.sin(elapsed / 800);
        const currentPos = 50 + 26 * wave;
        if (clipRef.current) {
          clipRef.current.style.clipPath = `inset(0 0 0 ${currentPos}%)`;
        }
        if (lineRef.current) {
          lineRef.current.style.left = `${currentPos}%`;
        }
      }
      animRef.current = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      observer.disconnect();
      if (idleResumeTimerRef.current) clearTimeout(idleResumeTimerRef.current);
    };
  }, []);

  const updatePos = (clientX) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const newPos = Math.min(95, Math.max(5, (x / rect.width) * 100));
    setPos(newPos);
    if (clipRef.current) {
      clipRef.current.style.clipPath = `inset(0 0 0 ${newPos}%)`;
    }
    if (lineRef.current) {
      lineRef.current.style.left = `${newPos}%`;
    }
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsInteracting(true);
    if (idleResumeTimerRef.current) clearTimeout(idleResumeTimerRef.current);
    updatePos(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!isInteracting) return;
    updatePos(e.clientX);
  };

  const handlePointerUp = () => {
    setIsInteracting(false);
    if (idleResumeTimerRef.current) clearTimeout(idleResumeTimerRef.current);
    idleResumeTimerRef.current = setTimeout(() => {
      phaseOffsetRef.current = Math.random() * 2500;
    }, 3000);
  };

  return (
    <figure
      ref={cardRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-interacted={isInteracting ? 'true' : 'false'}
      className="relative m-0 w-[clamp(220px,21vw,310px)] shrink-0 aspect-[4/3] overflow-hidden rounded-[14px] bg-[#EFEFF2] shadow-[0px_4px_16px_rgba(0,0,0,0.12)] cursor-ew-resize select-none touch-none group"
    >
      {/* Before Layer */}
      <img
        src={item.before}
        alt={`${item.label} Before`}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        loading="lazy"
      />

      {/* After Layer (Clipped to slider position) */}
      <div
        ref={clipRef}
        className="absolute inset-0 overflow-hidden pointer-events-none will-change-[clip-path]"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
      >
        <img
          src={item.after}
          alt={`${item.label} After`}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          loading="lazy"
        />
      </div>

      {/* Divider line & circular handle with arrows */}
      <div
        ref={lineRef}
        className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_6px_rgba(0,0,0,0.4)] pointer-events-none flex items-center justify-center z-10 will-change-[left]"
        style={{ left: `${pos}%` }}
      >
        <div className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.3)] border border-white/80 flex items-center justify-center text-[#111114] text-[10px] font-bold -ml-[16px] pointer-events-none">
          <span className="flex items-center space-x-0.5 tracking-tighter">
            <span>‹</span>
            <span>›</span>
          </span>
        </div>
      </div>

      {/* Top right circular action button (↗) */}
      <Link
        to={`/editor?sample=${encodeURIComponent(item.before)}`}
        className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#111114] shadow-[0_4px_12px_rgba(0,0,0,0.2)] border border-white/70 flex items-center justify-center transition-all transform hover:scale-110 active:scale-95"
        title={`Open in Studio Editor: ${item.label}`}
        onClick={(e) => e.stopPropagation()}
      >
        <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
      </Link>
    </figure>
  );
}

// Standalone Before/After Interactive Slider with periodic auto-wiping for Grids & Displays
function BeforeAfterSlider({
  before,
  after,
  label = 'Comparison',
  initialPos = 50,
  aspectClass = 'aspect-[4/3]',
  className = ''
}) {
  const [pos, setPos] = useState(initialPos);
  const [isInteracting, setIsInteracting] = useState(false);
  const cardRef = useRef(null);
  const clipRef = useRef(null);
  const lineRef = useRef(null);
  const animRef = useRef(null);
  const isInteractingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const idleResumeTimerRef = useRef(null);
  const phaseOffsetRef = useRef(Math.random() * 2500);

  isInteractingRef.current = isInteracting;

  // Periodic wiper animation
  useEffect(() => {
    let startTime = Date.now() + phaseOffsetRef.current;

    const animate = () => {
      if (!isInteractingRef.current && isVisibleRef.current) {
        const elapsed = Date.now() - startTime;
        // Smooth sine wave sweeping between 25% and 75%
        const wave = Math.sin(elapsed / 800);
        const currentPos = 50 + 26 * wave;
        if (clipRef.current) {
          clipRef.current.style.clipPath = `inset(0 0 0 ${currentPos}%)`;
        }
        if (lineRef.current) {
          lineRef.current.style.left = `${currentPos}%`;
        }
      }
      animRef.current = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      observer.disconnect();
      if (idleResumeTimerRef.current) clearTimeout(idleResumeTimerRef.current);
    };
  }, []);

  const updatePos = (clientX) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const newPos = Math.min(95, Math.max(5, (x / rect.width) * 100));
    setPos(newPos);
    if (clipRef.current) {
      clipRef.current.style.clipPath = `inset(0 0 0 ${newPos}%)`;
    }
    if (lineRef.current) {
      lineRef.current.style.left = `${newPos}%`;
    }
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsInteracting(true);
    if (idleResumeTimerRef.current) clearTimeout(idleResumeTimerRef.current);
    updatePos(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!isInteracting) return;
    updatePos(e.clientX);
  };

  const handlePointerUp = () => {
    setIsInteracting(false);
    if (idleResumeTimerRef.current) clearTimeout(idleResumeTimerRef.current);
    idleResumeTimerRef.current = setTimeout(() => {
      phaseOffsetRef.current = Math.random() * 2500;
    }, 3000);
  };

  return (
    <figure
      ref={cardRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-interacted={isInteracting ? 'true' : 'false'}
      className={`relative m-0 w-full ${aspectClass} overflow-hidden rounded-[16px] bg-[#EFEFF2] dark:bg-black/40 shadow-[0px_4px_16px_rgba(0,0,0,0.1)] cursor-ew-resize select-none touch-none group ${className}`}
    >
      {/* Before Layer */}
      <img
        src={before}
        alt={`${label} Before`}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        loading="lazy"
      />

      {/* After Layer (Clipped to slider position) */}
      <div
        ref={clipRef}
        className="absolute inset-0 overflow-hidden pointer-events-none will-change-[clip-path]"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
      >
        <img
          src={after}
          alt={`${label} After`}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          loading="lazy"
        />
      </div>

      {/* Divider line & circular wiper handle with arrows */}
      <div
        ref={lineRef}
        className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_6px_rgba(0,0,0,0.4)] pointer-events-none flex items-center justify-center z-10 will-change-[left]"
        style={{ left: `${pos}%` }}
      >
        <div className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.3)] border border-white/80 flex items-center justify-center text-[#111114] text-[11px] font-bold -ml-[16px] pointer-events-none">
          <span className="flex items-center space-x-0.5 tracking-tighter">
            <span>‹</span>
            <span>›</span>
          </span>
        </div>
      </div>
    </figure>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isLight } = useTheme();
  const { user, session, profile, loading, openAccountModal, logout } = useAuth();

  // Scroll animation & active tab state for sticky feature showcase
  const scrollSectionRef = useRef(null);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [isClickScrolling, setIsClickScrolling] = useState(false);

  const featureTabs = [
    {
      id: 'batch',
      label: 'Batch Photo Editor',
      title: 'Edit a whole set\nin one workspace',
      subtitle: 'Upload a batch, apply one cleanup, and review every result together.',
      tool: 'batch',
      bullets: [
        'Use the larger PC canvas to inspect every image in the batch.',
        'Switch tools and presets without leaving the multi-photo workspace.',
        'Review and continue the same batch flow from the phone layout.'
      ],
      type: 'video',
      src: '/assets/video/batch-editor-en-loop.webm',
      poster: '/assets/images/batch-editor-en.webp',
      alt: 'Batch Photo Editor Workspace'
    },
    {
      id: 'text',
      label: 'Edit Text',
      title: 'Change the words.\nKeep the photo.',
      subtitle: 'Swap billboards, dates, packaging words, or street signs seamlessly without losing perspective or reflections.',
      tool: 'text',
      bullets: [
        'Select and replace numbers, letters, and custom commercial words.',
        'Preserve lighting gradients, reflections, and natural surface textures.',
        'Instant seamless diffusion inpainting trained on architectural typography.'
      ],
      type: 'video',
      src: '/assets/video/edit-text-loop.webm',
      poster: '/assets/images/edit-text-en.webp',
      alt: 'Text inpainting demonstration'
    },
    {
      id: 'poster',
      label: 'Poster Agent',
      title: 'Smart Poster &\nCampaign Layouts',
      subtitle: 'Transform photographs into professional marketing posters with clean typography and layout.',
      tool: 'poster',
      bullets: [
        'Automatically extract high-contrast subject cutouts and silhouettes.',
        'Format aspect ratios tailored for Instagram, Amazon, and print.',
        'One-click commercial typography overlay with smart color matching.'
      ],
      type: 'video',
      src: '/assets/video/poster-agent-en-loop.webm',
      poster: '/assets/images/poster-agent-en.webp',
      alt: 'Poster Agent Layouts'
    },
    {
      id: 'remove',
      label: 'Remove',
      title: 'Remove what\ndoes not belong.',
      subtitle: 'Instantly erase photo-bombers, power lines, trash, and accidental clutter with intelligent background continuation.',
      tool: 'remove',
      bullets: [
        'One-click smart brush erases unwanted bystanders and tourists.',
        'Eliminate wires, poles, reflections, and lens dust artifacts.',
        'Retain 100% full original image resolution without blurring.'
      ],
      type: 'video',
      src: '/assets/video/remove-en-loop.webm',
      poster: '/assets/images/remove-tools-en.webp',
      alt: 'Object and crowd removal demonstration'
    },
    {
      id: 'scan',
      label: 'Photo to Scan',
      title: 'Turn any document\nphoto into a scan',
      subtitle: 'Perspective correction, shadow elimination, and contrast enhancement for clean digital documents.',
      tool: 'scan',
      bullets: [
        'Automatic 4-corner perspective detection and geometric flattening.',
        'Remove phone shadow silhouettes and balance uneven indoor lighting.',
        'Compile multi-page receipts and certificates into a single crisp PDF.'
      ],
      type: 'image',
      src: '/assets/images/after-compare-769ca13526af-1448.webp',
      alt: 'Document photo to scan enhancement'
    }
  ];

  // Track smooth scroll progress through the sticky section
  useEffect(() => {
    const handleScroll = () => {
      if (!scrollSectionRef.current || isClickScrolling) return;
      const rect = scrollSectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalScrollable = rect.height - windowHeight;

      if (totalScrollable <= 0) return;

      const scrolledPastTop = -rect.top + 70;
      if (scrolledPastTop <= 0) {
        setActiveTabIdx(0);
        return;
      }

      const progress = Math.max(0, Math.min(1, scrolledPastTop / totalScrollable));
      const targetIdx = Math.min(featureTabs.length - 1, Math.floor(progress * featureTabs.length));
      setActiveTabIdx(targetIdx);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [featureTabs.length, isClickScrolling]);

  const handleTabClick = (idx) => {
    setIsClickScrolling(true);
    setActiveTabIdx(idx);
    if (scrollSectionRef.current) {
      const rect = scrollSectionRef.current.getBoundingClientRect();
      const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
      const totalScrollable = rect.height - window.innerHeight;
      const targetScrollY = currentScrollY + rect.top - 70 + (idx / featureTabs.length) * totalScrollable + 5;
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }
    setTimeout(() => setIsClickScrolling(false), 850);
  };

  const currentFeature = featureTabs[activeTabIdx] || featureTabs[0];

  // Dynamic theme-aware classes to ensure full visibility in dark mode
  const headingColor = isLight ? 'text-[#111114]' : 'text-white';
  const mutedColor = isLight ? 'text-[#52525b]' : 'text-slate-300';
  const tagClass = isLight ? 'bg-[#111114]/[0.06] text-[#111114]' : 'bg-white/10 text-slate-200';
  const pillBtnClass = isLight ? 'bg-[#111114]/[0.09] hover:bg-[#111114]/[0.15] text-[#111114]' : 'bg-white/10 hover:bg-white/20 text-white';
  const activePillBtnClass = isLight ? 'bg-[#111114]/[0.12] hover:bg-[#111114]/[0.18] text-[#111114]' : 'bg-white/15 hover:bg-white/25 text-white';
  const graySectionBg = isLight ? 'bg-[#EFEFF2]' : 'bg-[#121317] border-y border-white/[0.08]';
  const cardBgClass = isLight ? 'bg-white border-[#111114]/[0.08] shadow-[0px_4px_16px_rgba(0,0,0,0.06)]' : 'bg-[#16171a] border-white/10 shadow-lg text-slate-100';

  // Direct file upload handler from landing page
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const res = await apiService.uploadImage(file);
      navigate(`/editor?id=${res.image_id}`);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsUploading(false);
    }
  };

  // Waterfall Row 1
  const waterfallRow1 = [
    {
      id: 'wf1-room-enhance',
      before: '/assets/images/real-estate-photo-enhancement-before-75e6f660322a-480.webp',
      after: '/assets/images/real-estate-photo-enhancement-after-ec7264e50acd-480.webp',
      label: 'Bedroom before and after architectural enhancement',
      initialPos: 50,
    },
    {
      id: 'wf1-doc-scan',
      before: '/assets/images/before-6084951f6d9d-960.webp',
      after: '/assets/images/after-compare-769ca13526af-960.webp',
      label: 'City weekend booklet scan',
      initialPos: 48,
    },
    {
      id: 'wf1-crowds',
      before: '/assets/images/1-before-85afcd51ab8a-480.webp',
      after: '/assets/images/1-after-52cc48f2f745-480.webp',
      label: 'Travel photo before and after crowd removal',
      initialPos: 52,
    },
    {
      id: 'wf1-kitchen',
      before: '/assets/images/real-estate-photo-editing-before-69d224e02766-480.webp',
      after: '/assets/images/real-estate-photo-editing-after-bd002be840eb-480.webp',
      label: 'Kitchen before and after clutter removal',
      initialPos: 54,
    },
    {
      id: 'wf1-declutter-bed',
      before: '/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp',
      after: '/assets/images/real-estate-declutter-after-38ccfc8d89ef-480.webp',
      label: 'Messy bedroom clothes declutter',
      initialPos: 50,
    },
    {
      id: 'wf1-brightener',
      before: '/assets/images/image-brightener-before-209595295b43-480.webp',
      after: '/assets/images/image-brightener-after-9b7dcd249ba0-480.webp',
      label: 'Product photo before and after relighting',
      initialPos: 46,
    },
  ];

  // Waterfall Row 2 (Reverse)
  const waterfallRow2 = [
    {
      id: 'wf2-portrait',
      before: '/assets/images/1-before-1d7acf65ce4e-480.webp',
      after: '/assets/images/1-after-ee49b560f651-480.webp',
      label: 'Portrait before and after glasses removal',
      initialPos: 50,
    },
    {
      id: 'wf2-style-guide',
      before: '/assets/images/1-before-5376469ac6b0-480.webp',
      after: '/assets/images/1-after-6397e8ed4a74-480.webp',
      label: 'Style guide document scan',
      initialPos: 55,
    },
    {
      id: 'wf2-date',
      before: '/assets/images/date-before-c147e58c0999-480.webp',
      after: '/assets/images/date-after-370aea4400c2-480.webp',
      label: 'Poster date edited',
      initialPos: 48,
    },
    {
      id: 'wf2-dust',
      before: '/assets/images/dust-before.webp',
      after: '/assets/images/dust-after-v3.webp',
      label: 'Dust and blemish removal',
      initialPos: 52,
    },
    {
      id: 'wf2-reflection',
      before: '/assets/images/reflection-before.webp',
      after: '/assets/images/reflection-after.webp',
      label: 'Window glare & reflection removal',
      initialPos: 50,
    },
    {
      id: 'wf2-hero',
      before: '/assets/images/hero-before-v2-126983d6159d-480.webp',
      after: '/assets/images/hero-after-v2-2ab8130fcdfc-480.webp',
      label: 'Room clutter removal',
      initialPos: 50,
    },
  ];

  const faqItems = [
    {
      q: "How does Unframe AI remove people and clutter?",
      a: "Unframe AI identifies selected objects using precision semantic segmentation, then synthesizes continuous background pixels using advanced Fourier inpainting and texture continuity models, seamlessly matching perspective and lighting."
    },
    {
      q: "Will my original photo resolution be preserved?",
      a: "Yes. Only pixels inside the designated removal mask are reconstructed. All unmasked portions of the image retain 100% of their original full-resolution sensor quality and metadata."
    },
    {
      q: "Can I use Unframe AI on mobile devices?",
      a: "Yes, the web application is fully responsive on iOS and Android browsers, with native mobile apps available on the Apple App Store and Google Play."
    },
    {
      q: "How does batch photo editing work?",
      a: "Upload multiple photos from the same photoshoot. Unframe AI can apply consistent text replacement, watermark removal, or clutter detection across the entire gallery simultaneously."
    },
    {
      q: "Are my photos kept private and secure?",
      a: "Yes. Your uploaded photographs are encrypted in transit and at rest, processed in private isolated sandboxes, and are never used to train public models without your explicit consent."
    }
  ];

  return (
    <div className={`min-h-screen font-['Manrope',sans-serif] transition-colors duration-200 ${
      isLight ? 'bg-white text-[#111114] selection:bg-[#E6005A]/20' : 'bg-[#0e0f12] text-slate-100 selection:bg-[#E6005A]/30'
    }`}>
      {/* Hidden Global File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* SECTION 1: Header */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-all ${
        isLight ? 'bg-[#F7F7F8]/90 border-[#111114]/[0.08]' : 'bg-[#141518]/90 border-white/[0.08]'
      }`}>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <img
              src="/assets/images/favicon.png"
              alt="Unframe AI Logo"
              className="w-7 h-7 rounded-md"
            />
            <span className={`font-[760] text-lg tracking-tight ${isLight ? 'text-[#111114]' : 'text-white'}`}>
              Unframe AI
            </span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-6">
            <a href="#hero" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              Home
            </a>
            <Link to="/dashboard" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              Dashboard
            </Link>
            <Link to="/editor" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              Studio Editor
            </Link>
            <a href="#batch" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              Batch Photo Editor
            </a>
            <a href="#scan" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              Photo to Scan
            </a>
            <Link to="/pricing" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              Pricing
            </Link>
            <a href="#faq" className={`text-[14px] font-semibold transition-colors ${
              isLight ? 'text-[#111114] hover:text-[#E6005A]' : 'text-slate-300 hover:text-white'
            }`}>
              FAQ
            </a>
          </nav>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Global Light / Dark Mode Toggle Button */}
            <ThemeToggle />

            {loading ? (
              <div
                aria-hidden="true"
                className={`h-9 w-24 rounded-full animate-pulse ${
                  isLight ? 'bg-slate-200/80' : 'bg-white/10'
                }`}
              />
            ) : user && session ? (
              <ProfileDropdown />
            ) : (
              <>
                {/* Sign In Button */}
                <Link
                  to="/login"
                  className={`h-9 px-3.5 sm:px-4 rounded-full border text-[13px] sm:text-[13.5px] font-[700] inline-flex items-center justify-center transition-all ${
                    isLight
                      ? 'border-[#111114]/15 hover:border-[#111114]/30 hover:bg-[#111114]/[0.05] text-[#111114]'
                      : 'border-white/15 hover:border-white/30 hover:bg-white/[0.08] text-white'
                  }`}
                >
                  Sign In
                </Link>

                {/* Start for Free Button */}
                <Link
                  to="/signup"
                  className="h-9 px-3.5 sm:px-5 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-[12.5px] sm:text-[13.5px] font-[780] inline-flex items-center justify-center transition-all shadow-[0_2px_8px_rgba(230,0,90,0.25)] hover:shadow-[0_4px_12px_rgba(230,0,90,0.35)] transform hover:-translate-y-0.5 cursor-pointer"
                >
                  Start for Free
                </Link>
              </>
            )}

            {/* Mobile Navigation Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className={`lg:hidden p-2 rounded-xl border transition-colors cursor-pointer ${
                isLight
                  ? 'border-slate-200 text-slate-750 hover:bg-slate-100'
                  : 'border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileMenuOpen && (
          <div
            className={`lg:hidden border-b px-4 py-4 space-y-2 animate-in slide-in-from-top-3 ${
              isLight
                ? 'bg-white/95 border-slate-200 shadow-xl text-slate-800'
                : 'bg-[#141518]/95 border-white/10 shadow-2xl text-slate-100'
            }`}
          >
            <div className="grid grid-cols-1 gap-1">
              <a
                href="#hero"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                Home
              </a>
              <Link
                to="/editor"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                Studio Editor
              </Link>
              <Link
                to="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                Pricing & Plans
              </Link>
              <a
                href="#batch"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                Batch Photo Editor
              </a>
              <a
                href="#scan"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                Photo to Scan
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                FAQ
              </a>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#E6005A]/10 hover:text-[#E6005A] transition-colors"
              >
                Dashboard
              </Link>
            </div>

            {!loading && (
              <div className="pt-2 border-t border-inherit space-y-2">
                {user && session ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openAccountModal();
                      }}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                        isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-white/[0.04] border-white/10 text-white'
                      }`}
                    >
                      <span className="truncate">{profile?.full_name || user?.email}</span>
                      <span className="text-emerald-500 font-mono font-bold">{profile?.credits_remaining ?? 30} cr</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setMobileMenuOpen(false);
                        await logout();
                      }}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold text-center text-rose-500 cursor-pointer ${
                        isLight ? 'border-rose-200 hover:bg-rose-50' : 'border-rose-500/20 hover:bg-rose-500/10'
                      }`}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`py-2 rounded-xl border text-xs font-bold text-center ${
                        isLight ? 'border-slate-300 text-slate-800' : 'border-white/10 text-white'
                      }`}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 rounded-xl bg-[#E6005A] text-white text-xs font-bold text-center shadow-md"
                    >
                      Start for Free
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* SECTION 2: Hero (first screen) with DUAL-TRACK MOVING WATERFALL */}
      <section id="hero" className="pt-16 pb-12 text-center overflow-hidden">
        <div className="max-w-[860px] mx-auto px-6">
          <div className="mb-4">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[13.76px] font-[700] bg-[#E6005A]/10 text-[#E6005A]">
              ✨ Clean Up Photos Worth Keeping
            </span>
          </div>

          {/* H1: 86.4px, weight 760 */}
          <h1 className={`text-[44px] sm:text-[64px] md:text-[86.4px] font-[760] leading-[1.05] tracking-[-0.035em] ${headingColor}`}>
            Any photo. Fixed in one click.
          </h1>

          {/* Body lead */}
          <p className={`mt-5 text-[16px] leading-[24px] font-[400] max-w-[634.392px] mx-auto ${mutedColor}`}>
            Use AI to clean, retouch, and transform photos into the look you want, without opening a complex editor.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => navigate(user ? '/editor' : '/signup')}
              className="h-11 px-6 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-[15.04px] font-[780] inline-flex items-center justify-center transition-all shadow-[0_2px_8px_rgba(230,0,90,0.25)] hover:shadow-[0_4px_14px_rgba(230,0,90,0.35)] transform hover:-translate-y-0.5 cursor-pointer"
            >
              Start for Free
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className={`h-11 px-5 rounded-full text-[14.4px] font-[780] inline-flex items-center justify-center transition-all cursor-pointer ${pillBtnClass}`}
            >
              App Dashboard
            </button>
            <Link
              to="/editor"
              className={`h-11 px-5 rounded-full text-[14.4px] font-[780] inline-flex items-center justify-center transition-all cursor-pointer ${pillBtnClass}`}
            >
              Studio Editor
            </Link>
          </div>
        </div>

        {/* Dual-Track Counter-Scrolling Waterfall Marquee */}
        <div
          className="cc2-waterfall mt-10 md:mt-14 grid gap-3.5 overflow-hidden group"
          aria-label="Live before and after edits"
        >
          {/* Row 1: Forward Marquee */}
          <div className="cc2-waterfall-track flex gap-3.5 w-max animate-cc2-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] group-has-[[data-interacted='true']]:[animation-play-state:paused]">
            {[...waterfallRow1, ...waterfallRow1].map((card, i) => (
              <WaterfallCard key={`${card.id}-${i}`} item={card} />
            ))}
          </div>

          {/* Row 2: Reverse Marquee */}
          <div className="cc2-waterfall-track cc2-waterfall-track--reverse flex gap-3.5 w-max -ml-[14vw] animate-cc2-marquee-reverse group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] group-has-[[data-interacted='true']]:[animation-play-state:paused]">
            {[...waterfallRow2, ...waterfallRow2].map((card, i) => (
              <WaterfallCard key={`${card.id}-${i}`} item={card} />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcase — Sticky Scroll-Driven Animation & Crossfade */}
      <section id="batch" ref={scrollSectionRef} className="relative h-[320vh] md:h-[380vh]">
        <div className="sticky top-16 md:top-20 z-10 py-6 md:py-10 flex flex-col justify-center">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 w-full">
            
            {/* Top 3-Zone Header matching reference design */}
            <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12">
              
              {/* Zone 1 (Left Column): Feature Tabs */}
              <div className="w-full lg:w-[220px] shrink-0 flex flex-row lg:flex-col items-start gap-1.5 overflow-x-auto pb-2 lg:pb-0">
                {featureTabs.map((tab, idx) => {
                  const isActive = idx === activeTabIdx;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabClick(idx)}
                      className={`whitespace-nowrap rounded-full px-4 py-2 text-[14px] leading-tight transition-all cursor-pointer text-left flex items-center justify-between gap-3 ${
                        isActive
                          ? isLight
                            ? 'bg-[#E5E5E8] text-[#111114] font-[750] shadow-sm'
                            : 'bg-white/15 text-white font-[750] shadow-sm'
                          : isLight
                            ? 'text-[#52525b] hover:text-[#111114] hover:bg-black/[0.04] font-[550]'
                            : 'text-[#a1a1aa] hover:text-white hover:bg-white/[0.05] font-[550]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E6005A] hidden lg:inline-block" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Zone 2 (Middle Column): Headline, Subtitle, and CTAs with smooth crossfade */}
              <div className="flex-1 min-w-[280px] max-w-[560px] min-h-[170px] sm:min-h-[190px] flex flex-col justify-center">
                <div key={currentFeature.id} className="transition-opacity duration-300 ease-out">
                  <h2 className={`text-[26px] sm:text-[34px] md:text-[42px] lg:text-[48px] font-[780] leading-[1.08] tracking-[-0.03em] whitespace-pre-line ${headingColor}`}>
                    {currentFeature.title}
                  </h2>
                  <p className={`mt-4 text-[15px] sm:text-[16px] leading-[1.5] ${mutedColor} font-[450]`}>
                    {currentFeature.subtitle}
                  </p>

                  <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() =>
                        navigate(
                          user
                            ? `/editor?tool=${currentFeature.tool}`
                            : `/signup?redirect=${encodeURIComponent(`/editor?tool=${currentFeature.tool}`)}`
                        )
                      }
                      className="h-[42px] px-6 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-[14.5px] font-[750] inline-flex items-center gap-2 shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
                    >
                      Start for Free
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigate('/dashboard')}
                      className={`h-[42px] px-5 rounded-full text-[14px] font-[650] inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        isLight
                          ? 'bg-[#E5E5E8] hover:bg-[#dcdce0] text-[#111114]'
                          : 'bg-white/10 hover:bg-white/15 text-white'
                      }`}
                    >
                      View details
                      <ArrowUpRight className="w-4 h-4 opacity-70" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Zone 3 (Right Column): 3 Bullet Points with subtle dividers */}
              <div className="hidden sm:flex w-full lg:w-[320px] shrink-0 flex-col justify-between py-1 min-h-[150px]">
                <div key={currentFeature.id} className="transition-opacity duration-300 ease-out">
                  {currentFeature.bullets.map((bullet, idx) => (
                    <div
                      key={idx}
                      className={`py-3 ${
                        idx > 0
                          ? isLight
                            ? 'border-t border-black/10'
                            : 'border-t border-white/10'
                          : ''
                      }`}
                    >
                      <p className={`text-[13.5px] sm:text-[14px] leading-[1.45] ${mutedColor} font-[450]`}>
                        {bullet}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Zone 4: Bottom Full-Width Studio Media Display with Smooth Stacked Crossfade */}
            <div className="mt-6 sm:mt-10 rounded-[20px] sm:rounded-[26px] overflow-hidden border border-black/10 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.16)] bg-[#111114] relative aspect-[16/9] sm:aspect-[16/10] max-h-[260px] sm:max-h-[380px] md:max-h-[520px] w-full">
              {featureTabs.map((tab, idx) => {
                const isCurrent = idx === activeTabIdx;
                return (
                  <div
                    key={tab.id}
                    className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                      isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    {tab.type === 'video' ? (
                      <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        poster={tab.poster}
                        className="w-full h-full object-cover rounded-[20px] sm:rounded-[26px]"
                      >
                        <source src={tab.src} type="video/webm" />
                        Your browser does not support video playback.
                      </video>
                    ) : (
                      <img
                        src={tab.src}
                        alt={tab.alt}
                        className="w-full h-full object-cover rounded-[20px] sm:rounded-[26px]"
                      />
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </section>

      {/* SECTION: Remove what does not belong (Photo 1 reference) */}
      <section id="remove" className="py-20 md:py-28 border-t border-black/[0.06] dark:border-white/[0.06]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <h2 className={`text-[34px] sm:text-[44px] lg:text-[48px] font-[780] leading-[1.08] tracking-[-0.03em] ${headingColor}`}>
                Remove what does not belong.
              </h2>
              <p className={`mt-3 text-[15px] sm:text-[16px] leading-[1.5] max-w-[620px] ${mutedColor} font-[450]`}>
                Clean people, clutter, emoji, glasses, objects, and shadows while keeping the rest of the image intact.
              </p>
            </div>
            <button
              onClick={() => navigate('/editor?tool=remove')}
              className={`inline-flex items-center gap-1.5 text-[14.5px] font-[750] transition-colors cursor-pointer group shrink-0 ${headingColor} hover:text-[#E6005A]`}
            >
              <span>Remove People</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </button>
          </div>

          <div className="rounded-[20px] sm:rounded-[26px] overflow-hidden border border-black/10 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.16)] bg-[#111114] relative group">
            <video
              autoPlay
              loop
              muted
              playsInline
              poster="/assets/images/remove-tools-en.webp"
              className="w-full h-auto block rounded-[20px] sm:rounded-[26px] object-cover"
            >
              <source src="/assets/video/remove-en-loop.webm" type="video/webm" />
              Your browser does not support video playback.
            </video>
          </div>
        </div>
      </section>

      {/* SECTION: Photo to Scan (Photo 2 reference) */}
      <section id="scan" className={`py-20 md:py-28 transition-colors ${graySectionBg}`}>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
            
            {/* Left Column: Heading, Subtitle & Vertical CTAs */}
            <div className="w-full lg:w-[46%] flex flex-col justify-center">
              <h2 className={`text-[34px] sm:text-[44px] lg:text-[48px] font-[780] leading-[1.08] tracking-[-0.03em] whitespace-pre-line ${headingColor}`}>
                Photo to Scan:{"\n"}Turn a Document{"\n"}Photo into a Scan
              </h2>
              <p className={`mt-5 text-[15px] sm:text-[16px] leading-[1.55] ${mutedColor} font-[450]`}>
                Straighten a photographed page, crop the surroundings and reduce uneven light. Choose color, grayscale or black and white, then review the result before downloading an image or a single-page PDF.
              </p>

              <div className="mt-8 flex flex-col items-start gap-4">
                <button
                  onClick={() => navigate('/editor?tool=scan')}
                  className="h-[44px] px-6 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-[14.5px] font-[750] inline-flex items-center gap-2 shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  Turn a photo into a scan
                  <span>→</span>
                </button>
                <button
                  onClick={() => navigate('/editor?tool=pdf')}
                  className={`text-[14.5px] font-[700] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${headingColor} hover:text-[#E6005A]`}
                >
                  Combine scans into one PDF
                  <span>→</span>
                </button>
                <button
                  onClick={() => navigate('/editor?tool=scan')}
                  className={`text-[14.5px] font-[700] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${headingColor} hover:text-[#E6005A]`}
                >
                  Read the photo to scan guide
                  <span>→</span>
                </button>
              </div>
            </div>

            {/* Right Column: Split Comparison Slider Card */}
            <div className="w-full lg:w-[54%]">
              <BeforeAfterSlider
                before="/assets/images/before-6084951f6d9d-960.webp"
                after="/assets/images/after-compare-769ca13526af-960.webp"
                label="Document photo to clean digital scan"
                aspectClass="aspect-[4/3] sm:aspect-[16/11]"
                className="rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-black/10 dark:border-white/10"
              />
              <p className="text-[12.5px] sm:text-[13px] leading-normal text-[#71717a] dark:text-[#a1a1aa] mt-3.5">
                Drag to compare the photo and scan effect. Illustrative example. Compare all text and marks with your original.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION: Built for the work behind the image (Photos 3 & 4 reference) */}
      <section className="py-20 md:py-28">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <h2 className={`text-[36px] sm:text-[48px] lg:text-[54px] font-[780] leading-[1.08] tracking-[-0.03em] ${headingColor} mb-12 sm:mb-16`}>
            Built for the work{"\n"}behind the image.
          </h2>

          {/* Row 1: Travel photography */}
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12 pb-12 sm:pb-16 border-b border-black/10 dark:border-white/10">
            <div className="w-full lg:w-[280px] shrink-0">
              <h3 className={`text-[28px] sm:text-[34px] font-[750] leading-[1.12] ${headingColor}`}>
                Travel{"\n"}photography
              </h3>
              <p className={`mt-3 text-[14.5px] leading-[1.5] ${mutedColor} font-[450]`}>
                Keep the view and the people you care about. Remove the strangers who happened to walk through the frame.
              </p>
            </div>

            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div
                onClick={() => navigate('/editor?tool=crowds')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/1-before-85afcd51ab8a-480.webp"
                  after="/assets/images/1-after-52cc48f2f745-480.webp"
                  label="Crowds Removal"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Objects & Clutter
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Crowds</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => navigate('/editor?tool=glasses')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/1-before-1d7acf65ce4e-480.webp"
                  after="/assets/images/1-after-ee49b560f651-480.webp"
                  label="Remove Glasses"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Accessories
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Remove Glasses</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => navigate('/editor?tool=dust')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/dust-before.webp"
                  after="/assets/images/dust-after-v3.webp"
                  label="Dust Removal"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Objects & Clutter
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Dust</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Product & e-commerce */}
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12 py-12 sm:py-16 border-b border-black/10 dark:border-white/10">
            <div className="w-full lg:w-[280px] shrink-0">
              <h3 className={`text-[28px] sm:text-[34px] font-[750] leading-[1.12] ${headingColor}`}>
                Product &{"\n"}e-commerce
              </h3>
              <p className={`mt-3 text-[14.5px] leading-[1.5] ${mutedColor} font-[450]`}>
                Clean the messy edge of a product shot before it becomes a listing image, marketplace photo, or ad creative.
              </p>
            </div>

            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div
                onClick={() => navigate('/editor?tool=reflection')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/reflection-before.webp"
                  after="/assets/images/reflection-after.webp"
                  label="Reflection Removal"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Objects & Clutter
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Reflection</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => navigate('/editor?tool=shadow')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/1-before-5376469ac6b0-480.webp"
                  after="/assets/images/1-after-6397e8ed4a74-480.webp"
                  label="Shadow Cleanup"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Lighting Cleanup
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Shadow</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => navigate('/editor?tool=enhance')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/real-estate-photo-editing-before-69d224e02766-480.webp"
                  after="/assets/images/real-estate-photo-editing-after-bd002be840eb-480.webp"
                  label="Common Enhancement"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Common
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Enhance</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Real estate & interiors */}
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12 pt-12 sm:pt-16">
            <div className="w-full lg:w-[280px] shrink-0">
              <h3 className={`text-[28px] sm:text-[34px] font-[750] leading-[1.12] ${headingColor}`}>
                Real estate{"\n"}& interiors
              </h3>
              <p className={`mt-3 text-[14.5px] leading-[1.5] ${mutedColor} font-[450]`}>
                Take a room that is almost ready and remove the details that make buyers focus on the mess instead of the space.
              </p>
            </div>

            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div
                onClick={() => navigate('/editor?tool=clutter')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp"
                  after="/assets/images/real-estate-declutter-after-38ccfc8d89ef-480.webp"
                  label="Room Declutter"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Clean
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Room Declutter</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => navigate('/editor?tool=staging')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/hero-before-v2-126983d6159d-480.webp"
                  after="/assets/images/hero-after-v2-2ab8130fcdfc-480.webp"
                  label="Virtual Staging"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Decorate
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Virtual Staging: Modern Neutral</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => navigate('/editor?tool=lighting')}
                className="group cursor-pointer flex flex-col"
              >
                <BeforeAfterSlider
                  before="/assets/images/real-estate-photo-enhancement-before-75e6f660322a-480.webp"
                  after="/assets/images/real-estate-photo-enhancement-after-ec7264e50acd-480.webp"
                  label="Warm Lighting Enhancement"
                  aspectClass="aspect-[4/3]"
                  className="border border-black/[0.08] dark:border-white/10"
                />
                <div className="mt-2.5 px-0.5">
                  <span className="text-[12px] font-[550] text-[#71717a] dark:text-[#a1a1aa] block leading-tight">
                    Decorate
                  </span>
                  <div className="flex items-center justify-between text-[15px] font-[750] text-[#111114] dark:text-white mt-0.5 group-hover:text-[#E6005A] transition-colors">
                    <span>Warm Lighting Enhancement</span>
                    <span className="text-[#E6005A] font-bold">↗</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 8: <section> — "Made for people who need the result, not the software." */}
      <section className="py-20 text-center">
        <div className="max-w-[860px] mx-auto px-6">
          <span className={`inline-block px-3.5 py-1 rounded-full text-[12.8px] font-bold uppercase tracking-wider mb-3 ${tagClass}`}>
            Zero Learning Curve
          </span>
          <h2 className={`text-[32px] md:text-[46.08px] font-[400] leading-[1.15] tracking-[-0.02em] ${headingColor}`}>
            Made for people who need the result, not the software.
          </h2>
          <p className={`mt-3 text-[16px] leading-[24px] max-w-[634.392px] mx-auto mb-10 ${mutedColor}`}>
            No pen tools, complex layer masks, or color grading wheels. Simply upload, click, and export.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className={`p-6 rounded-[14px] ${cardBgClass}`}>
              <span className="text-[12.8px] font-bold text-[#E6005A] uppercase">Real Estate</span>
              <h4 className={`text-[18px] font-[760] my-2 ${headingColor}`}>Property Listings</h4>
              <p className={`text-[14px] leading-[20px] ${mutedColor}`}>
                Remove tenant clutter, moving boxes, and pet supplies before publishing to MLS listings.
              </p>
            </div>

            <div className={`p-6 rounded-[14px] ${cardBgClass}`}>
              <span className="text-[12.8px] font-bold text-[#0d6efd] uppercase">E-Commerce</span>
              <h4 className={`text-[18px] font-[760] my-2 ${headingColor}`}>Product Photography</h4>
              <p className={`text-[14px] leading-[20px] ${mutedColor}`}>
                Clean backdrop tape, packaging barcodes, and fingerprints from product hero shots.
              </p>
            </div>

            <div className={`p-6 rounded-[14px] ${cardBgClass}`}>
              <span className="text-[12.8px] font-bold text-[#198754] uppercase">Creators</span>
              <h4 className={`text-[18px] font-[760] my-2 ${headingColor}`}>Travel & Social</h4>
              <p className={`text-[14px] leading-[20px] ${mutedColor}`}>
                Salvage landmark vacation photos by erasing bystanders without losing resolution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: <section> — "Frequently asked questions" */}
      <section id="faq" className={`py-20 transition-colors ${graySectionBg}`}>
        <div className="max-w-[780px] mx-auto px-6">
          <div className="text-center mb-10">
            <span className={`inline-block px-3.5 py-1 rounded-full text-[12.8px] font-bold uppercase tracking-wider mb-3 ${tagClass}`}>
              Support
            </span>
            <h2 className={`text-[32px] md:text-[46.08px] font-[400] leading-[1.15] ${headingColor}`}>
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-[14px] border overflow-hidden transition-all ${
                    isLight ? 'bg-white border-[#111114]/[0.08]' : 'bg-[#1b1c20] border-white/10 shadow-sm'
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className={`w-full text-left p-5 text-[16px] font-bold flex justify-between items-center cursor-pointer ${headingColor}`}
                  >
                    <span>{item.q}</span>
                    <span className={`text-xl font-normal transition-transform duration-200 ${isOpen ? 'rotate-45 text-[#E6005A]' : (isLight ? 'text-[#52525b]' : 'text-slate-400')}`}>
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div className={`px-5 pb-5 text-[15.04px] leading-[24px] ${mutedColor}`}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 10: <section> — "Bring the photo. Leave with the finished visual." */}
      <section className="py-24 text-center">
        <div className="max-w-[860px] mx-auto px-6">
          <div className={`p-12 md:p-16 rounded-[14px] border transition-all ${
            isLight
              ? 'bg-white border-[#111114]/[0.08] shadow-[0px_4px_20px_rgba(0,0,0,0.06)]'
              : 'bg-[#16171b] border-white/10 shadow-2xl'
          }`}>
            <h3 className={`text-[32px] sm:text-[48px] md:text-[66.24px] font-[760] leading-[1.1] tracking-[-0.025em] ${headingColor}`}>
              Bring the photo. Leave with the finished visual.
            </h3>
            <p className={`mt-4 text-[16px] leading-[24px] max-w-[580px] mx-auto mb-8 ${mutedColor}`}>
              Clean your first photo in seconds. Free to try with zero account requirement.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => navigate(user ? '/editor' : '/signup')}
                className="h-11 px-7 rounded-full bg-[#E6005A] hover:bg-[#d90055] text-white text-[15.04px] font-[780] inline-flex items-center justify-center transition-all shadow-[0_2px_8px_rgba(230,0,90,0.25)] hover:shadow-[0_4px_14px_rgba(230,0,90,0.35)] cursor-pointer"
              >
                Start for Free
              </button>
              <Link
                to="/editor"
                className={`h-11 px-6 rounded-full text-[14.4px] font-[780] inline-flex items-center justify-center transition-all cursor-pointer ${pillBtnClass}`}
              >
                Open Studio Editor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: Footer */}
      <footer className={`py-16 border-t text-center transition-colors ${
        isLight ? 'bg-[#EFEFF2] border-[#111114]/[0.08]' : 'bg-[#0d0e11] border-white/[0.08]'
      }`}>
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col items-center space-y-6">
          <div className="flex items-center space-x-2">
            <img
              src="/assets/images/favicon.png"
              alt="Unframe AI"
              className="w-6 h-6 rounded-md"
            />
            <span className={`font-[760] text-base ${headingColor}`}>Unframe AI</span>
          </div>

          <p className={`text-[16px] font-[500] ${isLight ? 'text-[#111114]' : 'text-slate-200'}`}>
            Keep the shot. Remove the distraction.
          </p>

          <ul className={`flex flex-wrap justify-center gap-5 text-[14.4px] font-semibold ${
            isLight ? 'text-[#52525b]' : 'text-slate-400'
          }`}>
            <li><Link to="/editor?tool=batch" className="hover:text-[#E6005A] transition-colors">Batch Photo Editor</Link></li>
            <li><Link to="/editor?tool=text" className="hover:text-[#E6005A] transition-colors">Edit Text</Link></li>
            <li><Link to="/editor?tool=scan" className="hover:text-[#E6005A] transition-colors">Turn a photo into a scan</Link></li>
            <li><Link to="/editor" className="hover:text-[#E6005A] transition-colors">Online Studio</Link></li>
            <li><Link to="/pricing" className="hover:text-[#E6005A] transition-colors">Pricing & Plans</Link></li>
            <li><Link to="/privacy" className="hover:text-[#E6005A] transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#E6005A] transition-colors">Terms of Service</Link></li>
            <li><Link to="/dashboard" className="hover:text-[#E6005A] transition-colors">Dashboard</Link></li>
            <li><a href="#faq" className="hover:text-[#E6005A] transition-colors">Support & FAQ</a></li>
          </ul>

          <div className={`text-[12.8px] pt-4 ${isLight ? 'text-[#b9b9c0]' : 'text-slate-500'}`}>
            © 2026 Unframe AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
