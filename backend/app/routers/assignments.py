
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.assignment import Assignment
from app.models.employee import Employee
from app.models.brand_process import BrandProcess
from app.models.pod import Pod
from app.schemas.assignment import (
    AssignmentCreate,
    AssignmentUpdate,
    AssignmentResponse,
)

router = APIRouter(
    prefix="/assignments",
    tags=["Assignments"],
)


def validate_assignment_references(data, db):
    employee = db.query(Employee).filter(
        Employee.id == data.employee_id,
        Employee.is_active.is_(True),
    ).first()

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Active employee not found.",
        )

    brand_process = db.query(BrandProcess).filter(
        BrandProcess.id == data.brand_process_id,
        BrandProcess.is_active.is_(True),
    ).first()

    if not brand_process:
        raise HTTPException(
            status_code=404,
            detail="Active brand process not found.",
        )

    if data.pod_id is not None:
        pod = db.query(Pod).filter(
            Pod.id == data.pod_id,
            Pod.is_active.is_(True),
        ).first()

        if not pod:
            raise HTTPException(
                status_code=404,
                detail="Active pod not found.",
            )


@router.post(
    "/",
    response_model=AssignmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_assignment(
    data: AssignmentCreate,
    db: Session = Depends(get_db),
):
    validate_assignment_references(data, db)

    assignment = Assignment(**data.model_dump())

    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return assignment


@router.get("/", response_model=list[AssignmentResponse])
def get_assignments(db: Session = Depends(get_db)):
    return db.query(Assignment).order_by(Assignment.id).all()


@router.get("/{assignment_id}", response_model=AssignmentResponse)
def get_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
):
    assignment = db.query(Assignment).filter(
        Assignment.id == assignment_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found.",
        )

    return assignment


@router.patch("/{assignment_id}", response_model=AssignmentResponse)
def update_assignment(
    assignment_id: int,
    data: AssignmentUpdate,
    db: Session = Depends(get_db),
):
    assignment = db.query(Assignment).filter(
        Assignment.id == assignment_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found.",
        )

    updates = data.model_dump(exclude_unset=True)

    new_employee_id = updates.get(
        "employee_id", assignment.employee_id
    )
    new_brand_process_id = updates.get(
        "brand_process_id", assignment.brand_process_id
    )
    new_pod_id = updates.get("pod_id", assignment.pod_id)

    if "employee_id" in updates or "brand_process_id" in updates or "pod_id" in updates:
        class ReferenceData:
            employee_id = new_employee_id
            brand_process_id = new_brand_process_id
            pod_id = new_pod_id

        validate_assignment_references(ReferenceData, db)

    new_start_date = updates.get("start_date", assignment.start_date)
    new_end_date = updates.get("end_date", assignment.end_date)

    if new_end_date and new_end_date < new_start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date.",
        )

    for field, value in updates.items():
        setattr(assignment, field, value)

    db.commit()
    db.refresh(assignment)

    return assignment


@router.delete("/{assignment_id}")
def deactivate_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
):
    assignment = db.query(Assignment).filter(
        Assignment.id == assignment_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found.",
        )

    assignment.is_active = False
    db.commit()

    return {"message": "Assignment deactivated successfully."}
