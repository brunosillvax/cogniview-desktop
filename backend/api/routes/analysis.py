from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional
from models.database import get_db
from models.analysis import Analysis
from services.gemini_service import GeminiService
from services.cache_service import CacheService
import time

router = APIRouter()

class AnalysisRequest(BaseModel):
    image: str
    mode: str = "quick"
    context: Optional[str] = None

class AnalysisResponse(BaseModel):
    success: bool
    data: Optional[dict] = None
    error: Optional[str] = None
    processing_time: int

@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_image(
    request: AnalysisRequest,
    db: AsyncSession = Depends(get_db)
):
    """Analisar imagem com IA"""
    start_time = time.time()
    
    try:
        # Inicializar serviços
        gemini_service = GeminiService()
        cache_service = CacheService()
        
        # Verificar se Gemini está configurado
        if not gemini_service.is_configured():
            raise HTTPException(
                status_code=400,
                detail="Serviço Gemini não configurado. Verifique a chave API."
            )
        
        # Verificar cache primeiro
        cached_result = await cache_service.get_cached_result(request.image, db)
        if cached_result:
            processing_time = int((time.time() - start_time) * 1000)
            return AnalysisResponse(
                success=True,
                data=cached_result,
                processing_time=processing_time
            )
        
        # Fazer análise com Gemini
        gemini_result = await gemini_service.analyze_image(
            request.image,
            request.mode,
            request.context
        )
        
        if not gemini_result["success"]:
            processing_time = int((time.time() - start_time) * 1000)
            return AnalysisResponse(
                success=False,
                error=gemini_result["error"],
                processing_time=processing_time
            )
        
        # Salvar no banco de dados
        analysis = Analysis(
            image=request.image,
            question=gemini_result["data"]["question"],
            answer=gemini_result["data"]["answer"],
            explanation=gemini_result["data"].get("explanation"),
            mode=request.mode,
            processing_time=gemini_result["data"]["processing_time"],
            confidence=gemini_result["data"].get("confidence")
        )
        
        db.add(analysis)
        await db.commit()
        await db.refresh(analysis)
        
        # Salvar no cache
        await cache_service.cache_result(request.image, gemini_result["data"], db)
        
        processing_time = int((time.time() - start_time) * 1000)
        
        return AnalysisResponse(
            success=True,
            data={
                "id": analysis.id,
                "question": analysis.question,
                "answer": analysis.answer,
                "explanation": analysis.explanation,
                "mode": analysis.mode,
                "processing_time": analysis.processing_time,
                "confidence": analysis.confidence,
                "created_at": analysis.created_at.isoformat() if analysis.created_at else None
            },
            processing_time=processing_time
        )
        
    except HTTPException:
        raise
    except Exception as e:
        processing_time = int((time.time() - start_time) * 1000)
        return AnalysisResponse(
            success=False,
            error=f"Erro interno: {str(e)}",
            processing_time=processing_time
        )

@router.get("/analysis/{analysis_id}")
async def get_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """Obter análise específica"""
    try:
        result = await db.execute(
            select(Analysis).where(Analysis.id == analysis_id)
        )
        analysis = result.scalar_one_or_none()
        
        if not analysis:
            raise HTTPException(status_code=404, detail="Análise não encontrada")
        
        return {
            "success": True,
            "data": analysis.to_dict()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.post("/test-gemini")
async def test_gemini_api(request: dict):
    """Testar chave API do Gemini"""
    try:
        api_key = request.get("apiKey")
        if not api_key:
            raise HTTPException(status_code=400, detail="Chave API não fornecida")
        
        gemini_service = GeminiService()
        result = gemini_service.test_api_key(api_key)
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        return {
            "success": False,
            "error": f"Erro ao testar API: {str(e)}"
        }
