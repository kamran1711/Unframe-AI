from fastapi.testclient import TestClient
from backend.main import app

def test_health():
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "models" in data
    assert "detection" in data["models"]
    assert "inpainting" in data["models"]
