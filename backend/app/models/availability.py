
from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Availability(Base):
    __tablename__ = "employee_availability"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    employee_id: Mapped[int] = mapped_column(
        ForeignKey("employees.id"), nullable=False
    )

    availability_date: Mapped[date] = mapped_column(
        Date, nullable=False, index=True
    )

    status: Mapped[str] = mapped_column(
        String(30), nullable=False
    )

    preferred_shift: Mapped[str | None] = mapped_column(
        String(30), nullable=True
    )

    notes: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )

    is_preferred: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    employee = relationship("Employee")
