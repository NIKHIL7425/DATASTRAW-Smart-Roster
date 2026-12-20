
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PodBase(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=255)
    lead_id: int | None = None


class PodCreate(PodBase):
    pass


class PodUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=255)
    lead_id: int | None = None
    is_active: bool | None = None


class PodResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    lead_id: int | None
    is_active: bool
    created_at: datetime
