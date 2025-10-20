# 🧠 CogniView Desktop

<div align="center">

![CogniView Logo](resources/icon.ico)

**Análise inteligente de questões com IA de última geração**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Electron](https://img.shields.io/badge/Electron-27.0.0-blue.svg)](https://electronjs.org/)
[![React](https://img.shields.io/badge/React-18.2.0-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-blue.svg)](https://www.typescriptlang.org/)

</div>

## 🚀 Sobre o Projeto

O **CogniView Desktop** é uma aplicação Electron revolucionária que utiliza inteligência artificial para análise instantânea de questões e problemas. Com uma interface futurística e design profissional, oferece duas modalidades de análise: **Modo Rápido** para respostas instantâneas e **Modo Estudo** para análises detalhadas.

### ✨ Características Principais

- 🎨 **Design Futurístico**: Interface moderna com gradientes vibrantes e animações suaves
- ⚡ **Análise Instantânea**: Captura de tela e análise com IA em segundos
- 🧠 **Duas Modalidades**: Modo Rápido e Modo Estudo para diferentes necessidades
- 📊 **Histórico Completo**: Todas as análises salvas e organizadas
- ⌨️ **Atalhos Globais**: Captura rápida de qualquer aplicação
- 🔒 **Seguro e Privado**: Processamento local com IA avançada

## 🎯 Funcionalidades

### 📸 Captura Inteligente
- Captura de tela instantânea com `Ctrl+Shift+C`
- Análise automática de questões e problemas
- Suporte a diferentes tipos de conteúdo

### 🧠 Análise com IA
- **Modo Rápido**: Respostas diretas e objetivas
- **Modo Estudo**: Explicações detalhadas e educativas
- Processamento otimizado com cache inteligente

### 📈 Dashboard Avançado
- Estatísticas em tempo real
- Métricas de performance
- Visualização de uso e armazenamento

### 📚 Histórico Completo
- Todas as análises organizadas cronologicamente
- Sistema de busca e filtros avançados
- Exportação de dados

## 🛠️ Tecnologias Utilizadas

### Frontend
- **Electron** - Framework para aplicações desktop
- **React 18** - Biblioteca para interfaces de usuário
- **TypeScript** - Superset tipado do JavaScript
- **Tailwind CSS** - Framework CSS utilitário
- **React Query** - Gerenciamento de estado e cache
- **Zustand** - Gerenciamento de estado global
- **Lucide React** - Ícones modernos e consistentes

### Backend
- **FastAPI** - Framework web moderno e rápido
- **SQLAlchemy** - ORM para Python
- **Uvicorn** - Servidor ASGI de alta performance
- **Pydantic** - Validação de dados

### IA e Processamento
- **Google Gemini API** - Inteligência artificial avançada
- **PIL (Pillow)** - Processamento de imagens
- **Base64** - Codificação de imagens

## 📦 Instalação

### Pré-requisitos
- Node.js 18+ 
- Python 3.8+
- Git

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/cogniview-desktop.git
cd cogniview-desktop
```

### 2. Instale as dependências do frontend
```bash
npm install
```

### 3. Instale as dependências do backend
```bash
cd backend
pip install -r requirements.txt
```

### 4. Configure as variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto:
```env
GEMINI_API_KEY=sua_chave_api_aqui
DATABASE_URL=sqlite:///./cogniview.db
```

### 5. Execute a aplicação
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm run dist
```

## 🚀 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Executa frontend e backend em modo desenvolvimento
npm run dev:vite         # Executa apenas o frontend (Vite)
npm run dev:electron     # Executa apenas o Electron

# Build
npm run build           # Build do frontend
npm run dist            # Build da aplicação Electron

# Backend
npm run backend         # Executa apenas o backend
```

## 🎨 Design System

O CogniView utiliza um design system futurístico com:

### Cores
- **Primária**: Gradiente Purple → Pink → Red
- **Secundária**: Azul, Verde, Laranja para elementos específicos
- **Neutras**: Slate para textos e backgrounds

### Tipografia
- **Headings**: Font-weight black (900)
- **Body**: Font-weight medium (500)
- **Tamanhos**: text-5xl para títulos principais

### Animações
- **slide-in-up**: Elementos aparecem de baixo para cima
- **bounce-in**: Botões com efeito de bounce
- **float**: Ícones flutuando suavemente
- **glow**: Efeitos de brilho pulsante

## 📱 Capturas de Tela

<div align="center">

### Dashboard Principal
![Dashboard](docs/screenshots/dashboard.png)

### Histórico de Análises
![History](docs/screenshots/history.png)

### Configurações
![Settings](docs/screenshots/settings.png)

</div>

## 🔧 Configuração

### Atalhos Globais
- `Ctrl+Shift+V` - Mostrar/ocultar janela principal
- `Ctrl+Shift+C` - Captura rápida de tela

### Configurações Disponíveis
- Modo padrão (Rápido/Estudo)
- Atalhos personalizados
- Configurações de cache
- Preferências de interface

## 🤝 Contribuição

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👨‍💻 Autor

**Bruno** - [@brunosillvax](https://github.com/seu-usuario)

## 🙏 Agradecimentos

- [Electron](https://electronjs.org/) - Framework para aplicações desktop
- [React](https://reactjs.org/) - Biblioteca para interfaces de usuário
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS utilitário
- [Google Gemini](https://ai.google.dev/) - API de inteligência artificial
- [Lucide](https://lucide.dev/) - Ícones modernos

---

<div align="center">

**Feito com ❤️ e muito ☕**

[⭐ Dê uma estrela](https://github.com/seu-usuario/cogniview-desktop) se este projeto te ajudou!

</div>
