@echo off
echo 🚀 Iniciando modo de desenvolvimento...

REM Verificar se Node.js está instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js não encontrado. Instale Node.js primeiro.
    pause
    exit /b 1
)

REM Verificar se Python está instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python não encontrado. Instale Python primeiro.
    pause
    exit /b 1
)

echo 📦 Instalando dependências...
call npm install
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências
    pause
    exit /b 1
)

echo 📦 Instalando dependências do backend...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências do backend
    pause
    exit /b 1
)

echo 🔧 Configurando ambiente...
if not exist .env (
    copy .env.example .env
    echo ⚠️  Arquivo .env criado. Configure sua chave API do Gemini.
)

cd ..

echo 🚀 Iniciando aplicação...
call npm run dev
