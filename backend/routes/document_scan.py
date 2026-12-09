import io
import cv2
import logging
from PIL import Image
from pathlib import Path
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Form, Response, Depends
from fastapi.responses import StreamingResponse

from backend.services.storage import storage_service
from backend.services.document_scanner import process_document_scan, export_images_to_pdf
from backend.services.auth import get_current_user
from backend.database.connection import db_manager

router = APIRouter(prefix="/scan", tags=["Document Scanner & PDF"])
logger = logging.getLogger(__name__)

@router.post("/process")
async def scan_document_endpoint(
    image_id: str = Form(...),
    mode: Optional[str] = Form("color"),
    auto_perspective: Optional[bool] = Form(True),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Scans a photograph of a document/receipt/paper:
    - Auto-detects 4 corners and corrects perspective
    - Removes uneven lighting and shadows
    - Sharpens text in high-contrast color or clean black & white
    """
    clean_id = image_id.rsplit('.', 1)[0] if '.' in image_id else image_id
    image_path = storage_service.get_upload_path(clean_id)
    if not image_path or not image_path.exists():
        out_cand = storage_service.get_output_path(clean_id)
        if out_cand and out_cand.exists():
            image_path = out_cand
        else:
            raise HTTPException(status_code=404, detail="Image not found for scanning.")

    bgr = cv2.imread(str(image_path))
    if bgr is None:
        raise HTTPException(status_code=400, detail="Could not read source image.")

    scanned_bgr, meta = process_document_scan(
        bgr,
        mode=mode,
        auto_perspective=auto_perspective
    )

    # Save processed scan to output directory
    rgb = cv2.cvtColor(scanned_bgr, cv2.COLOR_BGR2RGB)
    pil_img = Image.fromarray(rgb)
    out_id, out_path = storage_service.save_output_image(pil_img, prefix="scan")

    # Update database project if exists
    project = await db_manager.get_project(clean_id)
    if project:
        project.output_image_path = str(out_path)
        project.output_image_url = f"/api/files/output/{out_id}.png"
        project.status = "completed"
        await db_manager.save_project(project)

    return {
        "status": "success",
        "scan_id": out_id,
        "scanned_url": f"/api/files/output/{out_id}.png",
        "metadata": meta
    }

@router.post("/export-pdf")
async def export_pdf_endpoint(
    image_ids: List[str] = Form(...),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Exports one or more scanned document photos as a clean, multi-page digital PDF.
    """
    images_bgr = []
    for img_id in image_ids:
        # Check output or upload path
        p = storage_service.get_output_path(img_id) or storage_service.get_upload_path(img_id)
        if p and p.exists():
            bgr = cv2.imread(str(p))
            if bgr is not None:
                images_bgr.append(bgr)

    if not images_bgr:
        raise HTTPException(status_code=404, detail="No valid images found to compile PDF.")

    pdf_stream = export_images_to_pdf(images_bgr)
    return StreamingResponse(
        pdf_stream,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=scanned_document.pdf"}
    )
