
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.brand_process import BrandProcess
from app.models.brand import Brand
from app.models.process import Process
from app.schemas.brand_process import (
    BrandProcessCreate,
    BrandProcessUpdate,
    BrandProcessResponse,
)

router = APIRouter(prefix="/brand-processes", tags=["Brand Processes"])


@router.post("/", response_model=BrandProcessResponse, status_code=201)
def create_brand_process(
    data: BrandProcessCreate,
    db: Session = Depends(get_db),
):
    brand = db.query(Brand).filter(
        Brand.id == data.brand_id,
        Brand.is_active == True
    ).first()

    if not brand:
        raise HTTPException(status_code=404, detail="Active brand not found.")

    process = db.query(Process).filter(
        Process.id == data.process_id,
        Process.is_active == True
    ).first()

    if not process:
        raise HTTPException(status_code=404, detail="Active process not found.")

    existing = db.query(BrandProcess).filter(
        BrandProcess.brand_id == data.brand_id,
        BrandProcess.process_id == data.process_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="This brand-process combination already exists."
        )

    brand_process = BrandProcess(**data.model_dump())
    db.add(brand_process)
    db.commit()
    db.refresh(brand_process)

    return brand_process


@router.get("/", response_model=list[BrandProcessResponse])
def get_brand_processes(db: Session = Depends(get_db)):
    return db.query(BrandProcess).all()


@router.get("/{brand_process_id}", response_model=BrandProcessResponse)
def get_brand_process(
    brand_process_id: int,
    db: Session = Depends(get_db),
):
    item = db.query(BrandProcess).filter(
        BrandProcess.id == brand_process_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Brand process not found.")

    return item


@router.patch("/{brand_process_id}", response_model=BrandProcessResponse)
def update_brand_process(
    brand_process_id: int,
    data: BrandProcessUpdate,
    db: Session = Depends(get_db),
):
    item = db.query(BrandProcess).filter(
        BrandProcess.id == brand_process_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Brand process not found.")

    updates = data.model_dump(exclude_unset=True)

    if "brand_id" in updates:
        brand = db.query(Brand).filter(
            Brand.id == updates["brand_id"],
            Brand.is_active == True
        ).first()
        if not brand:
            raise HTTPException(status_code=404, detail="Active brand not found.")

    if "process_id" in updates:
        process = db.query(Process).filter(
            Process.id == updates["process_id"],
            Process.is_active == True
        ).first()
        if not process:
            raise HTTPException(status_code=404, detail="Active process not found.")

    for key, value in updates.items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)

    return item


@router.delete("/{brand_process_id}")
def deactivate_brand_process(
    brand_process_id: int,
    db: Session = Depends(get_db),
):
    item = db.query(BrandProcess).filter(
        BrandProcess.id == brand_process_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Brand process not found.")

    item.is_active = False
    db.commit()

    return {"message": "Brand process deactivated successfully."}
