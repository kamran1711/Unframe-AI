import os
import uuid
import shutil
from pathlib import Path
from typing import Tuple, Optional
from PIL import Image
from backend.config import settings

class StorageService:
    def __init__(self):
        self.upload_dir: Path = settings.UPLOAD_DIR
        self.output_dir: Path = settings.OUTPUT_DIR

    def generate_id(self) -> str:
        return str(uuid.uuid4())

    def save_upload(self, file_bytes: bytes, filename: str) -> Tuple[str, str, int, int]:
        image_id = self.generate_id()
        ext = Path(filename).suffix.lower()
        if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
            ext = ".jpg"
        
        save_filename = f"{image_id}{ext}"
        target_path = self.upload_dir / save_filename
        
        with open(target_path, "wb") as f:
            f.write(file_bytes)

        # Inspect dimensions
        with Image.open(target_path) as img:
            width, height = img.size

        return image_id, str(target_path), width, height

    def _safe_resolve(self, base_dir: Path, file_id: str) -> Optional[Path]:
        if not file_id or any(ch in file_id for ch in ("/", "\\", "\x00")) or ".." in file_id:
            return None
        base_resolved = base_dir.resolve()
        candidate = (base_dir / file_id).resolve()
        if not candidate.is_relative_to(base_resolved):
            return None
        return candidate

    def get_upload_path(self, image_id: str) -> Optional[Path]:
        p = self._safe_resolve(self.upload_dir, image_id)
        if p and p.exists():
            return p
        clean_id = image_id.rsplit('.', 1)[0] if '.' in image_id else image_id
        for ext in [".jpg", ".jpeg", ".png", ".webp"]:
            candidate = self._safe_resolve(self.upload_dir, f"{clean_id}{ext}")
            if candidate and candidate.exists():
                return candidate
        return None

    def get_output_path(self, output_id: str) -> Optional[Path]:
        p = self._safe_resolve(self.output_dir, output_id)
        if p and p.exists():
            return p
        clean_id = output_id.rsplit('.', 1)[0] if '.' in output_id else output_id
        for ext in [".png", ".jpg", ".jpeg"]:
            candidate = self._safe_resolve(self.output_dir, f"{clean_id}{ext}")
            if candidate and candidate.exists():
                return candidate
        return None

    def save_output_image(self, pil_image: Image.Image, prefix: str = "result") -> Tuple[str, str]:
        output_id = f"{prefix}_{self.generate_id()}"
        target_path = self.output_dir / f"{output_id}.png"
        pil_image.save(target_path, format="PNG")
        return output_id, str(target_path)

    def save_stage_image(self, pil_image: Image.Image, project_id: str, stage_name: str) -> Tuple[str, str]:
        """Saves intermediate quality-control stage image (e.g. lama_output, color_corrected, texture_refined)."""
        stage_id = f"{stage_name}_{project_id}_{self.generate_id()[:6]}"
        target_path = self.output_dir / f"{stage_id}.png"
        pil_image.save(target_path, format="PNG")
        return stage_id, str(target_path)

    def save_mask(self, mask_bytes: bytes) -> Tuple[str, str]:
        mask_id = f"mask_{self.generate_id()}"
        target_path = self.output_dir / f"{mask_id}.png"
        with open(target_path, "wb") as f:
            f.write(mask_bytes)
        return mask_id, str(target_path)

storage_service = StorageService()
