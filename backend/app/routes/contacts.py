import secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

from app.core.database import get_db
from app.models.models import TrustedContact
from app.routes.auth import get_current_user
from app.models.models import User
from app.services.notifications import send_contact_consent_email

router = APIRouter(prefix="/contacts", tags=["contacts"])


class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    relationship: Optional[str] = None


class ContactResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    relationship: Optional[str]
    consent_given: bool
    vote: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ContactResponse])
def list_contacts(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(TrustedContact).filter(TrustedContact.user_id == current_user.id).all()


@router.post("/", status_code=201, response_model=ContactResponse)
def add_contact(req: ContactCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    token = secrets.token_urlsafe(32)
    contact = TrustedContact(
        user_id=current_user.id,
        consent_token=token,
        **req.dict(),
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    # Send consent email
    send_contact_consent_email(contact.email, contact.name, current_user.full_name, token)
    return contact


@router.delete("/{contact_id}")
def remove_contact(contact_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    contact = db.query(TrustedContact).filter(TrustedContact.id == contact_id, TrustedContact.user_id == current_user.id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return {"message": "Removed."}


@router.get("/consent")
def handle_consent(token: str, action: str, db: Session = Depends(get_db)):
    """Public endpoint — trusted contact accepts or declines consent."""
    contact = db.query(TrustedContact).filter(TrustedContact.consent_token == token).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Invalid consent token")
    if action == "accept":
        contact.consent_given = True
    elif action == "decline":
        contact.consent_given = False
    db.commit()
    return {"message": f"Consent {action}ed successfully."}


@router.post("/{contact_id}/vote")
def cast_vote(contact_id: int, vote: str, token: str, db: Session = Depends(get_db)):
    """Trusted contact casts confirm/deny vote during will execution."""
    contact = db.query(TrustedContact).filter(
        TrustedContact.id == contact_id,
        TrustedContact.consent_token == token,
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Invalid")
    if vote not in ("confirm", "deny"):
        raise HTTPException(status_code=400, detail="Vote must be 'confirm' or 'deny'")
    contact.vote = vote
    db.commit()
    return {"message": f"Vote '{vote}' recorded."}
