"""
Script para build do backend Python com PyInstaller
"""
import os
import sys
import subprocess
import shutil
from pathlib import Path

def build_backend():
    """Build do backend para executável"""
    print("🔨 Iniciando build do backend...")
    
    # Diretórios
    backend_dir = Path(__file__).parent
    dist_dir = backend_dir / "dist"
    
    # Limpar diretório de build anterior
    if dist_dir.exists():
        shutil.rmtree(dist_dir)
    
    # Comando PyInstaller
    cmd = [
        "pyinstaller",
        "--onefile",
        "--name=main",
        "--distpath=dist",
        "--workpath=build",
        "--specpath=.",
        "--clean",
        "--noconfirm",
        "main.py"
    ]
    
    try:
        # Executar build
        result = subprocess.run(cmd, cwd=backend_dir, check=True, capture_output=True, text=True)
        print("✅ Build do backend concluído com sucesso!")
        
        # Verificar se o executável foi criado
        exe_path = dist_dir / "main.exe"
        if exe_path.exists():
            print(f"📦 Executável criado: {exe_path}")
            return str(exe_path)
        else:
            print("❌ Executável não encontrado após build")
            return None
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Erro no build: {e}")
        print(f"Stdout: {e.stdout}")
        print(f"Stderr: {e.stderr}")
        return None

if __name__ == "__main__":
    build_backend()
