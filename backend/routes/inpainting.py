import time
import logging
import cv2
import json
import numpy as np
from pathlib import Path
from PIL import Image
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from typing import Optional, Dict, Any
from backend.services.storage import storage_service
from backend.services.inpaint import inpainter
from backend.services.image_processing import image_processor
from backend.services.auth import get_current_user, enforce_and_deduct_credit
from backend.database.connection import db_manager
from backend.database.models import ProjectRecord

router = APIRouter(tags=["Inpainting"])
logger = logging.getLogger(__name__)

@router.post("/remove-clutter")
async def remove_clutter_manual_mask(
    image_id: str = Form(...),
    mask_file: Optional[UploadFile] = File(None),
    mask_id: Optional[str] = Form(None),
    dilation_pixels: Optional[int] = Form(3),
    color_correction: Optional[bool] = Form(True),
    color_correction_strength: Optional[float] = Form(0.3),
    texture_refinement: Optional[bool] = Form(True),
    texture_refinement_strength: Optional[float] = Form(0.25),
    surface_type: Optional[str] = Form("auto"),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Core inpainting endpoint: accepts original image and user-drawn or system-generated mask.
    Reconstructs the image with 3-stage post-processing: LaMa + Color Correction + Texture Refinement.
    """
    await enforce_and_deduct_credit(current_user, cost=1)
    start_time = time.time()
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        raise HTTPException(status_code=404, detail="Original image not found.")

    cv_img = cv2.imread(str(image_path))
    h, w = cv_img.shape[:2]

    # Resolve mask
    if mask_file is not None:
        mask_bytes = await mask_file.read()
        nparr = np.frombuffer(mask_bytes, np.uint8)
        mask_np = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
    elif mask_id:
        mask_path = storage_service.get_output_path(mask_id)
        if not mask_path or not mask_path.exists():
            raise HTTPException(status_code=404, detail="Mask not found.")
        mask_np = cv2.imread(str(mask_path), cv2.IMREAD_GRAYSCALE)
    else:
        raise HTTPException(status_code=400, detail="Either mask_file or mask_id must be provided.")

    if mask_np is None:
        raise HTTPException(status_code=400, detail="Could not decode mask.")

    if (mask_np.shape[1], mask_np.shape[0]) != (w, h):
        mask_np = cv2.resize(mask_np, (w, h), interpolation=cv2.INTER_NEAREST)

    # Execute 3-Stage Inpainting Pipeline
    pipeline_res = inpainter.inpaint_pipeline(
        image_path=str(image_path),
        mask=mask_np,
        dilation_pixels=dilation_pixels,
        color_correction=color_correction,
        color_correction_strength=color_correction_strength,
        texture_refinement=texture_refinement,
        texture_refinement_strength=texture_refinement_strength,
        surface_type=surface_type
    )

    final_pil = pipeline_res["final_image"]
    output_id, output_path = storage_service.save_output_image(final_pil, prefix="cleaned")

    # Save mask
    _, mask_encoded = cv2.imencode(".png", pipeline_res["mask_image"])
    saved_mask_id, saved_mask_path = storage_service.save_mask(mask_encoded.tobytes())

    # Save intermediate stage images for quality inspection
    lama_id, lama_path = storage_service.save_stage_image(pipeline_res["lama_image"], image_id, "lama_output")
    cc_id, cc_path = storage_service.save_stage_image(pipeline_res["color_corrected_image"], image_id, "color_corrected")
    tr_id, tr_path = storage_service.save_stage_image(pipeline_res["texture_refined_image"], image_id, "texture_refined")

    intermediate_urls = {
        "lama_url": f"/api/files/output/{lama_id}",
        "color_corrected_url": f"/api/files/output/{cc_id}",
        "texture_refined_url": f"/api/files/output/{tr_id}"
    }

    elapsed = round(time.time() - start_time, 2)

    # Update project record
    project = await db_manager.get_project(image_id)
    if not project:
        project = ProjectRecord(
            id=image_id,
            user_id=current_user.get("id") if current_user else None,
            project_name=f"Project {image_id[:8]}",
            original_image_path=str(image_path),
            image_width=w,
            image_height=h
        )
    project.output_image_path = output_path
    project.mask_image_path = saved_mask_path
    project.status = "completed"
    project.processing_details = {
        "model": inpainter.model_name,
        "mode": inpainter.mode,
        "processing_time_seconds": elapsed,
        "dilation_pixels": dilation_pixels,
        "intermediate_paths": {
            "lama": lama_path,
            "color_corrected": cc_path,
            "texture_refined": tr_path
        },
        "intermediate_urls": intermediate_urls,
        "quality_metrics": pipeline_res["metrics"]
    }
    await db_manager.save_project(project)

    return {
        "project_id": image_id,
        "status": "completed",
        "original_image_url": f"/api/files/upload/{image_id}",
        "output_image_url": f"/api/files/output/{output_id}",
        "mask_image_url": f"/api/files/output/{saved_mask_id}",
        "intermediate_urls": intermediate_urls,
        "quality_metrics": pipeline_res["metrics"],
        "processing_time_seconds": elapsed,
        "model_info": {
            "model_name": inpainter.model_name,
            "mode": inpainter.mode
        }
    }

@router.post("/process")
async def complete_process(
    image_id: str = Form(...),
    selected_boxes_json: str = Form(...),
    dilation_pixels: Optional[int] = Form(3),
    color_correction: Optional[bool] = Form(True),
    color_correction_strength: Optional[float] = Form(0.3),
    texture_refinement: Optional[bool] = Form(True),
    texture_refinement_strength: Optional[float] = Form(0.25),
    surface_type: Optional[str] = Form("auto"),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Integrated multi-stage clutter removal pipeline:
    1. Loads selected bounding boxes
    2. Runs SAM 2 / GrabCut segmentation
    3. Refines mask with OpenCV shadow absorption
    4. Runs LaMa inpainting
    5. Runs LAB Color Correction
    6. Runs Surface-Aware Texture Refinement
    7. Saves intermediate outputs & updates project history
    """
    from backend.services.segmenter import segmenter

    await enforce_and_deduct_credit(current_user, cost=1)
    start_time = time.time()
    image_path = storage_service.get_upload_path(image_id)
    if not image_path or not image_path.exists():
        raise HTTPException(status_code=404, detail="Image not found.")

    try:
        boxes = json.loads(selected_boxes_json)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid selected_boxes_json format.")

    # 1. Segment selected boxes
    mask_np = segmenter.segment_boxes(str(image_path), boxes, dilation_pixels=dilation_pixels)

    # 2. Run Inpaint Pipeline with Color Correction & Texture Refinement
    pipeline_res = inpainter.inpaint_pipeline(
        image_path=str(image_path),
        mask=mask_np,
        dilation_pixels=dilation_pixels,
        color_correction=color_correction,
        color_correction_strength=color_correction_strength,
        texture_refinement=texture_refinement,
        texture_refinement_strength=texture_refinement_strength,
        surface_type=surface_type
    )

    final_pil = pipeline_res["final_image"]
    output_id, output_path = storage_service.save_output_image(final_pil, prefix="cleaned")

    # Save mask
    _, mask_encoded = cv2.imencode(".png", pipeline_res["mask_image"])
    saved_mask_id, saved_mask_path = storage_service.save_mask(mask_encoded.tobytes())

    # Save intermediate stage images
    lama_id, lama_path = storage_service.save_stage_image(pipeline_res["lama_image"], image_id, "lama_output")
    cc_id, cc_path = storage_service.save_stage_image(pipeline_res["color_corrected_image"], image_id, "color_corrected")
    tr_id, tr_path = storage_service.save_stage_image(pipeline_res["texture_refined_image"], image_id, "texture_refined")

    intermediate_urls = {
        "lama_url": f"/api/files/output/{lama_id}",
        "color_corrected_url": f"/api/files/output/{cc_id}",
        "texture_refined_url": f"/api/files/output/{tr_id}"
    }

    elapsed = round(time.time() - start_time, 2)

    # Save metadata
    project = await db_manager.get_project(image_id)
    if project:
        project.output_image_path = output_path
        project.mask_image_path = saved_mask_path
        project.selected_objects = [{"box": b} for b in boxes]
        project.status = "completed"
        project.processing_details = {
            "model": inpainter.model_name,
            "mode": inpainter.mode,
            "processing_time_seconds": elapsed,
            "objects_removed": len(boxes),
            "intermediate_paths": {
                "lama": lama_path,
                "color_corrected": cc_path,
                "texture_refined": tr_path
            },
            "intermediate_urls": intermediate_urls,
            "quality_metrics": pipeline_res["metrics"]
        }
        await db_manager.save_project(project)

    return {
        "project_id": image_id,
        "status": "completed",
        "original_image_url": f"/api/files/upload/{image_id}",
        "output_image_url": f"/api/files/output/{output_id}",
        "mask_image_url": f"/api/files/output/{saved_mask_id}",
        "intermediate_urls": intermediate_urls,
        "quality_metrics": pipeline_res["metrics"],
        "processing_time_seconds": elapsed,
        "model_info": {
            "detector": "Grounding DINO Tiny",
            "segmenter": "SAM 2 Small",
            "inpainter": inpainter.model_name
        }
    }

@router.post("/upscale")
async def upscale_image(
    image_id: str = Form(...),
    scale_factor: Optional[int] = Form(2),
    target_width: Optional[int] = Form(3840),
    enhance_clarity: Optional[bool] = Form(True),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    4K AI Super-Resolution & Clarity Upscaler:
    Upscales the inpaint output (or uploaded photo) up to 4K UHD (3840px)
    using Lanczos4 high-order interpolation and edge-preserving unsharp contrast enhancement.
    """
    # 1. Resolve source image
    source_path = None
    project = await db_manager.get_project(image_id)
    if project and project.output_image_path and Path(project.output_image_path).exists():
        source_path = Path(project.output_image_path)
    elif project and project.original_image_path and Path(project.original_image_path).exists():
        source_path = Path(project.original_image_path)
    else:
        out_cand = storage_service.get_output_path(image_id)
        if out_cand and out_cand.exists():
            source_path = out_cand
        else:
            up_cand = storage_service.get_upload_path(image_id)
            if up_cand and up_cand.exists():
                source_path = up_cand

    if not source_path:
        raise HTTPException(status_code=404, detail="Image not found for upscaling.")

    img_bgr = cv2.imread(str(source_path))
    if img_bgr is None:
        raise HTTPException(status_code=500, detail="Failed to load image for upscaling.")

    orig_h, orig_w = img_bgr.shape[:2]

    # Calculate scale factor (target 4K or user scale factor)
    effective_scale = max(1.5, float(scale_factor or 2))
    if target_width and orig_w < target_width:
        effective_scale = max(effective_scale, float(target_width) / float(orig_w))

    # Cap max dimensions at 4096 to prevent memory exhaustion
    new_w = min(4096, int(orig_w * effective_scale))
    new_h = int(orig_h * (new_w / orig_w))

    # High-quality Lanczos4 resampling
    upscaled = cv2.resize(img_bgr, (new_w, new_h), interpolation=cv2.INTER_LANCZOS4)

    # Clarity enhancement: gentle unsharp mask
    if enhance_clarity:
        blurred = cv2.GaussianBlur(upscaled, (0, 0), 1.8)
        upscaled = cv2.addWeighted(upscaled, 1.2, blurred, -0.2, 0)
        upscaled = np.clip(upscaled, 0, 255).astype(np.uint8)

    # Save upscaled image
    upscaled_rgb = cv2.cvtColor(upscaled, cv2.COLOR_BGR2RGB)
    upscaled_pil = Image.fromarray(upscaled_rgb)
    out_id, out_path = storage_service.save_output_image(upscaled_pil, prefix="upscaled_4k")

    return {
        "status": "success",
        "original_id": image_id,
        "upscaled_id": out_id,
        "upscaled_url": f"/api/files/output/{out_id}",
        "original_dimensions": {"width": orig_w, "height": orig_h},
        "upscaled_dimensions": {"width": new_w, "height": new_h},
        "scale_factor": round(float(new_w) / float(orig_w), 2),
        "is_4k": new_w >= 3840
    }
