import axios from 'axios';

export const getApiBase = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname;
    // When accessing from a mobile phone via Local Wi-Fi IP (e.g. 10.x.x.x, 192.168.x.x),
    // automatically point the backend calls to that same machine IP on port 8000
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `${window.location.protocol}//${hostname}:8000`;
    }
  }
  return 'http://localhost:8000';
};

const API_BASE = getApiBase();

const client = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 2 minutes for AI pipelines
});

// Attach Supabase session Bearer token automatically when signed in
client.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('unframe_auth_session');
    if (raw) {
      const parsed = JSON.parse(raw);
      const token = parsed?.access_token;
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return config;
});

export const apiService = {
  // Health check
  checkHealth: async () => {
    const res = await client.get('/health');
    return res.data;
  },

  // Upload image
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await client.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  // Detect clutter
  detectClutter: async (imageId, customPrompt = null, boxThreshold = 0.35, textThreshold = 0.25) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    if (customPrompt) formData.append('custom_prompt', customPrompt);
    formData.append('box_threshold', boxThreshold);
    formData.append('text_threshold', textThreshold);

    const res = await client.post('/api/detect', formData);
    return res.data;
  },

  // Segment bounding boxes
  segmentBoxes: async (imageId, boxes, dilationPixels = 5) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('boxes_json', JSON.stringify(boxes));
    formData.append('dilation_pixels', dilationPixels);

    const res = await client.post('/api/segment', formData);
    return res.data;
  },

  // Interactive Click-to-Select (SAM 2 point segmentation)
  segmentPoint: async (imageId, pointX, pointY, dilationPixels = 3) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('point_x', pointX);
    formData.append('point_y', pointY);
    formData.append('dilation_pixels', dilationPixels);

    const res = await client.post('/api/segment-point', formData);
    return res.data;
  },

  // 4K AI Super-Resolution Upscaling
  upscaleImage: async (imageId, scaleFactor = 2, targetWidth = 3840, enhanceClarity = true) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('scale_factor', scaleFactor);
    formData.append('target_width', targetWidth);
    formData.append('enhance_clarity', enhanceClarity);

    const res = await client.post('/api/upscale', formData);
    return res.data;
  },

  // Remove clutter via manual or generated mask with optional post-processing
  removeClutter: async (
    imageId,
    maskFile = null,
    maskId = null,
    dilationPixels = 3,
    options = {}
  ) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    if (maskFile) {
      formData.append('mask_file', maskFile);
    }
    if (maskId) {
      formData.append('mask_id', maskId);
    }
    formData.append('dilation_pixels', dilationPixels);
    if (options.colorCorrection !== undefined) {
      formData.append('color_correction', options.colorCorrection);
    }
    if (options.colorCorrectionStrength !== undefined) {
      formData.append('color_correction_strength', options.colorCorrectionStrength);
    }
    if (options.textureRefinement !== undefined) {
      formData.append('texture_refinement', options.textureRefinement);
    }
    if (options.textureRefinementStrength !== undefined) {
      formData.append('texture_refinement_strength', options.textureRefinementStrength);
    }
    if (options.surfaceType) {
      formData.append('surface_type', options.surfaceType);
    }

    const res = await client.post('/api/remove-clutter', formData);
    return res.data;
  },

  // Complete end-to-end processing pipeline with Color Correction & Texture Refinement
  processWorkflow: async (
    imageId,
    selectedBoxes,
    dilationPixels = 3,
    options = {}
  ) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('selected_boxes_json', JSON.stringify(selectedBoxes));
    formData.append('dilation_pixels', dilationPixels);
    if (options.colorCorrection !== undefined) {
      formData.append('color_correction', options.colorCorrection);
    }
    if (options.colorCorrectionStrength !== undefined) {
      formData.append('color_correction_strength', options.colorCorrectionStrength);
    }
    if (options.textureRefinement !== undefined) {
      formData.append('texture_refinement', options.textureRefinement);
    }
    if (options.textureRefinementStrength !== undefined) {
      formData.append('texture_refinement_strength', options.textureRefinementStrength);
    }
    if (options.surfaceType) {
      formData.append('surface_type', options.surfaceType);
    }

    const res = await client.post('/api/process', formData);
    return res.data;
  },

  // Conversational Vision AI Chat & Action
  aiChat: async (imageId, message) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('message', message);
    const res = await client.post('/api/ai/chat', formData);
    return res.data;
  },

  // AI Listing Copy & Description Generator
  generateListing: async (imageId, platform = 'Amazon', scenePrompt = '', featureText = '') => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('platform', platform);
    formData.append('scene_prompt', scenePrompt);
    formData.append('feature_text', featureText);
    const res = await client.post('/api/ai/generate-listing', formData);
    return res.data;
  },

  // Generative Virtual Staging
  virtualStage: async (imageId, stagingItem = 'plant', maskFile = null, bounds = null) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('staging_item', stagingItem);
    if (maskFile) {
      formData.append('mask_file', maskFile);
    }
    if (bounds) {
      formData.append('bounds_json', JSON.stringify(bounds));
    }
    const res = await client.post('/api/ai/virtual-stage', formData);
    return res.data;
  },

  // Document Scan & Perspective Correction
  scanDocument: async (imageId, mode = 'color', autoPerspective = true) => {
    const formData = new FormData();
    formData.append('image_id', imageId);
    formData.append('mode', mode);
    formData.append('auto_perspective', autoPerspective);
    const res = await client.post('/api/scan/process', formData);
    return res.data;
  },

  // Export Scans as Multi-Page PDF
  exportPdf: async (imageIds) => {
    const formData = new FormData();
    const ids = Array.isArray(imageIds) ? imageIds : [imageIds];
    ids.forEach(id => formData.append('image_ids', id));
    const res = await client.post('/api/scan/export-pdf', formData, {
      responseType: 'blob'
    });
    return res.data;
  },

  // Batch Export as Clean ZIP Archive
  exportBatchZip: async (imageIds, filenames = []) => {
    const formData = new FormData();
    imageIds.forEach(id => formData.append('image_ids', id));
    if (filenames && filenames.length > 0) {
      filenames.forEach(name => formData.append('filenames', name));
    }
    const res = await client.post('/api/batch/zip', formData, {
      responseType: 'blob'
    });
    return res.data;
  },

  // Get project history
  getHistory: async (limit = 50) => {
    const res = await client.get(`/api/history?limit=${limit}`);
    return res.data;
  },

  // Get specific project
  getProject: async (projectId) => {
    const res = await client.get(`/api/history/${projectId}`);
    return res.data;
  },

  // Alias for getProject for backwards compatibility
  getProjectHistory: async (projectId) => {
    const res = await client.get(`/api/history/${projectId}`);
    return res.data;
  },

  // Delete project from history
  deleteProject: async (projectId) => {
    const res = await client.delete(`/api/history/${projectId}`);
    return res.data;
  },

  // Fetch local LAN IP and system network information
  getNetworkInfo: async () => {
    try {
      const res = await client.get('/api/system/network-info');
      return res.data;
    } catch {
      return null;
    }
  },

  // Issue short-lived signed download token for QR / mobile transfer
  signDownload: async (resourceId, scope = 'download') => {
    const formData = new FormData();
    formData.append('resource_id', resourceId);
    formData.append('scope', scope);
    const res = await client.post('/api/files/sign-download', formData);
    return res.data;
  },

  // Helper to format full image URLs
  getImageUrl: (relativeUrl) => {
    if (!relativeUrl) return '';
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    const currentBase = getApiBase();
    return `${currentBase}${relativeUrl}`;
  }
};
