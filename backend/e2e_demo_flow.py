"""
e2e_demo_flow.py — exercise the full execution chain against the running API.

Flow:
  1. register a throwaway user
  2. add a trusted contact (consent email fires)
  3. accept consent via the public token endpoint
  4. generate an AI letter, then SAVE it linked to that contact
  5. also seal a time capsule with an open date in the past, and run delivery
  6. demo-trigger the will execution (voting + forced delivery)
  7. print every result

Real emails are sent to CONTACT_EMAIL / user email. Point those at an inbox
you control. Run while the backend is up on :8000.
"""
import sys
import time
import requests

BASE = "http://localhost:8000"

# Deliver to the verified sender inbox so we can actually see receipt.
INBOX = "urgentdigitalwill@gmail.com"


def main() -> int:
    ts = int(time.time())
    user_email = f"demo+{ts}@example.com"          # login id only; no email sent here
    password = "demo1234"

    s = requests.Session()

    # 1. register
    r = s.post(f"{BASE}/auth/register", json={
        "email": user_email, "full_name": "Demo User", "password": password,
    })
    r.raise_for_status()
    token = r.json()["access_token"]
    s.headers.update({"Authorization": f"Bearer {token}"})
    print(f"[1] registered {user_email}")

    # 2. add trusted contact (real consent email fires to INBOX)
    r = s.post(f"{BASE}/contacts/", json={
        "name": "Trusted Person", "email": INBOX, "relationship": "friend",
    })
    r.raise_for_status()
    contact = r.json()
    contact_id = contact["id"]
    print(f"[2] added contact id={contact_id} -> consent email sent to {INBOX}")

    # 3. accept consent — need the token; read it back from DB via a helper call.
    #    The list endpoint doesn't return the token, so hit the DB directly.
    from app.core.database import SessionLocal
    from app.models.models import TrustedContact
    db = SessionLocal()
    tok = db.query(TrustedContact).filter(TrustedContact.id == contact_id).first().consent_token
    db.close()
    r = s.get(f"{BASE}/contacts/consent", params={"token": tok, "action": "accept"})
    r.raise_for_status()
    print(f"[3] consent accepted: {r.json()['message']}")

    # 4. generate + save a letter linked to the contact
    r = s.post(f"{BASE}/ai/generate-letter", json={
        "recipient_name": "Trusted Person",
        "bullet_points": ["Thank you for everything", "Take care of the family", "No regrets"],
    })
    r.raise_for_status()
    letter_text = r.json()["letter"]
    print(f"[4a] letter generated ({len(letter_text)} chars)")

    r = s.post(f"{BASE}/ai/save-letter", json={
        "title": "For my friend", "content": letter_text,
        "recipient_contact_id": contact_id, "delivery_day": 1,
    })
    r.raise_for_status()
    print(f"[4b] letter saved & linked: {r.json()['message']}")

    # 5. time capsule with a PAST open date, then run delivery job
    r = s.post(f"{BASE}/timecapsule/", json={
        "title": "Past-dated capsule", "content": "Hello future me — this should auto-email.",
        "open_date": "2020-01-01",
    })
    # The create endpoint rejects past dates, so seal for the future then
    # backdate directly in DB to simulate the open date arriving.
    if r.status_code != 201:
        r2 = s.post(f"{BASE}/timecapsule/", json={
            "title": "Capsule", "content": "Hello future me — this should auto-email.",
            "open_date": "2099-01-01",
        })
        r2.raise_for_status()
        cap_id = r2.json()["id"]
        from app.core.database import SessionLocal as SL
        from app.routes.timecapsule import TimeCapsule
        from datetime import datetime
        db = SL()
        cap = db.query(TimeCapsule).filter(TimeCapsule.id == cap_id).first()
        cap.open_date = datetime(2020, 1, 1)
        # attach owner email to INBOX so delivery is visible
        from app.models.models import User
        u = db.query(User).filter(User.id == cap.user_id).first()
        u.email = INBOX
        db.commit()
        db.close()
        print(f"[5a] capsule id={cap_id} sealed and backdated to 2020")
    else:
        cap_id = r.json()["id"]
        print(f"[5a] capsule id={cap_id} created")

    from app.core.database import SessionLocal as SL2
    from app.services.capsule_delivery import deliver_due_capsules
    db = SL2()
    result = deliver_due_capsules(db)
    db.close()
    print(f"[5b] capsule delivery run: {result}")

    # 6. demo-trigger the will execution
    r = s.post(f"{BASE}/will/demo/trigger", params={"step": "full"})
    r.raise_for_status()
    out = r.json()
    print(f"[6] demo trigger:")
    print(f"     voting   : {out['voting']}")
    print(f"     execution: {out['execution']['message']}")
    print(f"     delivered: {out['execution'].get('delivered')}")

    print("\nDONE. Check the inbox at", INBOX, "for: consent request, farewell letter, capsule email.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
