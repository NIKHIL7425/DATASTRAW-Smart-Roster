
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class RosterEntryBase(BaseModel):
    roster_id: int
    employee_id: int
    assignment_id: int | None = None
    work_date: date
    status: str = "scheduled"
    shift: str | None = None
    notes: str | None = None


class RosterEntryCreate(RosterEntryBase):
    pass


class RosterEntryUpdate(BaseModel):
    roster_id: int | None = None
    employee_id: int | None = None
    assignment_id: int | None = None
    work_date: date | None = None
    status: str | None = None
    shift: str | None = None
    notes: str | None = None


class RosterEntryResponse(RosterEntryBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
