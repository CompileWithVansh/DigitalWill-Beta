# DigitalWill — Demo Runbook

This is the exact flow to demonstrate the platform live. The core promise is
"acts after death," which can't be tested literally, so the demo shows the
**mechanism firing on a simulated trigger** — the real code path, with the
90-day timeline compressed into one action. This is the standard way to demo
time/event-based systems.

## Before the demo (do once, day-of)

1. **Wake the database** (Neon free tier auto-suspends):
   ```
   cd backend
   python wake_db.py
   ```
   Expect `DB CONNECTED`. If it fails, resume the project at console.neon.tech.

2. **Confirm email delivery works:**
   ```
   python diagnose_sendgrid.py      # expect verified=True
   python verify_delivery.py urgentdigitalwill@gmail.com
   ```
   Check the inbox. If nothing arrives, delivery is down — use mock mode
   (below) instead of live email.

3. **Start backend and frontend:**
   ```
   cd backend  && python -m uvicorn app.main:app --port 8000
   cd frontend && npm run dev
   ```

## The live story (what the mentor watches)

1. **Register / log in** at http://localhost:3000.
2. **Add a trusted contact** using an email you can open live (project them).
   A consent email arrives — open it, click **Accept**. This proves real
   humans gate the process.
3. **Write a farewell letter** in the AI Writer, pick the contact as
   recipient, and save it. Explain: the letter is AES-256 encrypted and
   linked to exactly one person.
4. **Seal a time capsule** with a near-future date to show the concept.
5. **Trigger execution** (the compressed timeline). Either:
   - UI/API: `POST /will/demo/trigger?step=full`
   - Explain out loud: "In production this waits for 3 missed check-ins over
     ~90 days. I'm compressing it so you see the whole chain now."
6. **Show the delivered email** landing in the contact's inbox — the actual
   letter, delivered to the right person. This is the payoff.

## One-command proof (fallback / dry run)

If you want the whole chain verified in one shot without clicking:
```
cd backend
python e2e_demo_flow.py
```
It registers a user, adds+consents a contact, saves a linked letter, delivers
a backdated capsule, and runs execution — printing each step and sending the
real emails.

## If the network/email fails mid-demo

The notification layer falls back to **mock mode** automatically when keys are
placeholders. To force it, temporarily set `SENDGRID_API_KEY=SG.placeholder`
in `backend/.env` and restart. Sends are then logged to the backend terminal
instead of emailed — you can show the log lines proving the code ran and *what*
it would have sent. This keeps the demo alive without wifi.

## Honest talking points (for mentor questions)

- **"How do you know it works after death?"** We can't test death; we test the
  trigger. The demo runs the exact production code path via a compressed
  timeline. The only difference in production is the delay and the trigger
  source (missed check-ins vs. a button).
- **"What stops accidental execution?"** Three gates: repeated check-ins over
  months, trusted-contact voting (any single "deny" halts it), and a personal
  abort code.
- **"Is the data safe?"** Letters/credentials are AES-256-GCM encrypted at
  rest with a per-item random nonce; content is decrypted only at delivery.
- **Known next steps (say these, don't hide them):** wire natural escalation
  in the scheduler (currently the trigger is manual/demo), add tests around the
  voting state machine, move to Alembic migrations, and move secrets to a
  managed store.
