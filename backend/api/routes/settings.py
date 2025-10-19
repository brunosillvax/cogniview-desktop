from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, insert, update
from pydantic import BaseModel
from typing import Dict, Any, Optional
from models.database import get_db
from models.settings import Settings
import json

router = APIRouter()

class SettingsUpdate(BaseModel):
    gemini_api_key: Optional[str] = None
    default_mode: Optional[str] = None
    auto_start: Optional[bool] = None
    global_shortcuts: Optional[Dict[str, str]] = None
    cache: Optional[Dict[str, Any]] = None
    theme: Optional[str] = None
    language: Optional[str] = None

@router.get("/settings")
async def get_settings(db: AsyncSession = Depends(get_db)):
    """Obter configurações"""
    try:
        result = await db.execute(select(Settings))
        settings_rows = result.scalars().all()
        
        # Converter para dict
        settings = {}
        for row in settings_rows:
            try:
                value = json.loads(row.value)
            except json.JSONDecodeError:
                value = row.value
            settings[row.key] = value
        
        return {
            "success": True,
            "data": settings
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.post("/settings")
async def update_settings(
    settings: SettingsUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Atualizar configurações"""
    try:
        settings_dict = settings.dict(exclude_unset=True)
        
        for key, value in settings_dict.items():
            # Verificar se já existe
            result = await db.execute(
                select(Settings).where(Settings.key == key)
            )
            existing = result.scalar_one_or_none()
            
            if existing:
                # Atualizar existente
                await db.execute(
                    update(Settings)
                    .where(Settings.key == key)
                    .values(value=json.dumps(value) if isinstance(value, (dict, list)) else str(value))
                )
            else:
                # Criar novo
                new_setting = Settings(
                    key=key,
                    value=json.dumps(value) if isinstance(value, (dict, list)) else str(value)
                )
                db.add(new_setting)
        
        await db.commit()
        
        return {
            "success": True,
            "message": "Configurações atualizadas com sucesso"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.get("/settings/{key}")
async def get_setting(key: str, db: AsyncSession = Depends(get_db)):
    """Obter configuração específica"""
    try:
        result = await db.execute(
            select(Settings).where(Settings.key == key)
        )
        setting = result.scalar_one_or_none()
        
        if not setting:
            raise HTTPException(status_code=404, detail="Configuração não encontrada")
        
        try:
            value = json.loads(setting.value)
        except json.JSONDecodeError:
            value = setting.value
        
        return {
            "success": True,
            "data": {
                "key": setting.key,
                "value": value
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.delete("/settings/{key}")
async def delete_setting(key: str, db: AsyncSession = Depends(get_db)):
    """Deletar configuração específica"""
    try:
        result = await db.execute(
            select(Settings).where(Settings.key == key)
        )
        setting = result.scalar_one_or_none()
        
        if not setting:
            raise HTTPException(status_code=404, detail="Configuração não encontrada")
        
        await db.delete(setting)
        await db.commit()
        
        return {
            "success": True,
            "message": "Configuração deletada com sucesso"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")
