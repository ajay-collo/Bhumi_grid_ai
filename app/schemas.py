from typing import Literal, Optional

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    user_id: Optional[str] = "GUEST_FARMER"
    question: str


class FarmerEligibilityRequest(BaseModel):
    farmer_name: str = Field(min_length=1, max_length=200)
    district: str = Field(min_length=1, max_length=100)
    taluka: str = Field(min_length=1, max_length=100)
    village: str = Field(min_length=1, max_length=100)
    land_area_hectares: float = Field(gt=0, allow_inf_nan=False)
    has_water_source: bool
    receives_pm_kisan: bool
    survey_no: Optional[str] = Field(default=None, max_length=100)


class FarmerRegistrationRequest(BaseModel):
    farmer_name: str = Field(min_length=1, max_length=200)
    district: str = Field(min_length=1, max_length=100)
    taluka: str = Field(min_length=1, max_length=100)
    village: str = Field(min_length=1, max_length=100)
    land_crop_note: Optional[str] = Field(default=None, max_length=500)


class FarmerAuthEventRequest(BaseModel):
    farmer_id: Optional[str] = Field(default=None, max_length=100)
    login_method: Literal[
        "Unique Farmer ID",
        "New Farmer ID",
        "OTP",
        "Mobile/Email OTP",
        "Google",
        "SSO",
        "Demo",
    ]
    status: str = Field(pattern="^(success|not_found|error)$")
