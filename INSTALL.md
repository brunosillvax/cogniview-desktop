# Guia de Instalação - CogniView Desktop

## 🚀 Instalação Rápida

### Pré-requisitos

- **Node.js 18+**: [Download](https://nodejs.org/)
- **Python 3.8+**: [Download](https://python.org/)
- **Chave API Google Gemini**: [Obter aqui](https://makersuite.google.com/app/apikey)

### Instalação Automática (Windows)

1. Execute o script de instalação:
```bash
scripts/install.bat
```

2. Configure sua chave API no arquivo `backend/.env`:
```env
GEMINI_API_KEY=sua_chave_aqui
```

3. Inicie o desenvolvimento:
```bash
scripts/dev.bat
```

### Instalação Manual

1. **Clone o repositório**:
```bash
git clone https://github.com/cogniview/cogniview-desktop.git
cd cogniview-desktop
```

2. **Instale dependências do frontend**:
```bash
npm install
```

3. **Instale dependências do backend**:
```bash
cd backend
pip install -r requirements.txt
cd ..
```

4. **Configure ambiente**:
```bash
# Copie o arquivo de exemplo
cp backend/.env.example backend/.env

# Edite e adicione sua chave API
# GEMINI_API_KEY=sua_chave_aqui
```

## 🔧 Desenvolvimento

### Iniciar em modo desenvolvimento
```bash
# Windows
scripts/dev.bat

# Linux/Mac
npm run dev
```

### Build para produção
```bash
# Windows
scripts/build.bat

# Linux/Mac
npm run build && npm run dist
```

## ⚙️ Configuração

### Chave API do Gemini

1. Acesse [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Crie uma nova chave API
3. Configure no arquivo `backend/.env`:
```env
GEMINI_API_KEY=sua_chave_aqui
```

### Configurações Avançadas

Edite `backend/.env` para personalizar:

```env
# Servidor
PORT=8000
HOST=0.0.0.0

# Cache
CACHE_MAX_SIZE=100
CACHE_MAX_AGE_DAYS=7

# Logging
LOG_LEVEL=INFO
```

## 🎯 Primeiro Uso

1. **Inicie a aplicação**: Execute `scripts/dev.bat`
2. **Configure a chave API**: Vá em Configurações
3. **Teste a captura**: Use Ctrl+Shift+C
4. **Selecione uma área**: Arraste para selecionar
5. **Veja o resultado**: A IA analisará automaticamente

## 🐛 Solução de Problemas

### App não inicia
- ✅ Verifique se Node.js e Python estão instalados
- ✅ Execute `npm install` para instalar dependências
- ✅ Configure a chave API do Gemini

### Captura não funciona
- ✅ Verifique permissões de captura de tela
- ✅ Reinicie o aplicativo
- ✅ Teste com atalho global (Ctrl+Shift+C)

### IA não responde
- ✅ Verifique conexão com internet
- ✅ Confirme se a chave API está correta
- ✅ Teste a chave em `http://localhost:8000/api/test-gemini`

### Erro de build
- ✅ Limpe o cache: `npm run clean`
- ✅ Reinstale dependências: `npm install`
- ✅ Verifique se todas as dependências estão instaladas

## 📞 Suporte

- **Issues**: [GitHub Issues](https://github.com/cogniview/cogniview-desktop/issues)
- **Discord**: [Servidor Discord](https://discord.gg/cogniview)
- **Email**: support@cogniview.com

## 🎉 Pronto!

Agora você tem o CogniView Desktop funcionando! 

- Use **Ctrl+Shift+C** para captura rápida
- Use **Ctrl+Shift+V** para mostrar a janela
- Configure suas preferências em **Configurações**
- Acesse o **Histórico** para ver análises anteriores

**Divirta-se analisando questões com IA!** 🧠✨
