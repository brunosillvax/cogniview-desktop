from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, func, desc, and_
from typing import Optional, List
from models.database import get_db
from models.analysis import Analysis
from pydantic import BaseModel

router = APIRouter()

class HistoryFilters(BaseModel):
    mode: Optional[str] = None
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    search: Optional[str] = None
    limit: int = 20
    offset: int = 0

@router.get("/history")
async def get_history(
    mode: Optional[str] = Query(None, description="Filtrar por modo (quick/study)"),
    search: Optional[str] = Query(None, description="Buscar por texto"),
    limit: int = Query(20, ge=1, le=100, description="Número de resultados"),
    offset: int = Query(0, ge=0, description="Offset para paginação"),
    db: AsyncSession = Depends(get_db)
):
    """Obter histórico de análises"""
    try:
        # Construir query
        query = select(Analysis)
        
        # Aplicar filtros
        conditions = []
        
        if mode:
            conditions.append(Analysis.mode == mode)
        
        if search:
            search_term = f"%{search}%"
            conditions.append(
                (Analysis.question.ilike(search_term)) |
                (Analysis.answer.ilike(search_term))
            )
        
        if conditions:
            query = query.where(and_(*conditions))
        
        # Ordenar por data de criação (mais recente primeiro)
        query = query.order_by(desc(Analysis.created_at))
        
        # Aplicar paginação
        query = query.offset(offset).limit(limit)
        
        # Executar query
        result = await db.execute(query)
        analyses = result.scalars().all()
        
        # Converter para dict
        analyses_data = [analysis.to_dict() for analysis in analyses]
        
        return {
            "success": True,
            "data": analyses_data,
            "pagination": {
                "limit": limit,
                "offset": offset,
                "count": len(analyses_data)
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    """Obter estatísticas de uso"""
    try:
        # Total de análises
        total_result = await db.execute(select(func.count(Analysis.id)))
        total_analyses = total_result.scalar()
        
        # Análises por modo
        quick_result = await db.execute(
            select(func.count(Analysis.id)).where(Analysis.mode == "quick")
        )
        quick_count = quick_result.scalar()
        
        study_result = await db.execute(
            select(func.count(Analysis.id)).where(Analysis.mode == "study")
        )
        study_count = study_result.scalar()
        
        # Tempo médio de processamento
        avg_time_result = await db.execute(
            select(func.avg(Analysis.processing_time))
        )
        avg_processing_time = avg_time_result.scalar() or 0
        
        # Última análise
        last_analysis_result = await db.execute(
            select(Analysis.created_at)
            .order_by(desc(Analysis.created_at))
            .limit(1)
        )
        last_analysis = last_analysis_result.scalar_one_or_none()
        
        # Tamanho do armazenamento (aproximado)
        storage_result = await db.execute(
            select(func.sum(func.length(Analysis.image)))
        )
        storage_used = storage_result.scalar() or 0
        
        return {
            "success": True,
            "data": {
                "total_analyses": total_analyses,
                "quick_analyses": quick_count,
                "study_analyses": study_count,
                "average_processing_time": int(avg_processing_time),
                "last_analysis": last_analysis.isoformat() if last_analysis else None,
                "storage_used": storage_used,
                "cache_hits": 0,  # Será implementado com cache service
                "cache_misses": 0
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.delete("/history")
async def clear_history(db: AsyncSession = Depends(get_db)):
    """Limpar todo o histórico"""
    try:
        await db.execute(delete(Analysis))
        await db.commit()
        
        return {
            "success": True,
            "message": "Histórico limpo com sucesso"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.delete("/analysis/{analysis_id}")
async def delete_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """Deletar análise específica"""
    try:
        result = await db.execute(
            select(Analysis).where(Analysis.id == analysis_id)
        )
        analysis = result.scalar_one_or_none()
        
        if not analysis:
            raise HTTPException(status_code=404, detail="Análise não encontrada")
        
        await db.delete(analysis)
        await db.commit()
        
        return {
            "success": True,
            "message": "Análise deletada com sucesso"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.post("/export")
async def export_data(
    format: str = Query("json", description="Formato de exportação"),
    filters: Optional[HistoryFilters] = None,
    db: AsyncSession = Depends(get_db)
):
    """Exportar dados"""
    try:
        if format not in ["json", "csv"]:
            raise HTTPException(status_code=400, detail="Formato não suportado")
        
        # Construir query com filtros
        query = select(Analysis)
        
        if filters:
            conditions = []
            
            if filters.mode:
                conditions.append(Analysis.mode == filters.mode)
            
            if filters.search:
                search_term = f"%{filters.search}%"
                conditions.append(
                    (Analysis.question.ilike(search_term)) |
                    (Analysis.answer.ilike(search_term))
                )
            
            if conditions:
                query = query.where(and_(*conditions))
        
        # Executar query
        result = await db.execute(query)
        analyses = result.scalars().all()
        
        # Converter para formato desejado
        if format == "json":
            data = [analysis.to_dict() for analysis in analyses]
        else:  # csv
            # Implementar exportação CSV se necessário
            data = [analysis.to_dict() for analysis in analyses]
        
        return {
            "success": True,
            "data": data,
            "format": format,
            "count": len(data)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
