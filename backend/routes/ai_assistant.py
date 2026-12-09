import json
import logging
import cv2
import numpy as np
from pathlib import Path
from typing import Optional, Dict, Any
from fastapi import APIRouter, HTTPException, Form, UploadFile, File, Depends
from backend.services.storage import storage_service
from backend.services.vision_assistant import vision_assistant
from backend.services.virtual_staging import virtual_stager
from backend.services.auth import get_current_user
from backend.database.connection import db_manager

router = APIRouter(prefix="/ai", tags=["AI Assistant & Staging"])
logger = logging.getLogger(__name__)

@router.post("/chat")
async def chat_with_vision(
    image_id: str = Form(...),
    message: str = Form(...),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Conversational Vision AI:
    Processes natural-language queries (e.g. 'remove the trash', 'what should I declutter?').
    """
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        out_cand = storage_service.get_output_path(image_id)
        if out_cand and out_cand.exists():
            image_path = out_cand
        else:
            raise HTTPException(status_code=404, detail="Image not found.")

    project = await db_manager.get_project(image_id)
    detected_objects = project.detected_objects if project else None

    result = vision_assistant.chat_with_image(
        image_path=str(image_path),
        user_prompt=message,
        detected_objects=detected_objects
    )
    return result

@router.post("/generate-listing")
async def generate_listing_copy(
    image_id: str = Form(...),
    platform: Optional[str] = Form("Amazon"),
    scene_prompt: Optional[str] = Form(""),
    feature_text: Optional[str] = Form(""),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    AI Listing Copy & Description Generator:
    Generates SEO title, bullets, and description for Amazon, Shopify, Airbnb, or MLS.
    """
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        out_cand = storage_service.get_output_path(image_id)
        if out_cand and out_cand.exists():
            image_path = out_cand
        else:
            raise HTTPException(status_code=404, detail="Image not found.")

    project = await db_manager.get_project(image_id)
    detected_objects = project.detected_objects if project else None

    result = vision_assistant.generate_listing(
        image_path=str(image_path),
        platform=platform or "Amazon",
        scene_prompt=scene_prompt or "",
        feature_text=feature_text or "",
        detected_objects=detected_objects
    )
    return result

@router.post("/virtual-stage")
async def virtual_stage_area(
    image_id: str = Form(...),
    staging_item: str = Form("plant"),
    mask_file: Optional[UploadFile] = File(None),
    mask_id: Optional[str] = Form(None),
    bounds_json: Optional[str] = Form(None),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Generative Virtual Staging:
    Places realistic curated furniture/plants/decor into selected or masked area.
    """
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        out_cand = storage_service.get_output_path(image_id)
        if out_cand and out_cand.exists():
            image_path = out_cand
        else:
            raise HTTPException(status_code=404, detail="Image not found.")

    img = cv2.imread(str(image_path))
    h, w = img.shape[:2]

    # Resolve mask
    mask_np = np.zeros((h, w), dtype=np.uint8)
    if mask_file:
        content = await mask_file.read()
        mask_np = cv2.imdecode(np.frombuffer(content, np.uint8), cv2.IMREAD_GRAYSCALE)
    elif mask_id:
        mp = storage_service.get_output_path(mask_id)
        if mp and mp.exists():
            mask_np = cv2.imread(str(mp), cv2.IMREAD_GRAYSCALE)
    elif bounds_json:
        try:
            b = json.loads(bounds_json)
            x1, y1, x2, y2 = b
            if x1 <= 1.0 and y1 <= 1.0:
                px1, py1, px2, py2 = int(x1*w), int(y1*h), int(x2*w), int(y2*h)
            else:
                px1, py1, px2, py2 = int(x1), int(y1), int(x2), int(y2)
            mask_np[py1:py2, px1:px2] = 255
        except Exception:
            pass

    # If mask is still empty, default to center-bottom of room
    if np.sum(mask_np > 0) == 0:
        mask_np[int(h*0.45):int(h*0.85), int(w*0.35):int(w*0.65)] = 255

    res = virtual_stager.stage_area(
        image_path=str(image_path),
        mask_np=mask_np,
        staging_item=staging_item
    )
    return res
