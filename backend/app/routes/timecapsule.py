"""
Time Capsule — Letters to your future self.
Users write messages/goals/promises to themselves and set a future date to "open" them.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date

from app.core.database import get_db, Base
from app.services.encryption import encrypt, decrypt
from app.routes.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/timecapsule", tags=["time-capsule"])


# ─── Model ───────────────────────────────────────────────────────
class TimeCapsule(Base):
    __tablename__ = "time_capsules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    encrypted_content = Column(Text, nullable=False)
    open_date = Column(DateTime(timezone=True), nullable=False)
    is_opened = Column(Boolean, default=False)
    opened_at = Column(DateTime(timezone=True), nullable=True)
    # Auto-email on open date: set once the reminder email has been sent so
    # the scheduler never double-sends.
    is_delivered = Column(Boolean, default=False)
    delivered_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ─── Schemas ─────────────────────────────────────────────────────
class CapsuleCreate(BaseModel):
    title: str
    content: str
    open_date: str  # ISO date string like "2027-01-01"


class CapsuleResponse(BaseModel):
    id: int
    title: str
    open_date: str
    is_opened: bool
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


# ─── Routes ──────────────────────────────────────────────────────
@router.get("/")
def list_capsules(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """List all time capsules for the user."""
    capsules = db.query(TimeCapsule).filter(TimeCapsule.user_id == current_user.id).order_by(TimeCapsule.open_date.asc()).all()
    now = datetime.utcnow()
    results = []
    for c in capsules:
        open_date = c.open_date.replace(tzinfo=None) if c.open_date and c.open_date.tzinfo else c.open_date
        can_open = now >= open_date if open_date else False
        days_remaining = max(0, (open_date - now).days) if open_date and now < open_date else 0
        results.append({
            "id": c.id,
            "title": c.title,
            "open_date": c.open_date.isoformat() if c.open_date else None,
            "is_opened": c.is_opened,
            "can_open": can_open,
            "days_remaining": days_remaining,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        })
    return results


@router.post("/", status_code=201)
def create_capsule(req: CapsuleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new time capsule (letter to future self)."""
    try:
        open_dt = datetime.fromisoformat(req.open_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use ISO format: YYYY-MM-DD")

    if open_dt <= datetime.utcnow():
        raise HTTPException(status_code=400, detail="Open date must be in the future")

    capsule = TimeCapsule(
        user_id=current_user.id,
        title=req.title,
        encrypted_content=encrypt(req.content),
        open_date=open_dt,
    )
    db.add(capsule)
    db.commit()
    db.refresh(capsule)
    return {"id": capsule.id, "title": capsule.title, "message": "Time capsule sealed! It will be available on the open date."}


@router.get("/{capsule_id}")
def open_capsule(capsule_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Open a time capsule — only if the open date has passed."""
    capsule = db.query(TimeCapsule).filter(
        TimeCapsule.id == capsule_id,
        TimeCapsule.user_id == current_user.id,
    ).first()
    if not capsule:
        raise HTTPException(status_code=404, detail="Capsule not found")

    now = datetime.utcnow()
    open_date = capsule.open_date.replace(tzinfo=None) if capsule.open_date and capsule.open_date.tzinfo else capsule.open_date
    if now < open_date:
        days_left = (open_date - now).days
        raise HTTPException(status_code=403, detail=f"This capsule cannot be opened yet. {days_left} days remaining.")

    # Mark as opened
    if not capsule.is_opened:
        capsule.is_opened = True
        capsule.opened_at = now
        db.commit()

    return {
        "id": capsule.id,
        "title": capsule.title,
        "content": decrypt(capsule.encrypted_content),
        "open_date": capsule.open_date.isoformat(),
        "created_at": capsule.created_at.isoformat() if capsule.created_at else None,
        "opened_at": capsule.opened_at.isoformat() if capsule.opened_at else None,
    }


@router.delete("/{capsule_id}")
def delete_capsule(capsule_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    capsule = db.query(TimeCapsule).filter(
        TimeCapsule.id == capsule_id,
        TimeCapsule.user_id == current_user.id,
    ).first()
    if not capsule:
        raise HTTPException(status_code=404, detail="Capsule not found")
    db.delete(capsule)
    db.commit()
    return {"message": "Capsule deleted."}
