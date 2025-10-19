import React, { useState } from 'react'
import { Save, Key, Monitor, Zap, Database, Palette, Globe } from 'lucide-react'
import { useAppStore } from '../stores/appStore'
import { AppSettings } from '@shared/types'

const Settings: React.FC = () => {
  const { settings, setSettings } = useAppStore()
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings)
  const [isSaving, setIsSaving] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      setSettings(localSettings)
      // Salvar no backend também
      await window.electronAPI.apiRequest('/api/settings', {
        method: 'POST',
        body: JSON.stringify(localSettings)
      })
    } catch (error) {
      console.error('Erro ao salvar configurações:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleApiKeyTest = async () => {
    if (!localSettings.geminiApiKey) return
    
    try {
      const response = await window.electronAPI.apiRequest('/api/test-gemini', {
        method: 'POST',
        body: JSON.stringify({ apiKey: localSettings.geminiApiKey })
      })
      
      if (response.success) {
        alert('Chave API válida!')
      } else {
        alert('Chave API inválida: ' + response.error)
      }
    } catch (error) {
      alert('Erro ao testar chave API: ' + error)
    }
  }

  const sections = [
    {
      id: 'api',
      title: 'Configurações da API',
      icon: Key,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Chave da API Google Gemini
            </label>
            <div className="flex space-x-2">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={localSettings.geminiApiKey}
                onChange={(e) => setLocalSettings(prev => ({ ...prev, geminiApiKey: e.target.value }))}
                className="input flex-1"
                placeholder="Digite sua chave da API Gemini"
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="btn btn-outline"
              >
                {showApiKey ? 'Ocultar' : 'Mostrar'}
              </button>
              <button
                onClick={handleApiKeyTest}
                disabled={!localSettings.geminiApiKey}
                className="btn btn-outline"
              >
                Testar
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Obtenha sua chave em: https://makersuite.google.com/app/apikey
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'general',
      title: 'Configurações Gerais',
      icon: Monitor,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Modo Padrão
            </label>
            <select
              value={localSettings.defaultMode}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, defaultMode: e.target.value as 'quick' | 'study' }))}
              className="input"
            >
              <option value="quick">Modo Rápido</option>
              <option value="study">Modo Estudo</option>
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Modo usado por padrão nas capturas
            </p>
          </div>

          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={localSettings.autoStart}
                onChange={(e) => setLocalSettings(prev => ({ ...prev, autoStart: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Iniciar com Windows
              </span>
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Iniciar aplicação automaticamente ao ligar o computador
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'shortcuts',
      title: 'Atalhos de Teclado',
      icon: Zap,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Atalho para Captura
            </label>
            <input
              type="text"
              value={localSettings.globalShortcuts.capture}
              onChange={(e) => setLocalSettings(prev => ({ 
                ...prev, 
                globalShortcuts: { ...prev.globalShortcuts, capture: e.target.value }
              }))}
              className="input"
              placeholder="Ctrl+Shift+C"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Atalho para Mostrar Janela
            </label>
            <input
              type="text"
              value={localSettings.globalShortcuts.showWindow}
              onChange={(e) => setLocalSettings(prev => ({ 
                ...prev, 
                globalShortcuts: { ...prev.globalShortcuts, showWindow: e.target.value }
              }))}
              className="input"
              placeholder="Ctrl+Shift+V"
            />
          </div>
        </div>
      )
    },
    {
      id: 'cache',
      title: 'Cache e Armazenamento',
      icon: Database,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tamanho Máximo do Cache
            </label>
            <input
              type="number"
              value={localSettings.cache.maxSize}
              onChange={(e) => setLocalSettings(prev => ({ 
                ...prev, 
                cache: { ...prev.cache, maxSize: parseInt(e.target.value) }
              }))}
              className="input"
              min="10"
              max="1000"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Número máximo de análises mantidas no cache
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Idade Máxima do Cache (dias)
            </label>
            <input
              type="number"
              value={Math.round(localSettings.cache.maxAge / (24 * 60 * 60 * 1000))}
              onChange={(e) => setLocalSettings(prev => ({ 
                ...prev, 
                cache: { ...prev.cache, maxAge: parseInt(e.target.value) * 24 * 60 * 60 * 1000 }
              }))}
              className="input"
              min="1"
              max="30"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Análises mais antigas serão removidas automaticamente
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'appearance',
      title: 'Aparência',
      icon: Palette,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tema
            </label>
            <select
              value={localSettings.theme}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, theme: e.target.value as 'light' | 'dark' | 'system' }))}
              className="input"
            >
              <option value="system">Sistema</option>
              <option value="light">Claro</option>
              <option value="dark">Escuro</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Idioma
            </label>
            <select
              value={localSettings.language}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, language: e.target.value }))}
              className="input"
            >
              <option value="pt-BR">Português (Brasil)</option>
              <option value="en-US">English (US)</option>
              <option value="es-ES">Español</option>
            </select>
          </div>
        </div>
      )
    }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Configurações
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Personalize sua experiência com o CogniView
          </p>
        </div>
        
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn btn-primary"
        >
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <div key={section.id} className="card">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <Icon className="h-5 w-5 text-primary-600" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {section.title}
                  </h3>
                </div>
              </div>
              
              <div className="p-6">
                {section.content}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Settings