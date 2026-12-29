from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend import ocr_routes


def _app() -> FastAPI:
    app = FastAPI()
    app.include_router(ocr_routes.router)
    return app


def test_jpg_to_pdf_rejects_upload_over_configured_limit(monkeypatch) -> None:
    monkeypatch.setattr(ocr_routes, "MAX_UPLOAD_SIZE_BYTES", 4)

    response = TestClient(_app()).post(
        "/api/ocr/convert/jpg-to-pdf",
        files={"files": ("scan.jpg", b"12345", "image/jpeg")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Each upload must be 15 MB or smaller."


def test_pdf_to_image_rejects_out_of_range_dpi_before_reading_upload() -> None:
    response = TestClient(_app()).post(
        "/api/ocr/convert/pdf-to-image?dpi=301",
        files={"file": ("scan.pdf", b"ignored", "application/pdf")},
    )

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"][-1] == "dpi"
