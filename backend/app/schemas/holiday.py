
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field


class HolidayCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    holiday_date: date
    location: str = Field(default="India", max_length=100)
    description: str | None = None


class HolidayUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    holiday_date: date | None = None
    location: str | None = Field(default=None, max_length=100)
    description: str | None = None


class HolidayResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    holiday_date: date
    location: str
    description: str | None
    created_at: datetime
