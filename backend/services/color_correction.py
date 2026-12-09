import logging
import cv2
import numpy as np
from typing import Tuple, Dict, Any, Optional

logger = logging.getLogger(__name__)

class ColorCorrectionService:
    """
    OpenCV-based Localized LAB Color Correction Module.
    Eliminates illumination mismatches, brightness shifts, and color casts
    between LaMa-reconstructed regions and surrounding real background.
    """

    @staticmethod
    def _ensure_bgr(img: np.ndarray) -> np.ndarray:
        if len(img.shape) == 2:
            return cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        return img

    @staticmethod
    def _ensure_single_channel_mask(mask: np.ndarray, target_shape: Tuple[int, int]) -> np.ndarray:
        if len(mask.shape) == 3:
            mask = cv2.cvtColor(mask, cv2.COLOR_BGR2GRAY)
        h, w = target_shape[:2]
        if (mask.shape[0], mask.shape[1]) != (h, w):
            mask = cv2.resize(mask, (w, h), interpolation=cv2.INTER_NEAREST)
        _, bin_mask = cv2.threshold(mask, 127, 255, cv2.THRESH_BINARY)
        return bin_mask

    @staticmethod
    def compute_boundary_delta_e(
        img_a: np.ndarray,
        img_b: np.ndarray,
        boundary_mask: np.ndarray
    ) -> float:
        """
        Calculates average CIE Delta E (color difference) in LAB space along boundary mask.
        """
        if np.sum(boundary_mask > 0) == 0:
            return 0.0

        lab_a = cv2.cvtColor(img_a, cv2.COLOR_BGR2LAB).astype(np.float32)
        lab_b = cv2.cvtColor(img_b, cv2.COLOR_BGR2LAB).astype(np.float32)

        diff = lab_a - lab_b
        delta_e = np.sqrt(np.sum(diff ** 2, axis=2))
        valid_delta_e = delta_e[boundary_mask > 0]
        return float(np.mean(valid_delta_e)) if len(valid_delta_e) > 0 else 0.0

    @classmethod
    def color_correct_component(
        cls,
        original_bgr: np.ndarray,
        inpainted_bgr: np.ndarray,
        component_mask: np.ndarray,
        strength: float = 0.3,
        ring_width: int = 25
    ) -> Tuple[np.ndarray, Dict[str, float]]:
        """
        Corrects color for a single connected component using surrounding reference ring.
        """
        h, w = original_bgr.shape[:2]

        # 1. Generate surrounding reference ring (excluding the component itself)
        k_size = max(5, ring_width)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k_size, k_size))
        dilated = cv2.dilate(component_mask, kernel, iterations=1)
        ref_ring = cv2.bitwise_and(dilated, cv2.bitwise_not(component_mask))

        ring_pixel_count = np.sum(ref_ring > 0)
        mask_pixel_count = np.sum(component_mask > 0)

        # Fallback if too few reference pixels
        if ring_pixel_count < 30 or mask_pixel_count == 0:
            return inpainted_bgr.copy(), {"delta_e_before": 0.0, "delta_e_after": 0.0}

        # 2. Convert to LAB color space
        orig_lab = cv2.cvtColor(original_bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
        inp_lab = cv2.cvtColor(inpainted_bgr, cv2.COLOR_BGR2LAB).astype(np.float32)

        # Reference ring statistics from original image
        bg_ring_pixels = orig_lab[ref_ring > 0]
        mean_bg = np.mean(bg_ring_pixels, axis=0)
        std_bg = np.std(bg_ring_pixels, axis=0) + 1e-4

        # Inpainted component statistics from LaMa output
        mask_pixels = inp_lab[component_mask > 0]
        mean_inp = np.mean(mask_pixels, axis=0)
        std_inp = np.std(mask_pixels, axis=0) + 1e-4

        # 3. Controlled Reinhard statistical transfer
        # Bound std ratio to avoid contrast over-amplification or flattening
        scale_ratio = np.clip(std_bg / std_inp, 0.65, 1.45)

        # Target matched LAB
        target_lab = (inp_lab - mean_inp) * scale_ratio + mean_bg
        target_lab = np.clip(target_lab, 0.0, 255.0)

        # 4. Interpolate based on strength
        effective_strength = float(np.clip(strength, 0.0, 1.0))
        blended_lab = (1.0 - effective_strength) * inp_lab + effective_strength * target_lab
        corrected_bgr = cv2.cvtColor(blended_lab.astype(np.uint8), cv2.COLOR_LAB2BGR)

        # 5. Measure boundary Delta E before and after inside the component border
        inner_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        inner_boundary = cv2.bitwise_and(component_mask, cv2.bitwise_not(cv2.erode(component_mask, inner_kernel)))
        if np.sum(inner_boundary > 0) == 0:
            inner_boundary = component_mask

        # Mask corrected_bgr so outside component_mask is strictly untouched
        output_comp = inpainted_bgr.copy()
        output_comp[component_mask > 0] = corrected_bgr[component_mask > 0]

        delta_e_before = cls.compute_boundary_delta_e(original_bgr, inpainted_bgr, inner_boundary)
        delta_e_after = cls.compute_boundary_delta_e(original_bgr, output_comp, inner_boundary)

        # Safety Gate: if color correction worsened boundary Delta E, discard it!
        if delta_e_after > delta_e_before:
            return inpainted_bgr.copy(), {
                "delta_e_before": round(delta_e_before, 2),
                "delta_e_after": round(delta_e_before, 2),
                "improvement_pct": 0.0
            }

        metrics = {
            "delta_e_before": round(delta_e_before, 2),
            "delta_e_after": round(delta_e_after, 2),
            "improvement_pct": round(max(0.0, (delta_e_before - delta_e_after) / (delta_e_before + 1e-5)) * 100, 1)
        }

        return output_comp, metrics

    @classmethod
    def color_correct_inpainted_region(
        cls,
        original_image: np.ndarray,
        inpainted_image: np.ndarray,
        mask: np.ndarray,
        strength: float = 0.3
    ) -> Tuple[np.ndarray, Dict[str, Any]]:
        """
        Full color correction pipeline:
        - Identifies connected mask components
        - Applies local LAB color alignment per region
        - Blends with feathering across boundaries
        - Guarantees 100% untouched pixels outside the mask

        Args:
            original_image: Original room image (BGR uint8)
            inpainted_image: LaMa-reconstructed image (BGR uint8)
            mask: Binary mask (255 = inpaint region, 0 = keep original)
            strength: Correction strength from 0.0 (no change) to 1.0 (full match)

        Returns:
            Tuple of (corrected_bgr_image, metadata_dict)
        """
        orig_bgr = cls._ensure_bgr(original_image)
        inp_bgr = cls._ensure_bgr(inpainted_image)
        bin_mask = cls._ensure_single_channel_mask(mask, orig_bgr.shape)

        if strength <= 0.0 or np.sum(bin_mask > 0) == 0:
            # Zero strength or empty mask: strictly preserve inpainted image inside mask, original outside
            output = inp_bgr.copy()
            output[bin_mask == 0] = orig_bgr[bin_mask == 0]
            return output, {
                "enabled": False,
                "strength": strength,
                "delta_e_before": 0.0,
                "delta_e_after": 0.0,
                "components_processed": 0
            }

        # Find individual connected mask components for local statistics
        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(bin_mask, connectivity=8)

        accumulated_correction = inp_bgr.copy()
        total_delta_e_before = []
        total_delta_e_after = []
        components_count = 0

        for label_idx in range(1, num_labels):
            comp_mask = (labels == label_idx).astype(np.uint8) * 255
            area = stats[label_idx, cv2.CC_STAT_AREA]
            if area < 10:
                continue

            # Color correct this component locally
            comp_corrected, metrics = cls.color_correct_component(
                original_bgr=orig_bgr,
                inpainted_bgr=accumulated_correction,
                component_mask=comp_mask,
                strength=strength,
                ring_width=min(40, max(15, int(np.sqrt(area) * 0.4)))
            )

            # Apply only within this component's mask region
            accumulated_correction[comp_mask > 0] = comp_corrected[comp_mask > 0]
            total_delta_e_before.append(metrics["delta_e_before"])
            total_delta_e_after.append(metrics["delta_e_after"])
            components_count += 1

        # Boundary Feathering: Smooth 5px transition zone inside mask edge
        dist = cv2.distanceTransform(cv2.bitwise_not(bin_mask), cv2.DIST_L2, 5)
        feather_radius = 6.0
        alpha = np.clip(1.0 - (dist / feather_radius), 0.0, 1.0)[:, :, np.newaxis]

        final_bgr = (
            orig_bgr.astype(np.float32) * (1.0 - alpha) +
            accumulated_correction.astype(np.float32) * alpha
        ).clip(0, 255).astype(np.uint8)

        # STRICT GUARANTEE: Unmasked pixels are 100% preserved from original
        final_bgr[bin_mask == 0] = orig_bgr[bin_mask == 0]

        avg_before = float(np.mean(total_delta_e_before)) if total_delta_e_before else 0.0
        avg_after = float(np.mean(total_delta_e_after)) if total_delta_e_after else 0.0
        pct_improvement = max(0.0, (avg_before - avg_after) / (avg_before + 1e-5)) * 100

        metadata = {
            "enabled": True,
            "strength": strength,
            "components_processed": components_count,
            "delta_e_before": round(avg_before, 2),
            "delta_e_after": round(avg_after, 2),
            "improvement_pct": round(pct_improvement, 1)
        }

        return final_bgr, metadata

color_corrector = ColorCorrectionService()

def color_correct_inpainted_region(
    original_image: np.ndarray,
    inpainted_image: np.ndarray,
    mask: np.ndarray,
    strength: float = 0.3
) -> np.ndarray:
    """Convenience wrapper returning just the corrected image."""
    corrected, _ = color_corrector.color_correct_inpainted_region(
        original_image=original_image,
        inpainted_image=inpainted_image,
        mask=mask,
        strength=strength
    )
    return corrected
