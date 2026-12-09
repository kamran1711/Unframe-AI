import io
import json
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from backend.main import app

def test_full_declutter_pipeline():
    client = TestClient(app)

    # 1. Create a 800x600 realistic room scene with floor, wall, and clutter box
    img_arr = np.zeros((600, 800, 3), dtype=np.uint8)
    # Off-white wall
    img_arr[0:400, :] = [245, 245, 248]
    # Hardwood floor
    img_arr[400:600, :] = [110, 150, 190]
    # Blue clutter box on the floor at [440:540, 200:340]
    img_arr[440:540, 200:340] = [210, 120, 40]

    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    # Step 1: Upload image
    upload_res = client.post(
        "/api/upload",
        files={"file": ("living_room_declutter.png", img_bytes, "image/png")}
    )
    assert upload_res.status_code == 200
    image_id = upload_res.json()["image_id"]

    # Step 2: Detect clutter with Grounding DINO
    detect_res = client.post("/api/detect", data={"image_id": image_id})
    assert detect_res.status_code == 200
    detections = detect_res.json()["detections"]
    assert len(detections) > 0

    # Step 3: Select clutter items (e.g., first clutter item)
    clutter_boxes = [d["box"] for d in detections if d["is_clutter"]][:2]
    assert len(clutter_boxes) > 0

    # Step 4, 5, 6: Complete Pipeline: SAM 2 segmentation -> OpenCV refinement -> LaMa inpainting
    process_res = client.post(
        "/api/process",
        data={
            "image_id": image_id,
            "selected_boxes_json": json.dumps(clutter_boxes),
            "dilation_pixels": 3
        }
    )
    assert process_res.status_code == 200
    res_data = process_res.json()

    assert res_data["project_id"] == image_id
    assert res_data["status"] == "completed"
    assert "output_image_url" in res_data
    assert "mask_image_url" in res_data
    assert res_data["processing_time_seconds"] > 0
    assert "model_info" in res_data
    assert res_data["model_info"]["detector"] == "Grounding DINO Tiny"
    assert res_data["model_info"]["segmenter"] == "SAM 2 Small"

    # Step 7: Verify output image is retrievable and matches exact original resolution (800x600)
    out_res = client.get(res_data["output_image_url"])
    assert out_res.status_code == 200
    out_img = Image.open(io.BytesIO(out_res.content))
    assert out_img.size == (800, 600)

    # Step 8: Verify project history was updated with output image path and status
    hist_res = client.get(f"/api/history/{image_id}")
    assert hist_res.status_code == 200
    hist_data = hist_res.json()
    assert hist_data["status"] == "completed"
    assert hist_data["output_image_url"] is not None
    assert hist_data["mask_image_url"] is not None
