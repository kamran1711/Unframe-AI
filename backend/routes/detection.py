import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from typing import Optional, Dict, Any
from backend.services.storage import storage_service
from backend.services.detector import detector
from backend.services.auth import get_current_user
from backend.schemas.detection import DetectionResponse, BoundingBox
from backend.database.connection import db_manager
from backend.database.models import ProjectRecord

router = APIRouter(tags=["Detection"])
logger = logging.getLogger(__name__)

@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """Uploads a room photograph, validates, and stores it."""
    valid_exts = [".jpg", ".jpeg", ".png", ".webp"]
    import os
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in valid_exts:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Supported formats: JPG, JPEG, PNG, WEBP."
        )

    contents = await file.read()
    if len(contents) > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 20MB limit.")

    try:
        image_id, filepath, width, height = storage_service.save_upload(contents, file.filename)
        
        # Create initial project record
        project = ProjectRecord(
            id=image_id,
            user_id=current_user.get("id") if current_user else None,
            project_name=file.filename,
            original_image_path=filepath,
            image_width=width,
            image_height=height,
            status="uploaded"
        )
        await db_manager.save_project(project)

        return {
            "image_id": image_id,
            "filename": file.filename,
            "width": width,
            "height": height,
            "image_url": f"/api/files/upload/{image_id}"
        }
    except Exception as e:
        logger.error("Failed to process upload: %s", e)
        raise HTTPException(status_code=500, detail=f"Image upload failed: {str(e)}")

@router.post("/detect", response_model=DetectionResponse)
async def detect_clutter(
    image_id: str = Form(...),
    custom_prompt: Optional[str] = Form(None),
    box_threshold: Optional[float] = Form(0.35),
    text_threshold: Optional[float] = Form(0.25),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """Detects clutter in an uploaded photograph using Grounding DINO."""
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        raise HTTPException(status_code=404, detail="Image not found.")

    from PIL import Image
    with Image.open(image_path) as img:
        w, h = img.size

    detections = detector.detect(
        image_path=str(image_path),
        custom_prompt=custom_prompt,
        box_threshold=box_threshold,
        text_threshold=text_threshold
    )

    # Update project record
    project = await db_manager.get_project(image_id)
    if project:
        project.detected_objects = [d.model_dump() for d in detections]
        project.status = "detected"
        await db_manager.save_project(project)

    return DetectionResponse(
        image_id=image_id,
        image_width=w,
        image_height=h,
        detections=detections,
        model_name=detector.model_name,
        mode=detector.mode
    )
