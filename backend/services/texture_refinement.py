import logging
import cv2
import numpy as np
from typing import Tuple, Dict, Any, Optional, List

logger = logging.getLogger(__name__)

class TextureRefinementService:
    """
    Advanced Texture Refinement and Background Continuity Enhancement Module.
    Analyzes local gradients, texture variance, and surface categories
    (wooden floors, tiles, walls, fabric, general) to restore natural surface
    continuity without plastic smoothing or synthetic artifacts.
    """

    SURFACE_CATEGORIES = ["auto", "wooden_floor", "tiles", "wall", "fabric", "general"]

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

    @classmethod
    def analyze_texture(
        cls,
        image_bgr: np.ndarray,
        region_mask: np.ndarray
    ) -> Dict[str, float]:
        """
        Computes comprehensive texture descriptors for a region:
        - Variance of grayscale luminance
        - Horizontal and vertical Sobel gradients
        - Gradient magnitude and orientation dominance
        - Edge density using Canny edge detection
        """
        if np.sum(region_mask > 0) == 0:
            return {
                "variance": 0.0,
                "sobel_x": 0.0,
                "sobel_y": 0.0,
                "gradient_mag": 0.0,
                "directional_ratio": 1.0,
                "edge_density": 0.0
            }

        gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
        pixels = gray[region_mask > 0]
        variance = float(np.var(pixels))

        # Sobel gradients
        sobel_x = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3)
        sobel_y = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)

        abs_x = np.abs(sobel_x)[region_mask > 0]
        abs_y = np.abs(sobel_y)[region_mask > 0]

        mean_x = float(np.mean(abs_x)) if len(abs_x) > 0 else 0.0
        mean_y = float(np.mean(abs_y)) if len(abs_y) > 0 else 0.0
        grad_mag = float(np.mean(np.sqrt(abs_x ** 2 + abs_y ** 2))) if len(abs_x) > 0 else 0.0

        min_grad = min(mean_x, mean_y) + 1e-4
        max_grad = max(mean_x, mean_y)
        dir_ratio = float(max_grad / min_grad)

        # Canny edge density
        edges = cv2.Canny(gray, 40, 120)
        edge_pixels = edges[region_mask > 0]
        edge_density = float(np.mean(edge_pixels > 0)) if len(edge_pixels) > 0 else 0.0

        return {
            "variance": round(variance, 2),
            "sobel_x": round(mean_x, 2),
            "sobel_y": round(mean_y, 2),
            "gradient_mag": round(grad_mag, 2),
            "directional_ratio": round(dir_ratio, 2),
            "edge_density": round(edge_density, 3)
        }

    @classmethod
    def detect_surface_type(
        cls,
        image_bgr: np.ndarray,
        reference_ring_mask: np.ndarray
    ) -> str:
        """
        Classifies surface category of surrounding background:
        - wooden_floor: strong directional grain (high directional_ratio)
        - tiles: orthogonal grid lines with moderate-to-high edge density
        - wall: low variance and low gradient magnitude
        - fabric: high variance, isotropic micro-texture
        - general: balanced general surface
        """
        stats = cls.analyze_texture(image_bgr, reference_ring_mask)
        var = stats["variance"]
        mag = stats["gradient_mag"]
        dir_ratio = stats["directional_ratio"]
        edge_density = stats["edge_density"]

        if dir_ratio > 1.75 and mag > 12.0:
            return "wooden_floor"
        elif edge_density > 0.07 and mag > 15.0 and dir_ratio < 1.6:
            return "tiles"
        elif var < 80.0 and mag < 10.0:
            return "wall"
        elif var > 200.0 and dir_ratio < 1.4:
            return "fabric"
        else:
            return "general"

    @classmethod
    def _find_best_patch(
        cls,
        original_bgr: np.ndarray,
        mask_binary: np.ndarray,
        box_x: int, box_y: int, box_w: int, box_h: int
    ) -> Optional[np.ndarray]:
        """
        Finds a nearby unmasked background patch with compatible texture.
        Searches left, right, top, and bottom of bounding box.
        """
        h, w = original_bgr.shape[:2]
        pad = 20

        # Candidate regions (left, right, top, bottom)
        candidates = [
            (box_x - box_w - pad, box_y, box_w, box_h),  # left
            (box_x + box_w + pad, box_y, box_w, box_h),  # right
            (box_x, box_y - box_h - pad, box_w, box_h),  # top
            (box_x, box_y + box_h + pad, box_w, box_h),  # bottom
        ]

        best_patch = None
        best_score = float("inf")

        for cx, cy, cw, ch in candidates:
            if cx < 0 or cy < 0 or cx + cw > w or cy + ch > h:
                continue

            patch_mask = mask_binary[cy:cy+ch, cx:cx+cw]
            # Ensure candidate patch is 100% outside any masked clutter
            if np.sum(patch_mask > 0) > 0:
                continue

            candidate_patch = original_bgr[cy:cy+ch, cx:cx+cw]
            # Verify candidate has uniform variance (not crossing random unrelated boundaries)
            gray_patch = cv2.cvtColor(candidate_patch, cv2.COLOR_BGR2GRAY)
            patch_var = float(np.var(gray_patch))

            if patch_var > 15.0:
                score = patch_var
                if score < best_score:
                    best_score = score
                    best_patch = candidate_patch

        return best_patch

    @classmethod
    def _refine_wooden_floor(
        cls,
        patch_bgr: np.ndarray,
        bg_stats: Dict[str, float],
        strength: float
    ) -> np.ndarray:
        """
        Preserves directional wood grain lines by enhancing high-frequency along dominant axis.
        """
        gray = cv2.cvtColor(patch_bgr, cv2.COLOR_BGR2GRAY)
        if bg_stats["sobel_x"] > bg_stats["sobel_y"]:
            # Horizontal wood grain
            kernel = np.array([[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]], dtype=np.float32) * (strength * 0.4)
        else:
            # Vertical wood grain
            kernel = np.array([[-1, -1, -1], [2, 2, 2], [-1, -1, -1]], dtype=np.float32) * (strength * 0.4)

        filtered = cv2.filter2D(patch_bgr, -1, kernel)
        result = cv2.addWeighted(patch_bgr, 1.0, filtered, strength, 0)
        return np.clip(result, 0, 255).astype(np.uint8)

    @classmethod
    def _refine_tiles(
        cls,
        patch_bgr: np.ndarray,
        bg_stats: Dict[str, float],
        strength: float
    ) -> np.ndarray:
        """
        Refines tile surfaces by enhancing orthogonal structural contrast.
        """
        enhanced = cv2.detailEnhance(patch_bgr, sigma_s=8, sigma_r=0.12)
        return cv2.addWeighted(patch_bgr, 1.0 - (strength * 0.6), enhanced, strength * 0.6, 0)

    @classmethod
    def _refine_wall(
        cls,
        patch_bgr: np.ndarray,
        bg_stats: Dict[str, float],
        strength: float
    ) -> np.ndarray:
        """
        Wall refinement: gentle micro-plaster noise to prevent unnatural smooth plastic look.
        """
        bg_var = bg_stats["variance"]
        if bg_var > 10.0:
            std_dev = min(float(np.sqrt(bg_var) * 0.35), 6.0)
            noise = np.random.normal(0, std_dev, patch_bgr.shape).astype(np.float32)
            noise = cv2.GaussianBlur(noise, (3, 3), 0.5)
            noisy_patch = patch_bgr.astype(np.float32) + noise * strength
            return np.clip(noisy_patch, 0, 255).astype(np.uint8)
        return patch_bgr

    @classmethod
    def _refine_fabric(
        cls,
        patch_bgr: np.ndarray,
        bg_stats: Dict[str, float],
        strength: float
    ) -> np.ndarray:
        """
        Fabric refinement: isotropic micro-weave texture injection.
        """
        laplacian = cv2.Laplacian(patch_bgr, cv2.CV_32F, ksize=3)
        sharpened = patch_bgr.astype(np.float32) + laplacian * (strength * 0.25)
        return np.clip(sharpened, 0, 255).astype(np.uint8)

    @classmethod
    def refine_texture(
        cls,
        original_image: np.ndarray,
        corrected_image: np.ndarray,
        mask: np.ndarray,
        surface_type: str = "auto",
        strength: float = 0.25
    ) -> Tuple[np.ndarray, Dict[str, Any]]:
        """
        Modular conservative texture refinement:
        1. Analyzes background texture vs reconstructed texture.
        2. Detects surface type (or uses user-selected category).
        3. Applies surface-specific texture synthesis/enhancement.
        4. Verifies refinement quality; falls back to input if quality degrades.
        5. Strictly preserves unmasked original pixels.
        """
        orig_bgr = cls._ensure_bgr(original_image)
        corr_bgr = cls._ensure_bgr(corrected_image)
        bin_mask = cls._ensure_single_channel_mask(mask, orig_bgr.shape)

        if strength <= 0.0 or np.sum(bin_mask > 0) == 0:
            output = corr_bgr.copy()
            output[bin_mask == 0] = orig_bgr[bin_mask == 0]
            return output, {
                "enabled": False,
                "surface_type": surface_type,
                "detected_surface": "none",
                "texture_consistency_ratio": 1.0,
                "refinement_applied": False
            }

        # 1. Reference ring around mask (width: 25px)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))
        dilated = cv2.dilate(bin_mask, kernel, iterations=1)
        ref_ring = cv2.bitwise_and(dilated, cv2.bitwise_not(bin_mask))

        # 2. Analyze background vs inpaint texture statistics
        bg_stats = cls.analyze_texture(orig_bgr, ref_ring)
        inp_stats = cls.analyze_texture(corr_bgr, bin_mask)

        bg_var = max(bg_stats["variance"], 1.0)
        inp_var = max(inp_stats["variance"], 1.0)

        # If background is flat, solid, or clean document/diagram (low variance or low gradient magnitude),
        # skip synthetic texture grain to keep clean graphics/documents pristine!
        if surface_type == "auto" and (bg_var < 18.0 or (bg_stats.get("gradient_mag", 0.0) < 5.0 and bg_var < 50.0)):
            return corr_bgr.copy(), {
                "enabled": True,
                "surface_type_requested": surface_type,
                "detected_surface": "solid_clean",
                "strength": strength,
                "bg_variance": bg_var,
                "initial_inpaint_variance": inp_var,
                "final_variance": inp_var,
                "texture_consistency_ratio_before": 1.0,
                "texture_consistency_ratio_after": 1.0,
                "refinement_applied": False
            }

        # 3. Determine surface category
        if surface_type == "auto" or surface_type not in cls.SURFACE_CATEGORIES:
            resolved_surface = cls.detect_surface_type(orig_bgr, ref_ring)
        else:
            resolved_surface = surface_type
        consistency_ratio = round(inp_var / bg_var, 2)

        # Only refine if there is a meaningful texture difference or user specified strength
        output_bgr = corr_bgr.copy()

        try:
            # Process disconnected components individually
            num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(bin_mask, connectivity=8)

            for label_idx in range(1, num_labels):
                comp_mask = (labels == label_idx).astype(np.uint8) * 255
                x = stats[label_idx, cv2.CC_STAT_LEFT]
                y = stats[label_idx, cv2.CC_STAT_TOP]
                w = stats[label_idx, cv2.CC_STAT_WIDTH]
                h = stats[label_idx, cv2.CC_STAT_HEIGHT]

                if stats[label_idx, cv2.CC_STAT_AREA] < 15:
                    continue

                comp_patch = output_bgr[y:y+h, x:x+w]
                comp_mask_crop = comp_mask[y:y+h, x:x+w]

                # Surface-specific refinement
                if resolved_surface == "wooden_floor":
                    refined_patch = cls._refine_wooden_floor(comp_patch, bg_stats, strength)
                elif resolved_surface == "tiles":
                    refined_patch = cls._refine_tiles(comp_patch, bg_stats, strength)
                elif resolved_surface == "wall":
                    refined_patch = cls._refine_wall(comp_patch, bg_stats, strength)
                elif resolved_surface == "fabric":
                    refined_patch = cls._refine_fabric(comp_patch, bg_stats, strength)
                else:
                    # General surface: unsharp detail enhance
                    enhanced = cv2.detailEnhance(comp_patch, sigma_s=10, sigma_r=0.15)
                    refined_patch = cv2.addWeighted(comp_patch, 1.0 - (strength * 0.5), enhanced, strength * 0.5, 0)

                # Conservative quality verification: ensure refinement didn't blow out variance
                refined_var = float(np.var(cv2.cvtColor(refined_patch, cv2.COLOR_BGR2GRAY)))
                if refined_var < bg_var * 4.0:
                    # Apply inside component mask
                    np.copyto(output_bgr[y:y+h, x:x+w], refined_patch, where=(comp_mask_crop[:, :, np.newaxis] > 0))

            # 5. Boundary Feathering
            dist = cv2.distanceTransform(cv2.bitwise_not(bin_mask), cv2.DIST_L2, 5)
            alpha = np.clip(1.0 - (dist / 6.0), 0.0, 1.0)[:, :, np.newaxis]

            final_bgr = (
                corr_bgr.astype(np.float32) * (1.0 - alpha) +
                output_bgr.astype(np.float32) * alpha
            ).clip(0, 255).astype(np.uint8)

            # STRICT GUARANTEE: Unmasked pixels are 100% preserved
            final_bgr[bin_mask == 0] = orig_bgr[bin_mask == 0]

            # Re-measure texture after refinement
            final_stats = cls.analyze_texture(final_bgr, bin_mask)
            final_ratio = round(max(final_stats["variance"], 1.0) / bg_var, 2)

            metadata = {
                "enabled": True,
                "surface_type_requested": surface_type,
                "detected_surface": resolved_surface,
                "strength": strength,
                "bg_variance": bg_stats["variance"],
                "initial_inpaint_variance": inp_stats["variance"],
                "final_variance": final_stats["variance"],
                "texture_consistency_ratio_before": consistency_ratio,
                "texture_consistency_ratio_after": final_ratio,
                "refinement_applied": True
            }

            return final_bgr, metadata

        except Exception as e:
            logger.error("Texture refinement error: %s. Preserving previous result.", e, exc_info=True)
            output = corr_bgr.copy()
            output[bin_mask == 0] = orig_bgr[bin_mask == 0]
            return output, {
                "enabled": True,
                "surface_type_requested": surface_type,
                "detected_surface": resolved_surface,
                "refinement_applied": False,
                "error": str(e)
            }

texture_refiner = TextureRefinementService()

def refine_texture(
    original_image: np.ndarray,
    corrected_image: np.ndarray,
    mask: np.ndarray,
    surface_type: str = "auto",
    strength: float = 0.25
) -> Tuple[np.ndarray, Dict[str, Any]]:
    """Convenience wrapper for refine_texture."""
    return texture_refiner.refine_texture(
        original_image=original_image,
        corrected_image=corrected_image,
        mask=mask,
        surface_type=surface_type,
        strength=strength
    )
