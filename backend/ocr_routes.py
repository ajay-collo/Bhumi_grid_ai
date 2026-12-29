import re
from pathlib import Path
from urllib.parse import quote

from fastapi import APIRouter, File, HTTPException, Query, Response, UploadFile

from backend.utils.file_converter import (
    ConversionError,
    images_to_pdf,
    images_to_zip,
    pdf_to_images,
    validate_image_format,
    validate_output_format,
    validate_pdf_upload,
)

router = APIRouter()
MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024


async def _read_upload(upload: UploadFile) -> bytes:
    contents = await upload.read(MAX_UPLOAD_SIZE_BYTES + 1)
    if len(contents) > MAX_UPLOAD_SIZE_BYTES:
        raise ConversionError("Each upload must be 15 MB or smaller.")
    return contents


def _safe_pdf_filename(filename: str | None) -> str:
    filename = (filename or "").replace("\\", "/")
    stem = Path(filename).stem
    safe_stem = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("._-")
    truncated_stem = safe_stem[:100].rstrip("._-")
    return f"{truncated_stem or 'converted'}.pdf"


def _content_disposition(filename: str) -> str:
    quoted_filename = quote(filename, safe="._-")
    return f"attachment; filename=\"{quoted_filename}\""


@router.post("/api/ocr/convert/jpg-to-pdf")
async def convert_jpg_to_pdf(files: list[UploadFile] = File(...)) -> Response:
    if not files:
        raise HTTPException(status_code=400, detail="At least one image is required.")

    image_payloads = []
    total_size = 0
    try:
        for upload in files:
            validate_image_format(upload.filename or "", upload.content_type)
            image_data = await _read_upload(upload)
            total_size += len(image_data)
            if total_size > MAX_UPLOAD_SIZE_BYTES:
                raise ConversionError("The combined image uploads must be 15 MB or smaller.")
            image_payloads.append(image_data)
        pdf_data = images_to_pdf(image_payloads)
    except ConversionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    return Response(
        content=pdf_data,
        media_type="application/pdf",
        headers={
            "Content-Disposition": _content_disposition(
                _safe_pdf_filename(files[0].filename)
            )
        },
    )


@router.post("/api/ocr/convert/pdf-to-image")
async def convert_pdf_to_image(
    file: UploadFile = File(...),
    format: str = "jpg",
    dpi: int = Query(default=150, ge=72, le=300),
) -> Response:
    try:
        validate_pdf_upload(file.filename or "", file.content_type)
        output_format = validate_output_format(format)
        images = pdf_to_images(await _read_upload(file), output_format, dpi=dpi)
    except ConversionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    if len(images) == 1:
        extension = "jpg" if output_format == "jpg" else "png"
        return Response(
            content=images[0],
            media_type="image/jpeg" if extension == "jpg" else "image/png",
            headers={"Content-Disposition": _content_disposition(f"page-1.{extension}")},
        )

    archive = images_to_zip(images, output_format)
    return Response(
        content=archive,
        media_type="application/zip",
        headers={"Content-Disposition": _content_disposition("converted.zip")},
    )
