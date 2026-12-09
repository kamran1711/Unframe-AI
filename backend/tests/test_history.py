from fastapi.testclient import TestClient
from backend.main import app

def test_history_endpoints():
    client = TestClient(app)

    # 1. Fetch history list
    res = client.get("/api/history?limit=10")
    assert res.status_code == 200
    items = res.json()
    assert isinstance(items, list)

    # If we ran previous tests, there should be items
    if len(items) > 0:
        first_item = items[0]
        assert "project_id" in first_item
        assert "created_at" in first_item
        assert "status" in first_item
        assert "original_image_url" in first_item

        # 2. Fetch specific project details
        proj_id = first_item["project_id"]
        detail_res = client.get(f"/api/history/{proj_id}")
        assert detail_res.status_code == 200
        detail = detail_res.json()
        assert detail["project_id"] == proj_id

    # 3. Test non-existent project returns 404
    not_found_res = client.get("/api/history/non_existent_id_99999")
    assert not_found_res.status_code == 404
