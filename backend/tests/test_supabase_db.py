import pytest
import asyncio
from backend.database.connection import db_manager
from backend.database.models import ProjectRecord

def test_supabase_project_model_and_local_adapter():
    async def run_test():
        test_proj = ProjectRecord(
            id="proj_test_supabase_123",
            user_id="usr_sample_uuid_456",
            guest_session_id="guest_session_789",
            project_name="Modern Luxury Living Room",
            original_image_path="/uploads/test.jpg",
            output_image_path="/outputs/test_clean.png",
            output_image_url="/api/files/output/test_clean.png",
            status="completed",
            image_width=1920,
            image_height=1080,
            detected_objects=[
                {"id": "box_1", "label": "shoes", "confidence": 0.88, "box": [0.1, 0.2, 0.3, 0.4]},
                {"id": "box_2", "label": "cardboard box", "confidence": 0.94, "box": [0.5, 0.6, 0.7, 0.8]}
            ],
            selected_objects=[{"id": "box_1"}, {"id": "box_2"}],
            processing_details={
                "metrics": {"ssim": 0.96, "psnr": 34.2, "delta_e": 1.4},
                "lighting": {"brightness": 105, "contrast": 110, "warmth": 5}
            }
        )

        # 1. Save project
        saved = await db_manager.save_project(test_proj)
        assert saved.id == "proj_test_supabase_123"
        assert saved.user_id == "usr_sample_uuid_456"

        # 2. Get project
        fetched = await db_manager.get_project("proj_test_supabase_123")
        assert fetched is not None
        assert fetched.project_name == "Modern Luxury Living Room"
        assert len(fetched.detected_objects) == 2
        assert fetched.processing_details["metrics"]["ssim"] == 0.96

        # 3. List projects filtered by user_id
        user_projects = await db_manager.list_projects(limit=10, user_id="usr_sample_uuid_456")
        assert len(user_projects) >= 1
        assert any(p.id == "proj_test_supabase_123" for p in user_projects)

    asyncio.run(run_test())
