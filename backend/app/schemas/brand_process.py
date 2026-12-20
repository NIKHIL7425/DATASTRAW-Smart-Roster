
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class BrandProcessCreate(BaseModel):
    brand_id: int
    process_id: int
    min_staff: int = Field(default=1, ge=1)
    calendar_type: str = "sundays_and_holidays_off"
    working_days: list[int] | None = None
    works_on_sundays: bool = False
    works_on_public_holidays: bool = False
    is_active: bool = True


class BrandProcessUpdate(BaseModel):
    brand_id: int | None = None
    process_id: int | None = None
    min_staff: int | None = Field(default=None, ge=1)
    calendar_type: str | None = None
    working_days: list[int] | None = None
    works_on_sundays: bool | None = None
    works_on_public_holidays: bool | None = None
    is_active: bool | None = None


class BrandProcessResponse(BaseModel):
    id: int
    brand_id: int
    process_id: int
    min_staff: int
    calendar_type: str
    working_days: list[int] | None
    works_on_sundays: bool
    works_on_public_holidays: bool
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
