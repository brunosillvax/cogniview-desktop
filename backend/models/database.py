from sqlalchemy.ext.asyncio import AsyncSession
from database.connection import AsyncSessionLocal

async def get_db():
    """Dependency para obter sessão do banco"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
