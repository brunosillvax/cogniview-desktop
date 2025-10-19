import React, { useState } from 'react'
import { Camera, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { useAppStore } from '../stores/appStore'

const QuickCapture: React.FC = () => {
  const { isAnalyzing, setIsAnalyzing, settings } = useAppStore()
  const [status, setStatus] = useState<'idle' | 'capturing' | 'analyzing' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string>('')

  const handleCapture = async () => {
    try {
      setStatus('capturing')
      setError('')
      setIsAnalyzing(true)

      // Capturar tela
      const result = await window.electronAPI.captureScreen()
      
      if (!result.success) {
        throw new Error(result.error || 'Erro na captura')
      }

      setStatus('analyzing')

      // Enviar para análise
      const analysisResult = await window.electronAPI.apiRequest('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({
          image: result.data,
          mode: settings.defaultMode
        })
      })

      if (analysisResult.success) {
        setStatus('success')
        // Resetar status após 2 segundos
        setTimeout(() => {
          setStatus('idle')
        }, 2000)
      } else {
        throw new Error(analysisResult.error || 'Erro na análise')
      }

    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setIsAnalyzing(false)
      
      // Resetar status após 3 segundos
      setTimeout(() => {
        setStatus('idle')
        setError('')
      }, 3000)
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'capturing':
      case 'analyzing':
        return <Loader2 className="h-5 w-5 animate-spin" />
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-600" />
      default:
        return <Camera className="h-5 w-5" />
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'capturing':
        return 'Capturando tela...'
      case 'analyzing':
        return 'Analisando com IA...'
      case 'success':
        return 'Análise concluída!'
      case 'error':
        return 'Erro na análise'
      default:
        return 'Clique para capturar'
    }
  }

  const getButtonClass = () => {
    const base = "w-full flex items-center justify-center px-4 py-3 rounded-lg font-medium transition-colors"
    
    switch (status) {
      case 'success':
        return `${base} bg-green-100 text-green-700 border border-green-200`
      case 'error':
        return `${base} bg-red-100 text-red-700 border border-red-200`
      case 'capturing':
      case 'analyzing':
        return `${base} bg-blue-100 text-blue-700 border border-blue-200`
      default:
        return `${base} bg-primary-600 text-white hover:bg-primary-700`
    }
  }

  return (
    <div className="space-y-4">
      <button
        onClick={handleCapture}
        disabled={isAnalyzing}
        className={getButtonClass()}
      >
        {getStatusIcon()}
        <span className="ml-2">{getStatusText()}</span>
      </button>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
        <p>Atalho: {settings.globalShortcuts.capture}</p>
        <p>Modo: {settings.defaultMode === 'quick' ? 'Rápido' : 'Estudo'}</p>
      </div>
    </div>
  )
}

export default QuickCapture