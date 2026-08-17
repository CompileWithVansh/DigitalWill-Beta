"""
Activity Log — Tracks user actions for audit trail and anomaly detection.
"""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from datetime import datetime

from app.core.database import get_db
from app.models.models import ActivityLog, User
from app.routes.auth import get_current_user

router = APIRouter(prefix="/activity", tags=["activity"])


class ActivityResponse(BaseModel):
    id: int
    action: str
    details: str | None
    ip_address: str | None
    timestamp: datetime | None

    class Config:
        from_attributes = True


def log_activity(db: Session, user_id: int, action: str, details: str = None, ip_address: str = None):
    """Helper function to log user activity."""
    entry = ActivityLog(
        user_id=user_id,
        action=action,
        details=details,
        ip_address=ip_address,
    )
    db.add(entry)
    db.commit()


@router.get("/", response_model=List[ActivityResponse])
def get_activity_log(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get recent activity log for the current user."""
    return (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == current_user.id)
        .order_by(ActivityLog.timestamp.desc())
        .limit(limit)
        .all()
    )
