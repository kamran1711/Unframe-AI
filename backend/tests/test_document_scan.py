import io
import cv2
import numpy as np
import pytest
from backend.services.document_scanner import (
    detect_document_contour,
    enhance_scan,
    process_document_scan,
    export_images_to_pdf
)

def test_detect_document_contour_and_scan():
    # Create a synthetic image of a white paper document on dark background
    image = np.zeros((400, 400, 3), dtype=np.uint8) + 30
    # Draw a rotated white rectangle inside
    pts = np.array([[80, 60], [320, 90], [300, 340], [60, 310]], np.int32)
    cv2.fillPoly(image, [pts], (240, 240, 240))
    cv2.putText(image, "INVOICE", (100, 150), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (20, 20, 20), 2)

    scanned, meta = process_document_scan(image, mode="color", auto_perspective=True)
    assert scanned is not None
    assert scanned.shape[0] > 0 and scanned.shape[1] > 0
    assert "perspective_corrected" in meta

def test_enhance_scan_bw_and_color():
    test_img = np.zeros((100, 100, 3), dtype=np.uint8) + 200
    cv2.putText(test_img, "TEST", (10, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 0), 2)

    enhanced_color = enhance_scan(test_img, mode="color")
    assert enhanced_color.shape == (100, 100, 3)

    enhanced_bw = enhance_scan(test_img, mode="bw")
    assert enhanced_bw.shape == (100, 100, 3)

def test_export_images_to_pdf():
    img1 = np.zeros((100, 100, 3), dtype=np.uint8) + 255
    img2 = np.zeros((100, 100, 3), dtype=np.uint8) + 128

    pdf_buffer = export_images_to_pdf([img1, img2])
    assert pdf_buffer is not None
    pdf_bytes = pdf_buffer.getvalue()
    assert len(pdf_bytes) > 0
    # PDF header check
    assert pdf_bytes.startswith(b"%PDF")

def test_document_scan_api_endpoint():
    import asyncio
    from fastapi.testclient import TestClient
    from backend.main import app
    from backend.services.storage import storage_service
    from backend.database.connection import db_manager
    from backend.database.models import ProjectRecord
    from PIL import Image

    client = TestClient(app)

    # Save a mock uploaded image
    mock_img = Image.new("RGB", (200, 200), color="white")
    img_bytes = io.BytesIO()
    mock_img.save(img_bytes, format="PNG")
    img_id, upload_path, w, h = storage_service.save_upload(img_bytes.getvalue(), "doc.png")

    # Create associated ProjectRecord in db
    async def create_proj():
        proj = ProjectRecord(
            id=img_id,
            project_name="Test Doc Scan",
            original_image_path=upload_path,
            image_width=w,
            image_height=h
        )
        await db_manager.save_project(proj)
    asyncio.run(create_proj())

    # Call /api/scan/process
    res = client.post("/api/scan/process", data={
        "image_id": img_id,
        "mode": "color",
        "auto_perspective": "true"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "scanned_url" in data
    assert data["scan_id"].startswith("scan_")

    # Verify db record was updated properly
    async def check_proj():
        p = await db_manager.get_project(img_id)
        assert p is not None
        assert p.status == "completed"
        assert p.output_image_path is not None
    asyncio.run(check_proj())

    # Call /api/scan/export-pdf
    pdf_res = client.post("/api/scan/export-pdf", data={
        "image_ids": [data["scan_id"]]
    })
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert pdf_res.content.startswith(b"%PDF")
