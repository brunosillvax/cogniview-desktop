import hashlib
import json
import time
from typing import Dict, Any, Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, func, desc
from models.cache import CacheEntry
from models.analysis import Analysis

class CacheService:
    def __init__(self, max_size: int = 100, max_age_days: int = 7):
        self.max_size = max_size
        self.max_age_seconds = max_age_days * 24 * 60 * 60
    
    def _generate_image_hash(self, image_data: str) -> str:
        """Gerar hash SHA-256 da imagem"""
        # Remover prefixo data:image se presente
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        return hashlib.sha256(image_data.encode()).hexdigest()
    
    async def get_cached_result(self, image_data: str, db: AsyncSession) -> Optional[Dict[str, Any]]:
        """Buscar resultado no cache"""
        try:
            image_hash = self._generate_image_hash(image_data)
            
            # Buscar no cache
            result = await db.execute(
                select(CacheEntry).where(CacheEntry.image_hash == image_hash)
            )
            cache_entry = result.scalar_one_or_none()
            
            if cache_entry:
                # Atualizar estatísticas de acesso
                cache_entry.last_accessed = func.now()
                cache_entry.access_count += 1
                await db.commit()
                
                # Retornar dados do cache
                return json.loads(cache_entry.result_data)
            
            return None
            
        except Exception as e:
            print(f"Erro ao buscar no cache: {e}")
            return None
    
    async def cache_result(self, image_data: str, result: Dict[str, Any], db: AsyncSession) -> bool:
        """Salvar resultado no cache"""
        try:
            image_hash = self._generate_image_hash(image_data)
            
            # Verificar se já existe
            existing = await db.execute(
                select(CacheEntry).where(CacheEntry.image_hash == image_hash)
            )
            if existing.scalar_one_or_none():
                return True  # Já existe no cache
            
            # Criar nova entrada no cache
            cache_entry = CacheEntry(
                image_hash=image_hash,
                result_data=json.dumps(result)
            )
            
            db.add(cache_entry)
            await db.commit()
            
            # Limpar cache se necessário
            await self._cleanup_cache(db)
            
            return True
            
        except Exception as e:
            print(f"Erro ao salvar no cache: {e}")
            return False
    
    async def _cleanup_cache(self, db: AsyncSession):
        """Limpar cache antigo e excessivo"""
        try:
            # Contar entradas no cache
            count_result = await db.execute(select(func.count(CacheEntry.id)))
            count = count_result.scalar()
            
            if count <= self.max_size:
                return  # Cache não está cheio
            
            # Remover entradas antigas primeiro
            cutoff_time = time.time() - self.max_age_seconds
            await db.execute(
                delete(CacheEntry).where(
                    func.strftime('%s', CacheEntry.last_accessed) < cutoff_time
                )
            )
            
            # Se ainda estiver cheio, remover as menos acessadas
            count_result = await db.execute(select(func.count(CacheEntry.id)))
            count = count_result.scalar()
            
            if count > self.max_size:
                # Buscar entradas para remover (as menos acessadas)
                to_remove = count - self.max_size
                
                result = await db.execute(
                    select(CacheEntry.id)
                    .order_by(CacheEntry.access_count.asc(), CacheEntry.last_accessed.asc())
                    .limit(to_remove)
                )
                ids_to_remove = [row[0] for row in result.fetchall()]
                
                if ids_to_remove:
                    await db.execute(
                        delete(CacheEntry).where(CacheEntry.id.in_(ids_to_remove))
                    )
            
            await db.commit()
            
        except Exception as e:
            print(f"Erro ao limpar cache: {e}")
    
    async def get_cache_stats(self, db: AsyncSession) -> Dict[str, Any]:
        """Obter estatísticas do cache"""
        try:
            # Total de entradas
            count_result = await db.execute(select(func.count(CacheEntry.id)))
            total_entries = count_result.scalar()
            
            # Entradas acessadas recentemente
            recent_cutoff = time.time() - (24 * 60 * 60)  # Últimas 24h
            recent_result = await db.execute(
                select(func.count(CacheEntry.id)).where(
                    func.strftime('%s', CacheEntry.last_accessed) > recent_cutoff
                )
            )
            recent_accesses = recent_result.scalar()
            
            # Tamanho total do cache (aproximado)
            size_result = await db.execute(
                select(func.sum(func.length(CacheEntry.result_data)))
            )
            total_size = size_result.scalar() or 0
            
            return {
                "total_entries": total_entries,
                "recent_accesses": recent_accesses,
                "total_size_bytes": total_size,
                "max_size": self.max_size,
                "max_age_days": self.max_age_seconds / (24 * 60 * 60)
            }
            
        except Exception as e:
            print(f"Erro ao obter estatísticas do cache: {e}")
            return {
                "total_entries": 0,
                "recent_accesses": 0,
                "total_size_bytes": 0,
                "max_size": self.max_size,
                "max_age_days": self.max_age_seconds / (24 * 60 * 60)
            }
    
    async def clear_cache(self, db: AsyncSession) -> bool:
        """Limpar todo o cache"""
        try:
            await db.execute(delete(CacheEntry))
            await db.commit()
            return True
        except Exception as e:
            print(f"Erro ao limpar cache: {e}")
            return False
