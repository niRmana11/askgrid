import json
import logging
import urllib.error
import urllib.request
from typing import Any

from app.schemas.dataset import ColumnType
from app.schemas.intent import AnalysisIntent
from app.services.ai.base import AIProviderUnavailableError
from app.services.ai.gemini import ModelCircuitBreaker
from app.services.ai.prompts import SYSTEM_PROMPT, build_schema_prompt

logger = logging.getLogger("askgrid.ai")

_GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions"
_INTENT_SCHEMA_JSON = json.dumps(AnalysisIntent.model_json_schema(), separators=(",", ":"))
_GROQ_SYSTEM_PROMPT = (
    f"{SYSTEM_PROMPT}\n\n"
    "Respond ONLY with a single valid JSON object matching this JSON Schema:\n"
    f"{_INTENT_SCHEMA_JSON}"
)


class GroqAIProvider:
    """Free-tier Groq fallback adapter (zero extra dependencies, schema-only JSON output)."""

    def __init__(
        self,
        *,
        api_key: str,
        models: list[str],
        timeout_seconds: float = 15.0,
        cooldown_seconds: int = 120,
    ) -> None:
        self._api_key = api_key.strip()
        self._models = models
        self._timeout_seconds = timeout_seconds
        self._breaker = ModelCircuitBreaker(cooldown_seconds=cooldown_seconds)

    def _call_model(self, model: str, user_prompt: str) -> str:
        payload = json.dumps(
            {
                "model": model,
                "temperature": 0.0,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": _GROQ_SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
            }
        ).encode("utf-8")

        req = urllib.request.Request(
            _GROQ_CHAT_URL,
            data=payload,
            method="POST",
            headers={
                "Authorization": f"Bearer {self._api_key}",
                "Content-Type": "application/json",
                "User-Agent": "AskGrid/1.1",
            },
        )
        with urllib.request.urlopen(req, timeout=self._timeout_seconds) as resp:
            raw: dict[str, Any] = json.loads(resp.read().decode("utf-8"))
        choices = raw.get("choices", [])
        if not choices:
            raise ValueError("Groq returned empty choices.")
        content = choices[0].get("message", {}).get("content")
        if not isinstance(content, str) or not content.strip():
            raise ValueError("Groq returned empty JSON content.")
        return content

    def extract_intent(
        self,
        column_types: dict[str, ColumnType],
        question: str,
    ) -> AnalysisIntent:
        if not self._api_key:
            raise AIProviderUnavailableError("GROQ_API_KEY is not configured.")

        user_prompt = build_schema_prompt(column_types, question)
        last_error: Exception | None = None

        for model in self._models:
            if self._breaker.is_open(model):
                continue
            try:
                content = self._call_model(model, user_prompt)
                self._breaker.reset(model)
                return AnalysisIntent.model_validate_json(content)
            except Exception as exc:
                detail = ""
                if isinstance(exc, urllib.error.HTTPError):
                    try:
                        body = exc.read().decode("utf-8", errors="ignore")[:200]
                    except Exception:
                        body = ""
                    detail = f" code={exc.code} body={body}"
                logger.warning(
                    "Groq model %s failed (%s%s); tripping circuit breaker",
                    model,
                    type(exc).__name__,
                    detail,
                )
                self._breaker.trip(model)
                last_error = exc

        raise AIProviderUnavailableError(
            "AI service is temporarily unavailable. Dataset preview and profiling still work."
        ) from last_error
