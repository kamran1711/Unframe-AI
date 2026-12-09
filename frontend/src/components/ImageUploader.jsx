import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, AlertCircle, Sparkles } from 'lucide-react';

export default function ImageUploader({ onImageSelected, isUploading = false }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const processFile = (file) => {
    setError(null);
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('File size exceeds the 20MB limit. Please upload a smaller photo.');
      return;
    }

    onImageSelected(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current && fileInputRef.current.click()}
        className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
          isDragOver
            ? 'border-[#e6005a] bg-[#e6005a]/10 scale-[1.01] shadow-2xl shadow-[#e6005a]/10'
            : 'border-white/[0.12] hover:border-[#e6005a]/50 hover:bg-white/[0.03] bg-[#16171b]/80 backdrop-blur-xl'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && processFile(e.target.files[0])}
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
        />

        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#e6005a]/15 text-[#e6005a] border border-[#e6005a]/30 flex items-center justify-center shadow-lg shadow-[#e6005a]/15">
          <UploadCloud className="w-8 h-8" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white mb-1">
          {isUploading ? "Uploading photo..." : "Drop photograph here"}
        </h3>
        <p className="text-xs text-slate-400 mb-4 max-w-sm mx-auto">
          High-resolution photos supported (up to 20MB). JPG, PNG, and WEBP formats.
        </p>

        <button
          type="button"
          disabled={isUploading}
          className="inline-flex items-center space-x-2 px-5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-white text-xs font-semibold transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#e6005a]" />
          <span>Browse From Computer</span>
        </button>

        {error && (
          <div className="mt-4 p-2.5 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-center justify-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
