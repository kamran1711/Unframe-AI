import logging
import os
import re
import subprocess
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Header, Query, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pathlib import Path
from typing import Optional, Dict, Any

from backend.config import settings
from backend.database.connection import db_manager
from backend.services.auth import (
    get_current_user,
    create_download_token,
    verify_download_token,
)
from backend.services.detector import detector
from backend.services.segmenter import segmenter
from backend.services.inpaint import inpainter
from backend.services.storage import storage_service

from backend.routes.detection import router as detection_router
from backend.routes.segmentation import router as segmentation_router
from backend.routes.inpainting import router as inpainting_router
from backend.routes.history import router as history_router
from backend.routes.ai_assistant import router as ai_assistant_router
from backend.routes.document_scan import router as document_scan_router
from backend.routes.batch_ops import router as batch_ops_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("unframe_ai")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: connect DB and load models
    logger.info("Starting Unframe AI Backend...")
    await db_manager.connect()
    
    # Initialize models once at startup
    detector.load_model()
    segmenter.load_model()
    inpainter.load_model()
    
    yield
    
    # Shutdown
    await db_manager.disconnect()
    logger.info("Unframe AI Backend shut down successfully.")

app = FastAPI(
    title="Unframe AI API",
    description="Backend API for AI-powered photo editing, reconstruction, and text replacement suite",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
_raw_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
_allow_all_origins = "*" in _raw_origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if _allow_all_origins else _raw_origins,
    allow_credentials=not _allow_all_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(detection_router, prefix="/api")
app.include_router(segmentation_router, prefix="/api")
app.include_router(inpainting_router, prefix="/api")
app.include_router(history_router, prefix="/api")
app.include_router(ai_assistant_router, prefix="/api")
app.include_router(document_scan_router, prefix="/api")
app.include_router(batch_ops_router, prefix="/api")

async def _authorize_file_request(
    resource_id: str,
    scope: str,
    authorization: Optional[str],
    token: Optional[str],
) -> Optional[Any]:
    """
    Authorizes private file/download access via either:
    1. A valid short-lived, resource-scoped signed download token (?token=...)
    2. A verified Supabase Bearer JWT + ownership check (when settings.require_auth is True)
    """
    clean_id = resource_id.rsplit(".", 1)[0] if "." in resource_id else resource_id
    project = await db_manager.find_project_by_asset_id(clean_id)

    if token:
        payload = verify_download_token(token, expected_resource_id=clean_id, expected_scope=scope)
        if settings.require_auth and project and project.user_id and payload.get("uid") != project.user_id:
            raise HTTPException(status_code=403, detail="Download token owner mismatch.")
        return project

    current_user = await get_current_user(authorization=authorization)
    if settings.require_auth:
        if not current_user:
            raise HTTPException(status_code=401, detail="Authentication required.")
        if not project or project.user_id != current_user.get("id"):
            raise HTTPException(status_code=403, detail="Access denied.")
    return project


@app.post("/api/files/sign-download")
async def sign_download_url(
    resource_id: str = Form(...),
    scope: str = Form("download"),
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user),
):
    """Issues a short-lived, scoped signed download token for QR mobile downloads."""
    clean_id = resource_id.rsplit(".", 1)[0] if "." in resource_id else resource_id
    project = await db_manager.find_project_by_asset_id(clean_id)

    if settings.require_auth:
        if not current_user:
            raise HTTPException(status_code=401, detail="Authentication required.")
        if not project or project.user_id != current_user.get("id"):
            raise HTTPException(status_code=403, detail="Access denied.")

    owner_id = (project.user_id if project else None) or (current_user.get("id") if current_user else None)
    signed = create_download_token(resource_id=clean_id, scope=scope, owner_id=owner_id)
    return {
        "token": signed["token"],
        "expires_in": signed["expires_in"],
        "expires_at": signed["expires_at"],
        "signed_download_url": f"/api/download/{clean_id}?token={signed['token']}",
    }


# Static / secure file serving
@app.get("/api/files/upload/{image_id}")
async def get_uploaded_image(
    image_id: str,
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
):
    await _authorize_file_request(image_id, "upload", authorization, token)
    file_path = storage_service.get_upload_path(image_id)
    if not file_path or not file_path.exists():
        raise HTTPException(status_code=404, detail="Uploaded file not found.")
    return FileResponse(file_path)


@app.get("/api/files/output/{output_id}")
async def get_output_image(
    output_id: str,
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
):
    await _authorize_file_request(output_id, "output", authorization, token)
    file_path = storage_service.get_output_path(output_id)
    if not file_path or not file_path.exists():
        raise HTTPException(status_code=404, detail="Output file not found.")
    return FileResponse(file_path)


