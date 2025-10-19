from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from models.database import get_db
from services.gemini_service import GeminiService
from services.cache_service import CacheService

router = APIRouter()

@router.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)):
    """Verificar status da API"""
    try:
        # Verificar banco de dados
        from sqlalchemy import text
        await db.execute(text("SELECT 1"))
        db_status = "ok"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    # Verificar Gemini
    gemini_service = GeminiService()
    gemini_status = "configured" if gemini_service.is_configured() else "not_configured"
    
    # Verificar cache
    cache_service = CacheService()
    cache_stats = await cache_service.get_cache_stats(db)
    
    return {
        "success": True,
        "status": "healthy",
        "services": {
            "database": db_status,
            "gemini": gemini_status,
            "cache": "ok"
        },
        "cache_stats": cache_stats
    }
