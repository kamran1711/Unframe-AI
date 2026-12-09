import io
import json
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from backend.main import app

def test_conversational_vision_ai():
    client = TestClient(app)

    # 1. Create a 300x300 image
    img_arr = np.full((300, 300, 3), 200, dtype=np.uint8)
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_chat_room.png", img_bytes, "image/png")}
    )
    assert upload_res.status_code == 200
    image_id = upload_res.json()["image_id"]

    # 2. Test Advice / Review query
    chat_res = client.post(
        "/api/ai/chat",
        data={
            "image_id": image_id,
            "message": "What should I declutter to make this room look better?"
        }
    )
    assert chat_res.status_code == 200
    data = chat_res.json()
    assert "response" in data
    assert data["action"] == "advice"

    # 3. Test Declutter command
    cmd_res = client.post(
        "/api/ai/chat",
        data={
            "image_id": image_id,
            "message": "Please remove all shoes on the floor"
        }
    )
    assert cmd_res.status_code == 200
    cmd_data = cmd_res.json()
    assert "response" in cmd_data
    assert "target_prompt" in cmd_data

def test_listing_generator():
    client = TestClient(app)

    # 1. Create test image
    img_arr = np.full((300, 300, 3), 220, dtype=np.uint8)
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_listing_room.png", img_bytes, "image/png")}
    )
    image_id = upload_res.json()["image_id"]

    # 2. Test Amazon Listing Generator
    listing_res = client.post(
        "/api/ai/generate-listing",
        data={
            "image_id": image_id,
            "platform": "Amazon",
            "scene_prompt": "Minimalist living room with hardwood floors",
            "feature_text": "Spacious daylight"
        }
    )
    assert listing_res.status_code == 200
    data = listing_res.json()
    assert "title" in data
    assert "bullet_points" in data
    assert len(data["bullet_points"]) >= 3
    assert "description" in data
    assert data["platform"] == "Amazon"

def test_virtual_staging():
    client = TestClient(app)

    # 1. Create test image
    img_arr = np.full((300, 300, 3), 210, dtype=np.uint8)
    pil_img = Image.fromarray(img_arr)
    img_bytes = io.BytesIO()
    pil_img.save(img_bytes, format="PNG")
    img_bytes.seek(0)

    upload_res = client.post(
        "/api/upload",
        files={"file": ("test_staging_room.png", img_bytes, "image/png")}
    )
    image_id = upload_res.json()["image_id"]

    # 2. Test Staging a Plant
    staging_res = client.post(
        "/api/ai/virtual-stage",
        data={
            "image_id": image_id,
            "staging_item": "plant",
            "bounds_json": json.dumps([0.3, 0.4, 0.7, 0.85])
        }
    )
    assert staging_res.status_code == 200
    data = staging_res.json()
    assert data["status"] == "success"
    assert "staged_id" in data
    assert "staged_url" in data
    assert data["item"] == "plant"
