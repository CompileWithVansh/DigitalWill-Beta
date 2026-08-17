"""
Dashboard — Aggregated stats and overview for the authenticated user.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from app.core.database import get_db
from app.models.models import User, DigitalAsset, VaultItem, TrustedContact, Rule, PingLog, ActivityLog
from app.routes.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Returns aggregated dashboard statistics."""
    asset_count = db.query(DigitalAsset).filter(DigitalAsset.user_id == current_user.id).count()
    vault_count = db.query(VaultItem).filter(VaultItem.user_id == current_user.id).count()
    contact_count = db.query(TrustedContact).filter(TrustedContact.user_id == current_user.id).count()
    rule_count = db.query(Rule).filter(Rule.user_id == current_user.id).count()
    consented_contacts = db.query(TrustedContact).filter(
        TrustedContact.user_id == current_user.id,
        TrustedContact.consent_given == True,
    ).count()

    # Days until next ping
    days_until_next_ping = None
    if current_user.next_ping_at:
        delta = current_user.next_ping_at - datetime.utcnow()
        days_until_next_ping = max(0, delta.days)

    # Security score (out of 100)
    score = 0
    if asset_count > 0: score += 20
    if vault_count > 0: score += 20
    if contact_count >= 2: score += 20
    elif contact_count >= 1: score += 10
    if rule_count > 0: score += 20
    if consented_contacts >= 1: score += 10
    if current_user.abort_code: score += 10

    # Recent activity
    recent_activity = (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == current_user.id)
        .order_by(ActivityLog.timestamp.desc())
        .limit(5)
        .all()
    )

    return {
        "assets": asset_count,
        "vault_items": vault_count,
        "contacts": contact_count,
        "consented_contacts": consented_contacts,
        "rules": rule_count,
        "days_until_next_ping": days_until_next_ping,
        "will_status": current_user.will_status,
        "security_score": min(score, 100),
        "ping_frequency": current_user.ping_frequency,
        "last_active": current_user.last_active,
        "recent_activity": [
            {
                "action": a.action,
                "details": a.details,
                "timestamp": a.timestamp,
            }
            for a in recent_activity
        ],
    }
