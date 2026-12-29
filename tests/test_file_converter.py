from io import BytesIO

import fitz
import pytest
from PIL import Image

from backend.utils.file_converter import (
    ConversionError,
    images_to_pdf,
    pdf_to_images,
    validate_image_format,
    validate_output_format,
    validate_pdf_upload,
)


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


def test_rejects_unsupported_upload_and_output_formats() -> None:
    with pytest.raises(ConversionError):
        validate_image_format("scan.gif", "image/gif")
    with pytest.raises(ConversionError):
        validate_pdf_upload("scan.jpg", "image/jpeg")
    with pytest.raises(ConversionError):
        validate_output_format("gif")


def test_rejects_corrupt_image_and_pdf_payloads() -> None:
    with pytest.raises(ConversionError, match="invalid or corrupted"):
        images_to_pdf([b"not an image"])
    with pytest.raises(ConversionError, match="invalid or corrupted"):
        pdf_to_images(b"not a PDF")
