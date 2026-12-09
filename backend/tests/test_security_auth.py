import asyncio
import io
import time
import httpx
import pytest
from PIL import Image
from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend.config import settings
from backend.database.connection import db_manager
from backend.database.models import ProjectRecord
from backend.main import app
from backend.services.auth import (
    create_download_token,
    get_current_user,
    verify_download_token,
)
from backend.services.storage import storage_service


def _create_dummy_png_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (32, 32), (120, 180, 220)).save(buf, format="PNG")
    return buf.getvalue()


def test_production_forces_mandatory_auth(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "REQUIRE_AUTH", False)
    assert settings.is_production is True
    assert settings.require_auth is True


def test_cors_allows_configured_origin():
    client = TestClient(app)
    res = client.options(
        "/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_cors_blocks_unlisted_origin():
    client = TestClient(app)
    res = client.options(
        "/health",
        headers={
            "Origin": "https://evil.example.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert res.headers.get("access-control-allow-origin") is None


def test_auth_permissive_when_disabled(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "development")
    monkeypatch.setattr(settings, "REQUIRE_AUTH", False)
    user = asyncio.run(get_current_user(authorization=None))
    assert user is None

    mock_user = asyncio.run(get_current_user(authorization="Bearer mock_jwt_token_123"))
    assert mock_user == {"id": "usr_demo", "is_mock": True}


def test_1_protected_api_without_jwt_returns_401(monkeypatch):
    monkeypatch.setattr(settings, "REQUIRE_AUTH", True)
    client = TestClient(app)

    assert client.get("/api/history").status_code == 401
    assert client.get("/api/history/nonexistent").status_code == 401
    assert client.delete("/api/history/nonexistent").status_code == 401
    assert client.post("/api/detect", data={"image_id": "x"}).status_code == 401
    assert client.post("/api/segment", data={"image_id": "x", "boxes_json": "[]"}).status_code == 401
    assert client.post("/api/upscale", data={"image_id": "x"}).status_code == 401
    assert client.post("/api/scan/process", data={"image_id": "x"}).status_code == 401
    assert client.post("/api/ai/chat", data={"image_id": "x", "message": "hi"}).status_code == 401
    assert client.post("/api/batch/zip", data={"image_ids": ["x"]}).status_code == 401
    assert client.post("/api/files/sign-download", data={"resource_id": "x"}).status_code == 401


def test_2_and_3_invalid_and_expired_jwt_rejected(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setattr(settings, "SUPABASE_KEY", "anon-key")

    class FakeResp:
        status_code = 401
        def json(self):
            return {"msg": "JWT expired"}

    class FakeClient:
        def __init__(self, *args, **kwargs): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *args): pass
        async def get(self, *args, **kwargs): return FakeResp()

    monkeypatch.setattr(httpx, "AsyncClient", FakeClient)

    # Mock token rejected
    with pytest.raises(HTTPException) as exc_mock:
        asyncio.run(get_current_user(authorization="Bearer mock_jwt_token_123"))
    assert exc_mock.value.status_code == 401

    # Invalid / expired JWT rejected by Supabase Auth -> 401
    with pytest.raises(HTTPException) as exc_exp:
        asyncio.run(get_current_user(authorization="Bearer eyJhbGciOiJIUzI1NiJ9.expired.sig"))
    assert exc_exp.value.status_code == 401


def test_4_supabase_unavailable_rejects_protected_requests(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "SUPABASE_URL", "https://unreachable.invalid")
    monkeypatch.setattr(settings, "SUPABASE_KEY", "anon-key")

    class FailingClient:
        def __init__(self, *args, **kwargs): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *args): pass
        async def get(self, *args, **kwargs):
            raise httpx.ConnectError("DNS lookup failed")

    monkeypatch.setattr(httpx, "AsyncClient", FailingClient)

    client = TestClient(app)
    res = client.get("/api/history", headers={"Authorization": "Bearer real.jwt.token"})
    assert res.status_code == 503


def test_5_6_7_8_9_10_file_ownership_and_signed_qr_tokens(monkeypatch):
    monkeypatch.setattr(settings, "REQUIRE_AUTH", True)

    # Create real uploaded file on disk for User A
    img_id, filepath, _, _ = storage_service.save_upload(_create_dummy_png_bytes(), "owner_a.png")
    owner_proj = ProjectRecord(
        id=img_id,
        user_id="user-a-uuid",
        project_name="User A Private Room",
        original_image_path=filepath,
        status="completed",
    )
    asyncio.run(db_manager.save_project(owner_proj))

    client = TestClient(app)

    try:
        # 7. Private file download without authorization -> denied (401)
        assert client.get(f"/api/files/upload/{img_id}").status_code == 401
        assert client.get(f"/api/download/{img_id}").status_code == 401

        # 5 & 6. User B accessing User A's image & project -> denied (403)
        async def fake_user_b():
            return {"id": "user-b-uuid", "email": "b@example.com"}

        app.dependency_overrides[get_current_user] = fake_user_b
        # Also bypass httpx in get_current_user when called directly by _authorize_file_request
        monkeypatch.setattr(
            "backend.main.get_current_user",
            lambda authorization=None: fake_user_b(),
        )

        assert client.get(f"/api/history/{img_id}").status_code == 403
        assert client.delete(f"/api/history/{img_id}").status_code == 403
        assert client.get(f"/api/files/upload/{img_id}").status_code == 403
        assert client.get(f"/api/download/{img_id}").status_code == 403

        # 8. Valid owner (User A) accessing their own image & signing QR download -> allowed (200)
        async def fake_user_a():
            return {"id": "user-a-uuid", "email": "a@example.com"}

        app.dependency_overrides[get_current_user] = fake_user_a
        monkeypatch.setattr(
            "backend.main.get_current_user",
            lambda authorization=None: fake_user_a(),
        )

        res_own_file = client.get(f"/api/files/upload/{img_id}")
        assert res_own_file.status_code == 200

        res_own_dl = client.get(f"/api/download/{img_id}")
        assert res_own_dl.status_code == 200

        # 9. Valid short-lived QR download authorization -> allowed within scope & expiry
        sign_res = client.post("/api/files/sign-download", data={"resource_id": img_id, "scope": "download"})
        assert sign_res.status_code == 200
        qr_token = sign_res.json()["token"]

        # Remove user overrides so request relies solely on the signed QR token (like a phone camera)
        app.dependency_overrides.clear()
        monkeypatch.setattr(
            "backend.main.get_current_user",
            get_current_user,
        )

        qr_dl = client.get(f"/api/download/{img_id}?token={qr_token}")
        assert qr_dl.status_code == 200

        # Scoped token cannot be used for a different resource ID -> 403
        wrong_res = client.get(f"/api/download/other_image_id?token={qr_token}")
        assert wrong_res.status_code == 403

        # 10. Expired QR download token -> denied (401)
        expired_payload = create_download_token(img_id, scope="download", owner_id="user-a-uuid", ttl_seconds=1)
        # Force clock forward via monkeypatch on time.time in auth module
        monkeypatch.setattr("backend.services.auth.time.time", lambda: expired_payload["expires_at"] + 10)
        expired_dl = client.get(f"/api/download/{img_id}?token={expired_payload['token']}")
        assert expired_dl.status_code == 401

        # Path traversal guard check
        assert storage_service.get_upload_path("../../etc/passwd") is None
        assert storage_service.get_output_path("../config.py") is None
    finally:
        app.dependency_overrides.clear()
        asyncio.run(db_manager.delete_project(img_id))
        try:
            import os
            if os.path.exists(filepath):
                os.remove(filepath)
        except Exception:
            pass
