from io import BytesIO

import fitz
from PIL import Image

from backend.utils.file_converter import images_to_pdf, pdf_to_images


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


def test_pdf_to_jpg_renders_page() -> None:
    pdf = images_to_pdf([_image_bytes()])

    rendered_images = pdf_to_images(pdf, "jpg")

    assert len(rendered_images) == 1
    assert Image.open(BytesIO(rendered_images[0])).format == "JPEG"


def test_pdf_to_png_renders_page() -> None:
    pdf = images_to_pdf([_image_bytes()])

    rendered_images = pdf_to_images(pdf, "png")

    assert len(rendered_images) == 1
    assert Image.open(BytesIO(rendered_images[0])).format == "PNG"
