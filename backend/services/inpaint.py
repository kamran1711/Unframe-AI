import time
import logging
import os
import cv2
import numpy as np
from PIL import Image
from pathlib import Path
from typing import Dict, Any, Optional, Tuple, List
from huggingface_hub import hf_hub_download
import onnxruntime as ort

from backend.config import settings
from backend.services.image_processing import image_processor
from backend.services.color_correction import color_corrector
from backend.services.texture_refinement import texture_refiner

logger = logging.getLogger(__name__)

class LamaInpainter:
    def __init__(self):
        self.mode = settings.INPAINTING_MODE
        self.model_name = "smartywu/big-lama"
        self.model_repo = "Carve/LaMa-ONNX"
        self.model_filename = "lama_fp32.onnx"
        self.session = None
        self.model = None

    def load_model(self):
        try:
            logger.info("Initializing LaMa ONNX Neural Inpainter...")
            model_path = hf_hub_download(repo_id=self.model_repo, filename=self.model_filename)
            providers = ['CPUExecutionProvider']
            try:
                import torch
                if torch.cuda.is_available():
                    providers = ['CUDAExecutionProvider', 'CPUExecutionProvider']
            except Exception:
                pass
            self.session = ort.InferenceSession(model_path, providers=providers)
            self.model = self.session
            logger.info("LaMa ONNX Neural Inpainter loaded successfully from %s", model_path)
            self.mode = "real"
        except Exception as e:
            logger.warning(
                "LaMa ONNX model initialization encountered: %s. Using OpenCV Telea fallback.",
                e
            )
            self.session = None
            self.model = None

    def _run_lama_patch(self, patch_rgb: np.ndarray, patch_mask: np.ndarray) -> np.ndarray:
        """Runs LaMa ONNX inference on a 512x512 normalized tensor"""
        orig_h, orig_w = patch_rgb.shape[:2]

        resized_img = cv2.resize(patch_rgb, (512, 512), interpolation=cv2.INTER_AREA)
        resized_mask = cv2.resize(patch_mask, (512, 512), interpolation=cv2.INTER_NEAREST)

        img_t = (resized_img.astype(np.float32) / 255.0).transpose(2, 0, 1)[np.newaxis, ...]
        mask_t = (resized_mask.astype(np.float32) > 127).astype(np.float32)[np.newaxis, np.newaxis, ...]

        ort_outputs = self.session.run(['output'], {'image': img_t, 'mask': mask_t})[0]

        # LaMa ONNX output is in [0, 255] float range directly
        out_512 = np.clip(ort_outputs[0].transpose(1, 2, 0), 0.0, 255.0).astype(np.uint8)

        if (orig_w, orig_h) == (512, 512):
            return out_512

        return cv2.resize(out_512, (orig_w, orig_h), interpolation=cv2.INTER_LANCZOS4)

    def _inpaint_region_lama(
        self,
        rgb_img: np.ndarray,
        refined_mask: np.ndarray,
        min_x: int, min_y: int, max_x: int, max_y: int
    ) -> np.ndarray:
        """
        Base neural inpainting of a single region via LaMa.
        Uses 1:1 512x512 crop where possible to eliminate downsampling blur.
        """
        h, w = rgb_img.shape[:2]
        mask_w = max_x - min_x
        mask_h = max_y - min_y

        cx, cy = (min_x + max_x) // 2, (min_y + max_y) // 2

        if max(mask_w, mask_h) <= 480 and min(w, h) >= 512:
            side = 512
        else:
            pad = max(int(max(mask_w, mask_h) * 0.35), 60)
            side = max(mask_w + pad * 2, mask_h + pad * 2)
            side = min(side, min(w, h))

        crop_x1 = max(0, cx - side // 2)
        crop_y1 = max(0, cy - side // 2)
        crop_x2 = min(w, crop_x1 + side)
        crop_y2 = min(h, crop_y1 + side)

        actual_w = crop_x2 - crop_x1
        actual_h = crop_y2 - crop_y1
        crop_x1 = max(0, min(w - actual_w, crop_x1))
        crop_y1 = max(0, min(h - actual_h, crop_y1))
        crop_x2 = min(w, crop_x1 + actual_w)
        crop_y2 = min(h, crop_y1 + actual_h)

        patch_img = rgb_img[crop_y1:crop_y2, crop_x1:crop_x2]
        patch_mask = refined_mask[crop_y1:crop_y2, crop_x1:crop_x2]

        if np.max(patch_mask) == 0:
            return rgb_img

        raw_inpainted_patch = self._run_lama_patch(patch_img, patch_mask)

        # Distance feathering for smooth edge transition
        dist = cv2.distanceTransform(cv2.bitwise_not(patch_mask), cv2.DIST_L2, 5)
        alpha_patch = np.clip(1.0 - (dist / 8.0), 0.0, 1.0)[:, :, np.newaxis]

        blended_patch = (
            patch_img.astype(np.float32) * (1.0 - alpha_patch) +
            raw_inpainted_patch.astype(np.float32) * alpha_patch
        ).clip(0, 255).astype(np.uint8)

        result_rgb = rgb_img.copy()
        result_rgb[crop_y1:crop_y2, crop_x1:crop_x2] = blended_patch
        return result_rgb

    def _get_connected_regions(self, mask: np.ndarray):
        """Returns bounding boxes for each connected mask component."""
        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
        regions = []
        for label_idx in range(1, num_labels):
            x = stats[label_idx, cv2.CC_STAT_LEFT]
            y = stats[label_idx, cv2.CC_STAT_TOP]
            w = stats[label_idx, cv2.CC_STAT_WIDTH]
            h = stats[label_idx, cv2.CC_STAT_HEIGHT]
            area = stats[label_idx, cv2.CC_STAT_AREA]
            if area >= 80:
                regions.append({
                    'min_x': x, 'min_y': y,
                    'max_x': x + w, 'max_y': y + h,
                    'area': area,
                    'label_mask': (labels == label_idx).astype(np.uint8) * 255
                })
        return regions

    def inpaint_pipeline(
        self,
        image_path: str,
        mask: np.ndarray,
        dilation_pixels: int = 3,
        color_correction: Optional[bool] = None,
        color_correction_strength: Optional[float] = None,
        texture_refinement: Optional[bool] = None,
        texture_refinement_strength: Optional[float] = None,
        surface_type: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Complete 3-Stage Pipeline:
        Stage 1: Base LaMa inpainting
        Stage 2: OpenCV LAB Color Correction
        Stage 3: Advanced Texture Refinement (Wooden floor, tiles, wall, fabric)

        Returns dict containing:
        - final_image (PIL)
        - lama_image (PIL)
        - color_corrected_image (PIL)
        - texture_refined_image (PIL)
        - mask_image (np.ndarray)
        - metrics (dict)
        """
        # Resolve configurations
        cc_enabled = settings.COLOR_CORRECTION_ENABLED if color_correction is None else color_correction
        cc_strength = settings.COLOR_CORRECTION_STRENGTH if color_correction_strength is None else color_correction_strength
        tr_enabled = settings.TEXTURE_REFINEMENT_ENABLED if texture_refinement is None else texture_refinement
        tr_strength = settings.TEXTURE_REFINEMENT_STRENGTH if texture_refinement_strength is None else texture_refinement_strength
        surf_type = settings.TEXTURE_SURFACE_TYPE if surface_type is None else surface_type

        cv_img = cv2.imread(image_path)
        if cv_img is None:
            raise ValueError(f"Could not read image: {image_path}")

        h, w = cv_img.shape[:2]

        if len(mask.shape) == 3:
            mask = cv2.cvtColor(mask, cv2.COLOR_BGR2GRAY)

        if mask.shape[:2] != (h, w):
            mask = cv2.resize(mask, (w, h), interpolation=cv2.INTER_NEAREST)

        refined_mask = image_processor.refine_mask(mask, dilation_pixels=dilation_pixels, image_bgr=cv_img)

        # Quick return if mask is completely empty
        if np.max(refined_mask) == 0:
            pil_orig = Image.fromarray(cv2.cvtColor(cv_img, cv2.COLOR_BGR2RGB))
            return {
                "final_image": pil_orig,
                "lama_image": pil_orig,
                "color_corrected_image": pil_orig,
                "texture_refined_image": pil_orig,
                "mask_image": refined_mask,
                "metrics": {
                    "total_time_seconds": 0.0,
                    "color_correction": {"enabled": False},
                    "texture_refinement": {"enabled": False}
                }
            }

        # ─── STAGE 1: LaMa Base Inpainting ──────────────────────────────────────
        t0 = time.time()
        lama_bgr = cv_img.copy()

        if self.session is not None:
            try:
                rgb_img = cv2.cvtColor(cv_img, cv2.COLOR_BGR2RGB)
                result_rgb = rgb_img.copy()

                mask_area_ratio = np.sum(refined_mask > 0) / (w * h)

                if mask_area_ratio >= 0.60:
                    raw_full = self._run_lama_patch(rgb_img, refined_mask)
                    soft_mask = cv2.GaussianBlur(refined_mask, (7, 7), 0)
                    alpha = (soft_mask.astype(np.float32) / 255.0)[:, :, np.newaxis]
                    result_rgb = (
                        rgb_img.astype(np.float32) * (1.0 - alpha) +
                        raw_full.astype(np.float32) * alpha
                    ).clip(0, 255).astype(np.uint8)
                else:
                    regions = self._get_connected_regions(refined_mask)
                    if not regions:
                        y_indices, x_indices = np.where(refined_mask > 0)
                        if len(y_indices) > 0:
                            regions = [{
                                'min_x': int(np.min(x_indices)),
                                'min_y': int(np.min(y_indices)),
                                'max_x': int(np.max(x_indices)),
                                'max_y': int(np.max(y_indices)),
                                'area': int(np.sum(refined_mask > 0)),
                                'label_mask': refined_mask
                            }]

                    regions.sort(key=lambda r: r['area'], reverse=True)
                    for region in regions:
                        region_mask = region['label_mask']
                        dk = max(3, (dilation_pixels * 2) + 1)
                        dk_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (dk, dk))
                        region_mask_dilated = cv2.dilate(region_mask, dk_kernel, iterations=1)

                        result_rgb = self._inpaint_region_lama(
                            result_rgb,
                            region_mask_dilated,
                            region['min_x'],
                            region['min_y'],
                            region['max_x'],
                            region['max_y']
                        )

                lama_bgr = cv2.cvtColor(result_rgb, cv2.COLOR_RGB2BGR)

            except Exception as e:
                logger.error("Neural LaMa inpainting error: %s. Using OpenCV fallback.", e, exc_info=True)
                lama_bgr = image_processor.opencv_inpaint_fallback(cv_img, refined_mask)
        else:
            lama_bgr = image_processor.opencv_inpaint_fallback(cv_img, refined_mask)

        # Strict guarantee outside mask for Stage 1
        lama_bgr[refined_mask == 0] = cv_img[refined_mask == 0]
        lama_time = round(time.time() - t0, 3)

        # ─── STAGE 2: OpenCV LAB Color Correction ────────────────────────────────
        t1 = time.time()
        color_metrics = {}
        if cc_enabled:
            try:
                color_corrected_bgr, color_metrics = color_corrector.color_correct_inpainted_region(
                    original_image=cv_img,
                    inpainted_image=lama_bgr,
                    mask=refined_mask,
                    strength=cc_strength
                )
            except Exception as e:
                logger.error("Color correction error: %s. Retaining LaMa output.", e)
                color_corrected_bgr = lama_bgr.copy()
                color_metrics = {"enabled": True, "error": str(e)}
        else:
            color_corrected_bgr = lama_bgr.copy()
            color_metrics = {"enabled": False}

        color_time = round(time.time() - t1, 3)

        # ─── STAGE 3: Advanced Texture Refinement ────────────────────────────────
        t2 = time.time()
        texture_metrics = {}
        if tr_enabled:
            try:
                texture_refined_bgr, texture_metrics = texture_refiner.refine_texture(
                    original_image=cv_img,
                    corrected_image=color_corrected_bgr,
                    mask=refined_mask,
                    surface_type=surf_type,
                    strength=tr_strength
                )
            except Exception as e:
                logger.error("Texture refinement error: %s. Retaining color-corrected output.", e)
                texture_refined_bgr = color_corrected_bgr.copy()
                texture_metrics = {"enabled": True, "error": str(e)}
        else:
            texture_refined_bgr = color_corrected_bgr.copy()
            texture_metrics = {"enabled": False}

        texture_time = round(time.time() - t2, 3)

        # ─── FINAL COMPOSITION & GUARANTEE ──────────────────────────────────────
        final_bgr = texture_refined_bgr.copy()
        # ABSOLUTE GUARANTEE: Unmasked pixels are 100% identical to original
        final_bgr[refined_mask == 0] = cv_img[refined_mask == 0]

        total_time = round(time.time() - t0, 3)

        # Metrics summary
        metrics = {
            "processing_time_breakdown": {
                "lama_seconds": lama_time,
                "color_correction_seconds": color_time,
                "texture_refinement_seconds": texture_time,
                "total_seconds": total_time
            },
            "color_correction": color_metrics,
            "texture_refinement": texture_metrics,
            "delta_e_before": color_metrics.get("delta_e_before"),
            "delta_e_after": color_metrics.get("delta_e_after"),
            "detected_surface": texture_metrics.get("detected_surface", surf_type),
            "texture_consistency_ratio": texture_metrics.get("texture_consistency_ratio_after", 1.0)
        }

        # Convert outputs to PIL
        final_pil = Image.fromarray(cv2.cvtColor(final_bgr, cv2.COLOR_BGR2RGB))
        lama_pil = Image.fromarray(cv2.cvtColor(lama_bgr, cv2.COLOR_BGR2RGB))
        color_pil = Image.fromarray(cv2.cvtColor(color_corrected_bgr, cv2.COLOR_BGR2RGB))
        texture_pil = Image.fromarray(cv2.cvtColor(texture_refined_bgr, cv2.COLOR_BGR2RGB))

        return {
            "final_image": final_pil,
            "lama_image": lama_pil,
            "color_corrected_image": color_pil,
            "texture_refined_image": texture_pil,
            "mask_image": refined_mask,
            "metrics": metrics
        }

    def inpaint(
        self,
        image_path: str,
        mask: np.ndarray,
        dilation_pixels: int = 3,
        color_correction: Optional[bool] = None,
        color_correction_strength: Optional[float] = None,
        texture_refinement: Optional[bool] = None,
        texture_refinement_strength: Optional[float] = None,
        surface_type: Optional[str] = None
    ) -> Image.Image:
        """
        Backwards-compatible wrapper returning the final PIL Image.
        """
        result = self.inpaint_pipeline(
            image_path=image_path,
            mask=mask,
            dilation_pixels=dilation_pixels,
            color_correction=color_correction,
            color_correction_strength=color_correction_strength,
            texture_refinement=texture_refinement,
            texture_refinement_strength=texture_refinement_strength,
            surface_type=surface_type
        )
        return result["final_image"]

inpainter = LamaInpainter()
