import io
import zipfile
import pytest
from PIL import Image
from backend.services.storage import storage_service

def test_batch_zip_creation():
    # Create two test output images
    img1 = Image.new("RGB", (50, 50), color="red")
    img2 = Image.new("RGB", (50, 50), color="blue")
    id1, path1 = storage_service.save_output_image(img1, prefix="test1")
    id2, path2 = storage_service.save_output_image(img2, prefix="test2")

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as z:
        z.write(path1, arcname="photo_01.png")
        z.write(path2, arcname="photo_02.png")

    buffer.seek(0)
    assert zipfile.is_zipfile(buffer)
    with zipfile.ZipFile(buffer, "r") as z:
        names = z.namelist()
        assert "photo_01.png" in names
        assert "photo_02.png" in names
