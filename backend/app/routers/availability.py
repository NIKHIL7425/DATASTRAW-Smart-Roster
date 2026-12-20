
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.availability import Availability
from app.models.employee import Employee
from app.schemas.availability import (
    AvailabilityCreate,
    AvailabilityUpdate,
    AvailabilityResponse,
)

router = APIRouter(
    prefix="/availability",
    tags=["Availability"],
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
    response_model=AvailabilityResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_availability(
    data: AvailabilityCreate,
    db: Session = Depends(get_db),
):
    validate_employee(data.employee_id, db)

    availability = Availability(**data.model_dump())
    db.add(availability)
    db.commit()
    db.refresh(availability)

    return availability


@router.get("/", response_model=list[AvailabilityResponse])
def get_all_availability(db: Session = Depends(get_db)):
    return db.query(Availability).order_by(Availability.id).all()


@router.get("/{availability_id}", response_model=AvailabilityResponse)
def get_availability(
    availability_id: int,
    db: Session = Depends(get_db),
):
    availability = db.query(Availability).filter(
        Availability.id == availability_id
    ).first()

    if not availability:
        raise HTTPException(
            status_code=404,
            detail="Availability record not found.",
        )

    return availability


@router.patch("/{availability_id}", response_model=AvailabilityResponse)
def update_availability(
    availability_id: int,
    data: AvailabilityUpdate,
    db: Session = Depends(get_db),
):
    availability = db.query(Availability).filter(
        Availability.id == availability_id
    ).first()

    if not availability:
        raise HTTPException(
            status_code=404,
            detail="Availability record not found.",
        )

    updates = data.model_dump(exclude_unset=True)

    if "employee_id" in updates:
        validate_employee(updates["employee_id"], db)

    for field, value in updates.items():
        setattr(availability, field, value)

    db.commit()
    db.refresh(availability)

    return availability


@router.delete("/{availability_id}")
def delete_availability(
    availability_id: int,
    db: Session = Depends(get_db),
):
    availability = db.query(Availability).filter(
        Availability.id == availability_id
    ).first()

    if not availability:
        raise HTTPException(
            status_code=404,
            detail="Availability record not found.",
        )

    db.delete(availability)
    db.commit()

    return {"message": "Availability record deleted successfully."}
