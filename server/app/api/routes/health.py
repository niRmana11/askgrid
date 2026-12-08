from typing import Annotated

from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel

from app.core.config import Settings, get_settings

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    """Strict JSON response contract for the health endpoint."""

    status: str
    service: str
    version: str
    environment: str


@router.get("/health", response_model=HealthResponse)
def health_check(
    settings: Annotated[Settings, Depends(get_settings)],
) -> HealthResponse:
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
    )


@router.head("/health", status_code=200)
def health_head() -> Response:
    """Support lightweight HEAD health probes (e.g., UptimeRobot) without 405 logs."""
    return Response(status_code=200)
