import { app, BrowserWindow, ipcMain, globalShortcut, Tray, Menu, nativeImage, screen, desktopCapturer, dialog } from 'electron'
import { join } from 'path'
import { spawn, ChildProcess } from 'child_process'
import { existsSync } from 'fs'

// Configurações da aplicação
const isDev = process.env.NODE_ENV === 'development' || process.env.ELECTRON_IS_DEV === '1' || process.env.npm_lifecycle_event === 'dev:electron'
const backendPort = 8000
let mainWindow: BrowserWindow | null = null
let overlayWindow: BrowserWindow | null = null
let tray: Tray | null = null
let backendProcess: ChildProcess | null = null

// Inicializar aplicação invisível
app.whenReady().then(async () => {
  // Configurar para não aparecer na barra de tarefas
  app.dock?.hide()
  
  // Criar system tray
  createTray()
  
  // Iniciar backend
  await startBackend()
  
  // Criar janela principal
  createMainWindow()
  
  // Mostrar notificação de que o app está rodando
  if (isDev) {
    console.log('[INFO] CogniView Desktop iniciado em modo desenvolvimento')
    console.log('[INFO] Use Ctrl+Shift+V para mostrar a janela principal')
    console.log('[INFO] Use Ctrl+Shift+C para captura rápida')
  }
  
  // Configurar para iniciar com Windows
  app.setLoginItemSettings({
    openAtLogin: true,
    openAsHidden: true
  })
  
  // Registrar atalhos globais APÓS tudo estar pronto
  // Usar nextTick para garantir que o app está completamente inicializado
  process.nextTick(() => {
    setTimeout(() => {
      if (app.isReady()) {
        registerGlobalShortcuts()
      } else {
        console.error('[ERROR] App ainda não está pronto após delay')
      }
    }, 3000) // Aumentar o delay para garantir que tudo está pronto
  })
})

// Criar system tray
function createTray() {
  const iconPath = join(__dirname, '../../resources/tray-icon.png')
  const icon = nativeImage.createFromPath(iconPath)
  
  tray = new Tray(icon)
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Mostrar CogniView',
      click: () => showMainWindow()
    },
    {
      label: 'Captura Rápida',
      click: () => showOverlay()
    },
    { type: 'separator' },
    {
      label: 'Configurações',
      click: () => showSettings()
    },
    { type: 'separator' },
    {
      label: 'Sair',
      click: () => app.quit()
    }
  ])
  
  tray.setContextMenu(contextMenu)
  tray.setToolTip('CogniView Desktop - Análise Inteligente')
  
  // Duplo clique no tray mostra a janela
  tray.on('double-click', () => showMainWindow())
}

// Criar janela principal
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: isDev, // Mostrar em desenvolvimento, ocultar em produção
    frame: false, // Sem bordas do Windows
    titleBarStyle: 'hidden',
    skipTaskbar: !isDev, // Aparecer na barra de tarefas em desenvolvimento
    alwaysOnTop: false, // Não sempre no topo
    resizable: true,
    minimizable: true,
    maximizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
      preload: join(__dirname, 'preload.js')
    }
  })

  // Carregar aplicação React
  console.log('isDev:', isDev)
  console.log('NODE_ENV:', process.env.NODE_ENV)
  console.log('ELECTRON_IS_DEV:', process.env.ELECTRON_IS_DEV)
  
  // Sempre usar servidor de desenvolvimento quando executado com npm run dev
  mainWindow.loadURL('http://localhost:5173')
  
  // Configurar Content Security Policy seguro
  mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    const csp = isDev 
      ? "default-src 'self' 'unsafe-inline' data: blob: http://localhost:* ws://localhost:*; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' http://localhost:* ws://localhost:*; object-src 'none'; base-uri 'self';"
      : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' http://localhost:8000; object-src 'none'; base-uri 'self';"
    
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
        'X-Content-Type-Options': ['nosniff'],
        'X-Frame-Options': ['DENY'],
        'X-XSS-Protection': ['1; mode=block']
      }
    })
  })
  
  mainWindow.webContents.openDevTools()

  // Eventos da janela
  mainWindow.on('close', (event) => {
    event.preventDefault()
    hideMainWindow()
  })

  mainWindow.on('minimize', () => {
    hideMainWindow()
  })
}

