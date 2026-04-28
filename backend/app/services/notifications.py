"""
Notification service — Email via SendGrid, SMS via Twilio.
Keys are read from .env. If keys are placeholders, notifications are logged only.
"""
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)


def send_email(to_email: str, subject: str, html_content: str) -> bool:
    if not settings.SENDGRID_API_KEY or settings.SENDGRID_API_KEY.startswith("SG.placeholder"):
        logger.info(f"[MOCK EMAIL] To: {to_email} | Subject: {subject}")
        return True
    try:
        import sendgrid
        from sendgrid.helpers.mail import Mail
        sg = sendgrid.SendGridAPIClient(api_key=settings.SENDGRID_API_KEY)
        message = Mail(
            from_email=settings.SENDGRID_FROM_EMAIL,
            to_emails=to_email,
            subject=subject,
            html_content=html_content,
        )
        sg.send(message)
        return True
    except Exception as e:
        logger.error(f"SendGrid error: {e}")
        return False


def send_sms(to_phone: str, body: str) -> bool:
    if not settings.TWILIO_ACCOUNT_SID or settings.TWILIO_ACCOUNT_SID.startswith("ACplaceholder"):
        logger.info(f"[MOCK SMS] To: {to_phone} | Body: {body}")
        return True
    try:
        from twilio.rest import Client
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        client.messages.create(body=body, from_=settings.TWILIO_PHONE_NUMBER, to=to_phone)
        return True
    except Exception as e:
        logger.error(f"Twilio error: {e}")
        return False


def send_ping_email(user_email: str, user_name: str, abort_code: str) -> bool:
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#0f0f0f;color:#fff;border-radius:12px;">
      <h1 style="color:#a78bfa;">DigitalWill — Are you okay?</h1>
      <p>Hi {user_name},</p>
      <p>This is your scheduled check-in from DigitalWill. Please confirm you're active by clicking below.</p>
      <a href="{settings.FRONTEND_URL}/ping/respond?code={abort_code}"
         style="display:inline-block;background:#7c3aed;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin:16px 0;">
        ✅ I'm Okay — Confirm Activity
      </a>
      <p style="color:#888;font-size:13px;">If you did not set up DigitalWill, ignore this email.</p>
    </div>
    """
    return send_email(user_email, "DigitalWill — Are you okay? Please respond", html)


def send_contact_consent_email(contact_email: str, contact_name: str, owner_name: str, token: str) -> bool:
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#0f0f0f;color:#fff;border-radius:12px;">
      <h1 style="color:#a78bfa;">You've been added as a Trusted Contact</h1>
      <p>Hi {contact_name},</p>
      <p><strong>{owner_name}</strong> has added you as a trusted contact on DigitalWill — a digital legacy platform.</p>
      <p>Please confirm your consent to be notified in case of their extended inactivity.</p>
      <a href="{settings.FRONTEND_URL}/consent?token={token}&action=accept"
         style="display:inline-block;background:#7c3aed;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin:8px 8px 8px 0;">
        ✅ Accept
      </a>
      <a href="{settings.FRONTEND_URL}/consent?token={token}&action=decline"
         style="display:inline-block;background:#374151;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;margin:8px 0;">
        ❌ Decline
      </a>
    </div>
    """
    return send_email(contact_email, f"{owner_name} added you as a Trusted Contact on DigitalWill", html)
