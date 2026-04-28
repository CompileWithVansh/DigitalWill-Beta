from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.core.database import get_db
from app.models.models import VaultItem, VaultItemType
from app.services.encryption import encrypt, decrypt
from app.routes.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/vault", tags=["vault"])


class VaultItemCreate(BaseModel):
    title: str
    item_type: VaultItemType
    content: str  # plaintext — will be encrypted server-side
    recipient_contact_id: Optional[int] = None
    delivery_day: int = 1


class VaultItemResponse(BaseModel):
    id: int
    title: str
    item_type: str
    recipient_contact_id: Optional[int]
    delivery_day: int
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


@router.get("/", response_model=List[VaultItemResponse])
def list_vault(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(VaultItem).filter(VaultItem.user_id == current_user.id).all()


@router.post("/", status_code=201)
def create_vault_item(req: VaultItemCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = VaultItem(
        user_id=current_user.id,
        title=req.title,
        item_type=req.item_type,
        encrypted_content=encrypt(req.content),
        recipient_contact_id=req.recipient_contact_id,
        delivery_day=req.delivery_day,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"id": item.id, "title": item.title, "message": "Vault item stored securely."}


@router.get("/{item_id}")
def get_vault_item(item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return {
        "id": item.id,
        "title": item.title,
        "item_type": item.item_type,
        "content": decrypt(item.encrypted_content),
        "recipient_contact_id": item.recipient_contact_id,
        "delivery_day": item.delivery_day,
        "created_at": item.created_at,
    }


@router.put("/{item_id}")
def update_vault_item(item_id: int, req: VaultItemCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.title = req.title
    item.item_type = req.item_type
    item.encrypted_content = encrypt(req.content)
    item.recipient_contact_id = req.recipient_contact_id
    item.delivery_day = req.delivery_day
    db.commit()
    return {"message": "Updated."}


@router.delete("/{item_id}")
def delete_vault_item(item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(VaultItem).filter(VaultItem.id == item_id, VaultItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Deleted."}
