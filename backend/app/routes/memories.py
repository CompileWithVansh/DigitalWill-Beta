"""
Personal Memory Vault — Encrypted personal notes with AI-powered search.
Store passwords, personal reminders, goals, important info — search with natural language.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.core.database import get_db, Base
from app.services.encryption import encrypt, decrypt
from app.routes.auth import get_current_user
from app.models.models import User

router = APIRouter(prefix="/memories", tags=["memories"])


# ─── Model ───────────────────────────────────────────────────────
class PersonalNote(Base):
    __tablename__ = "personal_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    category = Column(String, nullable=False)  # password, reminder, goal, note, idea
    encrypted_content = Column(Text, nullable=False)
    tags = Column(String, nullable=True)  # comma-separated tags for search
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# ─── Schemas ─────────────────────────────────────────────────────
class NoteCreate(BaseModel):
    title: str
    category: str = "note"
    content: str
    tags: Optional[str] = None  # comma-separated


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[str] = None


# ─── Routes ──────────────────────────────────────────────────────
@router.get("/")
def list_notes(
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all personal notes (metadata only, content is encrypted)."""
    query = db.query(PersonalNote).filter(PersonalNote.user_id == current_user.id)
    if category:
        query = query.filter(PersonalNote.category == category)
    notes = query.order_by(PersonalNote.created_at.desc()).all()
    return [
        {
            "id": n.id,
            "title": n.title,
            "category": n.category,
            "tags": n.tags,
            "created_at": n.created_at.isoformat() if n.created_at else None,
            "updated_at": n.updated_at.isoformat() if n.updated_at else None,
        }
        for n in notes
    ]


@router.post("/", status_code=201)
def create_note(req: NoteCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new personal note (encrypted)."""
    note = PersonalNote(
        user_id=current_user.id,
        title=req.title,
        category=req.category,
        encrypted_content=encrypt(req.content),
        tags=req.tags,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return {"id": note.id, "title": note.title, "message": "Note saved securely."}


@router.get("/{note_id}")
def get_note(note_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Decrypt and return a specific note."""
    note = db.query(PersonalNote).filter(
        PersonalNote.id == note_id,
        PersonalNote.user_id == current_user.id,
    ).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return {
        "id": note.id,
        "title": note.title,
        "category": note.category,
        "content": decrypt(note.encrypted_content),
        "tags": note.tags,
        "created_at": note.created_at.isoformat() if note.created_at else None,
    }


@router.put("/{note_id}")
def update_note(note_id: int, req: NoteUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Update a personal note."""
    note = db.query(PersonalNote).filter(
        PersonalNote.id == note_id,
        PersonalNote.user_id == current_user.id,
    ).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    if req.title is not None:
        note.title = req.title
    if req.category is not None:
        note.category = req.category
    if req.content is not None:
        note.encrypted_content = encrypt(req.content)
    if req.tags is not None:
        note.tags = req.tags
    db.commit()
    return {"message": "Note updated."}


@router.delete("/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    note = db.query(PersonalNote).filter(
        PersonalNote.id == note_id,
        PersonalNote.user_id == current_user.id,
    ).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"message": "Note deleted."}


@router.get("/search/{query}")
def search_notes(query: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Search notes by title, tags, and decrypted content."""
    notes = db.query(PersonalNote).filter(PersonalNote.user_id == current_user.id).all()
    query_lower = query.lower()
    results = []
    for note in notes:
        # Search in title and tags
        match_title = query_lower in note.title.lower()
        match_tags = query_lower in (note.tags or "").lower()

        # Decrypt and search content
        try:
            content = decrypt(note.encrypted_content)
            match_content = query_lower in content.lower()
        except Exception:
            content = ""
            match_content = False

        if match_title or match_tags or match_content:
            # Return a snippet of matching content
            snippet = ""
            if match_content:
                idx = content.lower().find(query_lower)
                start = max(0, idx - 40)
                end = min(len(content), idx + len(query) + 40)
                snippet = ("..." if start > 0 else "") + content[start:end] + ("..." if end < len(content) else "")

            results.append({
                "id": note.id,
                "title": note.title,
                "category": note.category,
                "tags": note.tags,
                "snippet": snippet,
                "match_type": "title" if match_title else "tags" if match_tags else "content",
            })
    return results


@router.post("/ai-recall")
def ai_recall(question: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """AI-powered recall — ask a question and get relevant notes back."""
    from app.core.config import settings

    notes = db.query(PersonalNote).filter(PersonalNote.user_id == current_user.id).all()
    if not notes:
        return {"answer": "You don't have any saved notes yet. Start by adding some memories!", "sources": []}

    # Build context from all notes
    note_texts = []
    for note in notes:
        try:
            content = decrypt(note.encrypted_content)
            note_texts.append(f"[{note.category.upper()}] {note.title}: {content}")
        except Exception:
            continue

    all_notes_text = "\n---\n".join(note_texts)

    # If OpenAI key available, use AI
    if settings.OPENAI_API_KEY and not settings.OPENAI_API_KEY.startswith("sk-placeholder"):
        try:
            from openai import OpenAI
            client = OpenAI(api_key=settings.OPENAI_API_KEY)
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": f"You are a personal memory assistant. The user has stored these notes:\n\n{all_notes_text}\n\nAnswer the user's question based ONLY on their stored notes. Be concise and helpful. If the info isn't in their notes, say so."},
                    {"role": "user", "content": question},
                ],
                max_tokens=300,
            )
            answer = response.choices[0].message.content
        except Exception as e:
            answer = _simple_search(question, notes)
    else:
        answer = _simple_search(question, notes)

    return {"answer": answer, "total_notes": len(notes)}


def _simple_search(question: str, notes) -> str:
    """Fallback keyword search when AI is unavailable."""
    words = question.lower().split()
    matches = []
    for note in notes:
        try:
            content = decrypt(note.encrypted_content)
            score = sum(1 for w in words if w in note.title.lower() or w in content.lower() or w in (note.tags or "").lower())
            if score > 0:
                matches.append((score, note.title, content[:100]))
        except Exception:
            continue

    if not matches:
        return "I couldn't find anything matching your question in your notes. Try different keywords or add more notes."

    matches.sort(reverse=True, key=lambda x: x[0])
    result = "Here's what I found in your notes:\n\n"
    for _, title, snippet in matches[:3]:
        result += f"• **{title}**: {snippet}...\n"
    return result
