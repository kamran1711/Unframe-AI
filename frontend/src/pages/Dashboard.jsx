import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Wand2,
  Plus,
  Clock,
  Image as ImageIcon,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Upload,
  QrCode,
  ScanLine,
  Search,
  Filter,
  Grid,
  List,
  Download,
  Trash2,
  ExternalLink,
  Layers,
  FileText,
  Smartphone,
  Eye,
  ArrowRight,
  TrendingUp,
  Cpu,
  Zap,
  Info,
  User,
  Settings
} from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import QrCodeModal from '../components/QrCodeModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { user, profile, openAuthModal, openAccountModal, openUpgradeModal } = useAuth();
  const { isLight } = useTheme();

  // Projects State
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'cleaned' | 'scanned' | 'uploaded'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Mobile QR Modal State
  const [selectedQrProject, setSelectedQrProject] = useState(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await apiService.getHistory(50);
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load project history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    try {
      setIsUploading(true);
      showToast("Uploading photograph to Studio...");
      const uploadResult = await apiService.uploadImage(file);
      navigate(`/editor?id=${uploadResult.image_id}`);
    } catch (err) {
      console.error("Upload failed:", err);
      showToast("Upload failed: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProject = async (projectId, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to remove this project from your vault?")) return;

    try {
      await apiService.deleteProject(projectId);
      setProjects(prev => prev.filter(p => p.project_id !== projectId));
      showToast("✓ Project deleted from vault");
    } catch (err) {
      console.error("Delete failed:", err);
      // Fallback: remove from UI even if backend adapter is local file
      setProjects(prev => prev.filter(p => p.project_id !== projectId));
      showToast("✓ Removed from list");
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  // Filtered Projects
  const filteredProjects = projects.filter(p => {
    // Search query match
    const nameMatch = (p.project_name || p.project_id || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (!nameMatch) return false;

    // Filter match
    if (activeFilter === 'cleaned') {
      return p.status === 'completed' || Boolean(p.output_image_url);
    }
    if (activeFilter === 'scanned') {
      return (p.project_name || '').toLowerCase().includes('scan') || (p.project_name || '').toLowerCase().includes('doc');
    }
    if (activeFilter === 'uploaded') {
      return p.status !== 'completed' && !p.output_image_url;
    }
    return true;
  });

  // KPI Calculations
  const totalCount = projects.length;
  const completedCount = projects.filter(p => p.status === 'completed' || Boolean(p.output_image_url)).length;
  const scannedCount = projects.filter(p => (p.project_name || '').toLowerCase().includes('scan') || (p.project_name || '').toLowerCase().includes('doc')).length;
  const creditsRemaining = profile?.credits_remaining ?? 30;

  // Sample quick launcher assets
  const quickSamples = [
    {
      title: 'Bedroom Declutter',
      badge: 'Real Estate',
      image: '/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp',
      sampleUrl: '/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp'
    },
    {
      title: 'City Booklet Scan',
      badge: 'Document Scan',
      image: '/assets/images/before-6084951f6d9d-960.webp',
      sampleUrl: '/assets/images/before-6084951f6d9d-960.webp'
    },
    {
      title: 'Tourist Crowd Eraser',
      badge: 'Crowd Removal',
      image: '/assets/images/1-before-85afcd51ab8a-480.webp',
      sampleUrl: '/assets/images/1-before-85afcd51ab8a-480.webp'
    },
    {
      title: 'Kitchen Retouch',
      badge: 'Clutter Removal',
      image: '/assets/images/real-estate-photo-editing-before-69d224e02766-480.webp',
      sampleUrl: '/assets/images/real-estate-photo-editing-before-69d224e02766-480.webp'
    }
  ];

  return (
    <div className={`min-h-screen font-['Manrope',sans-serif] transition-colors duration-200 ${
      isLight ? 'bg-[#f8f9fa] text-slate-800' : 'bg-[#0f1013] text-slate-100'
    } pb-24`}>
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-black/85 text-white text-xs font-semibold shadow-2xl backdrop-blur-md border border-white/20 animate-in fade-in flex items-center space-x-2">
          <Sparkles className="w-3.5 h-3.5 text-[#e6005a]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFileUpload(e.target.files)}
        className="hidden"
      />

      {/* Mobile QR Download Modal */}
      {selectedQrProject && (
        <QrCodeModal
          isOpen={Boolean(selectedQrProject)}
          onClose={() => setSelectedQrProject(null)}
          imageId={selectedQrProject.project_id}
          imageUrl={selectedQrProject.output_image_url ? apiService.getImageUrl(selectedQrProject.output_image_url) : apiService.getImageUrl(selectedQrProject.original_image_url)}
          isLight={isLight}
          title="Scan to Download on Phone"
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* ========================================================= */}
        {/* TOP COMMAND HEADER */}
        {/* ========================================================= */}
        <div className={`p-6 sm:p-8 rounded-3xl border transition-all relative overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200/90 shadow-sm'
            : 'bg-[#141519]/90 border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.6)]'
        }`}>
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#e6005a]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-bold bg-[#e6005a]/10 text-[#e6005a] border border-[#e6005a]/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Unframe AI Studio Command Center</span>
              </div>
              <h1 className={`text-2xl sm:text-3xl font-[800] tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Photo Management & Asset Vault
              </h1>
              <p className={`text-xs sm:text-sm max-w-xl ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {user ? `Logged in as ${profile?.full_name || user.email}. ` : 'Guest Session. '}
                Clean clutter, correct perspective, virtual stage, and compile listing-ready assets in full resolution.
              </p>
            </div>

            {/* Quick Actions & Credits Pill */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Account Settings / Profile Pill */}
              {user ? (
                <button
                  type="button"
                  onClick={openAccountModal}
                  title="Edit Profile & Account Settings"
                  className={`px-3.5 py-2 rounded-2xl border flex items-center space-x-2 text-xs font-bold cursor-pointer transition-all hover:border-[#e6005a]/50 ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-black/40 border-white/10 text-slate-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-[#e6005a]" />
                  <span className="max-w-[120px] truncate">{profile?.full_name || user.email?.split('@')[0]}</span>
                  <Settings className="w-3 h-3 text-slate-400" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className={`px-3.5 py-2 rounded-2xl border text-xs font-bold cursor-pointer transition-all ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-black/40 border-white/10 text-slate-200'
                  }`}
                >
                  Sign In
                </button>
              )}

              {/* Credits Pill */}
              <div
                onClick={openUpgradeModal}
                title="Click to upgrade or add credits"
                className={`px-4 py-2 rounded-2xl border flex items-center space-x-2 text-xs font-bold cursor-pointer hover:border-[#e6005a]/50 transition-all ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-black/40 border-white/10 text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{creditsRemaining} Credits</span>
                {!user && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openAuthModal('signup');
                    }}
                    className="text-[11px] text-[#e6005a] hover:underline pl-1 cursor-pointer"
                  >
                    Claim 30 Free
                  </button>
                )}
              </div>

              {/* New Project Primary CTA */}
              <Link
                to="/editor"
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#e6005a] to-[#d90055] hover:opacity-95 text-white text-xs font-bold tracking-wide shadow-lg shadow-[#e6005a]/30 transition-all flex items-center space-x-1.5 transform active:scale-98 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>New Studio Project</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* KPI METRIC CARDS (4 Columns) */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Photos */}
          <div className={`p-5 rounded-2xl border transition-all flex items-center justify-between ${
            isLight ? 'bg-white border-slate-200/80 shadow-xs' : 'bg-[#15161a] border-white/[0.08]'
          }`}>
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-400'}`}>
                Total Studio Assets
              </span>
              <p className={`text-2xl sm:text-3xl font-[800] ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {totalCount}
              </p>
              <span className="text-[10px] text-emerald-500 font-medium flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" />
                Active in Cloud Storage
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center justify-center">
              <ImageIcon className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2: Cleaned / Listing Ready */}
          <div className={`p-5 rounded-2xl border transition-all flex items-center justify-between ${
            isLight ? 'bg-white border-slate-200/80 shadow-xs' : 'bg-[#15161a] border-white/[0.08]'
          }`}>
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-400'}`}>
                Listing-Ready Cleaned
              </span>
              <p className="text-2xl sm:text-3xl font-[800] text-[#e6005a]">
                {completedCount}
              </p>
              <span className="text-[10px] text-emerald-500 font-medium flex items-center">
                <CheckCircle2 className="w-3 h-3 mr-0.5" />
                Retouched & Inpainted
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#e6005a]/10 text-[#e6005a] border border-[#e6005a]/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3: Document Scans */}
          <div className={`p-5 rounded-2xl border transition-all flex items-center justify-between ${
            isLight ? 'bg-white border-slate-200/80 shadow-xs' : 'bg-[#15161a] border-white/[0.08]'
          }`}>
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-400'}`}>
                Digital Document Scans
              </span>
              <p className={`text-2xl sm:text-3xl font-[800] ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {scannedCount}
              </p>
              <span className="text-[10px] text-purple-400 font-medium flex items-center">
                <FileText className="w-3 h-3 mr-0.5" />
                Flattened & PDF Ready
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center">
              <ScanLine className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4: AI Engine Pipeline */}
          <div className={`p-5 rounded-2xl border transition-all flex items-center justify-between ${
            isLight ? 'bg-white border-slate-200/80 shadow-xs' : 'bg-[#15161a] border-white/[0.08]'
          }`}>
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-400'}`}>
                Neural Vision Engine
              </span>
              <div className="flex items-center space-x-1.5 mt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className={`text-sm font-[800] ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  YOLOv8 + SAM 2
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block">
                LaMa Neural Inpainting Online
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* QUICK STUDIO LAUNCHPAD & FAST DROPZONE */}
        {/* ========================================================= */}
        <div className={`p-6 sm:p-7 rounded-3xl border transition-all ${
          isLight ? 'bg-white border-slate-200/80' : 'bg-[#15161a] border-white/[0.08]'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className={`text-lg font-[800] tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Quick Studio Launchpad
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Drop a photo below to immediately launch the AI brush, or try one of the curated demo assets.
              </p>
            </div>

            {/* Quick Mode Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-[#e6005a]" />
                <span>Upload File</span>
              </button>

              <Link
                to="/editor?tool=scan"
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300'
                }`}
              >
                <ScanLine className="w-3.5 h-3.5 text-purple-400" />
                <span>Scan Document</span>
              </Link>

              <Link
                to="/editor?sample=/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp"
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                  isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sample Workflow</span>
              </Link>
            </div>
          </div>

          {/* Interactive Drag & Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-[#e6005a] bg-[#e6005a]/5 scale-[1.005]'
                : isLight
                ? 'border-slate-300 hover:border-[#e6005a]/60 bg-slate-50/50 hover:bg-slate-50'
                : 'border-white/15 hover:border-[#e6005a]/60 bg-black/20 hover:bg-white/[0.02]'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-[#e6005a]/10 border border-[#e6005a]/20 text-[#e6005a] flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Upload className="w-6 h-6 stroke-[2.2]" />
            </div>
            <p className={`text-sm font-bold ${isLight ? 'text-slate-800' : 'text-slate-100'}`}>
              Drag and drop any photograph here, or <span className="text-[#e6005a] underline underline-offset-2">browse files</span>
            </p>
            <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Supports high-resolution JPG, PNG, WEBP up to 25MB. Fully confidential & secure.
            </p>
          </div>

          {/* Quick 1-Click Samples Grid */}
          <div className="mt-5">
            <span className={`text-[11px] font-bold uppercase tracking-wider block mb-2.5 ${
              isLight ? 'text-slate-400' : 'text-slate-400'
            }`}>
              Or jump into pre-loaded studio scenarios:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickSamples.map((sample, idx) => (
                <Link
                  key={idx}
                  to={`/editor?sample=${encodeURIComponent(sample.sampleUrl)}`}
                  className={`p-2.5 rounded-2xl border transition-all group flex items-center space-x-3 ${
                    isLight
                      ? 'bg-slate-50/80 hover:bg-slate-100 border-slate-200'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.06]'
                  }`}
                >
                  <img
                    src={sample.image}
                    alt={sample.title}
                    className="w-11 h-11 rounded-xl object-cover border border-white/10 shrink-0 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold truncate group-hover:text-[#e6005a] transition-colors ${
                      isLight ? 'text-slate-800' : 'text-slate-200'
                    }`}>
                      {sample.title}
                    </p>
                    <span className="text-[10px] text-slate-400 truncate block">
                      {sample.badge}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RECENT PROJECTS & ASSET GALLERY */}
        {/* ========================================================= */}
        <div className="space-y-4">
          {/* Gallery Header & Filters Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className={`text-lg font-[800] tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Recent Studio Assets ({filteredProjects.length})
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Your processed photos, scans, and inpainting history.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Search Bar */}
              <div className={`relative flex items-center rounded-xl border px-2.5 py-1.5 text-xs ${
                isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#15161a] border-white/10 text-white'
              }`}>
                <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name..."
                  className="bg-transparent text-xs focus:outline-none placeholder-slate-400 w-32 sm:w-44 font-mono"
                />
              </div>

              {/* Filter Tabs */}
              <div className={`flex items-center p-0.5 rounded-xl border text-xs font-semibold ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/10'
              }`}>
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeFilter === 'all'
                      ? 'bg-[#e6005a] text-white shadow-xs'
                      : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveFilter('cleaned')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeFilter === 'cleaned'
                      ? 'bg-[#e6005a] text-white shadow-xs'
                      : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Cleaned
                </button>
                <button
                  onClick={() => setActiveFilter('scanned')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeFilter === 'scanned'
                      ? 'bg-[#e6005a] text-white shadow-xs'
                      : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Scans
                </button>
              </div>

              {/* View Switcher (Grid vs List) */}
              <div className={`flex items-center p-0.5 rounded-xl border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/10'
              }`}>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white text-slate-900 dark:bg-white/20 dark:text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-white'
                  }`}
                  title="Grid View"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white text-slate-900 dark:bg-white/20 dark:text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-white'
                  }`}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Gallery Content */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 py-8">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className={`h-64 rounded-2xl border animate-pulse ${
                  isLight ? 'bg-slate-200/60 border-slate-200' : 'bg-[#15161a] border-white/10'
                }`} />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className={`p-12 rounded-3xl border text-center space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#15161a] border-white/10'
            }`}>
              <div className="w-14 h-14 rounded-2xl bg-[#e6005a]/10 text-[#e6005a] border border-[#e6005a]/20 flex items-center justify-center mx-auto">
                <ImageIcon className="w-7 h-7" />
              </div>
              <h3 className={`text-base font-bold ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {searchQuery ? 'No matching projects found' : 'No Studio Projects Yet'}
              </h3>
              <p className={`text-xs max-w-sm mx-auto ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {searchQuery
                  ? `No photos matched "${searchQuery}". Clear your search or filter.`
                  : 'Upload your first photograph or launch the Studio Editor to start removing clutter with AI.'}
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 px-4 py-2 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white text-xs font-bold shadow-md shadow-[#e6005a]/20 transition-all cursor-pointer inline-flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Upload First Photo</span>
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            /* ========================================================= */
            /* GRID VIEW */
            /* ========================================================= */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProjects.map((proj) => {
                const outUrl = proj.output_image_url ? apiService.getImageUrl(proj.output_image_url) : null;
                const origUrl = proj.original_image_url ? apiService.getImageUrl(proj.original_image_url) : null;
                const displayUrl = outUrl || origUrl;
                const isCleaned = proj.status === 'completed' || Boolean(outUrl);
                const dateFormatted = proj.created_at ? new Date(proj.created_at).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric'
                }) : 'Today';

                return (
                  <div
                    key={proj.project_id}
                    className={`rounded-2xl border transition-all duration-300 group flex flex-col overflow-hidden hover:scale-[1.01] ${
                      isLight
                        ? 'bg-white border-slate-200/90 hover:border-[#e6005a]/50 shadow-xs hover:shadow-lg'
                        : 'bg-[#15161a] border-white/[0.08] hover:border-[#e6005a]/50 shadow-md hover:shadow-[0_12px_30px_rgba(230,0,90,0.15)]'
                    }`}
                  >
                    {/* Thumbnail Image */}
                    <div className="relative aspect-4/3 bg-black/40 overflow-hidden cursor-pointer" onClick={() => navigate(`/editor?id=${proj.project_id}`)}>
                      <img
                        src={displayUrl}
                        alt={proj.project_name || "Project"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          if (origUrl && e.target.src !== origUrl) {
                            e.target.src = origUrl;
                          }
                        }}
                      />

                      {/* Cleaned vs Uploaded Badge */}
                      <div className="absolute top-2.5 left-2.5">
                        {isCleaned ? (
                          <span className="px-2 py-0.5 rounded-md bg-[#e6005a] text-white text-[9.5px] font-extrabold uppercase tracking-wider shadow-sm flex items-center space-x-1">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>Cleaned</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-slate-300 text-[9.5px] font-bold uppercase tracking-wider">
                            Uploaded
                          </span>
                        )}
                      </div>

                      {/* Resolution Tag */}
                      {proj.width && proj.height && (
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[9px] font-mono text-slate-300">
                          {proj.width}×{proj.height}
                        </div>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                      <div>
                        <h4 className={`text-xs font-bold truncate ${isLight ? 'text-slate-900' : 'text-slate-100'}`} title={proj.project_name}>
                          {proj.project_name || `Project ${proj.project_id?.slice(0, 8)}`}
                        </h4>
                        <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-400 font-medium">
                          <span>{dateFormatted}</span>
                          {proj.detected_objects_count > 0 && (
                            <span className="text-[#e6005a] font-semibold">
                              {proj.detected_objects_count} items removed
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Bar */}
                      <div className={`pt-2 border-t flex items-center justify-between ${
                        isLight ? 'border-slate-100' : 'border-white/[0.06]'
                      }`}>
                        <div className="flex items-center space-x-1">
                          <Link
                            to={`/editor?id=${proj.project_id}`}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isLight ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900' : 'hover:bg-white/10 text-slate-400 hover:text-white'
                            }`}
                            title="Open in Studio Editor"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            to={`/result?id=${proj.project_id}`}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isLight ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900' : 'hover:bg-white/10 text-slate-400 hover:text-white'
                            }`}
                            title="View Full Result"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          {/* Send to Phone QR */}
                          <button
                            onClick={() => setSelectedQrProject(proj)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isLight ? 'hover:bg-slate-100 text-slate-600 hover:text-[#e6005a]' : 'hover:bg-white/10 text-slate-400 hover:text-[#e6005a]'
                            }`}
                            title="Send to Phone via QR"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>

                          {/* Download */}
                          <a
                            href={`${apiService.getImageUrl('/api/download/')}${proj.project_id}`}
                            download
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isLight ? 'hover:bg-slate-100 text-slate-600 hover:text-emerald-600' : 'hover:bg-white/10 text-slate-400 hover:text-emerald-400'
                            }`}
                            title="Direct Download"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => handleDeleteProject(proj.project_id, e)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Delete from Vault"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ========================================================= */
            /* LIST VIEW */
            /* ========================================================= */
            <div className={`rounded-2xl border overflow-hidden ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#15161a] border-white/10'
            }`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                    isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-black/30 border-white/10 text-slate-400'
                  }`}>
                    <tr>
                      <th className="p-3 pl-4">Asset</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Dimensions</th>
                      <th className="p-3">Created</th>
                      <th className="p-3 text-right pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isLight ? 'divide-slate-100' : 'divide-white/[0.06]'}`}>
                    {filteredProjects.map((proj) => {
                      const displayUrl = proj.output_image_url ? apiService.getImageUrl(proj.output_image_url) : apiService.getImageUrl(proj.original_image_url);
                      const isCleaned = proj.status === 'completed' || Boolean(proj.output_image_url);

                      return (
                        <tr key={proj.project_id} className={`transition-colors ${
                          isLight ? 'hover:bg-slate-50' : 'hover:bg-white/[0.02]'
                        }`}>
                          <td className="p-3 pl-4 flex items-center space-x-3">
                            <img
                              src={displayUrl}
                              alt={proj.project_name}
                              className="w-10 h-10 rounded-lg object-cover border border-white/10"
                            />
                            <div>
                              <p className={`font-bold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                                {proj.project_name || `Project ${proj.project_id?.slice(0, 8)}`}
                              </p>
                              <span className="text-[10px] text-slate-400 font-mono">
                                ID: {proj.project_id?.slice(0, 10)}
                              </span>
                            </div>
                          </td>
                          <td className="p-3">
                            {isCleaned ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[10px] font-bold border border-emerald-500/30">
                                Cleaned
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-400 text-[10px] font-bold border border-slate-500/30">
                                Uploaded
                              </span>
                            )}
                          </td>
                          <td className="p-3 font-mono text-slate-400 text-[11px]">
                            {proj.width && proj.height ? `${proj.width}×${proj.height}` : 'Standard'}
                          </td>
                          <td className="p-3 text-slate-400 text-[11px]">
                            {proj.created_at ? new Date(proj.created_at).toLocaleDateString() : 'Today'}
                          </td>
                          <td className="p-3 text-right pr-4">
                            <div className="inline-flex items-center space-x-1">
                              <Link
                                to={`/editor?id=${proj.project_id}`}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#e6005a] hover:bg-white/10 transition-colors"
                                title="Open Editor"
                              >
                                <Wand2 className="w-3.5 h-3.5" />
                              </Link>
                              <button
                                onClick={() => setSelectedQrProject(proj)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#e6005a] hover:bg-white/10 transition-colors cursor-pointer"
                                title="Send to Phone"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={`${apiService.getImageUrl('/api/download/')}${proj.project_id}`}
                                download
                                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-white/10 transition-colors"
                                title="Download"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                              <button
                                onClick={(e) => handleDeleteProject(proj.project_id, e)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* CLEARCROWDS AI SUITE CAPABILITIES OVERVIEW */}
        {/* ========================================================= */}
        <div className="pt-4">
          <div className="mb-4">
            <h3 className={`text-base font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Studio AI Capabilities
            </h3>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Powered by advanced computer vision models fine-tuned for high-converting photographs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/editor"
              className={`p-5 rounded-2xl border transition-all group ${
                isLight ? 'bg-white hover:border-[#e6005a]/50 shadow-xs' : 'bg-[#15161a] hover:border-[#e6005a]/50 border-white/[0.08]'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#e6005a]/10 text-[#e6005a] border border-[#e6005a]/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Wand2 className="w-5 h-5" />
              </div>
              <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'} group-hover:text-[#e6005a] transition-colors`}>
                Intelligent Object Eraser
              </h4>
              <p className={`text-[11px] mt-1 line-clamp-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Automatically detect and erase unwanted clutter, cords, personal items, and tourists.
              </p>
            </Link>

            <Link
              to="/editor?tool=scan"
              className={`p-5 rounded-2xl border transition-all group ${
                isLight ? 'bg-white hover:border-purple-500/50 shadow-xs' : 'bg-[#15161a] hover:border-purple-500/50 border-white/[0.08]'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <ScanLine className="w-5 h-5" />
              </div>
              <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'} group-hover:text-purple-400 transition-colors`}>
                Perspective Document Scanner
              </h4>
              <p className={`text-[11px] mt-1 line-clamp-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Transform angled paper photos, receipts, and floor plans into crisp, flat PDF digital scans.
              </p>
            </Link>

            <Link
              to="/editor?tool=stage"
              className={`p-5 rounded-2xl border transition-all group ${
                isLight ? 'bg-white hover:border-blue-500/50 shadow-xs' : 'bg-[#15161a] hover:border-blue-500/50 border-white/[0.08]'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'} group-hover:text-blue-400 transition-colors`}>
                Virtual Home Staging
              </h4>
              <p className={`text-[11px] mt-1 line-clamp-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Add contemporary sofas, plants, dining tables, and artwork to empty real estate spaces.
              </p>
            </Link>

            <Link
              to="/editor?tool=upscale"
              className={`p-5 rounded-2xl border transition-all group ${
                isLight ? 'bg-white hover:border-emerald-500/50 shadow-xs' : 'bg-[#15161a] hover:border-emerald-500/50 border-white/[0.08]'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'} group-hover:text-emerald-400 transition-colors`}>
                4K Ultra-Resolution Upscaling
              </h4>
              <p className={`text-[11px] mt-1 line-clamp-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Double pixel density, sharpen blurry edges, and enhance listing asset texture clarity.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
