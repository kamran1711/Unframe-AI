import logging
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any, Optional
from backend.config import settings
from backend.database.connection import db_manager
from backend.database.models import ProjectRecord
from backend.services.auth import get_current_user

router = APIRouter(tags=["History"])
logger = logging.getLogger(__name__)

@router.get("/history")
async def get_history(
    limit: int = 50,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """Returns list of previous decluttering projects scoped to the authenticated user."""
    user_id = current_user.get("id") if current_user else None
    projects = await db_manager.list_projects(limit=limit, user_id=user_id)
    formatted = []
    for p in projects:
        # Extract output filename/id if exists
        out_id = None
        if p.output_image_path:
            import os
            out_id = os.path.splitext(os.path.basename(p.output_image_path))[0]
        
        formatted.append({
            "project_id": p.id,
            "project_name": p.project_name,
            "created_at": p.created_at,
            "status": p.status,
            "width": p.image_width,
            "height": p.image_height,
            "original_image_url": f"/api/files/upload/{p.id}",
            "output_image_url": f"/api/files/output/{out_id}" if out_id else None,
            "detected_objects_count": len(p.detected_objects),
            "selected_objects_count": len(p.selected_objects),
            "processing_details": p.processing_details
        })
    return formatted

@router.get("/history/{project_id}")
async def get_project_details(
    project_id: str,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """Returns specific project metadata and image URLs."""
    project = await db_manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    if settings.REQUIRE_AUTH and current_user and project.user_id != current_user.get("id"):
        raise HTTPException(status_code=403, detail="Access denied.")

    out_id = None
    if project.output_image_path:
        import os
        out_id = os.path.splitext(os.path.basename(project.output_image_path))[0]

    mask_id = None
    if project.mask_image_path:
        import os
        mask_id = os.path.splitext(os.path.basename(project.mask_image_path))[0]

    return {
        "project_id": project.id,
        "project_name": project.project_name,
        "created_at": project.created_at,
        "status": project.status,
        "width": project.image_width,
        "height": project.image_height,
        "original_image_url": f"/api/files/upload/{project.id}",
        "output_image_url": f"/api/files/output/{out_id}" if out_id else None,
        "mask_image_url": f"/api/files/output/{mask_id}" if mask_id else None,
        "detected_objects": project.detected_objects,
        "selected_objects": project.selected_objects,
        "processing_details": project.processing_details
    }

@router.delete("/history/{project_id}")
async def delete_project(
    project_id: str,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user)
):
    """Deletes a project record from history after verifying ownership."""
    if settings.REQUIRE_AUTH and current_user:
        project = await db_manager.get_project(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found or already deleted.")
        if project.user_id != current_user.get("id"):
            raise HTTPException(status_code=403, detail="Access denied.")

    success = await db_manager.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found or already deleted.")
    return {"status": "success", "message": f"Project {project_id} deleted."}
