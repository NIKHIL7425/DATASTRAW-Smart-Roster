
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class WeeklyOffRule(Base):
    __tablename__ = "weekly_off_rules"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    employee_id: Mapped[int] = mapped_column(
        ForeignKey("employees.id"), nullable=False
    )

    day_of_week: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    week_number: Mapped[int | None] = mapped_column(
        Integer, nullable=True
    )

    rule_type: Mapped[str] = mapped_column(
        String(30), default="fixed", nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    employee = relationship("Employee")
