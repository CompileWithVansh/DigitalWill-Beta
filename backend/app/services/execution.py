"""
Will execution engine.

This is the core "after death" flow. It is deliberately gated so nothing
runs by accident:

  IDLE -> (ping unanswered) -> PING_SENT -> ALERT_SENT -> VOTING
       -> (contacts confirm) -> EXECUTING -> COMPLETED

Execution delivers each stored VaultItem (farewell letters, notes, etc.)
to its linked TrustedContact by email, respecting delivery_day ordering.

The trigger can be reached two ways:
  1. Naturally, when the dead-man's-switch escalation decides a user is
     unresponsive (future work in the scheduler).
  2. Manually, via the guarded demo endpoint, which compresses the timeline
     so the whole chain can be shown live.
"""
import logging
from datetime import datetime

from sqlalchemy.orm import Session
from app.models.models import (
    User, WillStatus, TrustedContact, VaultItem, VaultItemType,
)
from app.services.encryption import decrypt
from app.services.notifications import send_email

logger = logging.getLogger(__name__)


def start_voting(db: Session, user: User) -> dict:
    """Move a user into the VOTING phase and notify trusted contacts to vote."""
    contacts = (
        db.query(TrustedContact)
        .filter(TrustedContact.user_id == user.id, TrustedContact.consent_given == True)
        .all()
    )
    if not contacts:
        return {
            "ok": False,
            "reason": "no_consented_contacts",
            "message": "No trusted contacts have accepted consent, so voting cannot begin.",
        }

    user.will_status = WillStatus.VOTING
    # Reset any stale votes from a prior cycle.
    for c in contacts:
        c.vote = None
    db.commit()

    for c in contacts:
        _send_vote_request(user, c)

    return {
        "ok": True,
        "message": f"Voting started. {len(contacts)} trusted contact(s) notified.",
        "contacts_notified": [c.email for c in contacts],
    }


def tally_votes(db: Session, user: User) -> dict:
    """Return the current vote tally without changing state."""
    contacts = (
        db.query(TrustedContact)
        .filter(TrustedContact.user_id == user.id, TrustedContact.consent_given == True)
        .all()
    )
    confirms = sum(1 for c in contacts if c.vote == "confirm")
    denies = sum(1 for c in contacts if c.vote == "deny")
    pending = sum(1 for c in contacts if c.vote is None)
    return {
        "total": len(contacts),
        "confirm": confirms,
        "deny": denies,
        "pending": pending,
    }


def execute_will(db: Session, user: User, force: bool = False) -> dict:
    """
    Deliver all linked vault items to their recipients.

    Guarded by vote outcome unless force=True (demo/manual override):
      - any 'deny' vote blocks execution (safety: someone objects)
      - at least one 'confirm' and zero 'deny' proceeds
    """
    if not force:
        if user.will_status == WillStatus.ABORTED:
            return {"ok": False, "reason": "aborted", "message": "Will was aborted; execution refused."}
        tally = tally_votes(db, user)
        if tally["deny"] > 0:
            user.will_status = WillStatus.IDLE
            db.commit()
            return {"ok": False, "reason": "denied", "message": "A trusted contact denied. Execution paused.", "tally": tally}
        if tally["confirm"] == 0:
            return {"ok": False, "reason": "not_confirmed", "message": "No confirmations yet. Execution not started.", "tally": tally}

    user.will_status = WillStatus.EXECUTING
    db.commit()

    items = (
        db.query(VaultItem)
        .filter(VaultItem.user_id == user.id, VaultItem.recipient_contact_id.isnot(None))
        .order_by(VaultItem.delivery_day.asc(), VaultItem.id.asc())
        .all()
    )

    delivered, skipped, failed = [], [], []
    for item in items:
        contact = (
            db.query(TrustedContact)
            .filter(TrustedContact.id == item.recipient_contact_id, TrustedContact.user_id == user.id)
            .first()
        )
        if not contact:
            skipped.append({"item_id": item.id, "title": item.title, "reason": "recipient_missing"})
            continue
        try:
            content = decrypt(item.encrypted_content)
        except Exception as e:
            logger.error("Decrypt failed for vault item %s: %s", item.id, e)
            failed.append({"item_id": item.id, "title": item.title, "reason": "decrypt_error"})
            continue

        ok = _deliver_item(user, contact, item, content)
        (delivered if ok else failed).append({
            "item_id": item.id, "title": item.title, "recipient": contact.email,
        })

    user.will_status = WillStatus.COMPLETED
    db.commit()

    return {
        "ok": True,
        "message": f"Execution complete. {len(delivered)} delivered, {len(failed)} failed, {len(skipped)} skipped.",
        "delivered": delivered,
        "failed": failed,
        "skipped": skipped,
    }


# ─── email builders ──────────────────────────────────────────────
def _send_vote_request(user: User, contact: TrustedContact) -> bool:
    from app.core.config import settings
    url = f"{settings.FRONTEND_URL}/consent?token={contact.consent_token}"
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#0f0f0f;color:#fff;border-radius:12px;">
      <h1 style="color:#a78bfa;">Action needed — {user.full_name}'s DigitalWill</h1>
      <p>Hi {contact.name},</p>
      <p>{user.full_name} has been unresponsive to repeated check-ins on DigitalWill.
      As a trusted contact, you're asked to confirm or deny whether their digital
      will should proceed.</p>
      <p>Please open the secure page to cast your vote:</p>
      <a href="{url}" style="display:inline-block;background:#7c3aed;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;">Review &amp; Vote</a>
      <p style="color:#888;font-size:13px;margin-top:20px;">If you believe this is a mistake, choose "deny" — nothing will be released.</p>
    </div>
    """
    return send_email(contact.email, f"Action needed: confirm {user.full_name}'s DigitalWill", html)


def _deliver_item(user: User, contact: TrustedContact, item: VaultItem, content: str) -> bool:
    is_letter = item.item_type == VaultItemType.FAREWELL_LETTER
    heading = "A farewell letter" if is_letter else f"A message: {item.title}"
    # For credentials/passwords, present clearly but note sensitivity.
    body_block = content.replace("\n", "<br>")
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#0f0f0f;color:#fff;border-radius:12px;">
      <h1 style="color:#a78bfa;">{heading}</h1>
      <p style="color:#ccc;">Delivered on behalf of <strong>{user.full_name}</strong> via DigitalWill.</p>
      <div style="background:#1a1a1a;border:1px solid #333;border-radius:10px;padding:20px;margin:16px 0;line-height:1.7;">
        {body_block}
      </div>
      <p style="color:#888;font-size:13px;">This message was scheduled by {user.full_name} to reach you through DigitalWill.</p>
    </div>
    """
    subject = f"{user.full_name} left you {'a letter' if is_letter else 'a message'} — DigitalWill"
    return send_email(contact.email, subject, html)
