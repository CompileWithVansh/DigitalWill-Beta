"""
AI service — GPT-powered farewell letter writer.
Falls back to a template if no API key is set.
"""
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)


def generate_farewell_letter(user_name: str, recipient_name: str, bullet_points: list[str]) -> str:
    bullets_text = "\n".join(f"- {b}" for b in bullet_points)

    if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.startswith("sk-placeholder"):
        # Template fallback
        return _template_letter(user_name, recipient_name, bullet_points)

    try:
        from openai import OpenAI
        client = OpenAI(api_key=settings.OPENAI_API_KEY)
        prompt = f"""You are helping someone write a heartfelt farewell letter to a loved one.
Write a warm, personal, and emotionally resonant letter from {user_name} to {recipient_name}.
Use these personal notes as the basis:
{bullets_text}

The letter should feel authentic, not generic. Keep it under 400 words."""

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=600,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"OpenAI error: {e}")
        return _template_letter(user_name, recipient_name, bullet_points)


def _template_letter(user_name: str, recipient_name: str, bullet_points: list[str]) -> str:
    points = "\n".join(f"• {b}" for b in bullet_points)
    return f"""Dear {recipient_name},

If you're reading this, I want you to know how much you've meant to me.

There are things I always wanted to say, and I hope these words find you well:

{points}

Life is unpredictable, but my love and care for you never was. Please take care of yourself, and know that I am at peace.

With all my love,
{user_name}"""
