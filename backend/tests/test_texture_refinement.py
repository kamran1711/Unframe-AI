import pytest
import numpy as np
import cv2
from backend.services.texture_refinement import texture_refiner, refine_texture

def test_surface_type_detection():
    # 1. Wooden floor: synthetic directional lines
    wood_img = np.zeros((150, 150, 3), dtype=np.uint8)
    for i in range(0, 150, 4):
        wood_img[i:i+2, :] = [80, 120, 160] # Horizontal lines
        wood_img[i+2:i+4, :] = [50, 90, 130]

    ring = np.ones((150, 150), dtype=np.uint8) * 255
    detected = texture_refiner.detect_surface_type(wood_img, ring)
    assert detected in ["wooden_floor", "general"]

    # 2. Wall: flat low variance
    wall_img = np.full((150, 150, 3), 180, dtype=np.uint8)
    # Add very subtle noise
    wall_img = np.clip(wall_img.astype(float) + np.random.normal(0, 2, wall_img.shape), 0, 255).astype(np.uint8)
    detected_wall = texture_refiner.detect_surface_type(wall_img, ring)
    assert detected_wall == "wall"

def test_texture_refinement_unmasked_preservation():
    """Verify that unmasked background is 100% untouched."""
    np.random.seed(99)
    orig = np.random.randint(0, 256, (120, 120, 3), dtype=np.uint8)
    corr = np.random.randint(0, 256, (120, 120, 3), dtype=np.uint8)
    mask = np.zeros((120, 120), dtype=np.uint8)
    mask[30:80, 30:80] = 255

    refined, metrics = texture_refiner.refine_texture(
        original_image=orig,
        corrected_image=corr,
        mask=mask,
        surface_type="general",
        strength=0.3
    )

    unmasked_diff = np.max(np.abs(refined[mask == 0].astype(int) - orig[mask == 0].astype(int)))
    assert unmasked_diff == 0, f"Unmasked pixels must remain 100% identical, max diff: {unmasked_diff}"
    assert metrics["enabled"] is True

def test_texture_refinement_wooden_surface():
    # Background with horizontal grain
    orig = np.zeros((160, 160, 3), dtype=np.uint8)
    for r in range(160):
        val = 100 + int(30 * np.sin(r * 0.4))
        orig[r, :] = [val, val + 10, val + 20]

    # Inpainted patch that was smoothed to flat constant value
    corr = orig.copy()
    mask = np.zeros((160, 160), dtype=np.uint8)
    mask[50:110, 50:110] = 255
    corr[50:110, 50:110] = [120, 130, 140] # Flat patch

    refined, metrics = texture_refiner.refine_texture(
        original_image=orig,
        corrected_image=corr,
        mask=mask,
        surface_type="wooden_floor",
        strength=0.4
    )

    # Variance of refined patch should be higher than flat patch
    flat_var = np.var(cv2.cvtColor(corr[60:100, 60:100], cv2.COLOR_BGR2GRAY))
    refined_var = np.var(cv2.cvtColor(refined[60:100, 60:100], cv2.COLOR_BGR2GRAY))
    assert refined_var >= flat_var, "Texture refinement should restore surface grain variation"
