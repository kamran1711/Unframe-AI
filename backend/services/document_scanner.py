import cv2
import numpy as np
from PIL import Image
import io
from typing import Tuple, Optional, Dict, Any, List

def order_points(pts: np.ndarray) -> np.ndarray:
    """
    Orders 4 coordinates: top-left, top-right, bottom-right, bottom-left.
    """
    rect = np.zeros((4, 2), dtype="float32")
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)]
    rect[2] = pts[np.argmax(s)]

    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)]
    rect[3] = pts[np.argmax(diff)]
    return rect

def detect_document_contour(image: np.ndarray) -> Optional[np.ndarray]:
    """
    Finds the 4 corners of the document in the photograph.
    """
    h, w = image.shape[:2]
    ratio = h / 500.0
    orig_h, orig_w = h, w
    resized = cv2.resize(image, (int(w / ratio), 500))

    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edged = cv2.Canny(blurred, 50, 200)

    # Dilate slightly to connect broken lines
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
    edged = cv2.dilate(edged, kernel, iterations=1)

    contours, _ = cv2.findContours(edged, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:5]

    for c in contours:
        peri = cv2.arcLength(c, True)
        approx = cv2.approxPolyDP(c, 0.02 * peri, True)
        if len(approx) == 4 and cv2.contourArea(c) > (resized.shape[0] * resized.shape[1] * 0.15):
            # Scale points back to original image size
            return approx.reshape(4, 2) * ratio

    return None

def four_point_transform(image: np.ndarray, pts: np.ndarray) -> np.ndarray:
    """
    Applies perspective transformation to un-warp the document into a flat rectangle.
    """
    rect = order_points(pts)
    (tl, tr, br, bl) = rect

    width_a = np.sqrt(((br[0] - bl[0]) ** 2) + ((br[1] - bl[1]) ** 2))
    width_b = np.sqrt(((tr[0] - tl[0]) ** 2) + ((tr[1] - tl[1]) ** 2))
    max_width = max(int(width_a), int(width_b))

    height_a = np.sqrt(((tr[0] - br[0]) ** 2) + ((tr[1] - br[1]) ** 2))
    height_b = np.sqrt(((tl[0] - bl[0]) ** 2) + ((tl[1] - bl[1]) ** 2))
    max_height = max(int(height_a), int(height_b))

    dst = np.array([
        [0, 0],
        [max_width - 1, 0],
        [max_width - 1, max_height - 1],
        [0, max_height - 1]
    ], dtype="float32")

    M = cv2.getPerspectiveTransform(rect, dst)
    warped = cv2.warpPerspective(image, M, (max_width, max_height))
    return warped

def enhance_scan(image: np.ndarray, mode: str = "color") -> np.ndarray:
    """
    Removes shadows, flattens illumination, and enhances document readability.
    Modes:
      - 'color': CLAHE + shadow normalization + subtle unsharp mask
      - 'bw': Adaptive thresholding for clean black & white scans
    """
    if mode == "bw":
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        # Background illumination estimation via morphological dilation
        dilated = cv2.dilate(gray, np.ones((7, 7), np.uint8))
        bg = cv2.medianBlur(dilated, 21)
        diff = 255 - cv2.absdiff(gray, bg)
        norm = cv2.normalize(diff, None, alpha=0, beta=255, norm_type=cv2.NORM_MINMAX, dtype=cv2.CV_8UC1)
        # Clean thresholding
        thresh = cv2.adaptiveThreshold(norm, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 21, 8)
        return cv2.cvtColor(thresh, cv2.COLOR_GRAY2BGR)

    # Mode: 'color'
    # Convert to LAB to normalize lighting in L channel
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)

    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    cl = clahe.apply(l)

    # Recombine LAB and convert back
    enhanced_lab = cv2.merge((cl, a, b))
    enhanced_bgr = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2BGR)

    # Subtle unsharp masking for text sharpness
    gaussian = cv2.GaussianBlur(enhanced_bgr, (0, 0), 2.0)
    unsharp = cv2.addWeighted(enhanced_bgr, 1.25, gaussian, -0.25, 0)
    return unsharp

def process_document_scan(
    image: np.ndarray,
    mode: str = "color",
    auto_perspective: bool = True
) -> Tuple[np.ndarray, Dict[str, Any]]:
    """
    Full pipeline: detects corners, unwarps perspective, and enhances scan.
    """
    pts = None
    has_perspective_correction = False

    if auto_perspective:
        pts = detect_document_contour(image)
        if pts is not None:
            image = four_point_transform(image, pts)
            has_perspective_correction = True

    enhanced = enhance_scan(image, mode=mode)
    meta = {
        "perspective_corrected": has_perspective_correction,
        "corners": pts.tolist() if pts is not None else None,
        "mode": mode,
        "output_width": int(enhanced.shape[1]),
        "output_height": int(enhanced.shape[0])
    }
    return enhanced, meta

def export_images_to_pdf(images: List[np.ndarray]) -> io.BytesIO:
    """
    Exports a list of BGR numpy images into a multi-page PDF buffer.
    """
    pil_images = []
    for img in images:
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        pil_images.append(Image.fromarray(rgb))

    buffer = io.BytesIO()
    if pil_images:
        pil_images[0].save(buffer, format="PDF", save_all=True, append_images=pil_images[1:])
    buffer.seek(0)
    return buffer
