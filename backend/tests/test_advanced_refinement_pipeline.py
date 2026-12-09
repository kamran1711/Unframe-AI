import pytest
import os
import cv2
import numpy as np
from pathlib import Path
from backend.services.inpaint import inpainter
from backend.services.storage import storage_service

def test_full_pipeline_with_wooden_floor(tmp_path):
    # 1. Synthesize a room photo with wooden floor planks
    h, w = 300, 300
    img = np.zeros((h, w, 3), dtype=np.uint8)
    for y in range(h):
        # Horizontal wood grain
        val = int(120 + 35 * np.sin(y * 0.35))
        img[y, :] = [val, val + 15, val + 35]

    # Clutter box in the center
    img[100:200, 100:200] = [30, 80, 160] # brown-orange cardboard box

    test_img_path = str(tmp_path / "test_wood_room.png")
    cv2.imwrite(test_img_path, img)

    # Mask for the box
    mask = np.zeros((h, w), dtype=np.uint8)
    mask[100:200, 100:200] = 255

    # Run complete 3-stage pipeline
    result = inpainter.inpaint_pipeline(
        image_path=test_img_path,
        mask=mask,
        dilation_pixels=3,
        color_correction=True,
        color_correction_strength=0.35,
        texture_refinement=True,
        texture_refinement_strength=0.3,
        surface_type="wooden_floor"
    )

    assert result["final_image"] is not None
    assert result["lama_image"] is not None
    assert result["color_corrected_image"] is not None
    assert result["texture_refined_image"] is not None
    assert result["metrics"]["color_correction"]["enabled"] is True
    assert result["metrics"]["texture_refinement"]["enabled"] is True
    assert result["metrics"]["detected_surface"] == "wooden_floor"

    # Strict check: Unmasked area (outside refined mask) must be 100% preserved
    final_np = cv2.cvtColor(np.array(result["final_image"]), cv2.COLOR_RGB2BGR)
    active_mask = result["mask_image"]
    unmasked_diff = np.max(np.abs(final_np[active_mask == 0].astype(int) - img[active_mask == 0].astype(int)))
    assert unmasked_diff == 0, "Unmasked pixels must be 100% identical to original"

def test_full_pipeline_with_tiled_floor(tmp_path):
    h, w = 240, 240
    img = np.full((h, w, 3), 200, dtype=np.uint8)
    # Grid lines every 40px (grout lines)
    for i in range(0, 240, 40):
        img[i:i+2, :] = 80
        img[:, i:i+2] = 80

    # Place a clutter object over a tile intersection
    img[70:130, 70:130] = [40, 150, 40]

    test_img_path = str(tmp_path / "test_tile_room.png")
    cv2.imwrite(test_img_path, img)

    mask = np.zeros((h, w), dtype=np.uint8)
    mask[70:130, 70:130] = 255

    result = inpainter.inpaint_pipeline(
        image_path=test_img_path,
        mask=mask,
        surface_type="tiles"
    )

    assert result["metrics"]["detected_surface"] == "tiles"
    final_np = cv2.cvtColor(np.array(result["final_image"]), cv2.COLOR_RGB2BGR)
    active_mask = result["mask_image"]
    assert np.max(np.abs(final_np[active_mask == 0].astype(int) - img[active_mask == 0].astype(int))) == 0

def test_full_pipeline_with_painted_wall(tmp_path):
    h, w = 200, 200
    # Soft cream wall with subtle sensor noise
    np.random.seed(12)
    img = np.full((h, w, 3), [190, 205, 215], dtype=np.uint8)
    img = np.clip(img.astype(float) + np.random.normal(0, 3, img.shape), 0, 255).astype(np.uint8)

    # Black cables / trash
    img[80:120, 80:120] = [20, 20, 20]

    test_img_path = str(tmp_path / "test_wall_room.png")
    cv2.imwrite(test_img_path, img)

    mask = np.zeros((h, w), dtype=np.uint8)
    mask[80:120, 80:120] = 255

    result = inpainter.inpaint_pipeline(
        image_path=test_img_path,
        mask=mask,
        surface_type="wall"
    )

    assert result["metrics"]["detected_surface"] == "wall"
    final_np = cv2.cvtColor(np.array(result["final_image"]), cv2.COLOR_RGB2BGR)
    active_mask = result["mask_image"]
    assert np.max(np.abs(final_np[active_mask == 0].astype(int) - img[active_mask == 0].astype(int))) == 0
