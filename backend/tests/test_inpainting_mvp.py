import io
import cv2
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from backend.main import app

def test_manual_inpainting_mvp():
    client = TestClient(app)

    # 1. Create a synthetic test room image (640x480) with a wall, floor, and clutter box
    img_arr = np.zeros((480, 640, 3), dtype=np.uint8)
    # Light gray wall
    img_arr[0:320, :] = [240, 240, 245]
    # Warm wood floor
    img_arr[320:480, :] = [140, 180, 210]
    # Red clutter box on the floor at [360:440, 100:200]
    img_arr[360:440, 100:200] = [30, 30, 220]

    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    # 2. Upload test image
    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_room.png", img_bytes, "image/png")}
    )
    assert upload_res.status_code == 200
    upload_data = upload_res.json()
    image_id = upload_data["image_id"]
    assert upload_data["width"] == 640
    assert upload_data["height"] == 480

    # 3. Create a manual binary mask covering the clutter box
    # White (255) = remove and regenerate, Black (0) = preserve
    mask_arr = np.zeros((480, 640), dtype=np.uint8)
    mask_arr[355:445, 95:205] = 255  # slightly padded around clutter box

    pil_mask = Image.fromarray(mask_arr)
    mask_bytes = io.BytesIO()
    pil_mask.save(mask_bytes, format="PNG")
    mask_bytes.seek(0)

    # 4. Call /api/remove-clutter with manual mask
    inpaint_res = client.post(
        "/api/remove-clutter",
        data={"image_id": image_id, "dilation_pixels": 3},
        files={"mask_file": ("manual_mask.png", mask_bytes, "image/png")}
    )
    assert inpaint_res.status_code == 200
    inpaint_data = inpaint_res.json()
    assert inpaint_data["status"] == "completed"
    assert "output_image_url" in inpaint_data

    # 5. Retrieve output image and verify dimensions match original
    out_url = inpaint_data["output_image_url"]
    out_res = client.get(out_url)
    assert out_res.status_code == 200
    out_img = Image.open(io.BytesIO(out_res.content))
    assert out_img.size == (640, 480)

    # 6. Verify download endpoint works
    dl_res = client.get(f"/api/download/{image_id}")
    # Note: download url takes output_id or project_id
    output_id = inpaint_data["output_image_url"].split("/")[-1]
    dl_output = client.get(f"/api/download/{output_id}")
    assert dl_output.status_code == 200
    assert dl_output.headers["content-type"] == "image/png"
