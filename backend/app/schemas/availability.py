
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field


class AvailabilityBase(BaseModel):
    employee_id: int = Field(gt=0)
    availability_date: date
    status: str = Field(min_length=1, max_length=30)
    preferred_shift: str | None = Field(default=None, max_length=30)
    notes: str | None = Field(default=None, max_length=255)
    is_preferred: bool = False


class AvailabilityCreate(AvailabilityBase):
    pass


class AvailabilityUpdate(BaseModel):
    employee_id: int | None = Field(default=None, gt=0)
    availability_date: date | None = None
    status: str | None = Field(default=None, min_length=1, max_length=30)
    preferred_shift: str | None = Field(default=None, max_length=30)
    notes: str | None = Field(default=None, max_length=255)
    is_preferred: bool | None = None


class AvailabilityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    availability_date: date
    status: str
    preferred_shift: str | None
    notes: str | None
    is_preferred: bool
    created_at: datetime
