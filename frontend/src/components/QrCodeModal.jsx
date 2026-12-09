import React, { useState, useEffect } from 'react';
import { QrCode, Copy, Check, X, Smartphone, ArrowDownToLine, ExternalLink, Sparkles, Wifi, Edit2, RotateCcw } from 'lucide-react';
import { apiService } from '../services/api';

export default function QrCodeModal({
  isOpen,
  onClose,
  url,
  imageId = null,
  imageUrl = null,
  isLight = false,
  title
}) {
  const [copied, setCopied] = useState(false);
  // Default to detected local machine LAN IP so it works immediately without waiting
  const [lanIp, setLanIp] = useState('10.223.235.233');
  const [customHost, setCustomHost] = useState('');
  const [isEditingHost, setIsEditingHost] = useState(false);
  const [signedToken, setSignedToken] = useState(null);

  // Extract effective ID from imageId or imageUrl if imageId is missing
  const effectiveId = imageId || (imageUrl ? imageUrl.split('/').pop()?.split('?')[0]?.replace(/\.(png|jpg|jpeg|webp)$/i, '') : null);

  // Fetch local network IP and short-lived signed download token on modal open
  useEffect(() => {
    if (!isOpen) return;

    apiService.getNetworkInfo()
      .then(info => {
        if (info && info.lan_ip && info.lan_ip !== '127.0.0.1') {
          setLanIp(info.lan_ip);
        }
      })
      .catch(() => { });

    if (effectiveId) {
      apiService.signDownload(effectiveId, 'download')
        .then(data => {
          if (data?.token) setSignedToken(data.token);
        })
        .catch(() => setSignedToken(null));
    }
  }, [isOpen, effectiveId]);

  if (!isOpen) return null;

  // Compute effective origin for mobile QR code:
  let effectiveOrigin = window.location.origin;
  const currentHostname = window.location.hostname;
  const currentPort = window.location.port ? `:${window.location.port}` : '';

  if (customHost.trim()) {
    effectiveOrigin = customHost.trim().startsWith('http')
      ? customHost.trim().replace(/\/$/, '')
      : `http://${customHost.trim()}`;
  } else if ((currentHostname === 'localhost' || currentHostname === '127.0.0.1') && lanIp) {
    effectiveOrigin = `http://${lanIp}${currentPort || ':5173'}`;
  }

  // Construct target URL with both ID and direct mobile image URL
  let targetUrl = '';
  if (effectiveId || imageUrl) {
    const params = new URLSearchParams();
    if (effectiveId) params.set('id', effectiveId);
    if (signedToken) params.set('token', signedToken);
    if (imageUrl) {
      // Ensure any localhost references inside imageUrl are replaced with the LAN IP so phone can load the image
      let mobileImg = imageUrl.replace(/https?:\/\/(localhost|127\.0\.0\.1):8000/g, `http://${lanIp || currentHostname}:8000`);
      if (signedToken && !mobileImg.includes('token=')) {
        mobileImg += (mobileImg.includes('?') ? '&' : '?') + `token=${encodeURIComponent(signedToken)}`;
      }
      params.set('img', mobileImg);
    }
    targetUrl = `${effectiveOrigin}/mobile-download?${params.toString()}`;
  } else if (url) {
    targetUrl = url.replace(/https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/g, effectiveOrigin);
  } else {
    targetUrl = `${effectiveOrigin}${window.location.pathname}${window.location.search}`;
  }

  const isDownloadMode = Boolean(effectiveId || imageUrl);
  const displayTitle = title || (isDownloadMode ? "Scan to Download on Phone" : "Scan to Open on Mobile");

  const handleCopy = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&data=${encodeURIComponent(targetUrl)}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md p-4 sm:p-6 animate-in fade-in duration-200 font-['Manrope',sans-serif]"
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center py-6 sm:py-10">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-sm my-auto rounded-3xl border p-5 sm:p-6 shadow-2xl transition-all relative ${
            isLight
              ? 'bg-white border-slate-200 text-slate-800'
              : 'bg-[#1b1c20] border-white/10 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.85)]'
          }`}
        >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-xl border transition-colors cursor-pointer ${isLight
            ? 'border-slate-200 text-slate-400 hover:text-slate-800 hover:bg-slate-100'
            : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          title="Close QR Modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1.5 pr-6">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#e6005a]/15 text-[#e6005a] border border-[#e6005a]/30 mb-0.5 shadow-sm">
            {isDownloadMode ? <ArrowDownToLine className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
          </div>
          <h3 className="text-base font-bold tracking-tight">{displayTitle}</h3>
          <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            Scan with your phone camera to download this photograph straight to your camera roll.
          </p>
        </div>

        {/* Image Thumbnail Preview Pill */}
        {imageUrl && isDownloadMode && (
          <div className={`mt-3 p-2 rounded-xl border flex items-center space-x-2.5 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/[0.08]'
            }`}>
            <img
              src={imageUrl}
              alt="Photo preview"
              className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-1 text-[11px] font-bold text-emerald-500">
                <Sparkles className="w-3 h-3" />
                <span>Ready for Mobile Download</span>
              </div>
              <p className="text-[10px] text-slate-400 truncate font-mono">
                Asset ID: {effectiveId || 'Current Studio Photo'}
              </p>
            </div>
          </div>
        )}

        {/* Local Network / Wi-Fi Address Banner */}
        <div className="mt-3">
          <div className={`p-2 rounded-xl border text-[11px] flex items-center justify-between ${isLight ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-blue-950/40 border-blue-500/30 text-blue-200'
            }`}>
            <div className="flex items-center space-x-1.5 truncate">
              <Wifi className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="font-semibold shrink-0">Wi-Fi Host:</span>
              <span className="font-mono text-[10.5px] truncate opacity-90">{effectiveOrigin}</span>
            </div>
            <button
              onClick={() => setIsEditingHost(!isEditingHost)}
              className="p-1 rounded-md hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 transition-colors ml-1 shrink-0 cursor-pointer"
              title="Change Wi-Fi IP or Tunnel URL"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          </div>

          {/* Optional Host Override Input for Cellular / Tunnels */}
          {isEditingHost && (
            <div className="mt-2 p-2.5 rounded-xl border border-white/10 bg-black/40 space-y-2 animate-in fade-in">
              <div className="text-[10.5px] text-slate-300 font-semibold flex items-center justify-between">
                <span>Enter Wi-Fi IP or Tunnel (ngrok / Cloudflare):</span>
                {customHost && (
                  <button
                    onClick={() => { setCustomHost(''); setIsEditingHost(false); }}
                    className="text-[10px] text-amber-400 hover:underline flex items-center space-x-0.5 cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
              <input
                type="text"
                value={customHost}
                onChange={(e) => setCustomHost(e.target.value)}
                placeholder={lanIp ? `${lanIp}:5173` : 'e.g. 192.168.1.50:5173 or https://xyz.ngrok-free.app'}
                className="w-full text-xs font-mono px-2.5 py-1.5 rounded-lg border border-white/20 bg-slate-900 text-white placeholder-slate-500 focus:outline-none focus:border-[#e6005a]"
              />
              <p className="text-[9.5px] text-slate-400 leading-tight">
                Change this if your computer is on a different Wi-Fi subnet or you are using mobile cellular data with an ngrok tunnel.
              </p>
            </div>
          )}
        </div>

        {/* QR Code Container */}
        <div className="my-3.5 flex flex-col items-center">
          <div className="p-3 bg-white rounded-2xl border-2 border-[#e6005a]/40 shadow-xl overflow-hidden group transition-transform hover:scale-[1.02]">
            <img
              src={qrImageUrl}
              alt="QR Code"
              className="w-40 h-40 sm:w-44 sm:h-44 rounded-lg object-contain block"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            {/* Fallback */}
            <div
              style={{ display: 'none' }}
              className="w-40 h-40 sm:w-44 sm:h-44 bg-slate-950 rounded-lg flex-col items-center justify-center p-3 text-center text-white space-y-2"
            >
              <Smartphone className="w-8 h-8 text-[#e6005a]" />
              <span className="text-[10px] font-bold">Scan with Phone</span>
              <span className="text-[9px] text-slate-400 font-mono break-all line-clamp-2">{targetUrl}</span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 mt-2 text-[10.5px] font-medium text-slate-400">
            <Smartphone className="w-3.5 h-3.5 text-[#e6005a]" />
            <span>Works with iPhone Camera & Android QR Reader</span>
          </div>
        </div>

        {/* Wi-Fi Network Requirement Note */}
        <div className={`p-2 rounded-xl border text-[10.5px] space-y-0.5 mb-3 ${isLight ? 'bg-amber-500/10 border-amber-500/20 text-amber-800' : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
          }`}>
          <div className="font-semibold flex items-center space-x-1">
            <span>⚠️ Wi-Fi Requirement:</span>
          </div>
          <p className="text-[9.5px] opacity-90 leading-tight">
            Your phone must be connected to the <strong>same Wi-Fi network</strong> as this computer so it can load the photo directly.
          </p>
        </div>

        {/* Copy Link Bar */}
        <div className="space-y-2">
          <div className={`p-2 rounded-xl border flex items-center justify-between text-xs ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/40 border-white/[0.08]'
            }`}>
            <span className="truncate pr-2 font-mono text-[10.5px] text-slate-300 select-all max-w-[210px]" title={targetUrl}>
              {targetUrl}
            </span>
            <button
              onClick={handleCopy}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 shrink-0 cursor-pointer ${copied
                ? 'bg-emerald-500 text-white'
                : 'bg-[#e6005a] hover:bg-[#d90055] text-white shadow-sm'
                }`}
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10.5px] text-slate-400 hover:text-[#e6005a] flex items-center space-x-1 transition-colors"
            >
              <span>Test link in browser</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              onClick={onClose}
              className={`text-[10.5px] font-medium transition-colors cursor-pointer ${isLight ? 'text-slate-500 hover:text-slate-800' : 'text-slate-400 hover:text-white'
                }`}
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
