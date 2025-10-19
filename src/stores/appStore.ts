import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AnalysisResult, AppSettings, AppStats } from '@shared/types'

interface AppState {
  // Settings
  settings: AppSettings
  setSettings: (settings: Partial<AppSettings>) => void
  
  // Current analysis
  currentAnalysis: AnalysisResult | null
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void
  
  // UI State
  isOverlayVisible: boolean
  setIsOverlayVisible: (visible: boolean) => void
  
  // Stats
  stats: AppStats | null
  setStats: (stats: AppStats) => void
  
  // Loading states
  isAnalyzing: boolean
  setIsAnalyzing: (analyzing: boolean) => void
  
  // Initialize app
  initializeApp: () => Promise<void>
}

const defaultSettings: AppSettings = {
  geminiApiKey: '',
  defaultMode: 'quick',
  autoStart: true,
  globalShortcuts: {
    capture: 'Ctrl+Shift+C',
    showWindow: 'Ctrl+Shift+V'
  },
  cache: {
    maxSize: 100,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
  },
  theme: 'system',
  language: 'pt-BR'
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      settings: defaultSettings,
      currentAnalysis: null,
      isOverlayVisible: false,
      stats: null,
      isAnalyzing: false,

      // Actions
      setSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        }))
      },

      setCurrentAnalysis: (analysis) => {
        set({ currentAnalysis: analysis })
      },

      setIsOverlayVisible: (visible) => {
        set({ isOverlayVisible: visible })
      },

      setStats: (stats) => {
        set({ stats })
      },

      setIsAnalyzing: (analyzing) => {
        set({ isAnalyzing: analyzing })
      },

      initializeApp: async () => {
        try {
          // Verificar se backend está rodando
          const response = await window.electronAPI.apiRequest('/api/health')
          
          if (response.success) {
            // Carregar estatísticas
            const statsResponse = await window.electronAPI.apiRequest('/api/stats')
            if (statsResponse.success) {
              get().setStats(statsResponse.data)
            }
          }
        } catch (error) {
          console.error('Erro ao inicializar app:', error)
        }
      }
    }),
    {
      name: 'cogniview-store',
      partialize: (state) => ({
        settings: state.settings,
      })
    }
  )
)