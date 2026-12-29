from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.farmer import routes


def _app() -> FastAPI:
    app = FastAPI()
    app.include_router(routes.router)
    return app


def test_farmer_registration_rejects_blank_required_fields() -> None:
    response = TestClient(_app()).post(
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


def test_duplicate_farmer_registration_returns_existing_id(monkeypatch) -> None:
    monkeypatch.setattr(
        routes,
        "save_farmer",
        lambda *args, **kwargs: ("MH-PUN-2026-ABC123", True, "2026-12-29T00:00:00+00:00"),
    )
    response = TestClient(_app()).post(
        "/api/farmer",
        json={
            "farmer_name": "A Farmer",
            "district": "Pune",
            "taluka": "Haveli",
            "village": "Example",
        },
    )

    assert response.status_code == 200
    assert response.json()["farmer_id"] == "MH-PUN-2026-ABC123"
    assert response.json()["is_existing"] is True


def test_login_audit_endpoint_records_event(monkeypatch) -> None:
    recorded = {}

    def record(farmer_id, login_method, status):
        recorded.update(farmer_id=farmer_id, login_method=login_method, status=status)

    monkeypatch.setattr(routes, "record_auth_event", record)
    response = TestClient(_app()).post(
        "/api/farmer/auth-event",
        json={"farmer_id": "MH-PUN-2026-ABC123", "login_method": "Demo", "status": "success"},
    )

    assert response.status_code == 200
    assert response.json() == {"recorded": True}
    assert recorded == {
        "farmer_id": "MH-PUN-2026-ABC123",
        "login_method": "Demo",
        "status": "success",
    }


def test_farmer_stats_endpoint_returns_repository_summary(monkeypatch) -> None:
    expected = {
        "total_ids_created": 2,
        "total_logins": 1,
        "unique_farmers_logged_in": 1,
        "logins_by_method": {"Demo": 1},
        "ids_by_district": {"Pune": 2},
        "ids_by_date": [],
        "recent_activity_count": {"24h": 1, "7d": 1},
    }
    monkeypatch.setattr(routes, "get_farmer_stats", lambda: expected)

    response = TestClient(_app()).get("/api/farmer/stats")

    assert response.status_code == 200
    assert response.json() == expected
