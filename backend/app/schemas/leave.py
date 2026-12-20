
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator


class LeaveBase(BaseModel):
    employee_id: int = Field(gt=0)
    start_date: date
    end_date: date
    leave_type: str = Field(min_length=1, max_length=30)
    reason: str | None = None


class LeaveCreate(LeaveBase):
    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("End date cannot be before start date.")
        return self


class LeaveUpdate(BaseModel):
    start_date: date | None = None
    end_date: date | None = None
    leave_type: str | None = Field(default=None, min_length=1, max_length=30)
    status: str | None = Field(default=None, max_length=30)
    reason: str | None = None
    approved_by: int | None = Field(default=None, gt=0)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_date and self.end_date:
            if self.end_date < self.start_date:
                raise ValueError("End date cannot be before start date.")
        return self


class LeaveResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    start_date: date
    end_date: date
    leave_type: str
    status: str
    reason: str | None
    approved_by: int | None
    created_at: datetime
