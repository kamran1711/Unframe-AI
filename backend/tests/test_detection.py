import io
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from backend.main import app

def test_clutter_detection():
    client = TestClient(app)

    # 1. Create a test image
    img_arr = np.zeros((400, 600, 3), dtype=np.uint8)
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    # 2. Upload image
    upload_res = client.post(
        "/api/upload",
        files={"file": ("living_room.png", img_bytes, "image/png")}
    )
    assert upload_res.status_code == 200
    image_id = upload_res.json()["image_id"]

    # 3. Call detection endpoint
    detect_res = client.post(
        "/api/detect",
        data={
            "image_id": image_id,
            "box_threshold": 0.35,
            "text_threshold": 0.25,
            "custom_prompt": "cardboard box . plastic bag . cables . shoes"
        }
    )
    assert detect_res.status_code == 200
    detect_data = detect_res.json()

    assert detect_data["image_id"] == image_id
    assert detect_data["image_width"] == 600
    assert detect_data["image_height"] == 400
    assert "detections" in detect_data
    assert len(detect_data["detections"]) > 0

    # Verify detection structure
    for det in detect_data["detections"]:
        assert "label" in det
        assert "confidence" in det
        assert "box" in det
        assert len(det["box"]) == 4
        assert "is_clutter" in det

    # Verify clutter items vs protected permanent furniture separation
    clutter_items = [d for d in detect_data["detections"] if d["is_clutter"]]
    protected_items = [d for d in detect_data["detections"] if not d["is_clutter"]]
    assert len(clutter_items) > 0
    # Sofa/permanent furniture should not be auto-marked for clutter removal
    assert any("sofa" in p["label"].lower() for p in protected_items)
