
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.pod import Pod
from app.models.employee import Employee
from app.schemas.pod import (
    PodCreate,
    PodUpdate,
    PodResponse,
)

router = APIRouter(
    prefix="/pods",
    tags=["Pods"],
)


@router.post(
    "/",
    response_model=PodResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_pod(
    pod_data: PodCreate,
    db: Session = Depends(get_db),
):
    if pod_data.lead_id is not None:
        lead = db.query(Employee).filter(
            Employee.id == pod_data.lead_id,
            Employee.is_active.is_(True),
        ).first()

        if not lead:
            raise HTTPException(
                status_code=400,
                detail="Pod lead must be an active employee.",
            )

    pod = Pod(**pod_data.model_dump())
    db.add(pod)

    try:
        db.commit()
        db.refresh(pod)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Pod name already exists or lead is invalid.",
        )

    return pod


@router.get("/", response_model=list[PodResponse])
def get_pods(db: Session = Depends(get_db)):
    return db.query(Pod).order_by(Pod.id).all()


@router.get("/{pod_id}", response_model=PodResponse)
def get_pod(
    pod_id: int,
    db: Session = Depends(get_db),
):
    pod = db.query(Pod).filter(Pod.id == pod_id).first()

    if not pod:
        raise HTTPException(status_code=404, detail="Pod not found.")

    return pod


@router.patch("/{pod_id}", response_model=PodResponse)
def update_pod(
    pod_id: int,
    pod_data: PodUpdate,
    db: Session = Depends(get_db),
):
    pod = db.query(Pod).filter(Pod.id == pod_id).first()

    if not pod:
        raise HTTPException(status_code=404, detail="Pod not found.")

    update_data = pod_data.model_dump(exclude_unset=True)

    if "lead_id" in update_data and update_data["lead_id"] is not None:
        lead = db.query(Employee).filter(
            Employee.id == update_data["lead_id"],
            Employee.is_active.is_(True),
        ).first()

        if not lead:
            raise HTTPException(
                status_code=400,
                detail="Pod lead must be an active employee.",
            )

    for field, value in update_data.items():
        setattr(pod, field, value)

    try:
        db.commit()
        db.refresh(pod)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Pod name already exists or lead is invalid.",
        )

    return pod


@router.delete("/{pod_id}")
def deactivate_pod(
    pod_id: int,
    db: Session = Depends(get_db),
):
    pod = db.query(Pod).filter(Pod.id == pod_id).first()

    if not pod:
        raise HTTPException(status_code=404, detail="Pod not found.")

    pod.is_active = False
    db.commit()

    return {"message": "Pod deactivated successfully."}
