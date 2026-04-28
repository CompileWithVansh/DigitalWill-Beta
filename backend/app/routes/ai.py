from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List

from app.services.ai_service import generate_farewell_letter
from app.routes.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/ai", tags=["ai"])


class LetterRequest(BaseModel):
    recipient_name: str
    bullet_points: List[str]


@router.post("/generate-letter")
def generate_letter(req: LetterRequest, current_user: User = Depends(get_current_user)):
    letter = generate_farewell_letter(current_user.full_name, req.recipient_name, req.bullet_points)
    return {"letter": letter}
