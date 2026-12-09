import pytest
import numpy as np
import cv2
from backend.services.color_correction import color_corrector, color_correct_inpainted_region

def test_color_correction_basic():
    # Create background: warm beige floor (BGR ~ [120, 150, 180])
    orig = np.full((200, 200, 3), [120, 150, 180], dtype=np.uint8)
    # Inpainted patch with color mismatch: cooler and brighter (BGR ~ [160, 140, 130])
    inp = orig.copy()
    mask = np.zeros((200, 200), dtype=np.uint8)
    mask[50:150, 50:150] = 255
    inp[50:150, 50:150] = [160, 140, 130]

    corrected, metrics = color_corrector.color_correct_inpainted_region(
        original_image=orig,
        inpainted_image=inp,
        mask=mask,
        strength=0.5
    )

    assert corrected.shape == orig.shape
    assert metrics["enabled"] is True
    assert metrics["components_processed"] == 1
    # Check that corrected center moved closer to original background in color
    orig_center_mean = np.mean(orig[70:130, 70:130], axis=(0, 1))
    inp_center_mean = np.mean(inp[70:130, 70:130], axis=(0, 1))
    corr_center_mean = np.mean(corrected[70:130, 70:130], axis=(0, 1))

    dist_before = np.linalg.norm(inp_center_mean - orig_center_mean)
    dist_after = np.linalg.norm(corr_center_mean - orig_center_mean)
    assert dist_after < dist_before, "Color correction should bring patch closer to background color"

def test_unmasked_pixels_preserved_strict():
    """Verify that unmasked pixels outside the mask are 100% identical to original."""
    np.random.seed(42)
    orig = np.random.randint(0, 256, (150, 150, 3), dtype=np.uint8)
    inp = np.random.randint(0, 256, (150, 150, 3), dtype=np.uint8)
    mask = np.zeros((150, 150), dtype=np.uint8)
    mask[40:100, 40:100] = 255

    corrected, _ = color_corrector.color_correct_inpainted_region(
        original_image=orig,
        inpainted_image=inp,
        mask=mask,
        strength=0.7
    )

    # Outside mask must be bit-for-bit identical to original
    unmasked_diff = np.max(np.abs(corrected[mask == 0].astype(int) - orig[mask == 0].astype(int)))
    assert unmasked_diff == 0, f"Unmasked pixels must not be altered, found max diff: {unmasked_diff}"

def test_strength_zero_and_one():
    orig = np.full((100, 100, 3), 100, dtype=np.uint8)
    inp = np.full((100, 100, 3), 200, dtype=np.uint8)
    mask = np.zeros((100, 100), dtype=np.uint8)
    mask[25:75, 25:75] = 255

    # Strength 0: no correction applied
    corr_0, metrics_0 = color_corrector.color_correct_inpainted_region(orig, inp, mask, strength=0.0)
    assert metrics_0["enabled"] is False
    assert np.all(corr_0[mask > 0] == inp[mask > 0])

    # Strength 0.8: strong correction
    corr_8, metrics_8 = color_corrector.color_correct_inpainted_region(orig, inp, mask, strength=0.8)
    assert metrics_8["enabled"] is True
    assert np.mean(corr_8[mask > 0]) < np.mean(inp[mask > 0])

def test_multi_component_mask():
    orig = np.full((200, 200, 3), [100, 120, 140], dtype=np.uint8)
    inp = np.full((200, 200, 3), [180, 180, 180], dtype=np.uint8)
    mask = np.zeros((200, 200), dtype=np.uint8)
    # Two disconnected boxes
    mask[20:60, 20:60] = 255
    mask[120:170, 120:170] = 255

    corrected, metrics = color_corrector.color_correct_inpainted_region(orig, inp, mask, strength=0.4)
    assert metrics["components_processed"] == 2
