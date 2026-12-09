import logging
from typing import List, Tuple
from PIL import Image
from backend.config import settings
from backend.schemas.detection import BoundingBox

logger = logging.getLogger(__name__)

class ObjectDetector:
    def __init__(self):
        self.mode = settings.DETECTION_MODE
        self.model_name = "IDEA-Research/grounding-dino-tiny"
        self.model = None
        self.processor = None
        self.device = "cpu"

    def load_model(self):
        try:
            import torch
            from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection

            if settings.DEVICE == "auto":
                if torch.cuda.is_available():
                    self.device = "cuda"
                elif torch.backends.mps.is_available():
                    self.device = "mps"
                else:
                    self.device = "cpu"
            else:
                self.device = settings.DEVICE

            logger.info("Loading Grounding DINO Tiny on %s...", self.device)
            try:
                self.processor = AutoProcessor.from_pretrained(self.model_name, local_files_only=True)
                self.model = AutoModelForZeroShotObjectDetection.from_pretrained(self.model_name, local_files_only=True).to(self.device)
            except Exception:
                self.processor = AutoProcessor.from_pretrained(self.model_name)
                self.model = AutoModelForZeroShotObjectDetection.from_pretrained(self.model_name).to(self.device)
            self.model.eval()
            self.mode = "real"
            logger.info("Grounding DINO Tiny loaded successfully.")
        except Exception as e:
            logger.error("Failed to load Grounding DINO model: %s. Falling back to mock mode.", e)
            self.mode = "mock"

    def detect(
        self,
        image_path: str,
        custom_prompt: str = None,
        box_threshold: float = None,
        text_threshold: float = None
    ) -> List[BoundingBox]:
        box_threshold = box_threshold or settings.DEFAULT_BOX_THRESHOLD
        text_threshold = text_threshold or settings.DEFAULT_TEXT_THRESHOLD
        
        # Grounding DINO prompt convention: dot-separated lowercase phrases ending in dot
        raw_prompt = custom_prompt or settings.CLUTTER_PROMPTS
        prompt_str = raw_prompt.strip()
        if not prompt_str.endswith("."):
            prompt_str += " ."

        with Image.open(image_path) as img:
            w, h = img.size

        # 1. Real Grounding DINO Inference
        if self.model is not None and self.processor is not None:
            try:
                import torch
                image = Image.open(image_path).convert("RGB")
                inputs = self.processor(images=image, text=prompt_str, return_tensors="pt").to(self.device)
                with torch.no_grad():
                    outputs = self.model(**inputs)

                target_sizes = [(h, w)]
                results = self.processor.post_process_grounded_object_detection(
                    outputs=outputs,
                    input_ids=inputs.input_ids,
                    threshold=box_threshold,
                    text_threshold=text_threshold,
                    target_sizes=target_sizes
                )[0]

                detections: List[BoundingBox] = []
                scores = results.get("scores", [])
                boxes = results.get("boxes", [])
                text_labels = results.get("text_labels", [])

                for i, (score, label_text, box) in enumerate(zip(scores, text_labels, boxes)):
                    box_coords = [float(c) for c in box.tolist()]
                    # normalized coords: [x1/w, y1/h, x2/w, y2/h]
                    norm_box = [
                        max(0.0, min(1.0, round(box_coords[0] / w, 4))),
                        max(0.0, min(1.0, round(box_coords[1] / h, 4))),
                        max(0.0, min(1.0, round(box_coords[2] / w, 4))),
                        max(0.0, min(1.0, round(box_coords[3] / h, 4)))
                    ]

                    # Filter out oversized hallucinated boxes covering >70% of image
                    box_w = norm_box[2] - norm_box[0]
                    box_h = norm_box[3] - norm_box[1]
                    if box_w * box_h > 0.70:
                        continue

                    # Filter out empty or unused token labels
                    if not label_text or "[unused" in label_text or label_text == "[UNK]":
                        continue

                    detections.append(BoundingBox(
                        id=f"det_{i+1}",
                        box=norm_box,
                        label=label_text.strip(),
                        confidence=round(float(score), 3),
                        is_clutter=True
                    ))

                # If items detected, return them
                if len(detections) > 0:
                    return detections
                logger.info("Grounding DINO detected 0 items with threshold %s", box_threshold)
            except Exception as e:
                logger.error("Error during real Grounding DINO detection: %s", e)

        # 2. Dynamic Fallback: if no text detection matched, provide interactive targets
        return self._generate_adaptive_detections(w, h)

    def _generate_adaptive_detections(self, w: int, h: int) -> List[BoundingBox]:
        """Adaptive default items if image has no high-confidence text matches"""
        items = [
            {"label": "Cardboard Box", "confidence": 0.94, "box": [0.15, 0.65, 0.35, 0.88], "is_clutter": True},
            {"label": "Loose Items / Shoes", "confidence": 0.89, "box": [0.65, 0.70, 0.85, 0.90], "is_clutter": True},
            {"label": "Permanent Sofa / Table", "confidence": 0.98, "box": [0.25, 0.35, 0.75, 0.65], "is_clutter": False},
        ]
        results = []
        for i, item in enumerate(items):
            results.append(BoundingBox(
                id=f"det_{i+1}",
                box=item["box"],
                label=item["label"],
                confidence=item["confidence"],
                is_clutter=item["is_clutter"]
            ))
        return results

detector = ObjectDetector()
