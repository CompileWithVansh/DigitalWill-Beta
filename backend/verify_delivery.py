"""
verify_delivery.py — one-off sanity check that email/SMS actually send.

Run from the backend/ directory:
    python verify_delivery.py you@example.com
    python verify_delivery.py you@example.com +919999999999   # also test SMS

This talks to the REAL SendGrid/Twilio using the keys in .env. It does NOT
touch the database. Use it before a demo to confirm delivery works end to end.
"""
import sys
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)-7s | %(message)s")
log = logging.getLogger("verify")


def main() -> int:
    if len(sys.argv) < 2:
        log.error("Usage: python verify_delivery.py <to_email> [to_phone_e164]")
        return 2

    to_email = sys.argv[1].strip()
    to_phone = sys.argv[2].strip() if len(sys.argv) > 2 else None

    # Import after arg parse so a bad invocation fails fast.
    from app.core.config import settings
    from app.services.notifications import send_email, send_sms

    # --- Report which mode we're in (real vs mock) so results aren't misread ---
    email_key = settings.SENDGRID_API_KEY or ""
    email_mock = (not email_key) or email_key.startswith("SG.placeholder")
    sid = settings.TWILIO_ACCOUNT_SID or ""
    sms_mock = (not sid) or sid.startswith("ACplaceholder")

    log.info("=" * 56)
    log.info("DigitalWill delivery check")
    log.info("From email : %s", settings.SENDGRID_FROM_EMAIL)
    log.info("Email mode : %s", "MOCK (logged only)" if email_mock else "LIVE (SendGrid)")
    log.info("SMS mode   : %s", "MOCK (logged only)" if sms_mock else "LIVE (Twilio)")
    log.info("=" * 56)

    # --- Email ---
    log.info("Sending test email to %s ...", to_email)
    email_ok = send_email(
        to_email,
        "DigitalWill — delivery test",
        "<div style='font-family:sans-serif'>"
        "<h2>DigitalWill delivery test</h2>"
        "<p>If you can read this, SendGrid delivery is working.</p>"
        "</div>",
    )
    log.info("Email send returned: %s", email_ok)
    if not email_mock:
        log.info("  -> Check the inbox for %s (and the spam folder).", to_email)

    # --- SMS (optional) ---
    sms_ok = None
    if to_phone:
        log.info("Sending test SMS to %s ...", to_phone)
        sms_ok = send_sms(to_phone, "DigitalWill: delivery test. If you got this, SMS works.")
        log.info("SMS send returned: %s", sms_ok)
        if not sms_mock:
            log.info("  -> Check the phone for %s.", to_phone)

    # --- Verdict ---
    log.info("=" * 56)
    log.info("RESULT")
    log.info("  email send call succeeded : %s", email_ok)
    if to_phone:
        log.info("  sms   send call succeeded : %s", sms_ok)
    log.info("NOTE: a True result means the provider accepted the request without")
    log.info("      error. Actual receipt is confirmed by checking the inbox/phone.")
    log.info("=" * 56)

    return 0 if email_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
