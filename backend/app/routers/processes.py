
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.process import Process
from app.schemas.process import (
    ProcessCreate,
    ProcessUpdate,
    ProcessResponse,
)

router = APIRouter(
    prefix="/processes",
    tags=["Processes"],
)


@router.post(
    "/",
    response_model=ProcessResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_process(
    process_data: ProcessCreate,
    db: Session = Depends(get_db),
):
    process = Process(**process_data.model_dump())
    db.add(process)

    try:
        db.commit()
        db.refresh(process)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Process name already exists.",
        )

    return process


@router.get("/", response_model=list[ProcessResponse])
def get_processes(db: Session = Depends(get_db)):
    return db.query(Process).order_by(Process.id).all()


@router.get("/{process_id}", response_model=ProcessResponse)
def get_process(
    process_id: int,
    db: Session = Depends(get_db),
):
    process = db.query(Process).filter(Process.id == process_id).first()

    if not process:
        raise HTTPException(status_code=404, detail="Process not found.")

    return process


@router.patch("/{process_id}", response_model=ProcessResponse)
def update_process(
    process_id: int,
    process_data: ProcessUpdate,
    db: Session = Depends(get_db),
):
    process = db.query(Process).filter(Process.id == process_id).first()

    if not process:
        raise HTTPException(status_code=404, detail="Process not found.")

    update_data = process_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(process, field, value)

    try:
        db.commit()
        db.refresh(process)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Process name already exists.",
        )

    return process


@router.delete("/{process_id}")
def deactivate_process(
    process_id: int,
    db: Session = Depends(get_db),
):
    process = db.query(Process).filter(Process.id == process_id).first()

    if not process:
        raise HTTPException(status_code=404, detail="Process not found.")

    process.is_active = False
    db.commit()

    return {"message": "Process deactivated successfully."}
