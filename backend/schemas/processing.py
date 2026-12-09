from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field

class SegmentItem(BaseModel):
    id: str
    box: List[float]
    label: str
    confidence: float

class SegmentRequest(BaseModel):
    image_id: str
    selected_items: List[SegmentItem]
    dilation_kernel_size: Optional[int] = 5

class MaskResponse(BaseModel):
    image_id: str
    mask_id: str
    mask_url: str
    items_count: int

class ManualInpaintRequest(BaseModel):
    image_id: str
    mask_id: Optional[str] = None
    dilation_pixels: Optional[int] = 3
    color_correction: Optional[bool] = True
    color_correction_strength: Optional[float] = 0.3
    texture_refinement: Optional[bool] = True
    texture_refinement_strength: Optional[float] = 0.25
    surface_type: Optional[str] = "auto"

class ProcessWorkflowRequest(BaseModel):
    image_id: str
    selected_box_ids: List[str]
    dilation_pixels: Optional[int] = 3
    custom_prompt: Optional[str] = None
    color_correction: Optional[bool] = True
    color_correction_strength: Optional[float] = 0.3
    texture_refinement: Optional[bool] = True
    texture_refinement_strength: Optional[float] = 0.25
    surface_type: Optional[str] = "auto"

class QualityMetrics(BaseModel):
    lab_delta_e_before: Optional[float] = None
    lab_delta_e_after: Optional[float] = None
    delta_e_improvement_percent: Optional[float] = None
    texture_variance_bg: Optional[float] = None
    texture_variance_inpainted: Optional[float] = None
    texture_consistency_ratio: Optional[float] = None
    gradient_consistency: Optional[float] = None
    detected_surface: Optional[str] = None
    processing_time_breakdown: Optional[Dict[str, float]] = None

class ProcessingResult(BaseModel):
    project_id: str
    status: str
    original_image_url: str
    output_image_url: str
    mask_image_url: Optional[str] = None
    intermediate_urls: Optional[Dict[str, str]] = None
    quality_metrics: Optional[Dict[str, Any]] = None
    detected_objects: List[Dict[str, Any]] = []
    selected_objects: List[Dict[str, Any]] = []
    created_at: str
    processing_time_seconds: float
    model_info: Dict[str, str]
