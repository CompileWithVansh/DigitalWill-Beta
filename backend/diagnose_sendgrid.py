"""
diagnose_sendgrid.py — figure out WHY SendGrid is rejecting sends.

Checks, in order:
  1. Is the API key even valid? (calls a read-only endpoint)
  2. What verified senders exist on the account?
  3. What does the exact from-address in .env resolve to?

Run:  python diagnose_sendgrid.py
Read-only. Sends nothing.
"""
import logging
import sendgrid

logging.basicConfig(level=logging.INFO, format="%(levelname)-7s | %(message)s")
log = logging.getLogger("diag")


def main() -> int:
    from app.core.config import settings

    key = settings.SENDGRID_API_KEY or ""
    from_email = settings.SENDGRID_FROM_EMAIL
    log.info("Configured from-address: %s", from_email)
    log.info("API key prefix: %s...", key[:6])

    sg = sendgrid.SendGridAPIClient(api_key=key)

    # 1. Key validity via scopes endpoint (read-only)
    try:
        resp = sg.client.scopes.get()
        log.info("API key check: HTTP %s (key is VALID)", resp.status_code)
    except Exception as e:
        log.error("API key check failed: %s", e)
        log.error("-> The key itself is rejected. Regenerate it in SendGrid > API Keys.")
        return 1

    # 2. Verified senders
    try:
        resp = sg.client.verified_senders.get()
        import json
        data = json.loads(resp.body.decode())
        senders = data.get("results", [])
        if not senders:
            log.warning("No verified senders on this account.")
            log.warning("-> THIS is why sends 403. You must verify a sender.")
        else:
            log.info("Verified senders:")
            for s in senders:
                log.info("   - %s (verified=%s)", s.get("from_email"), s.get("verified"))
            match = [s for s in senders if s.get("from_email") == from_email]
            if not match:
                log.warning("Your .env from-address %s is NOT in the verified list above.", from_email)
                log.warning("-> Either verify it, or change SENDGRID_FROM_EMAIL to a verified one.")
            elif not match[0].get("verified"):
                log.warning("%s exists but is NOT verified yet. Check the confirmation email.", from_email)
            else:
                log.info("%s is verified. Sending should work.", from_email)
    except Exception as e:
        log.error("Could not list verified senders: %s", e)
        log.info("-> Your key may lack the 'Sender Verification' read scope; that's OK.")
        log.info("   Verify a sender manually at: SendGrid > Settings > Sender Authentication")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
