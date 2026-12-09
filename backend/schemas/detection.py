from typing import List, Optional
from pydantic import BaseModel, Field

class BoundingBox(BaseModel):
    # Normalized [0, 1] or absolute pixel coordinates
    # Standard format: [x_min, y_min, x_max, y_max]
    box: List[float] = Field(..., description="[x_min, y_min, x_max, y_max]")
    label: str
    confidence: float
    id: Optional[str] = None
    is_clutter: bool = True

class DetectionRequest(BaseModel):
    image_id: Optional[str] = None
    box_threshold: Optional[float] = 0.35
    text_threshold: Optional[float] = 0.25
    custom_prompt: Optional[str] = None

class DetectionResponse(BaseModel):
    image_id: str
    image_width: int
    image_height: int
    detections: List[BoundingBox]
    model_name: str
    mode: str
