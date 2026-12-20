
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class AssignmentBase(BaseModel):
    employee_id: int = Field(gt=0)
    brand_process_id: int = Field(gt=0)
    pod_id: int | None = Field(default=None, gt=0)
    start_date: date
    end_date: date | None = None
    is_primary: bool = False


class AssignmentCreate(AssignmentBase):

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date and self.end_date < self.start_date:
            raise ValueError("End date cannot be before start date.")
        return self


class AssignmentUpdate(BaseModel):
    employee_id: int | None = Field(default=None, gt=0)
    brand_process_id: int | None = Field(default=None, gt=0)
    pod_id: int | None = Field(default=None, gt=0)
    start_date: date | None = None
    end_date: date | None = None
    is_primary: bool | None = None
    is_active: bool | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.start_date and self.end_date:
            if self.end_date < self.start_date:
                raise ValueError("End date cannot be before start date.")
        return self


class AssignmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    brand_process_id: int
    pod_id: int | None
    start_date: date
    end_date: date | None
    is_primary: bool
    is_active: bool
    created_at: datetime
