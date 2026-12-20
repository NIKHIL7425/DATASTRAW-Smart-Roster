
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.holiday import Holiday
from app.schemas.holiday import (
    HolidayCreate,
    HolidayUpdate,
    HolidayResponse,
)

router = APIRouter(
    prefix="/holidays",
    tags=["Holiday Management"],
)


@router.post(
    "/",
    response_model=HolidayResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_holiday(
    data: HolidayCreate,
    db: Session = Depends(get_db),
):
    existing = db.query(Holiday).filter(
        Holiday.holiday_date == data.holiday_date,
        Holiday.location == data.location,
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Holiday already exists for this date and location.",
        )

    holiday = Holiday(**data.model_dump())
    db.add(holiday)
    db.commit()
    db.refresh(holiday)

    return holiday


@router.get("/", response_model=list[HolidayResponse])
def get_all_holidays(db: Session = Depends(get_db)):
    return db.query(Holiday).order_by(Holiday.holiday_date).all()


@router.get("/{holiday_id}", response_model=HolidayResponse)
def get_holiday(
    holiday_id: int,
    db: Session = Depends(get_db),
):
    holiday = db.query(Holiday).filter(
        Holiday.id == holiday_id
    ).first()

    if not holiday:
        raise HTTPException(status_code=404, detail="Holiday not found.")

    return holiday


@router.patch("/{holiday_id}", response_model=HolidayResponse)
def update_holiday(
    holiday_id: int,
    data: HolidayUpdate,
    db: Session = Depends(get_db),
):
    holiday = db.query(Holiday).filter(
        Holiday.id == holiday_id
    ).first()

    if not holiday:
        raise HTTPException(status_code=404, detail="Holiday not found.")

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(holiday, field, value)

    db.commit()
    db.refresh(holiday)

    return holiday


@router.delete("/{holiday_id}")
def delete_holiday(
    holiday_id: int,
    db: Session = Depends(get_db),
):
    holiday = db.query(Holiday).filter(
        Holiday.id == holiday_id
    ).first()

    if not holiday:
        raise HTTPException(status_code=404, detail="Holiday not found.")

    db.delete(holiday)
    db.commit()

    return {"message": "Holiday deleted successfully."}
