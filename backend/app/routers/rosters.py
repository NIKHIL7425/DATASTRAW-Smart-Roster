
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.roster import Roster
from app.schemas.roster import (
    RosterCreate,
    RosterUpdate,
    RosterResponse,
)

router = APIRouter(
    prefix="/rosters",
    tags=["Rosters"],
)


@router.post(
    "/",
    response_model=RosterResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_roster(
    roster_data: RosterCreate,
    db: Session = Depends(get_db),
):
    if roster_data.end_date < roster_data.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date.",
        )

    roster = Roster(**roster_data.model_dump())

    db.add(roster)
    db.commit()
    db.refresh(roster)

    return roster


@router.get("/", response_model=list[RosterResponse])
def get_rosters(db: Session = Depends(get_db)):
    return db.query(Roster).order_by(
        Roster.year.desc(),
        Roster.month.desc()
    ).all()


@router.get("/{roster_id}", response_model=RosterResponse)
def get_roster(
    roster_id: int,
    db: Session = Depends(get_db),
):
    roster = db.query(Roster).filter(
        Roster.id == roster_id
    ).first()

    if not roster:
        raise HTTPException(
            status_code=404,
            detail="Roster not found.",
        )

    return roster


@router.patch("/{roster_id}", response_model=RosterResponse)
def update_roster(
    roster_id: int,
    roster_data: RosterUpdate,
    db: Session = Depends(get_db),
):
    roster = db.query(Roster).filter(
        Roster.id == roster_id
    ).first()

    if not roster:
        raise HTTPException(
            status_code=404,
            detail="Roster not found.",
        )

    update_data = roster_data.model_dump(exclude_unset=True)

    new_start = update_data.get("start_date", roster.start_date)
    new_end = update_data.get("end_date", roster.end_date)

    if new_end < new_start:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date.",
        )

    for field, value in update_data.items():
        setattr(roster, field, value)

    db.commit()
    db.refresh(roster)

    return roster


@router.delete("/{roster_id}")
def delete_roster(
    roster_id: int,
    db: Session = Depends(get_db),
):
    roster = db.query(Roster).filter(
        Roster.id == roster_id
    ).first()

    if not roster:
        raise HTTPException(
            status_code=404,
            detail="Roster not found.",
        )

    db.delete(roster)
    db.commit()

    return {"message": "Roster deleted successfully."}
