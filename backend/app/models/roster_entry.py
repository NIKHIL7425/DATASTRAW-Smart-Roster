
from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class RosterEntry(Base):
    __tablename__ = "roster_entries"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    roster_id: Mapped[int] = mapped_column(
        ForeignKey("rosters.id"), nullable=False, index=True
    )

    employee_id: Mapped[int] = mapped_column(
        ForeignKey("employees.id"), nullable=False, index=True
    )

    assignment_id: Mapped[int | None] = mapped_column(
        ForeignKey("assignments.id"), nullable=True
    )

    work_date: Mapped[date] = mapped_column(
        Date, nullable=False, index=True
    )

    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="scheduled"
    )

    shift: Mapped[str | None] = mapped_column(
        String(30), nullable=True
    )

    notes: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    roster = relationship("Roster")
    employee = relationship("Employee")
    assignment = relationship("Assignment")
