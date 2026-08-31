from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional

from app.core.database import get_db
from app.services.ai_service import generate_farewell_letter
from app.services.encryption import encrypt
from app.routes.auth import get_current_user
from app.models.models import User, VaultItem, VaultItemType, TrustedContact

router = APIRouter(prefix="/ai", tags=["ai"])


class LetterRequest(BaseModel):
    recipient_name: str
    bullet_points: List[str]


class SaveLetterRequest(BaseModel):
    title: str
    content: str
    recipient_contact_id: int
    delivery_day: int = 1


@router.post("/generate-letter")
def generate_letter(req: LetterRequest, current_user: User = Depends(get_current_user)):
    letter = generate_farewell_letter(current_user.full_name, req.recipient_name, req.bullet_points)
    return {"letter": letter}


@router.post("/save-letter", status_code=201)
def save_letter(
    req: SaveLetterRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Persist a farewell letter as an encrypted vault item linked to the
    trusted contact who should receive it on execution. This is what makes
    a generated letter actually deliverable — without a recipient link it
    goes nowhere.
    """
    contact = (
        db.query(TrustedContact)
        .filter(TrustedContact.id == req.recipient_contact_id, TrustedContact.user_id == current_user.id)
        .first()
    )
    if not contact:
        raise HTTPException(status_code=404, detail="Recipient contact not found")

    item = VaultItem(
        user_id=current_user.id,
        title=req.title,
        item_type=VaultItemType.FAREWELL_LETTER,
        encrypted_content=encrypt(req.content),
        recipient_contact_id=contact.id,
        delivery_day=req.delivery_day,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {
        "id": item.id,
        "title": item.title,
        "recipient": {"id": contact.id, "name": contact.name, "email": contact.email},
        "message": "Letter saved and linked to recipient. It will be delivered on execution.",
    }
