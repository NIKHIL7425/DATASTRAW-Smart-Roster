
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.leave import Leave
from app.models.employee import Employee
from app.schemas.leave import (
    LeaveCreate,
    LeaveUpdate,
    LeaveResponse,
)

router = APIRouter(
    prefix="/leaves",
    tags=["Leave Management"],
)


def validate_employee(employee_id: int, db: Session):
    employee = db.query(Employee).filter(
        Employee.id == employee_id,
        Employee.is_active.is_(True),
    ).first()

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Active employee not found.",
        )


@router.post(
    "/",
    response_model=LeaveResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_leave(
    data: LeaveCreate,
    db: Session = Depends(get_db),
):
    validate_employee(data.employee_id, db)

    leave = Leave(**data.model_dump())
    db.add(leave)
    db.commit()
    db.refresh(leave)

    return leave


@router.get("/", response_model=list[LeaveResponse])
def get_all_leaves(db: Session = Depends(get_db)):
    return db.query(Leave).order_by(Leave.id).all()


@router.get("/{leave_id}", response_model=LeaveResponse)
def get_leave(
    leave_id: int,
    db: Session = Depends(get_db),
):
    leave = db.query(Leave).filter(
        Leave.id == leave_id
    ).first()

    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found.")

    return leave


@router.patch("/{leave_id}", response_model=LeaveResponse)
def update_leave(
    leave_id: int,
    data: LeaveUpdate,
    db: Session = Depends(get_db),
):
    leave = db.query(Leave).filter(
        Leave.id == leave_id
    ).first()

    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found.")

    updates = data.model_dump(exclude_unset=True)

    new_start = updates.get("start_date", leave.start_date)
    new_end = updates.get("end_date", leave.end_date)

    if new_end < new_start:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date.",
        )

    if "approved_by" in updates and updates["approved_by"] is not None:
        validate_employee(updates["approved_by"], db)

    for field, value in updates.items():
        setattr(leave, field, value)

    db.commit()
    db.refresh(leave)

    return leave


@router.delete("/{leave_id}")
def delete_leave(
    leave_id: int,
    db: Session = Depends(get_db),
):
    leave = db.query(Leave).filter(
        Leave.id == leave_id
    ).first()

    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found.")

    db.delete(leave)
    db.commit()

    return {"message": "Leave record deleted successfully."}
