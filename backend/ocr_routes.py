import re
from pathlib import Path

from fastapi import APIRouter, File, HTTPException, Response, UploadFile

from backend.utils.file_converter import (
    ConversionError,
    images_to_pdf,
    validate_image_format,
)

router = APIRouter()


def _safe_pdf_filename(filename: str | None) -> str:
    filename = (filename or "").replace("\\", "/")
    stem = Path(filename).stem
    safe_stem = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("._-")
    return f"{safe_stem or 'converted'}.pdf"


@router.post("/api/ocr/convert/jpg-to-pdf")
async def convert_jpg_to_pdf(files: list[UploadFile] = File(...)) -> Response:
    if not files:
        raise HTTPException(status_code=400, detail="At least one image is required.")

    image_payloads = []
    try:
        for upload in files:
            validate_image_format(upload.filename or "", upload.content_type)
            image_payloads.append(await upload.read())
        pdf_data = images_to_pdf(image_payloads)
    except ConversionError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    return Response(
        content=pdf_data,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{_safe_pdf_filename(files[0].filename)}"'
        },
    )
