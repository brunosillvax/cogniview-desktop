@echo off
echo 🚀 Instalando CogniView Desktop...

REM Verificar Node.js
echo 📋 Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js não encontrado!
    echo 📥 Baixe e instale Node.js em: https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js encontrado

REM Verificar Python
echo 📋 Verificando Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python não encontrado!
    echo 📥 Baixe e instale Python em: https://python.org/
    pause
    exit /b 1
)
echo ✅ Python encontrado

REM Instalar dependências do frontend
echo 📦 Instalando dependências do frontend...
call npm install
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências do frontend
    pause
    exit /b 1
)
echo ✅ Dependências do frontend instaladas

REM Instalar dependências do backend
echo 📦 Instalando dependências do backend...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências do backend
    pause
    exit /b 1
)
echo ✅ Dependências do backend instaladas

REM Configurar arquivo .env
echo ⚙️ Configurando ambiente...
if not exist .env (
    copy .env.example .env
    echo ⚠️  Arquivo .env criado. Configure sua chave API do Gemini.
    echo 📝 Edite o arquivo backend/.env e adicione sua chave API
)

cd ..

echo ✅ Instalação concluída!
echo 🚀 Execute 'scripts/dev.bat' para iniciar o desenvolvimento
echo 📦 Execute 'scripts/build.bat' para criar o instalador
pause
