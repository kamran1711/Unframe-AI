import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  MousePointer2,
  Plus,
  Sparkles,
  Wand2,
  LayoutGrid,
  Box,
  User,
  ArrowLeft,
  Undo2,
  Redo2,
  Cloud,
  ChevronDown,
  Palette,
  Layers,
  Sun,
  Moon,
  Share2,
  MessageSquare,
  Download,
  Camera,
  X,
  ArrowUp,
  Paintbrush,
  Eraser,
  Sliders,
  Check,
  AlertCircle,
  ShieldCheck,
  Eye,
  Trash2,
  Upload,
  Copy,
  FileText,
  Bot,
  Columns2,
  ScanLine,
  FileDown,
  HelpCircle,
  FolderArchive,
  RotateCw,
  ChevronRight,
  ChevronLeft,
  PanelRightClose,
  PanelRightOpen,
  QrCode
} from 'lucide-react';
import ImageCanvas from '../components/ImageCanvas';
import ProcessingLoader from '../components/ProcessingLoader';
import QrCodeModal from '../components/QrCodeModal';
import AuthModal from '../components/AuthModal';
import UpgradeModal from '../components/UpgradeModal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiService } from '../services/api';

export default function Editor() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const imageId = searchParams.get('id');
  const sampleParam = searchParams.get('sample');
  const toolParam = searchParams.get('tool');

  // Supabase Auth Context
  const {
    user,
    profile,
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    isUpgradeModalOpen,
    openUpgradeModal,
    closeUpgradeModal,
    deductCredits,
    logout
  } = useAuth();

  // Sample Presets for Quick Try
  const samplePresets = [
    {
      id: 'bedroom',
      name: 'Messy Bedroom',
      desc: 'Floor clutter & clothes',
      image: '/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp',
    },
    {
      id: 'crowd',
      name: 'Travel Crowd',
      desc: 'Bystander removal',
      image: '/assets/images/1-before-85afcd51ab8a-480.webp',
    },
    {
      id: 'kitchen',
      name: 'Kitchen Counter',
      desc: 'Countertop clutter',
      image: '/assets/images/real-estate-photo-editing-before-69d224e02766-480.webp',
    },
    {
      id: 'document',
      name: 'Document Photo',
      desc: 'Clean digital scan',
      image: '/assets/images/before-6084951f6d9d-960.webp',
    },
  ];

  // Image State
  const [imageUrl, setImageUrl] = useState(null);
  const [imageMeta, setImageMeta] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Editor Tool & Canvas States
  const [activeTool, setActiveTool] = useState(toolParam === 'brush' ? 'brush' : 'select'); // 'select' | 'brush' | 'eraser'
  const [brushSize, setBrushSize] = useState(28);
  const [zoom, setZoom] = useState(0.43); // 43% matching screenshot
  const [dilationPixels, setDilationPixels] = useState(3);
  const [isPeeking, setIsPeeking] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  // Listing Image Set Form States (Matching ClearCrowds Screenshot)
  const [selectedPlatform, setSelectedPlatform] = useState('Amazon'); // 'Amazon' | 'Shopify' | 'eBay' | 'Mercado Libre'
  const [scenePrompt, setScenePrompt] = useState('');
  const [featureText, setFeatureText] = useState('');
  const [chatPrompt, setChatPrompt] = useState('');

  // Detection & Inpainting States
  const [detections, setDetections] = useState([]);
  const [selectedBoxIds, setSelectedBoxIds] = useState([]);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.28);
  const [isDetecting, setIsDetecting] = useState(false);

  // Advanced Refinement States
  const [colorCorrection, setColorCorrection] = useState(true);
  const [colorCorrectionStrength, setColorCorrectionStrength] = useState(0.3);
  const [textureRefinement, setTextureRefinement] = useState(true);
  const [textureRefinementStrength, setTextureRefinementStrength] = useState(0.25);
  const [surfaceType, setSurfaceType] = useState('auto');

  // Multi-Image Batch List & Filmstrip
  const [batchList, setBatchList] = useState([]);

  // Interactive Click-to-Select State (SAM 2 point segmentation)
  const [isSegmentingPoint, setIsSegmentingPoint] = useState(false);

  // Undo / Redo History State
  const [historyState, setHistoryState] = useState({ canUndo: false, canRedo: false });

  // 4K AI Upscaling State
  const [isUpscaling, setIsUpscaling] = useState(false);
  const [upscaleResult, setUpscaleResult] = useState(null);

  // Platform Crop Presets
  const platformPresets = {
    'Amazon': { aspect: '1:1', ratio: 1/1, label: 'Amazon Square', width: 2000, height: 2000 },
    'Shopify': { aspect: '4:3', ratio: 4/3, label: 'Shopify Classic', width: 2048, height: 1536 },
    'eBay': { aspect: '16:9', ratio: 16/9, label: 'eBay / MLS Wide', width: 2560, height: 1440 },
    'Mercado Libre': { aspect: '4:5', ratio: 4/5, label: 'Mercado Libre / Social', width: 1080, height: 1350 }
  };
  const [showCropFraming, setShowCropFraming] = useState(false);

  // Conversational Vision AI State
  const [chatResponse, setChatResponse] = useState(null);
  const [isChatProcessing, setIsChatProcessing] = useState(false);

  // Listing Copy & Description Generator State
  const [isGeneratingListing, setIsGeneratingListing] = useState(false);
  const [generatedListing, setGeneratedListing] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  // Generative Virtual Staging State
  const [selectedStagingItem, setSelectedStagingItem] = useState('plant');
  const [isStaging, setIsStaging] = useState(false);

  // Floating Toast, Renaming, Popovers & Watermark States
  const [toastMessage, setToastMessage] = useState(null);
  const [isRenamingProject, setIsRenamingProject] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState('');
  const [activePopover, setActivePopover] = useState(null); // 'palette' | 'layers' | 'profile' | 'feedback'
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [watermarkLogo, setWatermarkLogo] = useState(null);
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.85);
  const [layerVisibility, setLayerVisibility] = useState({
    image: true,
    detections: true,
    mask: true
  });

  // Global Studio Theme State
  const { theme, isLight, setTheme } = useTheme();

  // Split Compare State
  const [isSplitCompare, setIsSplitCompare] = useState(false);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);

  // Lighting & Horizon Adjustments State
  const [imageAdjustments, setImageAdjustments] = useState({
    brightness: 100,
    contrast: 100,
    saturate: 100,
    warmth: 0,
    rotate: 0
  });

  // Photo to Scan State
  const [isScanningDoc, setIsScanningDoc] = useState(false);
  const [scanMode, setScanMode] = useState('color'); // 'color' | 'bw'
  const [autoPerspective, setAutoPerspective] = useState(true);
  const [lastScannedId, setLastScannedId] = useState(null);

  // Batch Processing & Zip Export State
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState(null);

  // Interactive Staging Placement State
  const [isStagingPlacementMode, setIsStagingPlacementMode] = useState(false);
  const [stagingPosition, setStagingPosition] = useState({ x: 50, y: 55, scale: 1 });

  // Keyboard Shortcuts HUD Modal State
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  // Mobile QR Code Modal State
  const [showQrModal, setShowQrModal] = useState(false);

  const handleSetTheme = (newTheme) => {
    if (theme === newTheme) return;
    setTheme(newTheme);
    localStorage.setItem('editor_theme', newTheme);
    showToast(newTheme === 'light' ? "☀️ Light Studio theme enabled" : "🌙 Dark Studio theme enabled");
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2800);
  };

  useEffect(() => {
    const handleGlobalKeys = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setShowShortcutsModal(prev => !prev);
      } else if (e.key.toLowerCase() === 'w') {
        setActiveTool(prev => prev === 'smart-select' ? 'select' : 'smart-select');
      } else if (e.key === '[') {
        setBrushSize(prev => Math.max(8, prev - 4));
      } else if (e.key === ']') {
        setBrushSize(prev => Math.min(80, prev + 4));
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setRightPanelOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, []);

  const handleScanDocument = async () => {
    if (!imageId) {
      setErrorMessage("Please upload a document photo first to scan.");
      return;
    }
    try {
      setIsScanningDoc(true);
      setProcessingState('scanning');
      setErrorMessage(null);
      const res = await apiService.scanDocument(imageId, scanMode, autoPerspective);
      if (res && res.scanned_url) {
        if (!originalImageUrl && imageUrl) {
          setOriginalImageUrl(imageUrl);
        }
        const fullUrl = apiService.getImageUrl(res.scanned_url);
        setImageUrl(fullUrl);
        if (res.scan_id) {
          setLastScannedId(res.scan_id);
        }
        showToast(res.metadata?.perspective_corrected ? "✓ Document scanned with 4-corner perspective correction!" : "✓ Document scan enhanced!");
      }
    } catch (err) {
      console.error("Document scan error:", err);
      setErrorMessage("Document scan error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsScanningDoc(false);
      setProcessingState(null);
    }
  };

  const handleExportPdf = async () => {
    const targetId = lastScannedId || imageId;
    if (!targetId) return;
    try {
      showToast("Compiling PDF...");
      const pdfBlob = await apiService.exportPdf([targetId]);
      const url = window.URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `unframe_scan_${imageMeta?.project_name || 'document'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      showToast("✓ PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF export error:", err);
      setErrorMessage("Failed to export PDF: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleBatchCleanAll = async () => {
    if (!batchList || batchList.length === 0) return;
    try {
      setIsBatchProcessing(true);
      setErrorMessage(null);
      for (let i = 0; i < batchList.length; i++) {
        const item = batchList[i];
        setBatchProgress(`Processing ${i + 1}/${batchList.length}: ${item.name}...`);
        const dets = await apiService.detectClutter(item.id);
        const clutterBoxes = (dets.detected_objects || []).filter(d => d.is_clutter).map(d => d.box);
        if (clutterBoxes.length > 0) {
          await apiService.processWorkflow(item.id, clutterBoxes, dilationPixels, {
            colorCorrection,
            colorCorrectionStrength,
            textureRefinement,
            textureRefinementStrength
          });
        }
      }
      showToast(`✓ Batch processed ${batchList.length} photographs!`);
    } catch (err) {
      console.error("Batch processing failed:", err);
      setErrorMessage("Batch error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsBatchProcessing(false);
      setBatchProgress(null);
    }
  };

  const handleDownloadBatchZip = async () => {
    const ids = batchList.length > 0 ? batchList.map(b => b.id) : (imageId ? [imageId] : []);
    if (ids.length === 0) return;
    try {
      showToast("Packaging ZIP archive...");
      const names = batchList.length > 0 ? batchList.map(b => b.name) : [];
      const zipBlob = await apiService.exportBatchZip(ids, names);
      const url = window.URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `unframe_batch_export_${Date.now()}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
      showToast("✓ Batch ZIP downloaded successfully!");
    } catch (err) {
      console.error("ZIP download failed:", err);
      setErrorMessage("Failed to download ZIP: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleSaveProjectName = () => {
    if (projectNameInput.trim()) {
      setImageMeta(prev => ({ ...prev, project_name: projectNameInput.trim() }));
      showToast(`✓ Renamed project to "${projectNameInput.trim()}"`);
    }
    setIsRenamingProject(false);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setWatermarkLogo(ev.target.result);
        showToast("✓ Logo watermark added to canvas!");
      };
      reader.readAsDataURL(file);
    }
  };

  // Processing States
  const [processingState, setProcessingState] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [hasManualMask, setHasManualMask] = useState(false);

  // Canvas Refs & File input
  const maskCanvasRef = useRef(null);
  const imageCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // Load image if ID is in URL or sample is requested
  useEffect(() => {
    if (imageId) {
      loadProject(imageId);
    } else if (sampleParam) {
      loadSampleAsset(sampleParam);
    } else if (toolParam) {
      if (toolParam === 'crowds' || toolParam === 'people') {
        loadSampleAsset('/assets/images/1-before-85afcd51ab8a-480.webp', "tourist . bystander . crowd . walking person . photobomber");
      } else if (toolParam === 'glasses') {
        loadSampleAsset('/assets/images/1-before-1d7acf65ce4e-480.webp', "glasses . sunglasses . eye glasses");
      } else if (toolParam === 'dust') {
        loadSampleAsset('/assets/images/dust-before.webp', "dust . speck . blemish . stain");
      } else if (toolParam === 'scan') {
        loadSampleAsset('/assets/images/before-6084951f6d9d-960.webp');
      } else {
        loadSampleAsset('/assets/images/real-estate-declutter-before-e660a1cec10d-480.webp');
      }
    }
  }, [imageId, sampleParam, toolParam]);

  const loadSampleAsset = async (url, customPrompt = null) => {
    try {
      setErrorMessage(null);
      setProcessingState('uploading');
      const response = await fetch(url);
      const blob = await response.blob();
      const ext = url.endsWith('.webp') ? 'webp' : (url.endsWith('.png') ? 'png' : 'jpg');
      const filename = url.split('/').pop() || `sample_${Date.now()}.${ext}`;
      const file = new File([blob], filename, { type: blob.type || 'image/webp' });
      const res = await apiService.uploadImage(file);
      setProcessingState(null);

      // Immediately display uploaded image on canvas
      const fullUrl = apiService.getImageUrl(`/api/files/upload/${res.image_id}`);
      setImageUrl(fullUrl);
      setOriginalImageUrl(fullUrl);
      setImageMeta({ project_name: filename, id: res.image_id });
      setDetections([]);
      setSelectedBoxIds([]);
      setHasManualMask(false);

      // Start clutter detection
      triggerDetection(res.image_id, customPrompt);
      navigate(`/editor?id=${res.image_id}`, { replace: true });
    } catch (err) {
      console.error("Failed to load sample asset:", err);
      setErrorMessage("Could not load sample: " + (err.response?.data?.detail || err.message));
      setProcessingState(null);
    }
  };

  const loadProject = async (id) => {
    if (!id) return;
    try {
      setErrorMessage(null);
      // Immediately set image URL so it renders instantly
      const fullUrl = apiService.getImageUrl(`/api/files/upload/${id}`);
      setImageUrl(fullUrl);
      setOriginalImageUrl(fullUrl);

      const proj = await apiService.getProject(id);
      setImageMeta(proj);
      if (proj.original_image_url) {
        const origUrl = apiService.getImageUrl(proj.original_image_url);
        setImageUrl(origUrl);
        setOriginalImageUrl(origUrl);
      }

      if (proj.detected_objects && proj.detected_objects.length > 0) {
        setDetections(proj.detected_objects);
        // Keep unselected by default so user can choose without unintentional mass deletion
        setSelectedBoxIds([]);
      } else {
        triggerDetection(id);
      }
    } catch (err) {
      console.error("Error loading project:", err);
      setImageUrl(apiService.getImageUrl(`/api/files/upload/${id}`));
      triggerDetection(id);
    }
  };

  const handleUploadFiles = async (files) => {
    if (!files) return;
    const fileList = files instanceof FileList || Array.isArray(files) ? Array.from(files) : [files];
    if (fileList.length === 0) return;

    try {
      setErrorMessage(null);
      setProcessingState('uploading');

      const uploaded = [];
      for (const file of fileList) {
        const res = await apiService.uploadImage(file);
        uploaded.push({
          id: res.image_id,
          name: file.name,
          url: apiService.getImageUrl(`/api/files/upload/${res.image_id}`)
        });
      }

      setBatchList(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const filtered = uploaded.filter(p => !existingIds.has(p.id));
        return [...prev, ...filtered];
      });

      // Switch to first uploaded file
      const primary = uploaded[0];
      setImageUrl(primary.url);
      setOriginalImageUrl(primary.url);
      setImageMeta({ project_name: primary.name, id: primary.id });
      setDetections([]);
      setSelectedBoxIds([]);
      setHasManualMask(false);
      setProcessingState(null);

      triggerDetection(primary.id);
      navigate(`/editor?id=${primary.id}`, { replace: true });
    } catch (err) {
      console.error("Upload error:", err);
      setErrorMessage("Upload failed: " + (err.response?.data?.detail || err.message));
      setProcessingState(null);
    }
  };

  const handleSelectBatchItem = (item) => {
    setImageUrl(item.url);
    setOriginalImageUrl(item.url);
    setImageMeta({ project_name: item.name, id: item.id });
    setDetections([]);
    setSelectedBoxIds([]);
    setHasManualMask(false);
    triggerDetection(item.id);
    navigate(`/editor?id=${item.id}`, { replace: true });
  };

  const handlePointClick = async ({ normX, normY }) => {
    if (!imageId) return;
    try {
      setIsSegmentingPoint(true);
      setErrorMessage(null);
      const res = await apiService.segmentPoint(imageId, normX, normY, dilationPixels);
      if (res && res.mask_url) {
        const fullMaskUrl = apiService.getImageUrl(res.mask_url);
        await imageCanvasRef.current?.applyPointMask(fullMaskUrl);
        setHasManualMask(true);
      }
    } catch (err) {
      console.error("Point click segmentation failed:", err);
      setErrorMessage("Could not select object: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsSegmentingPoint(false);
    }
  };

  const handleUpscale4K = async () => {
    if (!imageId) return;
    try {
      setIsUpscaling(true);
      setErrorMessage(null);
      const res = await apiService.upscaleImage(imageId, 2, 3840, true);
      setUpscaleResult(res);
      if (res && res.upscaled_url) {
        window.open(apiService.getImageUrl(res.upscaled_url), '_blank');
      }
    } catch (err) {
      console.error("4K Upscale error:", err);
      setErrorMessage("4K Upscale failed: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsUpscaling(false);
    }
  };

  const triggerDetection = async (id = imageId, prompt = (featureText || chatPrompt), threshold = confidenceThreshold) => {
    if (!id) return;
    try {
      setIsDetecting(true);
      const res = await apiService.detectClutter(id, prompt || null, threshold);
      setDetections(res.detections);
      // Keep unselected by default so user has full control over what to remove
      setSelectedBoxIds([]);
    } catch (err) {
      console.error("Detection error:", err);
    } finally {
      setIsDetecting(false);
      setProcessingState(null);
    }
  };

  const handleToggleSelect = (boxId) => {
    setSelectedBoxIds(prev =>
      prev.includes(boxId) ? prev.filter(id => id !== boxId) : [...prev, boxId]
    );
  };

  const handleProcessInpainting = async (options = {}) => {
    if (!imageId) return;
    const handdrawnOnly = options?.handdrawnOnly === true;

    try {
      setErrorMessage(null);
      setProcessingState('segmenting');

      const refinementOptions = {
        colorCorrection,
        colorCorrectionStrength,
        textureRefinement,
        textureRefinementStrength,
        surfaceType
      };

      if (hasManualMask && maskCanvasRef.current) {
        const bmc = maskCanvasRef.current;
        // If there are also selected bounding boxes AND handdrawnOnly is false, combine them
        if (!handdrawnOnly && selectedBoxIds.length > 0) {
          const bctx = bmc.getContext('2d');
          const selectedBoxes = detections
            .filter(d => selectedBoxIds.includes(d.id))
            .map(d => d.box);
          bctx.fillStyle = '#ffffff';
          selectedBoxes.forEach(box => {
            const [x1, y1, x2, y2] = box;
            bctx.fillRect(
              x1 * bmc.width,
              y1 * bmc.height,
              (x2 - x1) * bmc.width,
              (y2 - y1) * bmc.height
            );
          });
        }
        const maskBlob = await new Promise(resolve => {
          bmc.toBlob(resolve, 'image/png');
        });
        const maskFile = new File([maskBlob], 'manual_mask.png', { type: 'image/png' });
        setProcessingState('inpainting');
        await apiService.removeClutter(imageId, maskFile, null, dilationPixels, refinementOptions);
      } else if (selectedBoxIds.length > 0) {
        const selectedBoxes = detections
          .filter(d => selectedBoxIds.includes(d.id))
          .map(d => d.box);

        setProcessingState('inpainting');
        await apiService.processWorkflow(imageId, selectedBoxes, dilationPixels, refinementOptions);
      } else {
        alert("Please draw over objects with the brush or select detected clutter items to remove.");
        setProcessingState(null);
        return;
      }

      setProcessingState('finalizing');
      if (deductCredits) {
        deductCredits(1);
      }
      setTimeout(() => {
        navigate(`/result?id=${imageId}`);
      }, 500);
    } catch (err) {
      console.error("Processing failed:", err);
      setErrorMessage("Inpainting failed: " + (err.response?.data?.detail || err.message));
      setProcessingState(null);
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatPrompt.trim()) return;
    if (!imageId) {
      setErrorMessage("Please upload an image first to chat with the Vision AI Assistant.");
      return;
    }
    const query = chatPrompt;
    setChatPrompt('');
    setIsChatProcessing(true);
    setChatResponse(null);

    try {
      const res = await apiService.aiChat(imageId, query);
      setChatResponse(res);

      // If AI found target items, inject into detections and auto-select
      if (res.detections && res.detections.length > 0) {
        setDetections(prev => {
          const existingIds = new Set(prev.map(d => d.id));
          const newDets = res.detections.filter(d => !existingIds.has(d.id));
          return [...prev, ...newDets];
        });
        const targetIds = res.detections.map(d => d.id);
        setSelectedBoxIds(targetIds);
      } else if (res.action === 'declutter' && res.target_prompt) {
        triggerDetection(imageId, res.target_prompt);
      } else if (res.action === 'stage' && res.staging_item) {
        setSelectedStagingItem(res.staging_item);
      }
    } catch (err) {
      console.error("AI Chat error:", err);
      setErrorMessage("AI Assistant error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsChatProcessing(false);
    }
  };

  const handleGenerateListing = async () => {
    if (!imageId) {
      setErrorMessage("Please upload an image first to generate listing copy.");
      return;
    }
    try {
      setIsGeneratingListing(true);
      setErrorMessage(null);
      const res = await apiService.generateListing(imageId, selectedPlatform, scenePrompt, featureText);
      setGeneratedListing(res);
    } catch (err) {
      console.error("Listing generation failed:", err);
      setErrorMessage("Listing generation error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsGeneratingListing(false);
    }
  };

  const handleCopyText = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleVirtualStage = async () => {
    if (!imageId) {
      setErrorMessage("Please upload an image first to use virtual staging.");
      return;
    }
    try {
      setIsStaging(true);
      setProcessingState('staging');
      setErrorMessage(null);

      let maskFile = null;
      if (hasManualMask && maskCanvasRef.current) {
        const bmc = maskCanvasRef.current;
        const maskBlob = await new Promise(resolve => bmc.toBlob(resolve, 'image/png'));
        maskFile = new File([maskBlob], 'staging_mask.png', { type: 'image/png' });
      }

      const res = await apiService.virtualStage(imageId, selectedStagingItem, maskFile);
      if (res && res.staged_url) {
        const fullUrl = apiService.getImageUrl(res.staged_url);
        setImageUrl(fullUrl);
        setHasManualMask(false);
        imageCanvasRef.current?.clearMask?.();
      }
    } catch (err) {
      console.error("Virtual Staging failed:", err);
      setErrorMessage("Staging error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsStaging(false);
      setProcessingState(null);
    }
  };

  return (
    <div className={`h-screen w-screen relative overflow-hidden font-['Manrope',sans-serif] select-none transition-colors duration-200 ${
      isLight ? 'bg-[#f4f5f8] text-slate-800' : 'bg-[#0e0f12] text-slate-100'
    }`}>
      {/* Hidden File Inputs (Supports Single and Multi-Image Batch Selection) */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp,image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleUploadFiles(e.target.files);
            e.target.value = '';
          }
        }}
        className="hidden"
      />
      <input
        ref={logoInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.svg,.webp,image/*"
        onChange={handleLogoUpload}
        className="hidden"
      />

      {/* Floating Success Toast Notification */}
      {toastMessage && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-emerald-950/90 border border-emerald-500/50 backdrop-blur-xl px-4 py-2 flex items-center space-x-2.5 text-xs text-emerald-200 shadow-2xl animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Floating Error Notification */}
      {errorMessage && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-red-950/90 border border-red-500/50 backdrop-blur-xl px-4 py-2.5 flex items-center space-x-3 text-xs text-red-200 shadow-2xl animate-bounce">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span className="font-medium">{errorMessage}</span>
          <button
            onClick={() => setErrorMessage(null)}
            className="p-1 hover:bg-white/10 rounded-lg text-slate-300 ml-2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* AI Scanning Status Pill */}
      {(isDetecting || isSegmentingPoint) && (
        <div className={`absolute top-20 left-1/2 -translate-x-1/2 z-50 rounded-full border border-[#e6005a]/50 backdrop-blur-xl px-4 py-1.5 flex items-center space-x-2 text-xs shadow-xl ${
          isLight ? 'bg-white/95 text-slate-800' : 'bg-[#1b1c20]/90 text-slate-200'
        }`}>
          <div className="w-2 h-2 rounded-full bg-[#e6005a] animate-ping" />
          <span>{isSegmentingPoint ? 'SAM 2 segmenting clicked object...' : 'Scanning photograph for clutter...'}</span>
        </div>
      )}

      {/* TOP-LEFT FLOATING ISLAND BAR (Logo, Canvas Name, Undo/Redo, Sync) */}
      <div className={`absolute top-4 left-4 z-40 rounded-2xl backdrop-blur-xl border px-3.5 py-2 flex items-center space-x-3 text-xs transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200/90 shadow-[0_8px_32px_rgba(0,0,0,0.08)] text-slate-800'
          : 'bg-[#1b1c20]/90 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.5)] text-slate-100'
      }`}>
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="w-6 h-6 rounded-md bg-[#e6005a] flex items-center justify-center p-1 text-white shadow-sm">
            <img src="/assets/images/favicon.png" alt="Logo" className="w-4 h-4 object-contain brightness-200" />
          </div>
          <span className={`font-bold text-sm tracking-tight transition-colors ${isLight ? 'text-slate-900 group-hover:text-[#e6005a]' : 'text-white group-hover:text-[#e6005a]'}`}>
            Unframe AI
          </span>
        </Link>

        {/* Project Name Renaming Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setProjectNameInput(imageMeta?.project_name || 'Untitled canvas');
              setIsRenamingProject(!isRenamingProject);
            }}
            className={`flex items-center space-x-1.5 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
              isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/[0.06] text-slate-300'
            }`}
            title="Click to rename project"
          >
            <span className="font-medium text-xs truncate max-w-[140px]">
              {imageMeta?.project_name || 'Untitled canvas'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
          {isRenamingProject && (
            <div className={`absolute top-10 left-0 z-50 w-64 p-3 rounded-xl border shadow-2xl space-y-2 animate-in fade-in ${
              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#1b1c20] border-white/[0.1] text-white'
            }`}>
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Rename Project</span>
              <input
                type="text"
                value={projectNameInput}
                onChange={(e) => setProjectNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveProjectName()}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:border-[#e6005a] ${
                  isLight ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-black/40 border-white/[0.1] text-white'
                }`}
                autoFocus
              />
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  onClick={() => setIsRenamingProject(false)}
                  className={`px-2 py-1 rounded-md text-[11px] ${isLight ? 'text-slate-500 hover:text-slate-800' : 'text-slate-400 hover:text-white'}`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProjectName}
                  className="px-3 py-1 rounded-md bg-[#e6005a] hover:bg-[#d90055] text-white text-[11px] font-bold"
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={`h-4 w-px ${isLight ? 'bg-slate-200' : 'bg-white/[0.1]'}`} />

        <div className="flex items-center space-x-1">
          <button
            onClick={() => navigate('/dashboard')}
            className={`p-1.5 rounded-lg transition-colors ${
              isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => imageCanvasRef.current?.undo?.()}
            disabled={!historyState.canUndo}
            className={`p-1.5 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-colors ${
              isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => imageCanvasRef.current?.redo?.()}
            disabled={!historyState.canRedo}
            className={`p-1.5 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-colors ${
              isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => showToast("✓ Cloud Synced: Changes stored safely in local database")}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight ? 'text-slate-500 hover:text-emerald-500 hover:bg-slate-100' : 'text-slate-400 hover:text-emerald-400 hover:bg-white/[0.06]'
            }`}
            title="Cloud Synced (Click to check)"
          >
            <Cloud className="w-4 h-4 text-emerald-500" />
          </button>
        </div>
      </div>

      {/* TOP-RIGHT FLOATING ISLAND BAR (Palette, Layers, Theme, Share, Feedback, Download) */}
      <div className={`absolute top-4 right-4 z-40 rounded-2xl backdrop-blur-xl border px-3.5 py-2 flex items-center space-x-3 text-xs transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200/90 shadow-[0_8px_32px_rgba(0,0,0,0.08)] text-slate-800'
          : 'bg-[#1b1c20]/90 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.5)] text-slate-100'
      }`}>
        {/* Palette Tuning Popover */}
        <div className="relative">
          <button
            onClick={() => setActivePopover(activePopover === 'palette' ? null : 'palette')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              activePopover === 'palette'
                ? 'bg-[#e6005a]/20 text-[#e6005a]'
                : isLight
                ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Color & Lighting Tuning"
          >
            <Palette className="w-4 h-4" />
          </button>
          {activePopover === 'palette' && (
            <div className={`absolute top-10 right-0 z-50 w-64 p-3.5 rounded-xl border shadow-2xl space-y-3 animate-in fade-in text-[11px] ${
              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#1b1c20] border-white/[0.1] text-slate-200'
            }`}>
              <div className={`flex items-center justify-between font-bold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                <span>Color & Texture Tuning</span>
                <button onClick={() => setActivePopover(null)} className={isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1">
                <div className={`flex justify-between ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span>LAB Color Alignment</span>
                  <span>{Math.round(colorCorrectionStrength * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={colorCorrectionStrength}
                  onChange={(e) => setColorCorrectionStrength(Number(e.target.value))}
                  className="w-full accent-[#e6005a] cursor-pointer h-1"
                />
              </div>
              <div className="space-y-1">
                <div className={`flex justify-between ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span>Texture Continuity</span>
                  <span>{Math.round(textureRefinementStrength * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={textureRefinementStrength}
                  onChange={(e) => setTextureRefinementStrength(Number(e.target.value))}
                  className="w-full accent-[#e6005a] cursor-pointer h-1"
                />
              </div>

              {/* Lighting & Horizon Leveler Tuning */}
              <div className={`pt-2 border-t font-bold flex items-center justify-between ${isLight ? 'border-slate-100 text-slate-800' : 'border-white/[0.08] text-slate-200'}`}>
                <span>Lighting & Straighten</span>
                <button
                  type="button"
                  onClick={() => setImageAdjustments({ brightness: 100, contrast: 100, saturate: 100, warmth: 0, rotate: 0 })}
                  className="text-[10px] text-[#e6005a] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <div className="space-y-1">
                <div className={`flex justify-between ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span>Exposure / Brightness</span>
                  <span>{imageAdjustments.brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={imageAdjustments.brightness}
                  onChange={(e) => setImageAdjustments(prev => ({ ...prev, brightness: Number(e.target.value) }))}
                  className="w-full accent-[#e6005a] cursor-pointer h-1"
                />
              </div>
              <div className="space-y-1">
                <div className={`flex justify-between ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span>Contrast</span>
                  <span>{imageAdjustments.contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={imageAdjustments.contrast}
                  onChange={(e) => setImageAdjustments(prev => ({ ...prev, contrast: Number(e.target.value) }))}
                  className="w-full accent-[#e6005a] cursor-pointer h-1"
                />
              </div>
              <div className="space-y-1">
                <div className={`flex justify-between ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span>White Balance (Warmth)</span>
                  <span>{imageAdjustments.warmth > 0 ? `+${imageAdjustments.warmth}` : imageAdjustments.warmth}</span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  value={imageAdjustments.warmth}
                  onChange={(e) => setImageAdjustments(prev => ({ ...prev, warmth: Number(e.target.value) }))}
                  className="w-full accent-amber-500 cursor-pointer h-1"
                />
              </div>
              <div className="space-y-1">
                <div className={`flex justify-between ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <span>Horizon Straighten</span>
                  <span>{imageAdjustments.rotate > 0 ? `+${imageAdjustments.rotate}°` : `${imageAdjustments.rotate}°`}</span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="0.5"
                  value={imageAdjustments.rotate}
                  onChange={(e) => setImageAdjustments(prev => ({ ...prev, rotate: Number(e.target.value) }))}
                  className="w-full accent-blue-500 cursor-pointer h-1"
                />
              </div>
            </div>
          )}
        </div>

        {/* Layers Visibility Popover */}
        <div className="relative">
          <button
            onClick={() => setActivePopover(activePopover === 'layers' ? null : 'layers')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              activePopover === 'layers'
                ? 'bg-[#e6005a]/20 text-[#e6005a]'
                : isLight
                ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Layer Visibility"
          >
            <Layers className="w-4 h-4" />
          </button>
          {activePopover === 'layers' && (
            <div className={`absolute top-10 right-0 z-50 w-56 p-3 rounded-xl border shadow-2xl space-y-2 animate-in fade-in text-xs ${
              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#1b1c20] border-white/[0.1] text-slate-200'
            }`}>
              <div className={`flex items-center justify-between font-bold pb-1 border-b ${
                isLight ? 'border-slate-100 text-slate-800' : 'border-white/[0.06] text-slate-200'
              }`}>
                <span>Canvas Layers</span>
                <button onClick={() => setActivePopover(null)} className={isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div
                onClick={() => setLayerVisibility(prev => ({ ...prev, image: !prev.image }))}
                className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer ${
                  isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 text-slate-300'
                }`}
              >
                <span>Original Photograph</span>
                {layerVisibility.image ? <Eye className="w-3.5 h-3.5 text-emerald-500" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              </div>
              <div
                onClick={() => setLayerVisibility(prev => ({ ...prev, detections: !prev.detections }))}
                className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer ${
                  isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 text-slate-300'
                }`}
              >
                <span>Object Detections ({detections.length})</span>
                {layerVisibility.detections ? <Eye className="w-3.5 h-3.5 text-emerald-500" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              </div>
              <div
                onClick={() => setLayerVisibility(prev => ({ ...prev, mask: !prev.mask }))}
                className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer ${
                  isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 text-slate-300'
                }`}
              >
                <span>Mask & Brush Strokes</span>
                {layerVisibility.mask ? <Eye className="w-3.5 h-3.5 text-emerald-500" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              </div>
            </div>
          )}
        </div>

        {/* Working Light / Dark Studio Theme Toggle */}
        <div
          className={`flex items-center p-0.5 rounded-lg border transition-all ${
            isLight
              ? 'bg-slate-100 border-slate-300/80 shadow-inner'
              : 'bg-black/40 border-white/[0.08]'
          }`}
          title={isLight ? "Light Studio Theme Active (Click Moon to Switch to Dark)" : "Dark Studio Theme Active (Click Sun to Switch to Light)"}
        >
          <button
            type="button"
            onClick={() => handleSetTheme('light')}
            className={`p-1 rounded-md transition-all cursor-pointer ${
              isLight
                ? 'bg-white text-amber-500 shadow-xs scale-105'
                : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Enable Light Theme"
          >
            <Sun className="w-3.5 h-3.5 stroke-[2.2]" />
          </button>
          <button
            type="button"
            onClick={() => handleSetTheme('dark')}
            className={`p-1 rounded-md transition-all cursor-pointer ${
              !isLight
                ? 'bg-[#1b1c20] text-[#e6005a] shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-600'
            }`}
            title="Enable Dark Theme"
          >
            <Moon className="w-3.5 h-3.5 stroke-[2.2]" />
          </button>
        </div>

        {/* Share & Mobile QR Code Button */}
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            showToast("✓ Link copied! Opening Mobile QR Code...");
            setShowQrModal(true);
          }}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            showQrModal
              ? 'bg-[#e6005a]/20 text-[#e6005a]'
              : isLight
              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Share Project & Scan QR on Mobile"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {/* Dedicated QR Code Button */}
        <button
          onClick={() => setShowQrModal(true)}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            showQrModal
              ? 'bg-[#e6005a]/20 text-[#e6005a]'
              : isLight
              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Mobile Camera QR Code"
        >
          <QrCode className="w-4 h-4" />
        </button>

        {/* Feedback Button & Modal */}
        <div className="relative">
          <button
            onClick={() => setActivePopover(activePopover === 'feedback' ? null : 'feedback')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              activePopover === 'feedback' ? 'bg-[#e6005a]/20 text-[#e6005a]' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Send Feedback"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
          {activePopover === 'feedback' && (
            <div className={`absolute top-10 right-0 z-50 w-72 p-4 rounded-2xl border shadow-2xl space-y-3 animate-in fade-in text-xs ${
              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#1b1c20] border-white/[0.1] text-slate-200'
            }`}>
              <div className={`flex items-center justify-between font-bold ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>
                <span>Send Studio Feedback</span>
                <button onClick={() => setActivePopover(null)} className={isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-center space-x-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setFeedbackRating(star)}
                    className={`text-lg transition-transform hover:scale-125 cursor-pointer ${star <= feedbackRating ? 'text-amber-400' : isLight ? 'text-slate-300' : 'text-slate-600'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                placeholder="Tell us what you loved or what we can improve..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-[#e6005a] ${
                  isLight ? 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400' : 'bg-black/40 border-white/[0.08] text-slate-200 placeholder-slate-500'
                }`}
              />
              <button
                onClick={() => {
                  showToast("✓ Thank you! Your feedback has been sent.");
                  setActivePopover(null);
                  setFeedbackText('');
                }}
                className="w-full py-2 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white font-bold transition-all shadow-md cursor-pointer"
              >
                Submit Feedback
              </button>
            </div>
          )}
        </div>

        {/* Keyboard Shortcuts Help Button */}
        <button
          onClick={() => setShowShortcutsModal(true)}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Keyboard Shortcuts HUD (?)"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Toggle Taskbar / Right Panel Button */}
        <button
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
            rightPanelOpen
              ? 'border-[#e6005a]/60 text-[#e6005a] bg-[#e6005a]/10'
              : isLight
              ? 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title={rightPanelOpen ? 'Collapse Taskbar (Tab)' : 'Expand Taskbar (Tab)'}
        >
          {rightPanelOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5 text-[#e6005a]" />}
          <span className="hidden sm:inline text-[11px] font-bold">
            {rightPanelOpen ? 'Taskbar' : 'Open Taskbar'}
          </span>
        </button>

        <div className={`h-4 w-px ${isLight ? 'bg-slate-200' : 'bg-white/[0.1]'}`} />

        {imageId ? (
          <a
            href={`${apiService.getImageUrl('/api/download/')}${imageId}`}
            download
            className="px-2.5 py-1 rounded-lg text-[#e6005a] hover:text-[#ff2b7a] font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </a>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-lg text-[#e6005a] hover:text-[#ff2b7a] font-bold text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
        )}
      </div>

      {/* LEFT FLOATING VERTICAL TOOL DOCK */}
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 z-40 rounded-2xl backdrop-blur-xl border p-1.5 flex flex-col items-center space-y-2 w-13 transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200/90 shadow-[0_8px_32px_rgba(0,0,0,0.08)] text-slate-800'
          : 'bg-[#1b1c20]/90 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.5)] text-slate-100'
      }`}>
        {/* Pointer / Select Tool */}
        <button
          onClick={() => setActiveTool('select')}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            activeTool === 'select'
              ? 'bg-[#2563eb]/25 text-[#60a5fa] border border-[#2563eb]/50 shadow-sm'
              : isLight
              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Pointer / Select Tool (V)"
        >
          <MousePointer2 className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Plus / Upload Photo */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Upload / Add Image or Batch"
        >
          <Plus className="w-5 h-5 stroke-[2]" />
        </button>

        {/* Smart Wand: Interactive Click-to-Select via SAM 2 */}
        <button
          onClick={() => setActiveTool(activeTool === 'smart-select' ? 'select' : 'smart-select')}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all relative ${
            activeTool === 'smart-select'
              ? 'bg-[#e6005a] text-white shadow-[0_0_15px_rgba(230,0,90,0.6)] ring-2 ring-[#e6005a]/60 scale-105'
              : isLight
              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Interactive Magic Wand (W) — Click any object to segment with SAM 2"
        >
          <Wand2 className="w-4 h-4 stroke-[2.2]" />
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e6005a] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e6005a]"></span>
          </span>
        </button>

        {/* Manual Brush Mask Tool */}
        <div className="relative group">
          <button
            onClick={() => setActiveTool(activeTool === 'brush' ? 'select' : 'brush')}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeTool === 'brush'
                ? 'bg-[#e6005a]/25 text-[#e6005a] border border-[#e6005a]/50 shadow-sm'
                : isLight
                ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
            title="Clutter Removal Brush (B)"
          >
            <Paintbrush className="w-4 h-4 stroke-[2]" />
          </button>
          {activeTool === 'brush' && (
            <div className={`absolute left-14 top-0 z-50 border rounded-xl p-2.5 shadow-xl flex items-center space-x-2 text-[10px] whitespace-nowrap ${
              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#1b1c20] border-white/[0.1] text-slate-300'
            }`}>
              <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>Brush:</span>
              <input
                type="range"
                min="8"
                max="80"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-16 accent-[#e6005a] cursor-pointer"
              />
              <span className={`font-mono w-6 ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>{brushSize}px</span>
            </div>
          )}
        </div>

        {/* Eraser Tool */}
        <button
          onClick={() => setActiveTool(activeTool === 'eraser' ? 'select' : 'eraser')}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            activeTool === 'eraser'
              ? 'bg-[#e6005a]/25 text-[#e6005a] border border-[#e6005a]/50 shadow-sm'
              : isLight
              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Eraser Tool (E)"
        >
          <Eraser className="w-4 h-4 stroke-[2]" />
        </button>

        {/* Clear Drawn Mask Button */}
        {hasManualMask && (
          <button
            onClick={() => {
              imageCanvasRef.current?.clearMask?.();
              setHasManualMask(false);
            }}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-red-400 hover:text-white hover:bg-red-500/20 transition-colors"
            title="Clear Hand-drawn Mask"
          >
            <Trash2 className="w-4 h-4 stroke-[2]" />
          </button>
        )}

        {/* Grid / Templates */}
        <button
          onClick={() => navigate('/history')}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="History / Templates Grid"
        >
          <LayoutGrid className="w-4 h-4" />
        </button>

        {/* 3D Box / Listing Image Set (Active Pink Outline Matching Screenshot) */}
        <button
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            rightPanelOpen
              ? 'border border-[#e6005a]/60 text-[#e6005a] bg-[#e6005a]/15 shadow-[0_0_12px_rgba(230,0,90,0.25)]'
              : isLight
              ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Listing Image Set Panel"
        >
          <Box className="w-4 h-4 stroke-[2]" />
        </button>

        <div className={`w-6 h-px my-1 ${isLight ? 'bg-slate-200' : 'bg-white/[0.1]'}`} />

        {/* User Profile Popover */}
        <div className="relative">
          <button
            onClick={() => setActivePopover(activePopover === 'profile' ? null : 'profile')}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              activePopover === 'profile'
                ? 'bg-[#e6005a] text-white ring-2 ring-[#e6005a]/60'
                : isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                : 'bg-white/[0.08] hover:bg-white/[0.15] text-slate-300'
            }`}
            title="User Profile & Settings"
          >
            <User className="w-4 h-4" />
          </button>
          {activePopover === 'profile' && (
            <div className={`absolute left-12 bottom-0 z-50 w-68 p-4 rounded-2xl border shadow-2xl space-y-3 animate-in fade-in text-xs ${
              isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#1b1c20] border-white/[0.1] text-slate-300'
            }`}>
              <div className={`flex items-center space-x-2.5 pb-2 border-b ${isLight ? 'border-slate-100' : 'border-white/[0.08]'}`}>
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#e6005a] to-purple-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm">
                  {user?.email ? user.email.slice(0, 2) : 'CP'}
                </div>
                <div className="flex-1 truncate">
                  <span className={`font-bold block truncate ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                    {user?.email || 'Guest Studio Creator'}
                  </span>
                  <span
                    onClick={openUpgradeModal}
                    title="Click to top up or upgrade plan"
                    className="text-[10px] text-emerald-500 font-mono cursor-pointer hover:underline"
                  >
                    {user ? `${profile?.tier || 'Free'} • ${profile?.credits_remaining ?? 30} Credits (Upgrade ↗)` : '30 Guest Credits • Unsaved'}
                  </span>
                </div>
              </div>
              <div className={`space-y-1.5 text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                <div className="flex justify-between">
                  <span>Database</span>
                  <span className={isLight ? 'text-slate-900 font-medium' : 'text-slate-200'}>Supabase PostgreSQL</span>
                </div>
                <div className="flex justify-between">
                  <span>Engine</span>
                  <span className={isLight ? 'text-slate-900 font-medium' : 'text-slate-200'}>Neural LaMa ONNX</span>
                </div>
                <div className="flex justify-between">
                  <span>Resolution</span>
                  <span className={isLight ? 'text-slate-900 font-medium' : 'text-slate-200'}>Native + 4K UHD</span>
                </div>
              </div>
              {user ? (
                <button
                  onClick={async () => {
                    await logout();
                    setActivePopover(null);
                    showToast("Signed out of Unframe AI");
                  }}
                  className="w-full py-1.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 border border-red-500/20 text-center cursor-pointer transition-colors"
                >
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => {
                    setActivePopover(null);
                    openAuthModal();
                  }}
                  className="w-full py-2 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white font-bold text-xs shadow-md shadow-[#e6005a]/30 transition-all text-center cursor-pointer"
                >
                  Sign In / Create Account
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* FLOATING VERTICAL ZOOM PILL (Beside Left Dock) */}
      <div className={`absolute left-20 top-1/2 -translate-y-1/2 z-40 rounded-xl backdrop-blur-xl border py-1.5 px-2 flex flex-col items-center space-y-1.5 text-xs font-mono transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200/90 shadow-md text-slate-600'
          : 'bg-[#1b1c20]/90 border-white/[0.08] shadow-lg text-slate-400'
      }`}>
        <button
          onClick={() => setZoom(prev => Math.max(0.2, Number((prev - 0.05).toFixed(2))))}
          className={`cursor-pointer transition-colors ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
          title="Zoom Out"
        >
          —
        </button>
        <span className={`text-[10px] py-0.5 font-semibold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom(prev => Math.min(2.5, Number((prev + 0.05).toFixed(2))))}
          className={`cursor-pointer transition-colors ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
          title="Zoom In"
        >
          +
        </button>
      </div>

      {/* CENTER WORKSPACE CANVAS (Dot-Matrix Pattern) */}
      <div className={`h-full w-full relative flex items-center justify-center overflow-hidden transition-colors ${
        isLight ? 'bg-canvas-grid-light bg-[#f0f2f5]' : 'bg-canvas-grid bg-[#0f1013]'
      }`}>
        {imageUrl ? (
          <>
            <ImageCanvas
              ref={imageCanvasRef}
              imageUrl={imageUrl}
              detections={layerVisibility.detections ? detections : []}
              selectedBoxIds={selectedBoxIds}
              tool={activeTool}
              brushSize={brushSize}
              zoom={zoom}
              onToggleBoxSelect={handleToggleSelect}
              maskCanvasRef={maskCanvasRef}
              onMaskChange={() => setHasManualMask(true)}
              onToolChange={setActiveTool}
              onPointClick={handlePointClick}
              onHistoryChange={setHistoryState}
              cropPreset={platformPresets[selectedPlatform]}
              isPeeking={isPeeking}
              theme={theme}
              originalImageUrl={originalImageUrl}
              splitCompare={isSplitCompare}
              imageAdjustments={imageAdjustments}
            />

            {/* Hold to Peek Original Button */}
            <button
              onMouseDown={() => setIsPeeking(true)}
              onMouseUp={() => setIsPeeking(false)}
              onTouchStart={() => setIsPeeking(true)}
              onTouchEnd={() => setIsPeeking(false)}
              className={`absolute bottom-6 left-20 z-40 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold transition-all flex items-center space-x-2 shadow-lg select-none cursor-pointer ${
                isPeeking
                  ? 'bg-[#e6005a] border-[#e6005a] text-white scale-105 shadow-[#e6005a]/40'
                  : isLight
                  ? 'bg-white/95 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                  : 'bg-[#1b1c20]/90 border-white/[0.1] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
              title="Press and hold to compare with original image"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isPeeking ? 'Showing Original' : 'Hold to Peek Original'}</span>
            </button>

            {/* Split Compare Slider Toggle Button */}
            <button
              onClick={() => setIsSplitCompare(!isSplitCompare)}
              className={`absolute bottom-6 left-[215px] z-40 px-3.5 py-2 rounded-xl backdrop-blur-xl border text-xs font-bold transition-all flex items-center space-x-2 shadow-lg select-none cursor-pointer ${
                isSplitCompare
                  ? 'bg-[#e6005a] border-[#e6005a] text-white scale-105 shadow-[#e6005a]/40'
                  : isLight
                  ? 'bg-white/95 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                  : 'bg-[#1b1c20]/90 border-white/[0.1] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
              title="Toggle interactive before/after split slider"
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>{isSplitCompare ? 'Exit Split View' : 'Split Compare'}</span>
            </button>

            {/* Interactive Staging Placement Box on Canvas */}
            {isStagingPlacementMode && (
              <div
                className="absolute z-30 p-2.5 rounded-xl border-2 border-[#e6005a] bg-[#e6005a]/25 backdrop-blur-xs flex flex-col items-center justify-center cursor-move shadow-2xl select-none touch-none"
                style={{
                  left: `${stagingPosition.x}%`,
                  top: `${stagingPosition.y}%`,
                  transform: 'translate(-50%, -50%)',
                  width: `${110 * stagingPosition.scale}px`,
                  height: `${110 * stagingPosition.scale}px`
                }}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const startPosX = stagingPosition.x;
                  const startPosY = stagingPosition.y;
                  const handleMove = (ev) => {
                    const dx = ((ev.clientX - startX) / 5);
                    const dy = ((ev.clientY - startY) / 5);
                    setStagingPosition(p => ({
                      ...p,
                      x: Math.min(88, Math.max(12, Number((startPosX + dx).toFixed(1)))),
                      y: Math.min(88, Math.max(12, Number((startPosY + dy).toFixed(1))))
                    }));
                  };
                  const handleUp = () => {
                    window.removeEventListener('pointermove', handleMove);
                    window.removeEventListener('pointerup', handleUp);
                  };
                  window.addEventListener('pointermove', handleMove);
                  window.addEventListener('pointerup', handleUp);
                }}
              >
                <span className="text-2xl drop-shadow-md">
                  {selectedStagingItem === 'plant' ? '🌿' : selectedStagingItem === 'sofa' ? '🛋️' : selectedStagingItem === 'coffee_table' ? '☕' : selectedStagingItem === 'bed' ? '🛏️' : selectedStagingItem === 'desk' ? '🖥️' : '🖼️'}
                </span>
                <span className="text-[10px] font-bold text-white bg-black/70 px-2 py-0.5 rounded-md mt-1 capitalize shadow-sm">
                  {selectedStagingItem.replace('_', ' ')}
                </span>
                <div className="flex items-center space-x-1.5 mt-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStagingPosition(p => ({ ...p, scale: Math.max(0.6, Number((p.scale - 0.15).toFixed(2))) }));
                    }}
                    className="w-5 h-5 bg-black/80 hover:bg-black text-white rounded text-xs flex items-center justify-center cursor-pointer"
                    title="Scale Down"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStagingPosition(p => ({ ...p, scale: Math.min(2.0, Number((p.scale + 0.15).toFixed(2))) }));
                    }}
                    className="w-5 h-5 bg-black/80 hover:bg-black text-white rounded text-xs flex items-center justify-center cursor-pointer"
                    title="Scale Up"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Watermark Logo Overlay (Rendered on canvas when uploaded) */}
            {watermarkLogo && (
              <div
                style={{ opacity: watermarkOpacity }}
                className="absolute bottom-20 right-28 z-30 pointer-events-none max-w-[120px] max-h-[60px] p-2 rounded-lg bg-black/30 backdrop-blur-xs flex items-center justify-center border border-white/10"
              >
                <img src={watermarkLogo} alt="Logo watermark" className="max-w-full max-h-full object-contain" />
              </div>
            )}
          </>
        ) : (
          /* Empty Workspace Dropzone with Quick-Start Presets */
          <div className="flex flex-col items-center max-w-[760px] w-full px-4 z-20">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const files = e.dataTransfer.files;
                if (files && files.length > 0) handleUploadFiles(files);
              }}
              className={`w-full aspect-[16/9] max-h-[320px] rounded-2xl border-2 border-dashed ${
                isDragOver
                  ? 'border-[#e6005a] bg-[#e6005a]/10 scale-[1.01]'
                  : isLight
                  ? 'border-slate-300 hover:border-[#e6005a]/60 bg-white/80 shadow-md'
                  : 'border-white/[0.12] hover:border-[#e6005a]/60 bg-[#16171b]/80'
              } backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all group`}
            >
              <div className={`w-14 h-14 rounded-2xl text-slate-400 group-hover:text-[#e6005a] border flex items-center justify-center mb-3 transition-colors shadow-inner ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#1f2026] border-white/[0.08]'
              }`}>
                <Camera className="w-7 h-7" />
              </div>
              <h3 className={`text-base font-bold mb-1 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                Drop an interior or product photo here
              </h3>
              <p className={`text-xs max-w-sm mb-4 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Supports high-resolution PNG, JPG, and WebP listing photographs
              </p>
              <div className="flex items-center space-x-2.5">
                <button
                  type="button"
                  className={`px-5 py-2 rounded-xl border text-xs font-semibold flex items-center space-x-2 transition-all shadow-sm ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      : 'bg-[#24262c] hover:bg-[#2d2f37] border-white/[0.08] text-slate-200'
                  }`}
                >
                  <Upload className="w-4 h-4 text-[#e6005a]" />
                  <span>Upload photo</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowQrModal(true);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer ${
                    isLight
                      ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
                      : 'bg-[#1b1c20] hover:bg-[#252730] border-white/[0.08] text-slate-300'
                  }`}
                  title="Scan QR with your phone"
                >
                  <QrCode className="w-4 h-4 text-[#e6005a]" />
                  <span>Phone QR</span>
                </button>
              </div>
            </div>

            {/* Quick-Start Sample Presets */}
            <div className="mt-5 w-full">
              <div className={`text-[11px] font-semibold uppercase tracking-wider mb-2 text-center ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Or test with a sample preset
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {samplePresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => loadSampleAsset(preset.image)}
                    className={`p-2 rounded-xl border text-left transition-all group flex flex-col items-start ${
                      isLight
                        ? 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm hover:border-[#e6005a]/50'
                        : 'bg-[#16171b]/90 hover:bg-[#20222a] border-white/[0.06] hover:border-[#e6005a]/50'
                    }`}
                  >
                    <div className="w-full h-16 rounded-lg overflow-hidden mb-1.5 bg-black/40">
                      <img
                        src={preset.image}
                        alt={preset.name}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all"
                      />
                    </div>
                    <span className={`text-xs font-semibold truncate w-full ${isLight ? 'text-slate-800 group-hover:text-[#e6005a]' : 'text-slate-200 group-hover:text-white'}`}>
                      {preset.name}
                    </span>
                    <span className={`text-[10px] truncate w-full ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {preset.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FLOATING HAND-DRAWN MASK ACTION BAR */}
      {hasManualMask && (
        <div className={`absolute bottom-20 left-1/2 -translate-x-1/2 z-40 rounded-full backdrop-blur-2xl border border-[#e6005a]/60 shadow-[0_8px_32px_rgba(230,0,90,0.35)] px-4 py-2 flex items-center space-x-3 text-xs animate-in fade-in slide-in-from-bottom-2 ${
          isLight ? 'bg-white/95 text-slate-800' : 'bg-[#1b1c20]/95 text-white'
        }`}>
          <span className={`flex items-center space-x-1.5 font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            <Paintbrush className="w-4 h-4 text-[#e6005a]" />
            <span>Hand-drawn mask ready</span>
          </span>
          <div className={`h-4 w-px ${isLight ? 'bg-slate-200' : 'bg-white/20'}`} />
          <button
            onClick={() => {
              imageCanvasRef.current?.clearMask?.();
              setHasManualMask(false);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
              isLight ? 'hover:bg-slate-100 text-slate-500 hover:text-slate-800' : 'hover:bg-white/10 text-slate-400 hover:text-slate-200'
            }`}
          >
            Clear
          </button>
          <button
            onClick={() => handleProcessInpainting({ handdrawnOnly: true })}
            disabled={processingState !== null}
            className="px-4 py-1.5 rounded-full bg-[#e6005a] hover:bg-[#d90055] text-white font-bold text-xs shadow-lg shadow-[#e6005a]/30 transition-all flex items-center space-x-1.5 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Erase Hand-drawn Area</span>
          </button>
        </div>
      )}

      {/* MULTI-IMAGE BATCH FILMSTRIP CAROUSEL */}
      {batchList.length > 0 && (
        <div className={`absolute bottom-20 left-1/2 -translate-x-1/2 z-40 max-w-[92vw] overflow-x-auto py-1.5 px-3 rounded-2xl backdrop-blur-2xl border flex items-center space-x-2.5 transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200 shadow-xl text-slate-800'
            : 'bg-[#1b1c20]/95 border-white/[0.1] shadow-[0_8px_32px_rgba(0,0,0,0.6)] text-slate-200'
        }`}>
          <span className={`text-[10px] font-bold uppercase tracking-wider pl-1 pr-1 shrink-0 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            Batch ({batchList.length}):
          </span>
          {batchList.map((item) => {
            const isActive = item.id === imageId;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectBatchItem(item)}
                className={`relative group shrink-0 w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                  isActive
                    ? 'border-[#e6005a] scale-105 shadow-[0_0_12px_rgba(230,0,90,0.6)]'
                    : isLight
                    ? 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                    : 'border-white/[0.08] hover:border-white/40 opacity-70 hover:opacity-100'
                }`}
                title={item.name}
              >
                <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                {isActive && (
                  <div className="absolute inset-0 bg-[#e6005a]/15 pointer-events-none" />
                )}
              </button>
            );
          })}
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`w-12 h-12 rounded-xl border border-dashed hover:border-[#e6005a] hover:bg-[#e6005a]/10 shrink-0 flex items-center justify-center transition-all ${
              isLight ? 'border-slate-300 text-slate-500 hover:text-[#e6005a]' : 'border-white/20 text-slate-400 hover:text-[#e6005a]'
            }`}
            title="Add more photos to batch"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className={`h-8 w-px shrink-0 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />

          <button
            type="button"
            onClick={handleBatchCleanAll}
            disabled={isBatchProcessing}
            className="px-3 py-2 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white text-xs font-bold shrink-0 flex items-center space-x-1.5 shadow-md shadow-[#e6005a]/30 transition-all cursor-pointer disabled:opacity-50"
            title="Apply AI clutter cleanup to every image in this batch"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isBatchProcessing ? 'animate-spin' : ''}`} />
            <span>{isBatchProcessing ? 'Cleaning Batch...' : 'Clean All in Batch'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadBatchZip}
            className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 flex items-center space-x-1.5 transition-all cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-white/10 hover:bg-white/20 border-white/10 text-white'
            }`}
            title="Download all images in this batch as a single ZIP file"
          >
            <FolderArchive className="w-3.5 h-3.5 text-[#e6005a]" />
            <span>Export ZIP</span>
          </button>

          {batchProgress && (
            <span className="text-[11px] text-[#e6005a] font-semibold shrink-0 pl-1 animate-pulse">
              {batchProgress}
            </span>
          )}
        </div>
      )}

      {/* BOTTOM-CENTER CONVERSATIONAL FLOATING PROMPT BAR */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-auto">
        {/* FLOATING CONVERSATIONAL VISION AI CARD */}
        {chatResponse && (
          <div className={`mb-3 w-[min(92vw,480px)] rounded-2xl backdrop-blur-2xl border p-4 text-xs animate-in fade-in slide-in-from-bottom-2 transition-colors ${
            isLight
              ? 'bg-white/95 border-slate-200 shadow-2xl text-slate-800'
              : 'bg-[#1b1c20]/95 border-white/[0.1] shadow-[0_12px_40px_rgba(0,0,0,0.8)] text-slate-200'
          }`}>
            <div className={`flex items-center justify-between pb-2 border-b ${isLight ? 'border-slate-100' : 'border-white/[0.08]'}`}>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-lg bg-[#e6005a]/20 border border-[#e6005a]/40 flex items-center justify-center text-[#e6005a]">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <span className={`font-bold text-[11px] tracking-wide uppercase ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>Vision AI Assistant</span>
              </div>
              <button
                onClick={() => setChatResponse(null)}
                className={`p-1 rounded-md transition-colors ${isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-white/[0.08]'}`}
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className={`mt-2 text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>{chatResponse.message}</p>
            {chatResponse.advice && chatResponse.advice.length > 0 && (
              <ul className={`mt-2 space-y-1 text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {chatResponse.advice.map((item, idx) => (
                  <li key={idx} className="flex items-start space-x-1.5">
                    <span className="text-[#e6005a] mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            {chatResponse.count > 0 && (
              <div className={`mt-3 pt-2.5 border-t flex items-center justify-between ${isLight ? 'border-slate-100' : 'border-white/[0.08]'}`}>
                <span className="text-[11px] text-emerald-500 font-medium">
                  ✓ {chatResponse.count} item{chatResponse.count > 1 ? 's' : ''} targeted
                </span>
                <button
                  onClick={handleProcessInpainting}
                  className="px-3 py-1.5 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white font-bold text-xs shadow-md shadow-[#e6005a]/30 transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Erase Selected Now</span>
                </button>
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={handleChatSubmit}
          className={`rounded-full backdrop-blur-2xl border px-4 py-2 flex items-center space-x-3 w-[min(92vw,480px)] text-xs transition-colors ${
            isLight
              ? 'bg-white/95 border-slate-200 shadow-[0_8px_32px_rgba(0,0,0,0.08)] text-slate-800'
              : 'bg-[#1b1c20]/95 border-white/[0.1] shadow-[0_8px_32px_rgba(0,0,0,0.6)] text-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`transition-colors ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-slate-400 hover:text-white'}`}
            title="Add photo"
          >
            <Plus className="w-4 h-4" />
          </button>
          <input
            type="text"
            placeholder={isChatProcessing ? "AI analyzing image & scene..." : "What do you want to create or change (e.g. 'remove box', 'advise scene')..."}
            value={chatPrompt}
            onChange={(e) => setChatPrompt(e.target.value)}
            disabled={isChatProcessing}
            className={`flex-1 bg-transparent border-none outline-none text-xs ${
              isLight ? 'text-slate-900 placeholder-slate-400' : 'text-slate-100 placeholder-slate-500'
            }`}
          />
          <button
            type="submit"
            disabled={!chatPrompt.trim() || isChatProcessing}
            className="w-7 h-7 rounded-full bg-[#e6005a] hover:bg-[#d90055] disabled:opacity-40 text-white flex items-center justify-center transition-all shrink-0 cursor-pointer shadow-xs"
            title="Execute Prompt"
          >
            {isChatProcessing ? (
              <Sparkles className="w-3.5 h-3.5 animate-spin text-white" />
            ) : (
              <ArrowUp className="w-3.5 h-3.5" />
            )}
          </button>
        </form>
      </div>

      {/* COLLAPSED TASKBAR EXPAND TAB (Visible on right edge when collapsed) */}
      {!rightPanelOpen && (
        <button
          onClick={() => setRightPanelOpen(true)}
          className={`absolute top-1/2 -translate-y-1/2 right-0 z-40 py-4 px-2.5 rounded-l-2xl border-y border-l backdrop-blur-2xl shadow-2xl flex flex-col items-center space-y-2.5 group transition-all hover:pr-3.5 cursor-pointer animate-in fade-in slide-in-from-right-3 duration-200 ${
            isLight
              ? 'bg-white/95 border-slate-200 text-slate-700 hover:text-[#e6005a] hover:bg-slate-50'
              : 'bg-[#1b1c20]/95 border-white/[0.1] text-slate-300 hover:text-white hover:bg-[#23242a]'
          }`}
          title="Open Studio Taskbar / Properties Panel (Tab)"
        >
          <PanelRightOpen className="w-4 h-4 text-[#e6005a] group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-bold uppercase tracking-wider [writing-mode:vertical-lr] rotate-180 select-none">
            Tools & Taskbar
          </span>
          <span className="w-2 h-2 rounded-full bg-[#e6005a] animate-pulse" />
        </button>
      )}

      {/* RIGHT FLOATING STUDIO PANEL: "Listing Image Set" (Collapsible) */}
      {rightPanelOpen && (
        <div className={`absolute top-4 bottom-4 right-4 z-40 w-84 sm:w-96 rounded-2xl backdrop-blur-2xl border p-5 flex flex-col justify-between overflow-y-auto text-xs transition-colors animate-in fade-in slide-in-from-right-4 duration-200 ${
          isLight
            ? 'bg-white/95 border-slate-200 shadow-[0_8px_32px_rgba(0,0,0,0.08)] text-slate-800'
            : 'bg-[#1b1c20]/95 border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.6)] text-slate-200'
        }`}>
          <div className="space-y-4">
            {/* Header: Title + Collapse Button */}
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#e6005a]" />
                <h3 className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                  Listing Image Set
                </h3>
              </div>
              <button
                onClick={() => setRightPanelOpen(false)}
                className={`px-2 py-1 rounded-lg border text-xs font-semibold flex items-center space-x-1 transition-all cursor-pointer ${
                  isLight
                    ? 'border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08]'
                }`}
                title="Collapse Taskbar (Tab)"
              >
                <PanelRightClose className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">Collapse</span>
              </button>
            </div>

            {/* Section 1: Product photo / Room photo */}
            <div>
              <label className={`text-[11px] font-semibold block mb-2 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Product photo
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`w-full aspect-[16/9] rounded-xl border flex flex-col items-center justify-center p-4 cursor-pointer transition-all group ${
                  isLight
                    ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    : 'border-white/[0.08] bg-[#16171b] hover:bg-[#1a1b21]'
                }`}
              >
                {imageUrl ? (
                  <div className="relative w-full h-full rounded-lg overflow-hidden">
                    <img src={imageUrl} alt="Loaded asset" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[11px] font-medium text-white">
                      Click to replace
                    </div>
                  </div>
                ) : (
                  <Camera className={`w-7 h-7 mb-2 transition-colors ${isLight ? 'text-slate-400 group-hover:text-slate-600' : 'text-slate-500 group-hover:text-slate-300'}`} />
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`mt-2.5 w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-2 transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                    : 'bg-[#24262c] hover:bg-[#2e3037] border-white/[0.06] text-slate-200'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-[#e6005a]" />
                <span>Upload photo</span>
              </button>
            </div>

            {/* Section 2: Platform Selection & Crop Framing */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={`text-[11px] font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Platform Crop Presets
                </label>
                <label className={`flex items-center space-x-1.5 cursor-pointer text-[10px] ${isLight ? 'text-slate-500 hover:text-slate-800' : 'text-slate-400 hover:text-white'}`}>
                  <span>Show Framing</span>
                  <input
                    type="checkbox"
                    checked={showCropFraming}
                    onChange={(e) => setShowCropFraming(e.target.checked)}
                    className="accent-[#e6005a] cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {['Amazon', 'Shopify', 'eBay', 'Mercado Libre'].map((platform) => {
                  const isSelected = selectedPlatform === platform;
                  const preset = platformPresets[platform];
                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => setSelectedPlatform(platform)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-[#5c172e] text-white border border-[#e6005a] shadow-[0_0_12px_rgba(230,0,90,0.25)]'
                          : isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                          : 'bg-[#24262c]/80 hover:bg-[#2a2c34] text-slate-300 border border-white/[0.04]'
                      }`}
                    >
                      <span>{platform}</span>
                      <span className={`text-[10px] font-mono ${isSelected ? 'text-pink-200' : isLight ? 'text-slate-500' : 'text-slate-400'}`}>{preset.aspect}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Scene (optional) */}
            <div>
              <label className={`text-[11px] font-semibold block mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Scene (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. A desk in daylight..."
                value={scenePrompt}
                onChange={(e) => setScenePrompt(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border focus:border-[#e6005a] focus:outline-none text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    : 'bg-[#24262c]/80 border-white/[0.06] text-slate-100 placeholder-slate-500'
                }`}
              />
            </div>

            {/* Section 4: Feature text (optional) */}
            <div>
              <label className={`text-[11px] font-semibold block mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Feature text (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 500 mL..."
                value={featureText}
                onChange={(e) => setFeatureText(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border focus:border-[#e6005a] focus:outline-none text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    : 'bg-[#24262c]/80 border-white/[0.06] text-slate-100 placeholder-slate-500'
                }`}
              />
            </div>

            {/* Section 5: Logo Watermark */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={`text-[11px] font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Logo Watermark
                </label>
                {watermarkLogo && (
                  <button
                    type="button"
                    onClick={() => {
                      setWatermarkLogo(null);
                      showToast("Logo watermark removed.");
                    }}
                    className="text-[10px] text-red-500 hover:text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              {watermarkLogo ? (
                <div className={`p-2.5 rounded-xl border flex items-center space-x-3 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/40 border-white/[0.08]'
                }`}>
                  <div className={`w-10 h-10 rounded-lg p-1 flex items-center justify-center shrink-0 border ${
                    isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'
                  }`}>
                    <img src={watermarkLogo} alt="Logo preview" className="max-w-full max-h-full object-contain" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className={`flex items-center justify-between text-[10px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      <span>Overlay Opacity</span>
                      <span>{Math.round(watermarkOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="1.0"
                      step="0.05"
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                      className="w-full accent-[#e6005a] cursor-pointer h-1"
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                      : 'bg-[#24262c]/80 hover:bg-[#2e3037] border-white/[0.06] text-slate-300'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5 text-slate-400" />
                  <span>Upload Brand Logo (PNG / SVG)</span>
                </button>
              )}
            </div>

            {/* Generative Virtual Staging */}
            <div className={`pt-2 border-t space-y-2 ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
              <div className={`flex items-center justify-between text-[11px] font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <span className="flex items-center space-x-1.5">
                  <Sparkles className="w-3 h-3 text-[#e6005a]" />
                  <span>Virtual Staging</span>
                </span>
                <span className={`text-[10px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Add or replace item</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'plant', label: '🌿 Plant' },
                  { id: 'sofa', label: '🛋️ Sofa' },
                  { id: 'coffee_table', label: '☕ Table' },
                  { id: 'bed', label: '🛏️ Bed' },
                  { id: 'desk', label: '🖥️ Desk' },
                  { id: 'abstract_art', label: '🖼️ Art' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedStagingItem(item.id)}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition-all truncate ${
                      selectedStagingItem === item.id
                        ? 'bg-[#e6005a]/20 border-[#e6005a] text-[#e6005a] shadow-sm font-bold'
                        : isLight
                        ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                        : 'bg-[#16171b] border-white/[0.06] text-slate-400 hover:text-slate-200 hover:border-white/20'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => setIsStagingPlacementMode(!isStagingPlacementMode)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition-all ${
                    isStagingPlacementMode
                      ? 'bg-[#e6005a] text-white border-[#e6005a]'
                      : isLight
                      ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      : 'bg-white/10 border-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                  title="Toggle draggable preview placement box on canvas"
                >
                  {isStagingPlacementMode ? 'Hide Box' : '🎯 Position'}
                </button>
                <button
                  type="button"
                  onClick={handleVirtualStage}
                  disabled={!imageId || isStaging}
                  className="flex-1 py-2 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-xs font-bold text-purple-600 dark:text-purple-200 flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-purple-500 ${isStaging ? 'animate-spin' : ''}`} />
                  <span>{isStaging ? 'Generating...' : `Stage ${selectedStagingItem.replace('_', ' ')}`}</span>
                </button>
              </div>
            </div>

            {/* Photo to Scan: Document Perspective & PDF Engine */}
            <div className={`pt-2 border-t space-y-2 ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
              <div className={`flex items-center justify-between text-[11px] font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <span className="flex items-center space-x-1.5">
                  <ScanLine className="w-3 h-3 text-[#e6005a]" />
                  <span>Photo to Scan</span>
                </span>
                <span className={`text-[10px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>Perspective & Contrast</span>
              </div>

              {/* Mode switch: Color Scan vs Clean B&W */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setScanMode('color')}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition-all truncate flex items-center justify-center space-x-1 ${
                    scanMode === 'color'
                      ? 'bg-[#e6005a]/20 border-[#e6005a] text-[#e6005a] font-bold'
                      : isLight
                      ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      : 'bg-[#16171b] border-white/[0.06] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>🎨 Color Scan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScanMode('bw')}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition-all truncate flex items-center justify-center space-x-1 ${
                    scanMode === 'bw'
                      ? 'bg-[#e6005a]/20 border-[#e6005a] text-[#e6005a] font-bold'
                      : isLight
                      ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      : 'bg-[#16171b] border-white/[0.06] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>📄 Clean B&W</span>
                </button>
              </div>

              {/* Perspective Auto-Detection Toggle */}
              <label className={`flex items-center justify-between text-[10px] cursor-pointer ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                <span>4-Corner Desk Straighten</span>
                <input
                  type="checkbox"
                  checked={autoPerspective}
                  onChange={(e) => setAutoPerspective(e.target.checked)}
                  className="accent-[#e6005a] cursor-pointer"
                />
              </label>

              {/* Action Buttons: Scan and Export PDF */}
              <div className="flex space-x-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleScanDocument}
                  disabled={!imageId || isScanningDoc}
                  className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-bold text-emerald-600 dark:text-emerald-300 flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <ScanLine className={`w-3.5 h-3.5 text-emerald-500 ${isScanningDoc ? 'animate-spin' : ''}`} />
                  <span>{isScanningDoc ? 'Scanning...' : 'Turn into Scan'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={!imageId}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                      : 'bg-white/10 hover:bg-white/20 border-white/10 text-white'
                  }`}
                  title="Export current document as PDF"
                >
                  <FileDown className="w-3.5 h-3.5 text-red-500" />
                  <span>PDF</span>
                </button>
              </div>

              {/* Mobile Phone QR Scan Button */}
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className={`w-full py-1.5 px-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                  isLight
                    ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    : 'border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08] text-slate-300'
                }`}
                title="Scan document from your phone camera"
              >
                <QrCode className="w-3.5 h-3.5 text-[#e6005a]" />
                <span>📱 Scan / Upload via Phone QR</span>
              </button>
            </div>

            {/* AI Listing Copy & Description Generator */}
            <div className={`pt-2 border-t space-y-2 ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
              <div className={`flex items-center justify-between text-[11px] font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <span className="flex items-center space-x-1.5">
                  <FileText className="w-3 h-3 text-[#e6005a]" />
                  <span>AI Listing Copy Generator</span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleGenerateListing}
                disabled={!imageId || isGeneratingListing}
                className="w-full py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-xs font-bold text-blue-600 dark:text-blue-200 flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50 cursor-pointer"
              >
                <FileText className={`w-3.5 h-3.5 text-blue-500 ${isGeneratingListing ? 'animate-spin' : ''}`} />
                <span>{isGeneratingListing ? 'Crafting Marketing Copy...' : 'Generate Description & Bullets'}</span>
              </button>

              {generatedListing && (
                <div className={`p-2.5 rounded-xl border space-y-2 text-[11px] animate-in fade-in ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-black/40 border-white/[0.08] text-slate-300'
                }`}>
                  <div>
                    <div className={`flex items-center justify-between text-[10px] font-semibold mb-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      <span>TITLE</span>
                      <button
                        onClick={() => handleCopyText(generatedListing.title, 'title')}
                        className="text-[#e6005a] hover:underline flex items-center space-x-1 cursor-pointer"
                      >
                        <Copy className="w-2.5 h-2.5" />
                        <span>{copiedField === 'title' ? 'Copied!' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className={`font-semibold text-xs leading-snug ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>{generatedListing.title}</div>
                  </div>

                  {generatedListing.bullet_points && (
                    <div>
                      <div className={`flex items-center justify-between text-[10px] font-semibold mb-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span>HIGHLIGHTS</span>
                        <button
                          onClick={() => handleCopyText(generatedListing.bullet_points.join('\n• '), 'bullets')}
                          className="text-[#e6005a] hover:underline flex items-center space-x-1 cursor-pointer"
                        >
                          <Copy className="w-2.5 h-2.5" />
                          <span>{copiedField === 'bullets' ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                      <ul className={`space-y-0.5 text-[10px] ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                        {generatedListing.bullet_points.map((pt, i) => (
                          <li key={i} className="flex items-start space-x-1">
                            <span className="text-[#e6005a]">•</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {generatedListing.description && (
                    <div>
                      <div className={`flex items-center justify-between text-[10px] font-semibold mb-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span>DESCRIPTION</span>
                        <button
                          onClick={() => handleCopyText(generatedListing.description, 'desc')}
                          className="text-[#e6005a] hover:underline flex items-center space-x-1 cursor-pointer"
                        >
                          <Copy className="w-2.5 h-2.5" />
                          <span>{copiedField === 'desc' ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                      <p className={`text-[10px] line-clamp-3 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{generatedListing.description}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Hand-drawn Mask Indicator (When user paints on canvas) */}
            {hasManualMask && (
              <div className="p-3 rounded-xl bg-[#5c172e]/30 border border-[#e6005a]/50 flex items-center justify-between animate-in fade-in">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-[#e6005a] animate-ping" />
                  <div>
                    <span className="text-[11px] font-bold text-white block">Hand-drawn Area Active</span>
                    <span className="text-[10px] text-slate-300">Brush mask ready for removal</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    imageCanvasRef.current?.clearMask?.();
                    setHasManualMask(false);
                  }}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-medium transition-colors"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Detected Objects Checklist (When image is loaded) */}
            {detections.length > 0 && (
              <div className={`pt-2 border-t space-y-1.5 ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
                <div className={`flex items-center justify-between text-[11px] font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  <span>Detected Clutter ({detections.filter(d => d.is_clutter).length})</span>
                  <button
                    onClick={() => {
                      const all = detections.filter(d => d.is_clutter).map(d => d.id);
                      setSelectedBoxIds(selectedBoxIds.length === all.length ? [] : all);
                    }}
                    className="text-[#e6005a] hover:underline"
                  >
                    {selectedBoxIds.length > 0 ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                  {detections.filter(d => d.is_clutter).map((item) => {
                    const isSelected = selectedBoxIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleToggleSelect(item.id)}
                        className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#5c172e]/50 border-[#e6005a]/60 text-white font-medium'
                            : isLight
                            ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                            : 'bg-black/30 border-white/[0.04] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className="capitalize">{item.label}</span>
                        <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{Math.round(item.confidence * 100)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Advanced Refinement Controls */}
            <div className={`pt-2 border-t space-y-2 text-[11px] ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
              <div className={`flex items-center justify-between ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <span>Color Correction</span>
                <input
                  type="checkbox"
                  checked={colorCorrection}
                  onChange={(e) => setColorCorrection(e.target.checked)}
                  className="accent-[#e6005a] cursor-pointer"
                />
              </div>
              <div className={`flex items-center justify-between ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <span>Texture Refinement</span>
                <input
                  type="checkbox"
                  checked={textureRefinement}
                  onChange={(e) => setTextureRefinement(e.target.checked)}
                  className="accent-[#e6005a] cursor-pointer"
                />
              </div>
            </div>

            {/* 4K AI Ultra-HD Upscaling */}
            <div className={`pt-2 border-t space-y-1.5 ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
              <button
                type="button"
                onClick={handleUpscale4K}
                disabled={!imageId || isUpscaling}
                className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-sm active:scale-[0.99] disabled:opacity-50 cursor-pointer ${
                  isLight
                    ? 'bg-gradient-to-r from-[#e6005a]/10 via-purple-600/10 to-blue-600/10 hover:from-[#e6005a]/20 hover:to-blue-600/20 border-[#e6005a]/40 text-slate-800'
                    : 'bg-gradient-to-r from-[#e6005a]/20 via-purple-600/20 to-blue-600/20 hover:from-[#e6005a]/30 hover:to-blue-600/30 border-[#e6005a]/50 text-white'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 text-amber-500 ${isUpscaling ? 'animate-spin' : ''}`} />
                <span>{isUpscaling ? 'Upscaling to 4K UHD...' : 'Upscale to 4K Ultra-HD'}</span>
              </button>
              {upscaleResult && (
                <div className="text-[10px] text-emerald-500 flex items-center justify-center space-x-1 font-semibold">
                  <Check className="w-3 h-3" />
                  <span>Upscaled to {upscaleResult.upscaled_dimensions.width}×{upscaleResult.upscaled_dimensions.height}px</span>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Primary Action Buttons */}
          <div className={`pt-4 mt-2 border-t space-y-2 ${isLight ? 'border-slate-200' : 'border-white/[0.06]'}`}>
            {hasManualMask && (
              <button
                onClick={() => handleProcessInpainting({ handdrawnOnly: true })}
                disabled={!imageUrl || processingState !== null}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#e6005a] to-[#d90055] hover:opacity-95 active:scale-[0.99] text-white font-bold text-xs shadow-lg shadow-[#e6005a]/30 transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Paintbrush className="w-4 h-4" />
                <span>Remove Hand-drawn Content Only</span>
              </button>
            )}

            <button
              onClick={handleProcessInpainting}
              disabled={!imageUrl || processingState !== null}
              className={`w-full py-3.5 px-4 rounded-xl cursor-pointer ${
                hasManualMask
                  ? isLight
                    ? 'bg-slate-200 hover:bg-slate-300 text-slate-800 border border-slate-300'
                    : 'bg-[#24262c] hover:bg-[#2d2f37] text-slate-200 border border-white/[0.08]'
                  : 'bg-[#e6005a] hover:bg-[#d90055] text-white shadow-[0_4px_20px_rgba(230,0,90,0.4)]'
              } active:scale-[0.99] font-bold text-sm disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center justify-center space-x-2`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {hasManualMask && selectedBoxIds.length > 0
                  ? `Remove Painted + ${selectedBoxIds.length} Detected Items`
                  : hasManualMask
                  ? "Erase Hand-drawn Area"
                  : selectedBoxIds.length > 0
                  ? `Remove ${selectedBoxIds.length} Clutter Items`
                  : "Generate 3 images"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Global Processing Modal */}
      {processingState && (
        <ProcessingLoader step={processingState} />
      )}

      {/* Keyboard Shortcuts HUD Modal */}
      {showShortcutsModal && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm p-4 sm:p-6 animate-in fade-in"
          onClick={() => setShowShortcutsModal(false)}
        >
          <div className="min-h-full flex items-center justify-center py-6 sm:py-10">
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md my-auto rounded-2xl border p-6 shadow-2xl transition-all ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800'
                  : 'bg-[#1b1c20] border-white/10 text-slate-100'
              }`}
            >
            <div className={`flex items-center justify-between pb-3 border-b ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-[#e6005a]" />
                <h3 className="text-sm font-bold">Studio Keyboard Shortcuts</h3>
              </div>
              <button
                onClick={() => setShowShortcutsModal(false)}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isLight ? 'border-slate-200 hover:bg-slate-100 text-slate-500' : 'border-white/10 hover:bg-white/10 text-slate-400'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`divide-y mt-3 text-xs ${isLight ? 'divide-slate-100' : 'divide-white/[0.06]'}`}>
              {[
                { key: 'V', desc: 'Select / Pointer mode' },
                { key: 'B', desc: 'Brush / Mask painter tool' },
                { key: 'E', desc: 'Eraser tool' },
                { key: 'W', desc: 'Magic Wand (Point-to-select)' },
                { key: '[ / ]', desc: 'Decrease / Increase brush size' },
                { key: 'Ctrl + Z', desc: 'Undo stroke / cleanup' },
                { key: 'Ctrl + Shift + Z', desc: 'Redo stroke' },
                { key: 'Space (Hold)', desc: 'Pan canvas' },
                { key: 'Tab', desc: 'Toggle properties sidebar' },
                { key: '?', desc: 'Open this shortcuts cheatsheet' },
              ].map((shortcut, i) => (
                <div key={i} className="py-2 flex items-center justify-between">
                  <span className={isLight ? 'text-slate-600' : 'text-slate-300'}>{shortcut.desc}</span>
                  <kbd className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold border shadow-xs ${
                    isLight ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-black/40 border-white/20 text-[#e6005a]'
                  }`}>
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>

            <div className={`mt-4 pt-3 border-t flex justify-end ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
              <button
                onClick={() => setShowShortcutsModal(false)}
                className="px-4 py-1.5 rounded-xl bg-[#e6005a] hover:bg-[#d90055] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Mobile QR Code Modal */}
      {(() => {
        const activeImageId = imageId || imageMeta?.id || lastScannedId || (imageUrl ? imageUrl.split('/').pop()?.split('?')[0]?.replace(/\.(png|jpg|jpeg|webp)$/i, '') : null);
        return (
          <QrCodeModal
            isOpen={showQrModal}
            onClose={() => setShowQrModal(false)}
            isLight={isLight}
            imageId={activeImageId}
            imageUrl={imageUrl}
            title={activeImageId ? "Scan to Download on Phone" : "Scan to Open on Mobile"}
          />
        );
      })()}

      {/* Supabase Studio Auth & Login Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        isLight={isLight}
        initialMode={authModalMode}
      />

      {/* Upgrade & Credit Top-Up Modal */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={closeUpgradeModal}
      />
    </div>
  );
}
