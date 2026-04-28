from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.core.database import get_db
from app.models.models import DigitalAsset, AssetType
from app.routes.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/assets", tags=["assets"])


class AssetCreate(BaseModel):
    name: str
    platform: str
    asset_type: AssetType
    username: Optional[str] = None
    notes: Optional[str] = None


class AssetResponse(BaseModel):
    id: int
    name: str
    platform: str
    asset_type: str
    username: Optional[str]
    notes: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


@router.get("/", response_model=List[AssetResponse])
def list_assets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(DigitalAsset).filter(DigitalAsset.user_id == current_user.id).all()


@router.post("/", status_code=201, response_model=AssetResponse)
def create_asset(req: AssetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    asset = DigitalAsset(user_id=current_user.id, **req.dict())
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.put("/{asset_id}", response_model=AssetResponse)
def update_asset(asset_id: int, req: AssetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    asset = db.query(DigitalAsset).filter(DigitalAsset.id == asset_id, DigitalAsset.user_id == current_user.id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    for k, v in req.dict().items():
        setattr(asset, k, v)
    db.commit()
    db.refresh(asset)
    return asset


@router.delete("/{asset_id}")
def delete_asset(asset_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    asset = db.query(DigitalAsset).filter(DigitalAsset.id == asset_id, DigitalAsset.user_id == current_user.id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    db.delete(asset)
    db.commit()
    return {"message": "Deleted."}
