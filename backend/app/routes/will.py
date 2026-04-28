from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from app.core.database import get_db
from app.models.models import User, WillStatus, PingLog, PingFrequency
from app.routes.auth import get_current_user

router = APIRouter(prefix="/will", tags=["will"])

PING_FREQ_DAYS = {
    PingFrequency.THREE_MONTHS: 90,
    PingFrequency.SIX_MONTHS: 180,
    PingFrequency.TWELVE_MONTHS: 365,
}

EXECUTION_TIMELINE = [
    {"day": 1, "action": "Farewell letters delivered to recipients"},
    {"day": 7, "action": "Passwords and credentials shared with nominees"},
    {"day": 30, "action": "Cloud data archived and sent to trusted contacts"},
    {"day": 60, "action": "Social media accounts memorialized or deleted"},
    {"day": 90, "action": "Digital wallets and subscriptions notified"},
    {"day": 120, "action": "Final execution complete — all rules applied"},
]


@router.get("/status")
def get_will_status(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    ping_logs = (
        db.query(PingLog)
        .filter(PingLog.user_id == current_user.id)
        .order_by(PingLog.sent_at.desc())
        .limit(5)
        .all()
    )
    days_until_next = None
    if current_user.next_ping_at:
        delta = current_user.next_ping_at - datetime.utcnow()
        days_until_next = max(0, delta.days)

    return {
        "will_status": current_user.will_status,
        "last_active": current_user.last_active,
        "next_ping_at": current_user.next_ping_at,
        "days_until_next_ping": days_until_next,
        "ping_frequency": current_user.ping_frequency,
        "abort_code": current_user.abort_code,
        "recent_pings": [
            {
                "sent_at": p.sent_at,
                "channel": p.channel,
                "responded": p.responded,
                "responded_at": p.responded_at,
            }
            for p in ping_logs
        ],
        "execution_timeline": EXECUTION_TIMELINE,
    }


@router.put("/settings")
def update_will_settings(
    ping_frequency: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from datetime import timedelta
    freq_map = {
        "3_months": PingFrequency.THREE_MONTHS,
        "6_months": PingFrequency.SIX_MONTHS,
        "12_months": PingFrequency.TWELVE_MONTHS,
    }
    if ping_frequency not in freq_map:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Invalid frequency")

    current_user.ping_frequency = freq_map[ping_frequency]
    days = PING_FREQ_DAYS[current_user.ping_frequency]
    current_user.next_ping_at = datetime.utcnow() + timedelta(days=days)
    db.commit()
    return {"message": "Settings updated.", "next_ping_at": str(current_user.next_ping_at)}
