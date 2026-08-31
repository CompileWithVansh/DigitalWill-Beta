# DigitalWill — Secure Your Digital Legacy

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-teal)
![Python](https://img.shields.io/badge/Python-3.11-blue)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Production_Ready-brightgreen)

**India's first comprehensive digital legacy management platform.**

Plan, protect, and pass on your digital life — accounts, assets, memories, and credentials — to the right people, at the right time, with military-grade encryption and multi-layer human verification.

</div>

---

## 🎯 Problem Statement

600+ million Indians have an active digital life — social media accounts, email, cloud storage, digital wallets, crypto, subscriptions — yet almost none have a plan for what happens to these assets after death or prolonged inactivity. DigitalWill solves this by providing a centralized, encrypted, and automated platform for digital legacy management.

## 🏗️ Architecture

```
┌──────────────────────┐     HTTPS/REST      ┌──────────────────────┐
│   Frontend (Next.js) │ ◄────────────────── │   Backend (FastAPI)   │
│   Vercel / CDN       │                      │   Railway / Render    │
└──────────────────────┘                      └──────────────────────┘
                                                        │
                                              ┌─────────┴─────────┐
                                              │  Neon PostgreSQL   │
                                              │  (Serverless)      │
                                              └───────────────────┘
                                                        │
                                    ┌───────────────────┼───────────────────┐
                                    │                   │                   │
                              ┌─────┴─────┐     ┌──────┴──────┐    ┌──────┴──────┐
                              │ SendGrid  │     │   Twilio    │    │  OpenAI     │
                              │  (Email)  │     │   (SMS)     │    │  (AI/NLP)   │
                              └───────────┘     └─────────────┘    └─────────────┘
```

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔐 AES-256 Encrypted Vault | Zero-knowledge architecture — store passwords, letters, documents |
| ⏰ Dead Man's Switch | Adaptive pings (3/6/12 months) with multi-channel delivery |
| 👥 Nominee Voting System | Trusted contacts must confirm before execution proceeds |
| 📋 Rule Builder | Define actions per asset: delete, transfer, memorialize, archive |
| ✍️ AI Letter Writer | GPT-4 powered farewell letters, linked to a recipient contact for delivery |
| ⏳ Time Capsule | Sealed, encrypted messages to your future self — auto-emailed on the open date |
| 🧠 Memory Vault | Encrypted personal notes and memories with AI recall |
| 🚨 Emergency Abort | Cancel execution instantly with personal abort code |
| 📊 Security Score | Real-time scoring of legacy preparedness |
| 📜 Activity Audit Trail | Full activity logging for security monitoring |
| ⏱️ Staged Execution | 120-day phased timeline — nothing happens instantly |

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 15 (React 19, App Router)
- **Styling:** Tailwind CSS 4 + Custom Design System
- **State:** React Context API
- **HTTP Client:** Axios with JWT interceptors
- **Notifications:** Sonner (toast system)
- **Icons:** Lucide React
- **Deployment:** Vercel

### Backend
- **Framework:** Python 3.11 + FastAPI
- **Database:** Neon PostgreSQL (serverless)
- **ORM:** SQLAlchemy 2.0
- **Authentication:** JWT (python-jose) + bcrypt
- **Encryption:** AES-256-GCM (cryptography library)
- **Scheduler:** APScheduler (background ping jobs)
- **AI/ML:** OpenAI GPT-4o-mini
- **Email:** SendGrid
- **SMS:** Twilio
- **Deployment:** Railway / Render

### Security
- AES-256-GCM encryption for vault data
- TLS 1.3 for all communications
- bcrypt password hashing (12 rounds)
- JWT token authentication (7-day expiry)
- Zero-knowledge vault architecture
- CORS protection
- Input validation (Pydantic)

## 📁 Project Structure

```
digitalWill/
├── backend/
│   ├── app/
│   │   ├── core/           # Config, database, security
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── routes/         # API endpoints (auth, assets, vault, etc.)
│   │   └── services/       # Business logic (encryption, notifications, AI, scheduler)
│   ├── .env                # Environment variables
│   ├── requirements.txt    # Python dependencies
│   ├── Procfile           # Deployment command
│   └── runtime.txt        # Python version
├── frontend/
│   ├── app/               # Next.js App Router pages
│   │   ├── (auth)/        # Login, Register
│   │   ├── (main)/        # Dashboard, Assets, Vault, Rules, Contacts, AI Writer, Settings
│   │   ├── consent/       # Public consent page for trusted contacts
│   │   └── ping/respond/  # Public ping response page
│   ├── lib/               # API client, auth context
│   ├── vercel.json        # Vercel deployment config
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Neon PostgreSQL account (free tier: https://neon.tech)

### Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your Neon database URL and API keys

# Run development server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
# Edit .env.local with your API URL

# Run development server
npm run dev
```

Open http://localhost:3000 to access the application.

## 🌐 Deployment

### Backend (Railway)
1. Push code to GitHub
2. Connect Railway to the repository
3. Set root directory to `backend/`
4. Add environment variables from `.env.example`
5. Deploy — Railway uses the `Procfile` automatically

### Frontend (Vercel)
1. Import project on Vercel
2. Set root directory to `frontend/`
3. Add `NEXT_PUBLIC_API_URL` environment variable pointing to Railway backend
4. Deploy

### Database (Neon)
1. Create a project at https://console.neon.tech
2. Copy the connection string
3. Set as `DATABASE_URL` in backend environment

## 📊 Database Schema

```
Users ─────────────── DigitalAssets
  │                        │
  ├── VaultItems           ├── Rules
  │                        │
  ├── TrustedContacts ─────┘
  │
  ├── PingLogs
  │
  └── ActivityLogs
```

## 🔄 Dead Man's Switch Flow

```
User Active ──→ Periodic Ping ──→ No Response ──→ Alert Sent
                                                      │
     Abort Code ◄── Emergency Stop                    ▼
                                              Trusted Contact Voting
                                                      │
                                    ┌─────────────────┼─────────────┐
                                    │                               │
                              All Confirm                     Any "No" Vote
                                    │                               │
                                    ▼                               ▼
                          Staged Execution                  Pause 60 Days
                          (Day 1 → 120)
```

## 👥 Team

| Name | Role |
|------|------|
| Rohan Keshri | Backend Development, System Design |
| Vansh Gupta | Frontend Development, UI/UX |
| Bhumi Agrawal | Security Implementation, Testing |

**Department of Computer Science & Engineering**
**Invertis University, Bareilly (2026)**

## 📄 License

This project is developed as a Minor Project for B.Tech CSE at Invertis University.

---

<div align="center">
<strong>DigitalWill</strong> — Because your digital life deserves a plan.
</div>
