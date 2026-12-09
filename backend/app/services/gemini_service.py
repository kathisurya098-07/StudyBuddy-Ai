import logging
import json
import re
import asyncio
from functools import partial
from groq import Groq

logger = logging.getLogger("studybuddy.ai_service")

from app.config import settings

# ─── Groq Client ─────────────────────────────────────────────────────────────
_client = Groq(api_key=settings.GROQ_API_KEY)

# ─── Model Fallback List ──────────────────────────────────────────────────────
# MODEL_FALLBACK = [
#     "llama-3.3-70b-versatile",   # Best quality, generous free quota
#     "llama3-8b-8192",            # Fast, lightweight fallback
#     "gemma2-9b-it",              # Google Gemma via Groq
#     "openai/gpt-oss-20b",        # Large context fallback
# ]
MODEL_FALLBACK = [
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
]

# ─── Error helpers ────────────────────────────────────────────────────────────
def _is_quota_error(exc: Exception) -> bool:
    return any(k in str(exc).lower() for k in ["quota", "429", "rate limit", "ratelimit", "too many"])

def _is_not_found_error(exc: Exception) -> bool:
    return any(k in str(exc).lower() for k in ["not found", "404", "model_not_found", "does not exist"])


# ─── Core sync call ───────────────────────────────────────────────────────────
def _sync_generate(model: str, prompt: str) -> str:
    completion = _client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
    )
    return completion.choices[0].message.content


# ─── Async fallback loop ──────────────────────────────────────────────────────
async def _generate_with_fallback(prompt: str) -> str:
    loop = asyncio.get_event_loop()
    last_error = None

    for model in MODEL_FALLBACK:
        try:
            logger.info(f"Attempting generation with model: {model}")
            text = await loop.run_in_executor(None, partial(_sync_generate, model, prompt))
            logger.info(f"Generation succeeded with model: {model}")
            return text
        except Exception as e:
            last_error = e
            if _is_quota_error(e):
                logger.warning(f"Model {model} quota exhausted, trying next...")
                continue
            elif _is_not_found_error(e):
                logger.warning(f"Model {model} not found, trying next...")
                continue
            else:
                logger.error(f"Model {model} error: {e}, trying next...")
                continue

    if _is_quota_error(last_error):
        raise RuntimeError(
            "AI quota exhausted. Please wait a minute and try again, or update your GROQ_API_KEY."
        )
    raise RuntimeError(f"All AI models failed. Last error: {last_error}")


# ─── JSON cleanup ─────────────────────────────────────────────────────────────
def clean_json_response(raw: str) -> str:
    cleaned = raw.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    return cleaned.strip()


# ─── Public API (same interface as before — no other files need changes) ──────
async def generate_text(prompt: str) -> str:
    try:
        return await _generate_with_fallback(prompt)
    except Exception as e:
        logger.error(f"AI Text Generation Error: {e}")
        raise RuntimeError(f"AI generation failed: {e}")


async def generate_json(prompt: str) -> list | dict:
    try:
        raw = await _generate_with_fallback(prompt)
        cleaned = clean_json_response(raw)
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as jde:
            logger.error(f"JSON parse error on: '{cleaned[:300]}'. Error: {jde}")
            match = re.search(r'(\[[\s\S]*\]|\{[\s\S]*\})', cleaned)
            if match:
                try:
                    return json.loads(match.group(0))
                except Exception:
                    pass
            raise ValueError(f"AI response was not valid JSON: {jde}")
    except Exception as e:
        logger.error(f"AI JSON Generation Error: {e}")
        raise RuntimeError(f"AI generation failed: {str(e)}")
