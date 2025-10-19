import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Copy, Download, Share2, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { AnalysisResult } from '@shared/types'
import { useAppStore } from '../stores/appStore'

const Analysis: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentAnalysis, setCurrentAnalysis } = useAppStore()
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(currentAnalysis)
  const [showAnswer, setShowAnswer] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (id && !analysis) {
      loadAnalysis(id)
    }
  }, [id, analysis])

  const loadAnalysis = async (analysisId: string) => {
    setIsLoading(true)
    try {
      const response = await window.electronAPI.apiRequest(`/api/analysis/${analysisId}`)
      if (response.success) {
        setAnalysis(response.data)
        setCurrentAnalysis(response.data)
      }
    } catch (error) {
      console.error('Erro ao carregar análise:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const downloadImage = () => {
    if (!analysis?.image) return
    
    const link = document.createElement('a')
    link.href = analysis.image
    link.download = `cogniview-${analysis.id}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const shareAnalysis = async () => {
    if (!analysis) return
    
    const shareData = {
      title: 'Análise CogniView',
      text: `Pergunta: ${analysis.question}\nResposta: ${analysis.answer}`,
      url: window.location.href
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (error) {
        console.log('Erro ao compartilhar:', error)
      }
    } else {
      // Fallback: copiar para clipboard
      copyToClipboard(`${shareData.text}\n\nLink: ${shareData.url}`)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-500">Carregando análise...</p>
        </div>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="p-6 text-center min-h-96">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Análise não encontrada
        </h2>
        <p className="text-gray-500 mb-6">
          A análise solicitada não foi encontrada ou foi removida.
        </p>
        <button
          onClick={() => navigate('/')}
          className="btn btn-primary"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar ao Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-outline btn-sm"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </button>
          
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Análise de Questão
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {new Date(analysis.createdAt).toLocaleString('pt-BR')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => copyToClipboard(analysis.answer)}
            className="btn btn-outline btn-sm"
            title="Copiar resposta"
          >
            <Copy className="h-4 w-4" />
          </button>
          
          <button
            onClick={downloadImage}
            className="btn btn-outline btn-sm"
            title="Baixar imagem"
          >
            <Download className="h-4 w-4" />
          </button>
          
          <button
            onClick={shareAnalysis}
            className="btn btn-outline btn-sm"
            title="Compartilhar"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image */}
        <div className="card">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Imagem Capturada
            </h3>
          </div>
          
          <div className="p-6">
            {analysis.image && (
              <img
                src={analysis.image}
                alt="Captura da questão"
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
              />
            )}
          </div>
        </div>

        {/* Analysis */}
        <div className="space-y-6">
          {/* Question */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Pergunta Identificada
              </h3>
            </div>
            
            <div className="p-6">
              <p className="text-gray-900 dark:text-white leading-relaxed">
                {analysis.question}
              </p>
            </div>
          </div>

          {/* Answer */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Resposta
                </h3>
                
                {analysis.mode === 'study' && (
                  <button
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="btn btn-outline btn-sm"
                  >
                    {showAnswer ? (
                      <>
                        <EyeOff className="h-4 w-4 mr-2" />
                        Ocultar
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-2" />
                        Revelar
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            
            <div className="p-6">
              {analysis.mode === 'study' && !showAnswer ? (
                <div className="text-center py-8">
                  <EyeOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Clique em "Revelar" para ver a resposta
                  </p>
                </div>
              ) : (
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-gray-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                    {analysis.answer}
                  </p>
                  
                  {analysis.explanation && (
                    <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
                        Explicação:
                      </h4>
                      <p className="text-blue-800 dark:text-blue-300 text-sm leading-relaxed">
                        {analysis.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Metadata */}
          <div className="card">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Informações
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Modo:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    analysis.mode === 'quick' 
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    {analysis.mode === 'quick' ? 'Rápido' : 'Estudo'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Tempo de processamento:</span>
                  <span className="text-gray-900 dark:text-white">
                    {analysis.processingTime < 1000 
                      ? `${analysis.processingTime}ms` 
                      : `${(analysis.processingTime / 1000).toFixed(1)}s`
                    }
                  </span>
                </div>
                
                {analysis.confidence && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Confiança:</span>
                    <span className="text-gray-900 dark:text-white">
                      {Math.round(analysis.confidence * 100)}%
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Data:</span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(analysis.createdAt).toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analysis