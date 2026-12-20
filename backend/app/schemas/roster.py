
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class RosterBase(BaseModel):
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2000, le=2100)
    start_date: date
    end_date: date
    status: str = "draft"
    generated_by: int | None = None


class RosterCreate(RosterBase):
    pass


class RosterUpdate(BaseModel):
    month: int | None = Field(default=None, ge=1, le=12)
    year: int | None = Field(default=None, ge=2000, le=2100)
    start_date: date | None = None
    end_date: date | None = None
    status: str | None = None
    generated_by: int | None = None


class RosterResponse(RosterBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