@app.get("/api/download/{project_or_output_id}")
async def download_output_image(
    project_or_output_id: str,
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
):
    """
    Download cleaned image. Accepts either:
    - A project ID → looks up output or original image from project history
    - A direct output or upload file ID → serves it directly
    """
    project = await _authorize_file_request(project_or_output_id, "download", authorization, token)
    clean_id = project_or_output_id.rsplit('.', 1)[0] if '.' in project_or_output_id else project_or_output_id

    if project and project.id == clean_id:
        cand = project.output_image_path or project.original_image_path
        if cand:
            file_path = Path(cand).resolve()
            allowed_roots = (settings.OUTPUT_DIR.resolve(), settings.UPLOAD_DIR.resolve())
            if file_path.exists() and any(file_path.is_relative_to(root) for root in allowed_roots):
                safe_name = project.project_name.replace(" ", "_").replace("/", "_") if project.project_name else "photo"
                ext = file_path.suffix.lower() or ".png"
                media = "image/jpeg" if ext in [".jpg", ".jpeg"] else ("application/pdf" if ext == ".pdf" else "image/png")
                return FileResponse(
                    file_path,
                    media_type=media,
                    filename=f"unframe_{safe_name}{ext}",
                    headers={"Content-Disposition": f'attachment; filename="unframe_{safe_name}{ext}"'}
                )

    # Fallback: try output dir or upload dir (path-traversal guarded)
    file_path = (
        storage_service.get_output_path(clean_id) or
        storage_service.get_upload_path(clean_id) or
        storage_service.get_output_path(project_or_output_id) or
        storage_service.get_upload_path(project_or_output_id)
    )
    if file_path and file_path.exists():
        ext = file_path.suffix.lower() or ".png"
        media = "image/jpeg" if ext in [".jpg", ".jpeg"] else ("application/pdf" if ext == ".pdf" else "image/png")
        return FileResponse(
            file_path,
            media_type=media,
            filename=f"unframe_{clean_id}{ext}",
            headers={"Content-Disposition": f'attachment; filename="unframe_{clean_id}{ext}"'}
        )

    raise HTTPException(status_code=404, detail="Image not found for download.")

def get_local_lan_ip() -> str:
    """Detects local network LAN IP so mobile QR codes work over Wi-Fi without manual config."""
    env_ip = os.getenv("HOST_LAN_IP")
    if env_ip:
        return env_ip
    # macOS / Linux ifconfig
    try:
        out = subprocess.check_output(["ifconfig"], text=True, stderr=subprocess.DEVNULL)
        ips = re.findall(r'inet\s+(\d+\.\d+\.\d+\.\d+)', out)
        lan_ips = [ip for ip in ips if not ip.startswith('127.') and not ip.startswith('169.254.')]
        if lan_ips:
            return lan_ips[0]
    except Exception:
        pass
    # Windows ipconfig fallback
    try:
        out = subprocess.check_output(["ipconfig"], text=True, stderr=subprocess.DEVNULL)
        ips = re.findall(r'IPv4 Address[.\s]+:\s+(\d+\.\d+\.\d+\.\d+)', out)
        if ips:
            return ips[0]
    except Exception:
        pass
    return "127.0.0.1"

@app.get("/api/system/network-info")
async def get_network_info():
    """Returns local network LAN IP and ports so mobile QR codes work seamlessly over Wi-Fi."""
    lan_ip = get_local_lan_ip()
    return {
        "lan_ip": lan_ip,
        "backend_port": settings.PORT,
        "frontend_port": 5173,
        "mobile_base_url": f"http://{lan_ip}:5173" if lan_ip != "127.0.0.1" else "http://localhost:5173"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint: returns backend status and model readiness."""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
        "models": {
            "detection": {
                "name": detector.model_name,
                "mode": detector.mode,
                "loaded": detector.model is not None or detector.mode == "mock"
            },
            "segmentation": {
                "name": segmenter.model_name,
                "mode": segmenter.mode,
                "loaded": segmenter.predictor is not None or segmenter.mode == "mock"
            },
            "inpainting": {
                "name": inpainter.model_name,
                "mode": inpainter.mode,
                "loaded": inpainter.model is not None or inpainter.mode == "mock"
            }
        },
        "database": {
            "type": "mongodb" if not db_manager.use_fallback else "local_json_adapter",
            "connected": True
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host=settings.HOST, port=settings.PORT, reload=True)
