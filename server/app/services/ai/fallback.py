from app.schemas.dataset import ColumnType
from app.schemas.intent import AnalysisIntent
from app.services.ai.base import AIProvider, AIProviderUnavailableError


class FallbackAIProvider:
    """Tries configured AI providers in priority order (e.g., Gemini -> Groq)."""

    def __init__(self, providers: list[AIProvider]) -> None:
        self._providers = providers

    def extract_intent(
        self,
        column_types: dict[str, ColumnType],
        question: str,
    ) -> AnalysisIntent:
        last_error: Exception | None = None
        for provider in self._providers:
            try:
                return provider.extract_intent(column_types, question)
            except AIProviderUnavailableError as exc:
                last_error = exc

        raise AIProviderUnavailableError(
            "AI service is temporarily unavailable. Dataset preview and profiling still work."
        ) from last_error