// Mostrar janela principal
function showMainWindow() {
  if (mainWindow) {
    mainWindow.show()
    mainWindow.focus()
    mainWindow.setSkipTaskbar(false)
  }
}

// Esconder janela principal
function hideMainWindow() {
  if (mainWindow) {
    mainWindow.hide()
    mainWindow.setSkipTaskbar(true)
  }
}

// Criar overlay de captura
function showOverlay() {
  if (overlayWindow) {
    overlayWindow.close()
  }

  const displays = screen.getAllDisplays()
  const primaryDisplay = displays[0]
  const { width, height } = primaryDisplay.workAreaSize

  overlayWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
      preload: join(__dirname, 'preload.js')
    }
  })

  overlayWindow.loadFile(join(__dirname, '../../src/overlay.html'))
  
  overlayWindow.on('closed', () => {
    overlayWindow = null
  })
}

// Registrar atalhos globais
function registerGlobalShortcuts() {
  try {
    console.log('Tentando registrar atalhos globais...')
    
    // Verificar se o app está pronto
    if (!app.isReady()) {
      console.error('App não está pronto para registrar atalhos globais')
      return false
    }

    // Verificar se já existem atalhos registrados (só após app estar pronto)
    const shortcut1 = globalShortcut.isRegistered('CommandOrControl+Shift+C')
    const shortcut2 = globalShortcut.isRegistered('CommandOrControl+Shift+V')
    if (shortcut1 || shortcut2) {
      console.log('Atalhos já registrados')
      return true
    }

    // Ctrl+Shift+C para captura rápida
    const success1 = globalShortcut.register('CommandOrControl+Shift+C', () => {
      console.log('Atalho Ctrl+Shift+C pressionado')
      showOverlay()
    })

    // Ctrl+Shift+V para mostrar janela principal
    const success2 = globalShortcut.register('CommandOrControl+Shift+V', () => {
      console.log('Atalho Ctrl+Shift+V pressionado')
      showMainWindow()
    })
    
    if (success1 && success2) {
      console.log('[OK] Atalhos globais registrados com sucesso')
      return true
    } else {
      console.error('[ERROR] Falha ao registrar alguns atalhos globais')
      return false
    }
  } catch (error) {
    console.error('[ERROR] Erro ao registrar atalhos globais:', error)
    return false
  }
}

// Iniciar backend FastAPI
async function startBackend() {
  const backendPath = join(__dirname, '../../backend/main.exe')
  
  if (existsSync(backendPath)) {
    backendProcess = spawn(backendPath, [], {
      stdio: 'pipe'
    })
    
    backendProcess.on('error', (error) => {
      console.error('Erro ao iniciar backend:', error)
    })
    
    // Aguardar backend estar pronto
    await new Promise(resolve => setTimeout(resolve, 2000))
  }
}

// Mostrar configurações
function showSettings() {
  showMainWindow()
  // Enviar evento para abrir aba de configurações
  mainWindow?.webContents.send('open-settings')
}

// IPC Handlers
ipcMain.handle('capture-screen', async (event, options) => {
  try {
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: { width: 1920, height: 1080 }
    })

    if (sources.length > 0) {
      return {
        success: true,
        data: sources[0].thumbnail.toDataURL()
      }
    }

    return { success: false, error: 'Nenhuma fonte de captura encontrada' }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('capture-area', async (event, area) => {
  try {
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: { width: 1920, height: 1080 }
    })

    if (sources.length > 0) {
      const image = sources[0].thumbnail
      
      // Usar nativeImage para processar a imagem
      const croppedImage = image.crop({
        x: area.x,
        y: area.y,
        width: area.width,
        height: area.height
      })
      
      return {
        success: true,
        data: croppedImage.toDataURL()
      }
    }

    return { success: false, error: 'Erro ao capturar área' }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('close-overlay', () => {
  if (overlayWindow) {
    overlayWindow.close()
  }
})

ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

// Cleanup ao fechar
app.on('window-all-closed', () => {
  // Não fechar app quando todas as janelas fecham (fica no tray)
})

app.on('activate', () => {
  showMainWindow()
})

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill()
  }
  globalShortcut.unregisterAll()
})

// Prevenir múltiplas instâncias
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    showMainWindow()
  })
}