import io
import json
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from backend.main import app

def test_box_segmentation():
    client = TestClient(app)

    # 1. Create a 500x500 test room image
    img_arr = np.full((500, 500, 3), 220, dtype=np.uint8)
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    # 2. Upload image
    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_room_seg.png", img_bytes, "image/png")}
    )
    assert upload_res.status_code == 200
    image_id = upload_res.json()["image_id"]

    # 3. Request segmentation for two boxes (normalized [x1, y1, x2, y2])
    test_boxes = [
        [0.1, 0.2, 0.3, 0.4], # 50 to 150 px horizontally, 100 to 200 px vertically
        [0.6, 0.6, 0.8, 0.8]  # 300 to 400 px
    ]

    seg_res = client.post(
        "/api/segment",
        data={
            "image_id": image_id,
            "boxes_json": json.dumps(test_boxes),
            "dilation_pixels": 4
        }
    )
    assert seg_res.status_code == 200
    seg_data = seg_res.json()

    assert seg_data["image_id"] == image_id
    assert "mask_id" in seg_data
    assert "mask_url" in seg_data
    assert seg_data["items_count"] == 2

    # 4. Fetch the generated mask and verify dimensions & values
    mask_res = client.get(seg_data["mask_url"])
    assert mask_res.status_code == 200
    mask_img = Image.open(io.BytesIO(mask_res.content)).convert("L")
    assert mask_img.size == (500, 500)

    mask_np = np.array(mask_img)
    # Check that mask has foreground (255) in box region
    assert np.max(mask_np) == 255
    # Check that center of first box is segmented
    assert mask_np[150, 100] == 255
    # Check that corner outside box is preserved (0)
    assert mask_np[10, 10] == 0

def test_interactive_point_segmentation():
    client = TestClient(app)

    # 1. Create a 400x400 test image with a dark object at (200, 200)
    img_arr = np.full((400, 400, 3), 240, dtype=np.uint8)
    img_arr[150:250, 150:250] = [30, 30, 30] # Dark clutter object
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_point_seg.png", img_bytes, "image/png")}
    )
    assert upload_res.status_code == 200
    image_id = upload_res.json()["image_id"]

    # 2. Click in center of dark object: (0.5, 0.5)
    click_res = client.post(
        "/api/segment-point",
        data={
            "image_id": image_id,
            "point_x": 0.5,
            "point_y": 0.5,
            "dilation_pixels": 2
        }
    )
    assert click_res.status_code == 200
    click_data = click_res.json()
    assert click_data["image_id"] == image_id
    assert "mask_id" in click_data
    assert "mask_url" in click_data
    assert "bounds" in click_data

    # 3. Verify mask contains object and leaves background untouched
    mask_res = client.get(click_data["mask_url"])
    assert mask_res.status_code == 200
    mask_np = np.array(Image.open(io.BytesIO(mask_res.content)).convert("L"))
    assert mask_np[200, 200] == 255 # Clicked center is masked
    assert mask_np[20, 20] == 0 # Outer background is 0

def test_4k_upscaling():
    client = TestClient(app)

    # 1. Create a 200x200 test image
    img_arr = np.full((200, 200, 3), 180, dtype=np.uint8)
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_upscale.png", img_bytes, "image/png")}
    )
    image_id = upload_res.json()["image_id"]

    # 2. Call /api/upscale
    upscale_res = client.post(
        "/api/upscale",
        data={
            "image_id": image_id,
            "scale_factor": 2,
            "target_width": 400
        }
    )
    assert upscale_res.status_code == 200
    data = upscale_res.json()
    assert data["status"] == "success"
    assert "upscaled_id" in data
    assert "upscaled_url" in data
    assert data["upscaled_dimensions"]["width"] >= 400
