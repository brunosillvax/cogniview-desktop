import asyncio
import os
import sys
from pathlib import Path
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
from contextlib import asynccontextmanager

# Adicionar o diretório backend ao path
sys.path.append(str(Path(__file__).parent))

from database.connection import init_db
from services.gemini_service import GeminiService
from services.cache_service import CacheService
from api.routes import analysis, history, settings, health
from models.database import get_db

# Inicializar serviços
gemini_service = GeminiService()
cache_service = CacheService()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    print("[OK] Banco de dados inicializado")
    
    # Verificar configurações
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key:
        print("[WARNING] GEMINI_API_KEY não encontrada. Configure no arquivo .env")
    else:
        print("[OK] Chave API Gemini configurada")
    
    yield
    
    # Shutdown
    print("[INFO] Encerrando aplicação...")

# Criar aplicação FastAPI
app = FastAPI(
    title="CogniView Desktop API",
    description="API para análise inteligente de questões",
    version="1.0.0",
    lifespan=lifespan
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir rotas
app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(analysis.router, prefix="/api", tags=["analysis"])
app.include_router(history.router, prefix="/api", tags=["history"])
app.include_router(settings.router, prefix="/api", tags=["settings"])

@app.get("/")
async def root():
    return {"message": "CogniView Desktop API", "version": "1.0.0"}

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    print(f"[ERROR] Erro não tratado: {exc}")
    return JSONResponse(
        status_code=500,
        content={"success": False, "error": "Erro interno do servidor"}
    )

if __name__ == "__main__":
    # Configurar porta
    port = int(os.getenv("PORT", 8000))
    
    # Executar servidor
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=False,  # Desabilitar reload em produção
        log_level="info"
    )
