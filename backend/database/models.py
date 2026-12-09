from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from pydantic import BaseModel, Field, ConfigDict

class ProjectRecord(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="allow")

    id: str = Field(..., alias="_id")
    user_id: Optional[str] = None
    guest_session_id: Optional[str] = None
    project_name: str
    original_image_path: str
    output_image_path: Optional[str] = None
    output_image_url: Optional[str] = None
    mask_image_path: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: str = "created"  # created, detected, segmented, completed, failed
    image_width: Optional[int] = None
    image_height: Optional[int] = None
    detected_objects: List[Dict[str, Any]] = []
    selected_objects: List[Dict[str, Any]] = []
    processing_details: Dict[str, Any] = {}
