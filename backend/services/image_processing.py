import cv2
import numpy as np
from PIL import Image
from typing import List, Tuple

class ImageProcessingService:
    @staticmethod
    def load_cv2_image(image_path: str) -> np.ndarray:
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Could not load image from {image_path}")
        return img

    @staticmethod
    def load_mask_as_binary(mask_path: str, target_size: Tuple[int, int]) -> np.ndarray:
        """Loads a mask, resizes if needed, and thresholds to binary (0 or 255)"""
        mask = cv2.imread(mask_path, cv2.IMREAD_GRAYSCALE)
        if mask is None:
            raise ValueError(f"Could not load mask from {mask_path}")
        
        target_w, target_h = target_size
        if (mask.shape[1], mask.shape[0]) != (target_w, target_h):
            mask = cv2.resize(mask, (target_w, target_h), interpolation=cv2.INTER_NEAREST)
        
        _, binary_mask = cv2.threshold(mask, 127, 255, cv2.THRESH_BINARY)
        return binary_mask

    @staticmethod
    def absorb_contact_shadows(image_bgr: np.ndarray, mask: np.ndarray, band_size: int = 15) -> np.ndarray:
        """
        Detects and absorbs contact drop-shadows under and around clutter items.
        Prevents gray residual halos from remaining on the floor after inpainting.
        Safeguards sharp edges, text, and clean document backgrounds.
        """
        if np.max(mask) == 0:
            return mask

        gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY) if len(image_bgr.shape) == 3 else image_bgr
        
        # Outer band around mask
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (band_size, band_size))
        dilated = cv2.dilate(mask, kernel, iterations=1)
        band = cv2.bitwise_and(dilated, cv2.bitwise_not(mask))

        # Surrounding background reference outside the band
        far_bg_mask = cv2.bitwise_not(cv2.dilate(mask, kernel, iterations=2))
        bg_pixels = gray[far_bg_mask > 0]
        if len(bg_pixels) == 0:
            return mask

        bg_median = float(np.median(bg_pixels))
        bg_std = float(np.std(bg_pixels))

        # If background is bright and uniform (document, digital slide, white background),
        # skip shadow absorption to prevent chewing into text or adjacent graphics
        if bg_median > 235 and bg_std < 30:
            return mask

        # Exclude sharp edges (letters, boundaries, text) from being treated as soft contact shadows
        edges = cv2.Canny(gray, 40, 120)
        is_sharp_edge = edges > 0

        # Pixels in the band that are noticeably darker than background AND not sharp edges are contact shadows
        is_shadow = (band > 0) & (gray < bg_median * 0.82) & (~is_sharp_edge)
        
        expanded_mask = mask.copy()
        expanded_mask[is_shadow] = 255
        return expanded_mask

    @staticmethod
    def refine_mask(mask: np.ndarray, dilation_pixels: int = 3, image_bgr: np.ndarray = None) -> np.ndarray:
        """
        Refines binary mask:
        - Removes noisy specks with morphological opening
        - Absorbs contact shadows if image is provided
        - Controlled elliptical dilation for clean boundary coverage
        """
        refined = mask.copy()
        
        # 1. Noise removal
        open_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        refined = cv2.morphologyEx(refined, cv2.MORPH_OPEN, open_kernel)

        # 2. Contact shadow absorption
        if image_bgr is not None:
            refined = ImageProcessingService.absorb_contact_shadows(image_bgr, refined, band_size=12)

        # 3. Controlled dilation to capture object outer boundary
        if dilation_pixels > 0:
            ksize = max(3, (dilation_pixels * 2) + 1)
            dilate_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ksize, ksize))
            refined = cv2.dilate(refined, dilate_kernel, iterations=1)

        # 4. Smooth edges
        refined = cv2.GaussianBlur(refined, (3, 3), 0)
        _, refined = cv2.threshold(refined, 127, 255, cv2.THRESH_BINARY)
        return refined

    @staticmethod
    def combine_masks(masks: List[np.ndarray], target_size: Tuple[int, int]) -> np.ndarray:
        w, h = target_size
        combined = np.zeros((h, w), dtype=np.uint8)
        for m in masks:
            if (m.shape[1], m.shape[0]) != (w, h):
                m = cv2.resize(m, (w, h), interpolation=cv2.INTER_NEAREST)
            combined = cv2.bitwise_or(combined, m)
        return combined

    @staticmethod
    def create_box_mask(box: List[float], image_size: Tuple[int, int]) -> np.ndarray:
        w, h = image_size
        mask = np.zeros((h, w), dtype=np.uint8)
        
        x1, y1, x2, y2 = box
        if x1 <= 1.0 and y1 <= 1.0 and x2 <= 1.0 and y2 <= 1.0:
            x1 = int(round(x1 * w))
            y1 = int(round(y1 * h))
            x2 = int(round(x2 * w))
            y2 = int(round(y2 * h))
        else:
            x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)

        x1 = max(0, min(w - 1, x1))
        y1 = max(0, min(h - 1, y1))
        x2 = max(0, min(w, x2))
        y2 = max(0, min(h, y2))

        mask[y1:y2, x1:x2] = 255
        return mask

    @staticmethod
    def opencv_inpaint_fallback(image: np.ndarray, mask: np.ndarray) -> np.ndarray:
        if len(mask.shape) == 3:
            mask = cv2.cvtColor(mask, cv2.COLOR_BGR2GRAY)
        _, mask_bin = cv2.threshold(mask, 127, 255, cv2.THRESH_BINARY)
        return cv2.inpaint(image, mask_bin, inpaintRadius=5, flags=cv2.INPAINT_TELEA)

image_processor = ImageProcessingService()
