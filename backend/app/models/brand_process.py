
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class BrandProcess(Base):
    __tablename__ = "brand_processes"

    __table_args__ = (
        UniqueConstraint(
            "brand_id",
            "process_id",
            name="uq_brand_process",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    brand_id: Mapped[int] = mapped_column(
        ForeignKey("brands.id"), nullable=False
    )

    process_id: Mapped[int] = mapped_column(
        ForeignKey("processes.id"), nullable=False
    )

    min_staff: Mapped[int] = mapped_column(
        Integer, default=1, nullable=False
    )

    calendar_type: Mapped[str] = mapped_column(
        String(50),
        default="sundays_and_holidays_off",
        nullable=False,
    )

    working_days: Mapped[list | None] = mapped_column(
        JSON, nullable=True
    )

    works_on_sundays: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    works_on_public_holidays: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    brand = relationship("Brand")
    process = relationship("Process")
