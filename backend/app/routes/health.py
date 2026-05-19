from fastapi import APIRouter

from app.database import check_database_connection


router = APIRouter(prefix="/health", tags=["Health"])


@router.get("")
def health_check():
    return {
        "status": "ok",
        "service": "FlowForge AI Backend",
    }


@router.get("/db")
def database_health_check():
    is_connected, error = check_database_connection()

    if is_connected:
        return {"database": "connected"}

    return {
        "database": "disconnected",
        "error": error,
    }
