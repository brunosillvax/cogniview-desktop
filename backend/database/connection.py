import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from pathlib import Path

# Configuração do banco de dados
DATABASE_URL = "sqlite+aiosqlite:///./cogniview.db"

# Criar engine assíncrono
engine = create_async_engine(
    DATABASE_URL,
    echo=False,  # Mudar para True para ver queries SQL
    future=True
)

# Criar session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)

# Base para modelos
Base = declarative_base()

async def init_db():
    """Inicializar banco de dados"""
    async with engine.begin() as conn:
        # Importar todos os modelos para criar as tabelas
        from models.analysis import Analysis
        from models.cache import CacheEntry
        from models.settings import Settings
        
        # Criar todas as tabelas
        await conn.run_sync(Base.metadata.create_all)

async def get_db():
    """Dependency para obter sessão do banco"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
