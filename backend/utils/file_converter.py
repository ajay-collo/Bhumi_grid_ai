from io import BytesIO
from pathlib import Path
from typing import Iterable
from zipfile import ZIP_DEFLATED, ZipFile

import fitz
from PIL import Image, UnidentifiedImageError

SUPPORTED_IMAGE_TYPES = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
}


class ConversionError(ValueError):
    """Raised when an uploaded file cannot be converted."""


def images_to_pdf(images: Iterable[bytes]) -> bytes:
    """Convert one or more JPG or PNG image payloads into a PDF."""
    pages = []
    try:
        for image_data in images:
            try:
                image = Image.open(BytesIO(image_data))
                image.load()
            except (UnidentifiedImageError, OSError) as error:
                raise ConversionError("The uploaded image is invalid or corrupted.") from error
            if image.format not in {"JPEG", "PNG"}:
                image.close()
                raise ConversionError("Only JPG, JPEG, and PNG images are supported.")
            if image.mode != "RGB":
                if "A" in image.getbands() or "transparency" in image.info:
                    rgba_image = image.convert("RGBA")
                    rgb_image = Image.new("RGB", rgba_image.size, "white")
                    rgb_image.paste(rgba_image, mask=rgba_image.getchannel("A"))
                    rgba_image.close()
                    image.close()
                    image = rgb_image
                else:
                    rgb_image = image.convert("RGB")
                    image.close()
                    image = rgb_image
            pages.append(image)

        if not pages:
            raise ConversionError("At least one image is required.")

        with BytesIO() as output:
            pages[0].save(output, format="PDF", save_all=True, append_images=pages[1:])
            return output.getvalue()
    finally:
        for page in pages:
            page.close()


def pdf_to_images(pdf_data: bytes, output_format: str = "jpg", dpi: int = 150) -> list[bytes]:
    """Render every page of a PDF as a JPG or PNG image payload."""
    normalized_format = validate_output_format(output_format)
    if not 72 <= dpi <= 300:
        raise ConversionError("Rendering DPI must be between 72 and 300.")
    try:
        document = fitz.open(stream=pdf_data, filetype="pdf")
    except (fitz.FileDataError, RuntimeError, ValueError) as error:
        raise ConversionError("The uploaded PDF is invalid or corrupted.") from error
    try:
        if document.page_count == 0:
            raise ConversionError("The PDF does not contain any pages.")
        image_format = "jpeg" if normalized_format == "jpg" else "png"
        try:
            return [
                page.get_pixmap(dpi=dpi, alpha=False).tobytes(output=image_format)
                for page in document
            ]
        except (fitz.FileDataError, RuntimeError, ValueError) as error:
            raise ConversionError("The uploaded PDF could not be rendered.") from error
    finally:
        document.close()


def images_to_zip(images: Iterable[bytes], output_format: str) -> bytes:
    """Package rendered PDF pages into a ZIP archive."""
    normalized_format = validate_output_format(output_format)
    output = BytesIO()
    with ZipFile(output, mode="w", compression=ZIP_DEFLATED) as archive:
        for index, image_data in enumerate(images, start=1):
            archive.writestr(f"page-{index}.{normalized_format}", image_data)
    return output.getvalue()


def validate_pdf_upload(filename: str, content_type: str | None = None) -> None:
    """Reject uploads that are not declared as PDF files."""
    if Path(filename).suffix.lower() != ".pdf":
        raise ConversionError("Only PDF files are supported.")
    if content_type and content_type.lower() not in {
        "application/pdf",
        "application/octet-stream",
    }:
        raise ConversionError("The uploaded file content type is not PDF.")


def validate_output_format(output_format: str) -> str:
    """Return a supported PDF page image format."""
    normalized_format = output_format.lower()
    if normalized_format not in {"jpg", "png"}:
        raise ConversionError("Output format must be JPG or PNG.")
    return normalized_format


def validate_image_format(filename: str, content_type: str | None = None) -> str:
    """Return the normalized image format or reject unsupported uploads."""
    image_format = Path(filename).suffix.lower()
    expected_content_type = SUPPORTED_IMAGE_TYPES.get(image_format)
    if expected_content_type is None:
        raise ConversionError("Only JPG, JPEG, and PNG images are supported.")
    validate_image_mime_type(content_type, expected_content_type)
    return "JPEG" if image_format in {".jpg", ".jpeg"} else "PNG"


def validate_image_mime_type(
    content_type: str | None,
    expected_content_type: str,
) -> None:
    """Ensure a declared upload MIME type matches the detected image extension."""
    allowed_types = {expected_content_type, "application/octet-stream"}
    if content_type and content_type.lower() not in allowed_types:
        raise ConversionError("The uploaded image content type does not match its format.")
