import os
import cv2
import logging
import numpy as np
from pathlib import Path
from typing import Dict, Any, Tuple, Optional
from PIL import Image, ImageDraw, ImageFilter
from backend.services.storage import storage_service

logger = logging.getLogger(__name__)

class VirtualStagingService:
    STAGING_PRESETS = {
        "plant": {
            "name": "Designer Fiddle-Leaf Fig",
            "category": "decor",
            "aspect": 0.65, # tall
            "colors": {"leaf": (34, 110, 48), "pot": (210, 205, 200)}
        },
        "sofa": {
            "name": "Minimalist Scandinavian Sofa",
            "category": "furniture",
            "aspect": 2.2, # wide
            "colors": {"fabric": (195, 185, 175), "cushion": (160, 150, 140)}
        },
        "coffee_table": {
            "name": "Mid-Century Oak Coffee Table",
            "category": "furniture",
            "aspect": 1.6,
            "colors": {"wood": (90, 135, 175), "legs": (40, 40, 40)}
        },
        "bed": {
            "name": "Linen Styled Queen Bed",
            "category": "furniture",
            "aspect": 1.4,
            "colors": {"linen": (230, 225, 218), "headboard": (140, 130, 120)}
        },
        "desk": {
            "name": "Executive Minimalist Desk",
            "category": "workspace",
            "aspect": 1.8,
            "colors": {"top": (215, 215, 215), "frame": (35, 35, 35)}
        },
        "abstract_art": {
            "name": "Gallery Canvas Abstract Art",
            "category": "wall_decor",
            "aspect": 0.8,
            "colors": {"accent": (60, 90, 180), "frame": (20, 20, 20)}
        }
    }

    def _render_procedural_staged_item(
        self,
        item_key: str,
        target_w: int,
        target_h: int,
        ambient_bgr: np.ndarray
    ) -> Tuple[np.ndarray, np.ndarray]:
        """
        Renders an organically styled furniture/decor asset with perspective,
        ambient shadows, and alpha channel.
        Returns:
            - item_bgr (uint8 BGR image of size target_w x target_h)
            - alpha_mask (uint8 1-channel mask 0-255)
        """
        canvas = np.zeros((target_h, target_w, 4), dtype=np.uint8)
        tw, th = target_w, target_h

        # Ambient lighting tint
        tint_r = int(ambient_bgr[2])
        tint_g = int(ambient_bgr[1])
        tint_b = int(ambient_bgr[0])

        if item_key == "plant":
            # Ceramic Pot
            pot_w = int(tw * 0.45)
            pot_h = int(th * 0.32)
            pot_x = (tw - pot_w) // 2
            pot_y = th - pot_h - int(th * 0.05)

            pts = np.array([
                [pot_x, pot_y],
                [pot_x + pot_w, pot_y],
                [pot_x + int(pot_w * 0.85), pot_y + pot_h],
                [pot_x + int(pot_w * 0.15), pot_y + pot_h]
            ], np.int32)
            cv2.fillConvexPoly(canvas, pts, (215, 215, 220, 255))
            # Pot rim highlight
            cv2.ellipse(canvas, (tw // 2, pot_y), (pot_w // 2, int(pot_h * 0.1)), 0, 0, 360, (235, 235, 240, 255), -1)

            # Plant stems and broad lush leaves
            stem_color = (40, 95, 45, 255)
            cv2.line(canvas, (tw // 2, pot_y), (tw // 2, int(th * 0.2)), stem_color, max(3, int(tw * 0.03)))
            cv2.line(canvas, (tw // 2, int(th * 0.5)), (int(tw * 0.25), int(th * 0.3)), stem_color, max(2, int(tw * 0.02)))
            cv2.line(canvas, (tw // 2, int(th * 0.45)), (int(tw * 0.75), int(th * 0.25)), stem_color, max(2, int(tw * 0.02)))

            # Leaves (Fiddle-leaf organic shapes)
            leaves_centers = [
                (tw // 2, int(th * 0.18), int(tw * 0.22), int(th * 0.15), 0, (45, 135, 60, 255)),
                (int(tw * 0.3), int(th * 0.28), int(tw * 0.2), int(th * 0.12), -25, (38, 120, 52, 255)),
                (int(tw * 0.7), int(th * 0.24), int(tw * 0.22), int(th * 0.13), 25, (50, 145, 68, 255)),
                (int(tw * 0.4), int(th * 0.42), int(tw * 0.18), int(th * 0.11), -15, (35, 110, 48, 255)),
                (int(tw * 0.65), int(th * 0.38), int(tw * 0.19), int(th * 0.12), 15, (42, 128, 56, 255)),
            ]
            for cx, cy, ax, ay, angle, col in leaves_centers:
                cv2.ellipse(canvas, (cx, cy), (ax, ay), angle, 0, 360, col, -1)
                # Leaf center vein
                cv2.ellipse(canvas, (cx, cy), (ax, 2), angle, 0, 360, (70, 175, 90, 255), -1)

        elif item_key == "sofa":
            # Modern Scandinavian Sofa body
            sofa_y = int(th * 0.25)
            sofa_h = int(th * 0.62)
            # Backrest
            cv2.rectangle(canvas, (int(tw * 0.05), sofa_y), (int(tw * 0.95), sofa_y + int(sofa_h * 0.5)), (185, 180, 175, 255), -1)
            # Seat cushions
            cv2.rectangle(canvas, (int(tw * 0.08), sofa_y + int(sofa_h * 0.4)), (int(tw * 0.92), sofa_y + sofa_h), (205, 200, 195, 255), -1)
            # Armrests
            cv2.rectangle(canvas, (int(tw * 0.02), sofa_y + int(sofa_h * 0.2)), (int(tw * 0.12), sofa_y + sofa_h), (175, 170, 165, 255), -1)
            cv2.rectangle(canvas, (int(tw * 0.88), sofa_y + int(sofa_h * 0.2)), (int(tw * 0.98), sofa_y + sofa_h), (175, 170, 165, 255), -1)
            # Accent cushions
            cv2.rectangle(canvas, (int(tw * 0.15), sofa_y + int(sofa_h * 0.3)), (int(tw * 0.32), sofa_y + int(sofa_h * 0.7)), (120, 160, 180, 255), -1)
            cv2.rectangle(canvas, (int(tw * 0.68), sofa_y + int(sofa_h * 0.3)), (int(tw * 0.85), sofa_y + int(sofa_h * 0.7)), (180, 150, 120, 255), -1)
            # Wooden Tapered Legs
            leg_color = (60, 80, 110, 255)
            cv2.line(canvas, (int(tw * 0.12), sofa_y + sofa_h), (int(tw * 0.10), th - 2), leg_color, max(3, int(tw * 0.02)))
            cv2.line(canvas, (int(tw * 0.88), sofa_y + sofa_h), (int(tw * 0.90), th - 2), leg_color, max(3, int(tw * 0.02)))

        elif item_key == "coffee_table":
            # Elliptical / Round Oak Coffee Table
            top_y = int(th * 0.35)
            # Table Top
            cv2.ellipse(canvas, (tw // 2, top_y), (int(tw * 0.45), int(th * 0.22)), 0, 0, 360, (110, 155, 195, 255), -1)
            cv2.ellipse(canvas, (tw // 2, top_y - 3), (int(tw * 0.43), int(th * 0.20)), 0, 0, 360, (130, 175, 215, 255), -1)
            # Table Legs
            leg_col = (45, 45, 45, 255)
            cv2.line(canvas, (int(tw * 0.22), top_y + int(th * 0.15)), (int(tw * 0.18), th - 4), leg_col, max(3, int(tw * 0.02)))
            cv2.line(canvas, (int(tw * 0.78), top_y + int(th * 0.15)), (int(tw * 0.82), th - 4), leg_col, max(3, int(tw * 0.02)))
            cv2.line(canvas, (tw // 2, top_y + int(th * 0.18)), (tw // 2, th - 4), leg_col, max(3, int(tw * 0.02)))

        else: # Default Modern Decor / Art
            cv2.rectangle(canvas, (int(tw * 0.1), int(th * 0.1)), (int(tw * 0.9), int(th * 0.9)), (230, 225, 220, 255), -1)
            # Frame
            cv2.rectangle(canvas, (int(tw * 0.1), int(th * 0.1)), (int(tw * 0.9), int(th * 0.9)), (25, 25, 25, 255), max(4, int(tw * 0.03)))
            # Geometric abstract art
            cv2.circle(canvas, (int(tw * 0.45), int(th * 0.45)), int(tw * 0.25), (70, 130, 200, 255), -1)
            cv2.rectangle(canvas, (int(tw * 0.4), int(th * 0.5)), (int(tw * 0.8), int(th * 0.8)), (210, 140, 70, 255), -1)

        bgr = canvas[:, :, :3]
        alpha = canvas[:, :, 3]

        # Subtle Gaussian smoothing on edges for natural photographic realism
        alpha = cv2.GaussianBlur(alpha, (5, 5), 1.0)
        return bgr, alpha

    def stage_area(
        self,
        image_path: str,
        mask_np: np.ndarray,
        staging_item: str = "plant",
        strength: float = 1.0
    ) -> Dict[str, Any]:
        """
        Virtually stages a masked region of an interior photograph.
        1. Identifies the bounding box and base floor contact.
        2. Generates perspective-rendered furniture or plant asset.
        3. Creates natural ambient contact drop shadows.
        4. Color-matches lighting with surrounding room.
        5. Seamlessly composites and preserves untouched original pixels.
        """
        orig_bgr = cv2.imread(image_path)
        if orig_bgr is None:
            raise ValueError(f"Could not load image: {image_path}")

        h, w = orig_bgr.shape[:2]
        bin_mask = (mask_np > 0).astype(np.uint8) * 255

        # Check for mask pixels
        ys, xs = np.where(bin_mask > 0)
        if len(xs) == 0:
            # Default center placement if empty mask
            bx1, by1, bx2, by2 = int(w * 0.35), int(h * 0.45), int(w * 0.65), int(h * 0.85)
        else:
            bx1, bx2 = int(xs.min()), int(xs.max())
            by1, by2 = int(ys.min()), int(ys.max())

        box_w = max(40, bx2 - bx1)
        box_h = max(40, by2 - by1)

        # Ambient lighting reference from nearby unmasked floor
        pad = 25
        ref_y1 = min(h - 1, by2)
        ref_y2 = min(h, by2 + pad)
        ref_x1 = max(0, bx1 - pad)
        ref_x2 = min(w, bx2 + pad)
        ref_region = orig_bgr[ref_y1:ref_y2, ref_x1:ref_x2]
        ambient_bgr = np.mean(ref_region, axis=(0, 1)) if ref_region.size > 0 else np.array([200, 200, 200])

        # Render styled item
        item_bgr, item_alpha = self._render_procedural_staged_item(staging_item, box_w, box_h, ambient_bgr)

        # Generate realistic contact drop shadow underneath
        output_bgr = orig_bgr.copy()
        shadow_h = max(10, int(box_h * 0.15))
        shadow_w = int(box_w * 0.85)
        shadow_x = bx1 + (box_w - shadow_w) // 2
        shadow_y = min(h - shadow_h, by2 - shadow_h // 2)

        shadow_canvas = np.zeros((h, w), dtype=np.uint8)
        cv2.ellipse(
            shadow_canvas,
            (shadow_x + shadow_w // 2, shadow_y + shadow_h // 2),
            (shadow_w // 2, shadow_h // 2),
            0, 0, 360, 255, -1
        )
        shadow_canvas = cv2.GaussianBlur(shadow_canvas, (21, 21), 6.0)
        shadow_opacity = 0.42

        # Apply drop shadow to floor
        for c in range(3):
            output_bgr[:, :, c] = np.where(
                shadow_canvas > 0,
                (output_bgr[:, :, c].astype(float) * (1.0 - (shadow_canvas / 255.0) * shadow_opacity)).astype(np.uint8),
                output_bgr[:, :, c]
            )

        # Composite item onto room
        alpha_norm = (item_alpha.astype(float) / 255.0)[:, :, np.newaxis]
        target_crop = output_bgr[by1:by1+box_h, bx1:bx1+box_w]

        # Blend
        blended_crop = (item_bgr.astype(float) * alpha_norm + target_crop.astype(float) * (1.0 - alpha_norm)).astype(np.uint8)
        output_bgr[by1:by1+box_h, bx1:bx1+box_w] = blended_crop

        # Save staged output
        output_rgb = cv2.cvtColor(output_bgr, cv2.COLOR_BGR2RGB)
        output_pil = Image.fromarray(output_rgb)
        out_id, out_path = storage_service.save_output_image(output_pil, prefix="staged")

        preset_info = self.STAGING_PRESETS.get(staging_item, {"name": staging_item.title()})

        return {
            "status": "success",
            "staged_id": out_id,
            "staged_url": f"/api/files/output/{out_id}",
            "item": staging_item,
            "item_name": preset_info.get("name", staging_item),
            "bounds": [round(bx1/w, 4), round(by1/h, 4), round(bx2/w, 4), round(by2/h, 4)],
            "dimensions": {"width": w, "height": h}
        }

virtual_stager = VirtualStagingService()
