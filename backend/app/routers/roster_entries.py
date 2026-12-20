
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.roster_entry import RosterEntry
from app.models.roster import Roster
from app.models.employee import Employee
from app.models.assignment import Assignment

from app.schemas.roster_entry import (
    RosterEntryCreate,
    RosterEntryUpdate,
    RosterEntryResponse
)

router = APIRouter(
    prefix="/roster-entries",
    tags=["Roster Entries"]
)


def validate_references(db, data):
    if "roster_id" in data:
        roster = db.query(Roster).filter(
            Roster.id == data["roster_id"]
        ).first()

        if not roster:
            raise HTTPException(status_code=404, detail="Roster not found")

    if "employee_id" in data:
        employee = db.query(Employee).filter(
            Employee.id == data["employee_id"]
        ).first()

        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")

    if "assignment_id" in data and data["assignment_id"] is not None:
        assignment = db.query(Assignment).filter(
            Assignment.id == data["assignment_id"]
        ).first()

        if not assignment:
            raise HTTPException(status_code=404, detail="Assignment not found")


@router.post("/", response_model=RosterEntryResponse, status_code=201)
def create_roster_entry(
    entry: RosterEntryCreate,
    db: Session = Depends(get_db)
):
    data = entry.model_dump()

    validate_references(db, data)

    roster = db.query(Roster).filter(
        Roster.id == data["roster_id"]
    ).first()

    if not (roster.start_date <= data["work_date"] <= roster.end_date):
        raise HTTPException(
            status_code=400,
            detail="Work date must be within the roster date range"
        )

    new_entry = RosterEntry(**data)

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


@router.get("/", response_model=list[RosterEntryResponse])
def get_roster_entries(
    db: Session = Depends(get_db)
):
    return db.query(RosterEntry).order_by(
        RosterEntry.work_date.asc()
    ).all()


@router.get("/{entry_id}", response_model=RosterEntryResponse)
def get_roster_entry(
    entry_id: int,
    db: Session = Depends(get_db)
):
    entry = db.query(RosterEntry).filter(
        RosterEntry.id == entry_id
    ).first()

    if not entry:
        raise HTTPException(status_code=404, detail="Roster entry not found")

    return entry


@router.patch("/{entry_id}", response_model=RosterEntryResponse)
def update_roster_entry(
    entry_id: int,
    entry_data: RosterEntryUpdate,
    db: Session = Depends(get_db)
):
    entry = db.query(RosterEntry).filter(
        RosterEntry.id == entry_id
    ).first()

    if not entry:
        raise HTTPException(status_code=404, detail="Roster entry not found")

    update_data = entry_data.model_dump(exclude_unset=True)

    validate_references(db, update_data)

    roster_id = update_data.get("roster_id", entry.roster_id)
    work_date = update_data.get("work_date", entry.work_date)

    roster = db.query(Roster).filter(
        Roster.id == roster_id
    ).first()

    if not (roster.start_date <= work_date <= roster.end_date):
        raise HTTPException(
            status_code=400,
            detail="Work date must be within the roster date range"
        )

    for key, value in update_data.items():
        setattr(entry, key, value)

    db.commit()
    db.refresh(entry)

    return entry


@router.delete("/{entry_id}")
def delete_roster_entry(
    entry_id: int,
    db: Session = Depends(get_db)
):
    entry = db.query(RosterEntry).filter(
        RosterEntry.id == entry_id
    ).first()

    if not entry:
        raise HTTPException(status_code=404, detail="Roster entry not found")

    db.delete(entry)
    db.commit()

    return {"message": "Roster entry deleted successfully"}
