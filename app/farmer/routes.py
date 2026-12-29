from fastapi import APIRouter, HTTPException

from app.database import is_database_error
from app.farmer.auth_repository import record_auth_event
from app.farmer.eligibility import scheme_eligibility
from app.farmer.repository import get_farmer, save_farmer
from app.farmer.stats_repository import get_farmer_stats
from app.schemas import (
    FarmerAuthEventRequest,
    FarmerEligibilityRequest,
    FarmerRegistrationRequest,
)


router = APIRouter(prefix="/api/farmer", tags=["farmer"])


def clean_registration(request: FarmerRegistrationRequest) -> dict:
    details = request.model_dump()
    for field in ("farmer_name", "district", "taluka", "village"):
        details[field] = details[field].strip()
        if not details[field]:
            raise HTTPException(status_code=422, detail=f"{field} must not be blank")
    details["land_crop_note"] = (
        details["land_crop_note"].strip() or None
        if details["land_crop_note"] is not None
        else None
    )
    return details


@router.post("")
async def create_farmer(request: FarmerRegistrationRequest):
    details = clean_registration(request)
    try:
        farmer_id, is_existing, created_at = save_farmer(
            details,
            {},
            created_source="registration",
        )
    except RuntimeError as error:
        if str(error) == "POSTGRES_NOT_CONFIGURED":
            raise HTTPException(status_code=503, detail="PostgreSQL backend is not configured")
        raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
    except Exception as error:
        if is_database_error(error):
            raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
        raise

    return {
        "farmer_id": farmer_id,
        "is_existing": is_existing,
        "created_at": created_at,
        "details": details,
        "eligibility": {},
    }


@router.post("/check-eligibility")
async def check_eligibility(request: FarmerEligibilityRequest):
    details = request.model_dump()
    for field in ("farmer_name", "district", "taluka", "village"):
        details[field] = details[field].strip()
        if not details[field]:
            raise HTTPException(status_code=422, detail=f"{field} must not be blank")
    if details["survey_no"] is not None:
        details["survey_no"] = details["survey_no"].strip() or None
    details["land_area_hectares"] = round(details["land_area_hectares"], 6)

    try:
        farmer_id, is_existing, created_at = save_farmer(
            details,
            scheme_eligibility(details),
            created_source="quiz",
        )
    except RuntimeError as error:
        if str(error) == "POSTGRES_NOT_CONFIGURED":
            raise HTTPException(status_code=503, detail="PostgreSQL backend is not configured")
        raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
    except Exception as error:
        if is_database_error(error):
            raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
        raise

    return {
        "farmer_id": farmer_id,
        "is_existing": is_existing,
        "created_at": created_at,
        "eligibility": scheme_eligibility(details),
    }


@router.post("/auth-event")
async def auth_event(request: FarmerAuthEventRequest):
    try:
        record_auth_event(request.farmer_id, request.login_method, request.status)
    except RuntimeError as error:
        if str(error) == "POSTGRES_NOT_CONFIGURED":
            raise HTTPException(status_code=503, detail="PostgreSQL backend is not configured")
        raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
    except Exception as error:
        if is_database_error(error):
            raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
        raise
    return {"recorded": True}


@router.get("/stats")
async def farmer_stats():
    try:
        return get_farmer_stats()
    except RuntimeError as error:
        if str(error) == "POSTGRES_NOT_CONFIGURED":
            raise HTTPException(status_code=503, detail="PostgreSQL backend is not configured")
        raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
    except Exception as error:
        if is_database_error(error):
            raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
        raise


@router.get("/{farmer_id}")
async def farmer_lookup(farmer_id: str):
    try:
        farmer = get_farmer(farmer_id)
    except RuntimeError as error:
        if str(error) == "POSTGRES_NOT_CONFIGURED":
            raise HTTPException(status_code=503, detail="PostgreSQL backend is not configured")
        raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
    except Exception as error:
        if is_database_error(error):
            raise HTTPException(status_code=503, detail="PostgreSQL backend unavailable") from error
        raise
    if farmer is None:
        raise HTTPException(status_code=404, detail="Farmer ID not found")
    return farmer
