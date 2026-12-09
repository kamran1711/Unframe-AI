import io
import zipfile
import logging
from pathlib import Path
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, HTTPException, Form, Depends
from fastapi.responses import StreamingResponse

from backend.services.storage import storage_service
from backend.services.auth import get_current_user

router = APIRouter(prefix="/batch", tags=["Batch Operations & Export"])
logger = logging.getLogger(__name__)

@router.post("/zip")
async def export_batch_zip(
    image_ids: List[str] = Form(...),
    filenames: Optional[List[str]] = Form(None),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """
    Packages a list of processed studio project images into a single clean ZIP archive for 1-click download.
    """
    if not image_ids:
        raise HTTPException(status_code=400, detail="No image IDs provided.")

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for idx, img_id in enumerate(image_ids):
            # Check for output image first, fallback to upload
            target_path = storage_service.get_output_path(img_id)
            if not target_path or not target_path.exists():
                target_path = storage_service.get_upload_path(img_id)

            if target_path and target_path.exists():
                custom_name = None
                if filenames and idx < len(filenames) and filenames[idx]:
                    custom_name = filenames[idx]
                    if not Path(custom_name).suffix:
                        custom_name += target_path.suffix
                else:
                    custom_name = f"clearcrowds_photo_{idx + 1:02d}{target_path.suffix}"

                zip_file.write(target_path, arcname=custom_name)

    buffer.seek(0)
    return StreamingResponse(
        buffer,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=clearcrowds_studio_batch.zip"}
    )
