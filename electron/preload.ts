import { contextBridge, ipcRenderer } from 'electron'

// Expor APIs seguras para o renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Captura de tela
  captureScreen: (options?: any) => ipcRenderer.invoke('capture-screen', options),
  captureArea: (area: { x: number; y: number; width: number; height: number }) => 
    ipcRenderer.invoke('capture-area', area),
  
  // Controle de janelas
  closeOverlay: () => ipcRenderer.invoke('close-overlay'),
  showMainWindow: () => ipcRenderer.invoke('show-main-window'),
  hideMainWindow: () => ipcRenderer.invoke('hide-main-window'),
  
  // Informações do app
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Eventos
  onOpenSettings: (callback: () => void) => {
    ipcRenderer.on('open-settings', callback)
  },
  
  // Backend API
  apiRequest: async (endpoint: string, options: RequestInit = {}) => {
    const baseUrl = 'http://localhost:8000'
    const response = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`)
    }
    
    return response.json()
  }
})

// Tipos TypeScript para o window
declare global {
  interface Window {
    electronAPI: {
      captureScreen: (options?: any) => Promise<{ success: boolean; data?: string; error?: string }>
      captureArea: (area: { x: number; y: number; width: number; height: number }) => Promise<{ success: boolean; data?: string; error?: string }>
      closeOverlay: () => Promise<void>
      showMainWindow: () => Promise<void>
      hideMainWindow: () => Promise<void>
      getAppVersion: () => Promise<string>
      onOpenSettings: (callback: () => void) => void
      apiRequest: (endpoint: string, options?: RequestInit) => Promise<any>
    }
  }
}