from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token, decode_token, generate_abort_code
from app.models.models import User

router = APIRouter(prefix="/auth", tags=["auth"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    phone: Optional[str] = None


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@router.post("/register", status_code=201)
def register(req: RegisterRequest, request: Request = None, db: Session = Depends(get_db)):
    if len(req.password) > 72:
        raise HTTPException(status_code=400, detail="Password too long, max 72 characters")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        email=req.email,
        full_name=req.full_name,
        hashed_password=hash_password(req.password),
        phone=req.phone,
        abort_code=generate_abort_code(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Log activity
    from app.routes.activity import log_activity
    log_activity(db, user.id, "account_created", "New account registered")

    token = create_access_token({"sub": user.id})
    return {"access_token": token, "token_type": "bearer", "user": {
        "id": user.id, "email": user.email, "full_name": user.full_name
    }}


@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form.username).first()
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Update last active
    from datetime import datetime
    user.last_active = datetime.utcnow()
    db.commit()

    # Log activity
    from app.routes.activity import log_activity
    log_activity(db, user.id, "login", "User logged in")

    token = create_access_token({"sub": user.id})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me")
def me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "phone": current_user.phone,
        "ping_frequency": current_user.ping_frequency.value if hasattr(current_user.ping_frequency, 'value') else str(current_user.ping_frequency) if current_user.ping_frequency else None,
        "will_status": current_user.will_status.value if hasattr(current_user.will_status, 'value') else str(current_user.will_status) if current_user.will_status else None,
        "last_active": current_user.last_active.isoformat() if current_user.last_active else None,
    }


@router.post("/ping/respond")
def respond_to_ping(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """User confirms they are active — resets the will status and schedules next ping."""
    from datetime import datetime, timedelta
    from app.models.models import WillStatus, PingFrequency, PingLog

    freq_map = {
        PingFrequency.THREE_MONTHS: 90,
        PingFrequency.SIX_MONTHS: 180,
        PingFrequency.TWELVE_MONTHS: 365,
    }
    days = freq_map.get(current_user.ping_frequency, 180)
    current_user.last_active = datetime.utcnow()
    current_user.next_ping_at = datetime.utcnow() + timedelta(days=days)
    current_user.will_status = WillStatus.IDLE

    # Mark latest ping as responded
    latest_ping = (
        db.query(PingLog)
        .filter(PingLog.user_id == current_user.id, PingLog.responded == False)
        .order_by(PingLog.sent_at.desc())
        .first()
    )
    if latest_ping:
        latest_ping.responded = True
        latest_ping.responded_at = datetime.utcnow()

    db.commit()
    return {"message": "Activity confirmed. Next ping scheduled.", "next_ping_at": str(current_user.next_ping_at)}


@router.post("/abort")
def emergency_abort(abort_code: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Emergency abort — cancel will execution with abort code."""
    from app.models.models import WillStatus
    if current_user.abort_code != abort_code:
        raise HTTPException(status_code=403, detail="Invalid abort code")
    current_user.will_status = WillStatus.ABORTED
    db.commit()
    return {"message": "Will execution aborted successfully."}
