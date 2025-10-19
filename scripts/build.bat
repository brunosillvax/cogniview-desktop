@echo off
echo 🔨 Iniciando build do CogniView Desktop...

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

echo 📦 Instalando dependências do frontend...
call npm install
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências do frontend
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

echo 🔨 Build do backend...
python build.py
if errorlevel 1 (
    echo ❌ Erro no build do backend
    pause
    exit /b 1
)

cd ..

echo 🔨 Build do frontend...
call npm run build
if errorlevel 1 (
    echo ❌ Erro no build do frontend
    pause
    exit /b 1
)

echo 🔨 Build do Electron...
call npm run build:electron
if errorlevel 1 (
    echo ❌ Erro no build do Electron
    pause
    exit /b 1
)

echo 📦 Criando instalador...
call npm run dist:win
if errorlevel 1 (
    echo ❌ Erro ao criar instalador
    pause
    exit /b 1
)

echo ✅ Build concluído com sucesso!
echo 📁 Instalador criado em: dist-electron/
pause
