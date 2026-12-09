import json
import logging
from fastapi import APIRouter, HTTPException, Form, Depends
from typing import List, Optional, Dict, Any
from backend.services.storage import storage_service
from backend.services.segmenter import segmenter
from backend.services.image_processing import image_processor
from backend.services.auth import get_current_user
from backend.schemas.processing import MaskResponse
import cv2

router = APIRouter(tags=["Segmentation"])
logger = logging.getLogger(__name__)

@router.post("/segment")
async def generate_segmentation_masks(
    image_id: str = Form(...),
    boxes_json: str = Form(...),  # JSON array of boxes [[x1, y1, x2, y2], ...]
    dilation_pixels: Optional[int] = Form(5),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Takes selected clutter bounding boxes and computes pixel-accurate binary masks
    using SAM 2 (with geometric smoothing & GrabCut fallback).
    """
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        raise HTTPException(status_code=404, detail="Image not found.")

    try:
        boxes = json.loads(boxes_json)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid boxes_json format.")

    if not boxes:
        raise HTTPException(status_code=400, detail="No boxes provided.")

    # Generate combined mask
    mask_np = segmenter.segment_boxes(str(image_path), boxes, dilation_pixels=dilation_pixels)

    # Encode mask to PNG bytes
    _, encoded = cv2.imencode(".png", mask_np)
    mask_id, mask_path = storage_service.save_mask(encoded.tobytes())

    return {
        "image_id": image_id,
        "mask_id": mask_id,
        "mask_url": f"/api/files/output/{mask_id}",
        "items_count": len(boxes)
    }

@router.post("/segment-point")
async def segment_single_point(
    image_id: str = Form(...),
    point_x: float = Form(...),
    point_y: float = Form(...),
    dilation_pixels: Optional[int] = Form(3),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Interactive Click-to-Select (SAM 2 point segmentation):
    Takes image_id and a single click coordinate (point_x, point_y normalized 0.0 to 1.0).
    Returns pixel-accurate binary mask for the clicked object.
    """
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        raise HTTPException(status_code=404, detail="Image not found.")

    mask_np, bounds = segmenter.segment_point(
        image_path=str(image_path),
        point=(point_x, point_y),
        point_label=1,
        dilation_pixels=dilation_pixels
    )

    _, encoded = cv2.imencode(".png", mask_np)
    mask_id, mask_path = storage_service.save_mask(encoded.tobytes())

    return {
        "image_id": image_id,
        "mask_id": mask_id,
        "mask_url": f"/api/files/output/{mask_id}",
        "bounds": bounds,
        "click": {"x": point_x, "y": point_y}
    }
