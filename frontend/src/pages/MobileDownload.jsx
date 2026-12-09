import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Download, Share2, Sparkles, Check, ArrowLeft, Eye, ShieldCheck, Smartphone, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';
import { apiService } from '../services/api';

export default function MobileDownload() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const token = searchParams.get('token');
  const imgFromQuery = searchParams.get('img') || searchParams.get('url');

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [copied, setCopied] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const [activeImgUrl, setActiveImgUrl] = useState(imgFromQuery || null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    // Try fetching project details from backend
    apiService.getProject(id)
      .then(data => {
        setProject(data);
        const resolvedOut = data?.output_image_url ? apiService.getImageUrl(data.output_image_url) : null;
        const resolvedOrig = data?.original_image_url ? apiService.getImageUrl(data.original_image_url) : null;
        if (resolvedOut) {
          setActiveImgUrl(resolvedOut);
        } else if (resolvedOrig) {
          setActiveImgUrl(resolvedOrig);
        }
        setLoading(false);
      })
      .catch(err => {
        console.warn("Project metadata not in DB, using direct file fallback:", err);
        // Fallback: use output or upload file path directly
        if (!activeImgUrl) {
          setActiveImgUrl(apiService.getImageUrl(`/api/files/output/${id}.png`));
        }
        setLoading(false);
      });
  }, [id]);

  const tokenQuery = token ? `?token=${encodeURIComponent(token)}` : '';

  // Determine display URL
  const outputUrl = project?.output_image_url 
    ? `${apiService.getImageUrl(project.output_image_url)}${tokenQuery}` 
    : (id ? `${apiService.getImageUrl(`/api/files/output/${id}.png`)}${tokenQuery}` : null);

  const originalUrl = project?.original_image_url 
    ? `${apiService.getImageUrl(project.original_image_url)}${tokenQuery}` 
    : (id ? `${apiService.getImageUrl(`/api/files/upload/${id}`)}${tokenQuery}` : null);

  // If user toggles to show original, show originalUrl
  const currentDisplayUrl = (showOriginal && originalUrl) 
    ? originalUrl 
    : (activeImgUrl || outputUrl || originalUrl || imgFromQuery);

  const downloadEndpoint = id 
    ? `${apiService.getImageUrl('/api/download/')}${id}${tokenQuery}` 
    : currentDisplayUrl;

  const handleImageError = () => {
    // If output failed, try falling back to upload / original
    if (originalUrl && activeImgUrl !== originalUrl) {
      console.log("Output image 404, falling back to original upload");
      setActiveImgUrl(originalUrl);
    } else if (id && activeImgUrl !== apiService.getImageUrl(`/api/files/upload/${id}`)) {
      setActiveImgUrl(apiService.getImageUrl(`/api/files/upload/${id}`));
    } else {
      setImageLoadFailed(true);
    }
  };

  const handleShare = async () => {
    if (navigator.share && currentDisplayUrl) {
      try {
        await navigator.share({
          title: project?.project_name || 'ClearCrowds Studio Photo',
          text: 'Here is your high-resolution decluttered studio photograph',
          url: window.location.href,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1013] text-white flex flex-col items-center justify-center p-6 text-center font-['Manrope',sans-serif]">
        <div className="w-12 h-12 rounded-2xl bg-[#e6005a]/20 border border-[#e6005a]/40 flex items-center justify-center text-[#e6005a] animate-spin mb-4">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold">Loading Photograph...</h2>
        <p className="text-xs text-slate-400 mt-1">Preparing full-resolution studio asset for your phone</p>
      </div>
    );
  }

  if (!id && !currentDisplayUrl) {
    return (
      <div className="min-h-screen bg-[#0f1013] text-white flex flex-col items-center justify-center p-6 text-center font-['Manrope',sans-serif]">
        <Smartphone className="w-12 h-12 text-slate-500 mb-3" />
        <h2 className="text-lg font-bold">No Image Specified</h2>
        <p className="text-xs text-slate-400 max-w-xs mt-1 mb-6">
          Scan the QR code directly from the studio workspace on your computer screen while an image is open.
        </p>
        <Link
          to="/editor"
          className="px-5 py-2.5 rounded-xl bg-[#e6005a] text-white text-xs font-bold shadow-lg shadow-[#e6005a]/30"
        >
          Open Studio Editor
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0e11] text-slate-100 flex flex-col justify-between p-4 sm:p-6 font-['Manrope',sans-serif] selection:bg-[#e6005a]/30">
      {/* Mobile Header */}
      <header className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-[#e6005a] text-white flex items-center justify-center shadow-md shadow-[#e6005a]/30 font-bold text-xs">
            CC
          </div>
          <div>
            <span className="font-extrabold text-sm block tracking-tight text-white">ClearCrowds</span>
            <span className="text-[10px] text-slate-400 font-mono">Mobile Asset Vault</span>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-slate-300 flex items-center space-x-1.5 text-xs font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>
      </header>

      {/* Main Image View Card */}
      <main className="my-auto py-4 flex flex-col items-center w-full">
        {/* Compare Toggle Pill (If original is available) */}
        {originalUrl && outputUrl && (
          <div className="mb-3 flex items-center space-x-1 p-1 rounded-full bg-black/60 border border-white/10 text-xs">
            <button
              onClick={() => setShowOriginal(false)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                !showOriginal ? 'bg-[#e6005a] text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Cleaned Studio
            </button>
            <button
              onClick={() => setShowOriginal(true)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                showOriginal ? 'bg-white/20 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Original Raw
            </button>
          </div>
        )}

        {/* High-Resolution Mobile Image Container */}
        <div className="relative w-full max-w-md rounded-2xl overflow-hidden border border-white/15 bg-black/60 shadow-[0_20px_60px_rgba(0,0,0,0.8)] group min-h-[220px] flex items-center justify-center">
          {imageLoadFailed ? (
            <div className="p-6 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="text-sm font-bold text-white">Image Preview Waiting</div>
              <p className="text-xs text-slate-400 max-w-xs">
                Tap download below to save the full file directly to your phone.
              </p>
            </div>
          ) : (
            <img
              src={currentDisplayUrl}
              alt={project?.project_name || 'Processed Photograph'}
              onError={handleImageError}
              className="w-full h-auto max-h-[58vh] object-contain block mx-auto transition-transform active:scale-[1.02]"
            />
          )}

          <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider">
            {showOriginal ? 'Original Raw' : 'Studio Asset'}
          </div>

          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[9px] text-slate-300 font-mono">
            Full Resolution
          </div>
        </div>

        {/* Long-press hint for phone users */}
        <p className="mt-3 text-[11px] text-slate-400 flex items-center space-x-1.5 text-center">
          <Smartphone className="w-3.5 h-3.5 text-[#e6005a] shrink-0" />
          <span>Tip: Tap & hold photo to save directly to iOS Photos or Android Gallery</span>
        </p>
      </main>

      {/* Bottom Sticky Action Buttons */}
      <footer className="space-y-2.5 max-w-md w-full mx-auto pt-2">
        {downloadSuccess && (
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold text-center animate-in fade-in flex items-center justify-center space-x-1.5">
            <Check className="w-4 h-4" />
            <span>Photograph downloaded! Check your phone's downloads or camera roll.</span>
          </div>
        )}

        {/* Primary Download Button */}
        <a
          href={downloadEndpoint}
          download={`clearcrowds_${project?.project_name || id || 'photo'}.png`}
          onClick={handleDownload}
          className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#e6005a] to-[#d90055] hover:opacity-95 text-white font-extrabold text-sm shadow-xl shadow-[#e6005a]/30 transition-all flex items-center justify-center space-x-2 active:scale-98 cursor-pointer text-center"
        >
          <Download className="w-4 h-4 stroke-[2.5]" />
          <span>Save Photograph to Phone</span>
        </a>

        {/* Desktop Studio Link */}
        <div className="flex items-center justify-between pt-1 px-1 text-[11px] text-slate-400">
          <span className="flex items-center space-x-1">
            <ShieldCheck className="w-3 h-3 text-[#e6005a]" />
            <span>High-Res Studio Asset</span>
          </span>
          <Link to="/editor" className="text-[#e6005a] font-bold hover:underline flex items-center space-x-1">
            <span>Open in Desktop Editor</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
