# DigitalWill — Secure Your Digital Legacy

> India's first unified digital legacy platform. Built by Bhumi Agarwal, Rohan Keshri, Vansh Gupta, Shraddha Agarwal & Palaksh Rastogi — Invertis University, Bareilly.

---

## Project Structure

```
digitalWill/
├── frontend/          # Next.js 15 + Tailwind CSS (dark purple theme)
│   ├── app/
│   │   ├── page.jsx              # Landing page
│   │   ├── (auth)/               # Login + Register
│   │   └── (main)/               # Dashboard, Assets, Vault, Rules, Contacts, AI Writer, Settings
│   └── lib/
│       ├── api.js                # Axios API calls
│       └── auth-context.js       # JWT auth context
├── backend/           # Python FastAPI
│   ├── app/
│   │   ├── main.py               # App entry point
│   │   ├── routes/               # auth, vault, assets, rules, contacts, will, ai
│   │   ├── models/               # SQLAlchemy models
│   │   ├── services/             # encryption, notifications, ai, scheduler
│   │   └── core/                 # config, security, database
│   └── requirements.txt
└── docker-compose.yml
```

---

## Running Locally

### Backend

```bash
cd digitalWill/backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# API runs at http://localhost:8000
# Swagger docs at http://localhost:8000/docs
```

### Frontend

```bash
cd digitalWill/frontend
npm install
npm run dev
# App runs at http://localhost:3000
```

---

## Adding API Keys (Later)

Edit `digitalWill/backend/.env`:

```env
SENDGRID_API_KEY=SG.your_real_key
SENDGRID_FROM_EMAIL=your@verified-email.com

TWILIO_ACCOUNT_SID=ACyour_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx

OPENAI_API_KEY=sk-your_key
```

All services work in **mock/log mode** until real keys are added — the app runs fully without them.

---

## Features

| Feature | Status |
|---|---|
| JWT Auth (Register/Login) | ✅ |
| Digital Asset Inventory | ✅ |
| AES-256 Encrypted Vault | ✅ |
| Rule Builder | ✅ |
| Trusted Contacts + Consent Flow | ✅ |
| Ping Scheduler (APScheduler) | ✅ |
| Email Notifications (SendGrid) | ✅ (mock until key added) |
| SMS Notifications (Twilio) | ✅ (mock until key added) |
| AI Letter Writer (GPT-4o-mini) | ✅ (template until key added) |
| Emergency Abort Code | ✅ |
| Staged Execution Timeline | ✅ |
| Nominee Voting System | ✅ |
