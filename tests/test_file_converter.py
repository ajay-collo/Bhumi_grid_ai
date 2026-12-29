from io import BytesIO

import fitz
from PIL import Image

from backend.utils.file_converter import images_to_pdf


def _image_bytes(image_format: str = "JPEG", color: str = "white") -> bytes:
    buffer = BytesIO()
    Image.new("RGB", (16, 16), color).save(buffer, format=image_format)
    return buffer.getvalue()


def test_images_to_pdf_converts_jpeg() -> None:
    pdf = images_to_pdf([_image_bytes()])

    assert pdf.startswith(b"%PDF-")


def test_images_to_pdf_merges_images_into_pages() -> None:
    pdf = images_to_pdf([_image_bytes(color="white"), _image_bytes(color="black")])

    with fitz.open(stream=pdf, filetype="pdf") as document:
        assert document.page_count == 2
