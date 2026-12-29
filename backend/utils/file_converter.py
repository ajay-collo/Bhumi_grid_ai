from pathlib import Path

SUPPORTED_IMAGE_TYPES = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
}


def validate_image_format(filename: str, content_type: str | None = None) -> str:
    """Return the normalized image format or reject unsupported uploads."""
    image_format = Path(filename).suffix.lower()
    expected_content_type = SUPPORTED_IMAGE_TYPES.get(image_format)
    if expected_content_type is None:
        raise ValueError("Only JPG, JPEG, and PNG images are supported.")
    if content_type and content_type.lower() not in {
        expected_content_type,
        "application/octet-stream",
    }:
        raise ValueError("The uploaded image content type does not match its format.")
    return "JPEG" if image_format in {".jpg", ".jpeg"} else "PNG"
