"""
Time-capsule auto-delivery.

The whole point of a time capsule is that the writer forgets about it. So on
the open date we email the (decrypted) message to the owner's own registered
address, then mark it delivered so it's never sent twice.

Privacy note: this puts the decrypted capsule content into the owner's inbox.
That's acceptable here because a capsule is a message from the user to their
own future self, delivered only to their own verified email — not to a third
party. Sensitive credentials belong in the vault, not a capsule.
"""
import logging
from datetime import datetime

from sqlalchemy.orm import Session
from app.services.encryption import decrypt
from app.services.notifications import send_email

logger = logging.getLogger(__name__)


def deliver_due_capsules(db: Session) -> dict:
    """Find capsules whose open_date has passed and haven't been emailed yet."""
    # Imported here to avoid a circular import at module load (route imports Base).
    from app.routes.timecapsule import TimeCapsule
    from app.models.models import User

    now = datetime.utcnow()
    due = (
        db.query(TimeCapsule)
        .filter(TimeCapsule.is_delivered == False)  # noqa: E712
        .all()
    )

    delivered, failed = [], []
    for cap in due:
        open_date = cap.open_date.replace(tzinfo=None) if cap.open_date and cap.open_date.tzinfo else cap.open_date
        if not open_date or now < open_date:
            continue  # not due yet

        user = db.query(User).filter(User.id == cap.user_id).first()
        if not user:
            continue

        try:
            content = decrypt(cap.encrypted_content)
        except Exception as e:
            logger.error("Capsule %s decrypt failed: %s", cap.id, e)
            failed.append(cap.id)
            continue

        ok = _send_capsule_email(user.email, user.full_name, cap.title, content, cap.created_at)
        if ok:
            cap.is_delivered = True
            cap.delivered_at = now
            db.commit()
            delivered.append(cap.id)
            logger.info("Time capsule %s delivered to %s", cap.id, user.email)
        else:
            failed.append(cap.id)

    return {"delivered": delivered, "failed": failed, "checked": len(due)}


def _send_capsule_email(to_email: str, name: str, title: str, content: str, written_on) -> bool:
    written = ""
    if written_on:
        try:
            written = written_on.strftime("%d %B %Y")
        except Exception:
            written = ""
    body_block = content.replace("\n", "<br>")
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#0f0f0f;color:#fff;border-radius:12px;">
      <h1 style="color:#2dd4bf;">Your time capsule has opened</h1>
      <p>Hi {name},</p>
      <p>A while ago you sealed a message to your future self. Today's the day it unlocks.</p>
      <h2 style="color:#fff;margin-top:24px;">{title}</h2>
      {"<p style='color:#888;font-size:13px;'>Written on " + written + "</p>" if written else ""}
      <div style="background:#111;border:1px solid #333;border-radius:10px;padding:20px;margin:16px 0;line-height:1.7;white-space:pre-wrap;">
        {body_block}
      </div>
      <p style="color:#888;font-size:13px;">Sent by DigitalWill because you scheduled it. Only you received this.</p>
    </div>
    """
    return send_email(to_email, f"Your time capsule \"{title}\" has opened", html)
