from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.core.database import get_db
from app.models.models import Rule, AssetAction
from app.routes.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/rules", tags=["rules"])


class RuleCreate(BaseModel):
    title: str
    description: Optional[str] = None
    action: AssetAction
    asset_id: Optional[int] = None
    nominee_contact_id: Optional[int] = None
    execution_day: int = 1


class RuleResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    action: str
    asset_id: Optional[int]
    nominee_contact_id: Optional[int]
    execution_day: int
    is_active: bool
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


@router.get("/", response_model=List[RuleResponse])
def list_rules(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Rule).filter(Rule.user_id == current_user.id).all()


@router.post("/", status_code=201, response_model=RuleResponse)
def create_rule(req: RuleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rule = Rule(user_id=current_user.id, **req.dict())
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule


@router.put("/{rule_id}", response_model=RuleResponse)
def update_rule(rule_id: int, req: RuleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rule = db.query(Rule).filter(Rule.id == rule_id, Rule.user_id == current_user.id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    for k, v in req.dict().items():
        setattr(rule, k, v)
    db.commit()
    db.refresh(rule)
    return rule


@router.delete("/{rule_id}")
def delete_rule(rule_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rule = db.query(Rule).filter(Rule.id == rule_id, Rule.user_id == current_user.id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    db.delete(rule)
    db.commit()
    return {"message": "Deleted."}
