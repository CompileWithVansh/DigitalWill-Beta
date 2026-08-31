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


# ─── Execution flow ──────────────────────────────────────────────
@router.post("/start-voting")
def start_voting_route(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Begin the trusted-contact voting phase and notify contacts."""
    from app.services.execution import start_voting
    return start_voting(db, current_user)


@router.get("/votes")
def get_votes(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Current vote tally for this user's execution cycle."""
    from app.services.execution import tally_votes
    return {"will_status": current_user.will_status, "tally": tally_votes(db, current_user)}


@router.post("/execute")
def execute_route(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Run execution if the vote outcome allows it (>=1 confirm, 0 deny).
    Delivers every stored letter/message to its linked recipient.
    """
    from app.services.execution import execute_will
    return execute_will(db, current_user, force=False)


@router.post("/demo/trigger")
def demo_trigger(
    step: str = "full",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    DEMO CONTROL — compresses the 90/120-day timeline into one call so the
    whole chain can be shown live. This is NOT production behavior; it lets a
    presenter simulate 'the switch has triggered' on demand.

    step:
      "voting"  -> notify contacts to vote (same as real escalation)
      "execute" -> force delivery regardless of votes (pure delivery demo)
      "full"    -> start voting, then force execution immediately
    """
    from app.services.execution import start_voting, execute_will

    if step == "voting":
        return start_voting(db, current_user)
    if step == "execute":
        return execute_will(db, current_user, force=True)
    # full
    voting = start_voting(db, current_user)
    execution = execute_will(db, current_user, force=True)
    return {"demo": True, "voting": voting, "execution": execution}
