import React from 'react'
import { Clock, Eye, EyeOff, Copy, ExternalLink } from 'lucide-react'
import { AnalysisResult } from '@shared/types'

interface AnalysisCardProps {
  analysis: AnalysisResult
  onClick: () => void
  showImage?: boolean
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ 
  analysis, 
  onClick, 
  showImage = true 
}) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date))
  }

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`
    return `${(ms / 1000).toFixed(1)}s`
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div 
      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
      onClick={onClick}
    >
      <div className="flex items-start space-x-4">
        {/* Image preview */}
        {showImage && analysis.image && (
          <div className="flex-shrink-0">
            <img
              src={analysis.image}
              alt="Captura"
              className="w-16 h-16 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className={`
                inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                ${analysis.mode === 'quick' 
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                }
              `}>
                {analysis.mode === 'quick' ? 'Rápido' : 'Estudo'}
              </span>
              
              {analysis.confidence && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {Math.round(analysis.confidence * 100)}% confiança
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
              <Clock className="h-3 w-3" />
              <span>{formatTime(analysis.processingTime)}</span>
            </div>
          </div>

          {/* Question */}
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1 line-clamp-2">
            {analysis.question}
          </h4>

          {/* Answer preview */}
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
            {analysis.answer}
          </p>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  copyToClipboard(analysis.answer)
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                title="Copiar resposta"
              >
                <Copy className="h-4 w-4" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  // Abrir em nova janela
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                title="Abrir em nova janela"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDate(analysis.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalysisCard