from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.farmer import routes


def test_farmer_registration_rejects_blank_required_fields() -> None:
    app = FastAPI()
    app.include_router(routes.router)
    response = TestClient(app).post(
        "/api/farmer",
        json={
            "farmer_name": " ",
            "district": "Pune",
            "taluka": "Haveli",
            "village": "Example",
        },
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "farmer_name must not be blank"
