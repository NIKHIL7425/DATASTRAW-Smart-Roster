
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class RosterValidation(Base):
    __tablename__ = "roster_validations"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    roster_id: Mapped[int] = mapped_column(
        ForeignKey("rosters.id"), nullable=False, index=True
    )

    employee_id: Mapped[int | None] = mapped_column(
        ForeignKey("employees.id"), nullable=True
    )

    validation_type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )

    severity: Mapped[str] = mapped_column(
        String(20), default="warning", nullable=False
    )

    message: Mapped[str] = mapped_column(
        Text, nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20), default="open", nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    roster = relationship("Roster")
    employee = relationship("Employee")
