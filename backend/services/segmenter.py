import logging
import cv2
import numpy as np
from typing import List, Tuple
from PIL import Image
from backend.config import settings
from backend.services.image_processing import image_processor

logger = logging.getLogger(__name__)

class ImageSegmenter:
    def __init__(self):
        self.mode = settings.SEGMENTATION_MODE
        self.model_name = "facebook/sam2-hiera-small"
        self.model = None
        self.predictor = None
        self.device = "cpu"

    def load_model(self):
        if self.mode == "real":
            try:
                import torch
                if settings.DEVICE == "auto":
                    if torch.cuda.is_available():
                        self.device = "cuda"
                    elif torch.backends.mps.is_available():
                        self.device = "mps"
                    else:
                        self.device = "cpu"
                else:
                    self.device = settings.DEVICE

                logger.info("Initializing SAM 2 Small predictor on %s...", self.device)
                from sam2.sam2_image_predictor import SAM2ImagePredictor
                self.predictor = SAM2ImagePredictor.from_pretrained(self.model_name, device=self.device)
                logger.info("SAM 2 loaded successfully.")
            except Exception as e:
                logger.error("Failed to load SAM 2: %s. Operating in GrabCut fallback mode.", e)
                self.mode = "mock"
        else:
            logger.info("SAM 2 initialized in GrabCut-enhanced fallback mode.")

    def _grabcut_refine(
        self,
        cv_img: np.ndarray,
        px1: int, py1: int, px2: int, py2: int,
        h: int, w: int
    ) -> np.ndarray:
        """
        Uses OpenCV GrabCut to get a more accurate foreground mask inside a bounding box.
        Returns a binary mask (0 or 255) the size of the full image.
        """
        box_w = px2 - px1
        box_h = py2 - py1

        # GrabCut needs a minimum viable region
        if box_w < 10 or box_h < 10:
            mask = np.zeros((h, w), dtype=np.uint8)
            mask[py1:py2, px1:px2] = 255
            return mask

        try:
            rect = (px1, py1, box_w, box_h)
            gc_mask = np.zeros(cv_img.shape[:2], np.uint8)
            bgd_model = np.zeros((1, 65), np.float64)
            fgd_model = np.zeros((1, 65), np.float64)

            # Run GrabCut (5 iterations is reliable)
            cv2.grabCut(cv_img, gc_mask, rect, bgd_model, fgd_model, 5, cv2.GC_INIT_WITH_RECT)

            # Both GC_FGD (definite fg) and GC_PR_FGD (probable fg) are foreground
            fg_mask = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

            # Clip to bounding box region only (avoid GrabCut leaking to background)
            clipped = np.zeros((h, w), dtype=np.uint8)
            clipped[py1:py2, px1:px2] = fg_mask[py1:py2, px1:px2]

            # If GrabCut returned nearly empty mask, fall back to filled box
            if np.sum(clipped > 0) < (box_w * box_h * 0.05):
                clipped[py1:py2, px1:px2] = 255

            return clipped

        except Exception as e:
            logger.warning("GrabCut failed: %s. Using box mask.", e)
            fallback = np.zeros((h, w), dtype=np.uint8)
            fallback[py1:py2, px1:px2] = 255
            return fallback

    def _watershed_refine(
        self,
        cv_img: np.ndarray,
        rough_mask: np.ndarray,
        px1: int, py1: int, px2: int, py2: int
    ) -> np.ndarray:
        """
        Applies watershed segmentation as an optional second-pass refinement
        to handle objects with complex shapes or touching background.
        """
        try:
            h, w = cv_img.shape[:2]

            # Sure background: region outside dilated box
            sure_bg_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
            sure_bg = cv2.dilate(rough_mask, sure_bg_kernel, iterations=2)

            # Sure foreground: heavily eroded core of mask
            dist = cv2.distanceTransform(rough_mask, cv2.DIST_L2, 5)
            _, sure_fg = cv2.threshold(dist, 0.4 * dist.max(), 255, 0)
            sure_fg = np.uint8(sure_fg)

            unknown = cv2.subtract(sure_bg, sure_fg)

            # Marker labelling
            _, markers = cv2.connectedComponents(sure_fg)
            markers = markers + 1
            markers[unknown == 255] = 0

            markers = cv2.watershed(cv2.cvtColor(cv_img, cv2.COLOR_BGR2RGB) if len(cv_img.shape) == 3 else cv_img, markers)
            fg_mask = np.zeros((h, w), dtype=np.uint8)
            fg_mask[markers > 1] = 255

            # Clip to bounding box to prevent leakage
            clipped = np.zeros((h, w), dtype=np.uint8)
            clipped[py1:py2, px1:px2] = fg_mask[py1:py2, px1:px2]

            if np.sum(clipped > 0) < 100:
                return rough_mask

            return clipped

        except Exception as e:
            logger.debug("Watershed refinement skipped: %s", e)
            return rough_mask

    def segment_boxes(
        self,
        image_path: str,
        boxes: List[List[float]],
        dilation_pixels: int = 5
    ) -> np.ndarray:
        """
        Takes image path and list of bounding boxes (either normalized or pixel coords).
        Returns a single combined 2D uint8 binary mask (0 = keep, 255 = inpaint).

        Strategy:
        - If SAM 2 is loaded: use real neural segmentation
        - Otherwise: GrabCut per bounding box for clean organic foreground masks
        """
        with Image.open(image_path) as img:
            w, h = img.size

        if not boxes:
            return np.zeros((h, w), dtype=np.uint8)

        # Real SAM 2 inference if loaded
        if self.mode == "real" and self.predictor is not None:
            try:
                import torch
                cv_img = cv2.imread(image_path)
                rgb_img = cv2.cvtColor(cv_img, cv2.COLOR_BGR2RGB)
                self.predictor.set_image(rgb_img)

                pixel_boxes = []
                for b in boxes:
                    if b[0] <= 1.0 and b[1] <= 1.0 and b[2] <= 1.0 and b[3] <= 1.0:
                        pixel_boxes.append([b[0]*w, b[1]*h, b[2]*w, b[3]*h])
                    else:
                        pixel_boxes.append(b)

                input_boxes = np.array(pixel_boxes)
                masks, scores, _ = self.predictor.predict(
                    point_coords=None,
                    point_labels=None,
                    box=input_boxes,
                    multimask_output=False
                )

                combined = np.zeros((h, w), dtype=np.uint8)
                for m in masks:
                    mask_uint8 = (m[0] > 0).astype(np.uint8) * 255
                    combined = cv2.bitwise_or(combined, mask_uint8)

                return image_processor.refine_mask(combined, dilation_pixels=dilation_pixels)
            except Exception as e:
                logger.error("SAM 2 segmentation inference error: %s. Using GrabCut fallback.", e)

        # GrabCut-enhanced segmentation fallback
        cv_img = cv2.imread(image_path)
        individual_masks = []

        for b in boxes:
            x1, y1, x2, y2 = b
            if x1 <= 1.0 and y1 <= 1.0 and x2 <= 1.0 and y2 <= 1.0:
                px1, py1, px2, py2 = int(x1*w), int(y1*h), int(x2*w), int(y2*h)
            else:
                px1, py1, px2, py2 = int(x1), int(y1), int(x2), int(y2)

            # Clamp to image bounds
            px1 = max(0, min(w - 2, px1))
            py1 = max(0, min(h - 2, py1))
            px2 = max(px1 + 2, min(w, px2))
            py2 = max(py1 + 2, min(h, py2))

            box_area = (px2 - px1) * (py2 - py1)

            if cv_img is not None and box_area >= 200:
                # Use GrabCut for precise foreground extraction
                gc_mask = self._grabcut_refine(cv_img, px1, py1, px2, py2, h, w)
                individual_masks.append(gc_mask)
            else:
                # Very small object — use filled box mask
                box_mask = np.zeros((h, w), dtype=np.uint8)
                box_mask[py1:py2, px1:px2] = 255
                individual_masks.append(box_mask)

        combined = image_processor.combine_masks(individual_masks, (w, h))
        return image_processor.refine_mask(combined, dilation_pixels=dilation_pixels)

    def segment_point(
        self,
        image_path: str,
        point: Tuple[float, float],
        point_label: int = 1,
        dilation_pixels: int = 3
    ) -> Tuple[np.ndarray, List[float]]:
        """
        Interactive Click-to-Select:
        Takes image path and a normalized or pixel click coordinate (x, y).
        Segments the foreground object at that point.
        Returns:
            - mask_np (binary 2D uint8 mask, 255 = object, 0 = background)
            - bounds [x1, y1, x2, y2] (normalized 0.0 to 1.0)
        """
        with Image.open(image_path) as img:
            w, h = img.size

        px, py = point
        if px <= 1.0 and py <= 1.0:
            pixel_x = int(px * w)
            pixel_y = int(py * h)
        else:
            pixel_x = int(px)
            pixel_y = int(py)

        pixel_x = max(0, min(w - 1, pixel_x))
        pixel_y = max(0, min(h - 1, pixel_y))

        # 1. Real SAM 2 point predictor if active
        if self.mode == "real" and self.predictor is not None:
            try:
                cv_img = cv2.imread(image_path)
                rgb_img = cv2.cvtColor(cv_img, cv2.COLOR_BGR2RGB)
                self.predictor.set_image(rgb_img)

                point_coords = np.array([[pixel_x, pixel_y]])
                point_labels = np.array([point_label])

                masks, scores, _ = self.predictor.predict(
                    point_coords=point_coords,
                    point_labels=point_labels,
                    multimask_output=True
                )
                best_idx = int(np.argmax(scores))
                mask_uint8 = (masks[best_idx] > 0).astype(np.uint8) * 255
                refined = image_processor.refine_mask(mask_uint8, dilation_pixels=dilation_pixels)

                ys, xs = np.where(refined > 0)
                if len(xs) > 0:
                    bounds = [float(xs.min()/w), float(ys.min()/h), float(xs.max()/w), float(ys.max()/h)]
                else:
                    bounds = [float(px), float(py), float(px), float(py)]
                return refined, bounds
            except Exception as e:
                logger.error("SAM 2 point segmentation error: %s. Using GrabCut fallback.", e)

        # 2. GrabCut Interactive Foreground Extraction Fallback
        cv_img = cv2.imread(image_path)
        if cv_img is None:
            mask = np.zeros((h, w), dtype=np.uint8)
            return mask, [0.0, 0.0, 0.0, 0.0]

        # Define an adaptive search window around the click
        win_size = max(50, min(w, h) // 4)
        x1 = max(0, pixel_x - win_size)
        y1 = max(0, pixel_y - win_size)
        x2 = min(w, pixel_x + win_size)
        y2 = min(h, pixel_y + win_size)

        rect = (x1, y1, x2 - x1, y2 - y1)
        gc_mask = np.zeros(cv_img.shape[:2], np.uint8)
        bgd_model = np.zeros((1, 65), np.float64)
        fgd_model = np.zeros((1, 65), np.float64)

        try:
            cv2.grabCut(cv_img, gc_mask, rect, bgd_model, fgd_model, 3, cv2.GC_INIT_WITH_RECT)
            # Mark a small seed around click as definite foreground
            seed_rad = 4
            sx1 = max(0, pixel_x - seed_rad)
            sy1 = max(0, pixel_y - seed_rad)
            sx2 = min(w, pixel_x + seed_rad)
            sy2 = min(h, pixel_y + seed_rad)
            gc_mask[sy1:sy2, sx1:sx2] = cv2.GC_FGD

            cv2.grabCut(cv_img, gc_mask, rect, bgd_model, fgd_model, 2, cv2.GC_INIT_WITH_MASK)
            fg = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

            # Keep only the connected component containing or nearest the clicked pixel
            num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(fg, connectivity=8)
            click_label = labels[pixel_y, pixel_x]
            if click_label > 0:
                fg = (labels == click_label).astype(np.uint8) * 255
            else:
                min_dist = float("inf")
                chosen_lbl = 0
                for lbl in range(1, num_labels):
                    cx, cy = centroids[lbl]
                    d = (cx - pixel_x)**2 + (cy - pixel_y)**2
                    if d < min_dist:
                        min_dist = d
                        chosen_lbl = lbl
                if chosen_lbl > 0 and min_dist < (win_size ** 2):
                    fg = (labels == chosen_lbl).astype(np.uint8) * 255
                else:
                    # Circular spot fallback if no component formed
                    fg = np.zeros((h, w), dtype=np.uint8)
                    cv2.circle(fg, (pixel_x, pixel_y), max(18, win_size // 4), 255, -1)

            refined = image_processor.refine_mask(fg, dilation_pixels=dilation_pixels)
            ys, xs = np.where(refined > 0)
            if len(xs) > 0:
                bounds = [round(float(xs.min()/w), 4), round(float(ys.min()/h), 4), round(float(xs.max()/w), 4), round(float(ys.max()/h), 4)]
            else:
                bounds = [round(float(px), 4), round(float(py), 4), round(float(px), 4), round(float(py), 4)]
            return refined, bounds

        except Exception as e:
            logger.warning("Point GrabCut failed: %s. Using circular spot.", e)
            fg = np.zeros((h, w), dtype=np.uint8)
            cv2.circle(fg, (pixel_x, pixel_y), 25, 255, -1)
            refined = image_processor.refine_mask(fg, dilation_pixels=dilation_pixels)
            return refined, [
                round(float(max(0, pixel_x-25)/w), 4),
                round(float(max(0, pixel_y-25)/h), 4),
                round(float(min(w, pixel_x+25)/w), 4),
                round(float(min(h, pixel_y+25)/h), 4)
            ]

segmenter = ImageSegmenter()
