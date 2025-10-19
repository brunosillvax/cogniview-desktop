import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Filter, Download, Trash2, Eye, Clock, Zap, BookOpen } from 'lucide-react'
import AnalysisCard from '../components/AnalysisCard'

const History: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMode, setSelectedMode] = useState<'all' | 'quick' | 'study'>('all')
  const [filters, setFilters] = useState({
    limit: 20,
    offset: 0,
  })

  const { data: analyses = [], isLoading } = useQuery({
    queryKey: ['analyses', filters, searchTerm, selectedMode],
    queryFn: async () => {
      const params = new URLSearchParams({
        limit: filters.limit?.toString() || '20',
        offset: filters.offset?.toString() || '0',
        ...(searchTerm && { search: searchTerm }),
        ...(selectedMode !== 'all' && { mode: selectedMode }),
      })

      const response = await fetch(`http://localhost:8000/api/history?${params}`)
      if (!response.ok) throw new Error('Failed to fetch analyses')
      return response.json()
    },
  })

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setFilters(prev => ({ ...prev, offset: 0 }))
  }

  const handleModeFilter = (mode: 'all' | 'quick' | 'study') => {
    setSelectedMode(mode)
    setFilters(prev => ({ ...prev, offset: 0 }))
  }

  const handleAnalysisClick = (analysis: any) => {
    // Implementar visualização da análise
    console.log('Visualizar análise:', analysis)
  }

  const handleExport = () => {
    // Implementar exportação
    console.log('Exportar análises')
  }

  const handleClearHistory = () => {
    // Implementar limpeza do histórico
    console.log('Limpar histórico')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      <div className="container-centered section-padding space-y-8">
        {/* Futuristic Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 p-12 text-white shadow-2xl animate-slide-in-up">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-5xl font-black mb-4 animate-glow">
                  Histórico de Análises
                </h1>
                <p className="text-xl text-purple-100 font-bold">
                  {analyses.length} análises encontradas
                </p>
              </div>
              
              <div className="flex items-center space-x-6">
                <button
                  onClick={handleExport}
                  className="btn btn-outline bg-white/20 border-white/30 text-white hover:bg-white/30 btn-lg"
                >
                  <Download className="h-5 w-5 mr-3" />
                  Exportar
                </button>
                
                <button
                  onClick={handleClearHistory}
                  className="btn btn-outline bg-red-500/20 border-red-300/30 text-white hover:bg-red-500/30 btn-lg"
                >
                  <Trash2 className="h-5 w-5 mr-3" />
                  Limpar
                </button>
              </div>
            </div>
          </div>
          
          {/* Futuristic Background Decorations */}
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full animate-float"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-white/5 rounded-full animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/5 rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Futuristic Filters */}
        <div className="card-elevated p-8 bg-gradient-to-br from-white/90 via-purple-50/90 to-pink-50/90 dark:from-gray-800/90 dark:via-purple-900/90 dark:to-pink-900/90 animate-slide-in-up" style={{ animationDelay: '200ms' }}>
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-purple-500" />
                <input
                  type="text"
                  placeholder="Buscar por pergunta ou resposta..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="input pl-14 h-14 text-lg"
                />
              </div>
            </div>

            {/* Mode Filter */}
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800">
                <Filter className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <select
                value={selectedMode}
                onChange={(e) => handleModeFilter(e.target.value as any)}
                className="input h-14 min-w-[200px] text-lg"
              >
                <option value="all">Todos os modos</option>
                <option value="quick">Modo Rápido</option>
                <option value="study">Modo Estudo</option>
              </select>
            </div>
          </div>
        </div>

        {/* Futuristic Results */}
        <div className="card-elevated overflow-hidden bg-gradient-to-br from-white/90 via-purple-50/90 to-pink-50/90 dark:from-gray-800/90 dark:via-purple-900/90 dark:to-pink-900/90 animate-slide-in-up" style={{ animationDelay: '400ms' }}>
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <div className="flex items-center space-x-6">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
                <span className="text-purple-700 dark:text-purple-300 text-xl font-bold">Carregando análises...</span>
              </div>
            </div>
          ) : analyses.length > 0 ? (
            <div className="divide-y-2 divide-purple-200/50 dark:divide-purple-700/50">
              {analyses.map((analysis: any, index: number) => (
                <div key={analysis.id} className="p-10 hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 dark:hover:from-purple-900/50 dark:hover:to-pink-900/50 transition-all duration-500 animate-slide-in-up" style={{ animationDelay: `${600 + index * 100}ms` }}>
                  <AnalysisCard
                    analysis={analysis}
                    onClick={() => handleAnalysisClick(analysis)}
                    showImage={true}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800 rounded-3xl flex items-center justify-center animate-glow">
                <Eye className="h-16 w-16 text-purple-600 dark:text-purple-400" />
              </div>
              
              <h3 className="text-3xl font-black text-purple-900 dark:text-purple-100 mb-6">
                {searchTerm || selectedMode !== 'all' 
                  ? 'Nenhuma análise encontrada'
                  : 'Seu histórico está vazio'
                }
              </h3>
              
              <p className="text-xl text-purple-600 dark:text-purple-400 mb-10 max-w-2xl mx-auto font-medium">
                {searchTerm || selectedMode !== 'all' 
                  ? 'Tente ajustar os filtros de busca ou limpar os filtros para ver todas as análises.'
                  : 'Comece fazendo sua primeira captura de tela para análise com IA.'
                }
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
                {searchTerm || selectedMode !== 'all' ? (
                  <button
                    onClick={() => {
                      setSearchTerm('')
                      setSelectedMode('all')
                    }}
                    className="btn btn-primary btn-lg"
                  >
                    <Search className="h-5 w-5 mr-3" />
                    Limpar Filtros
                  </button>
                ) : (
                  <button
                    onClick={() => window.electronAPI.captureScreen()}
                    className="btn btn-primary btn-lg"
                  >
                    <Eye className="h-5 w-5 mr-3" />
                    Fazer Primeira Captura
                  </button>
                )}
                
                <button
                  onClick={() => window.location.href = '/'}
                  className="btn btn-outline btn-lg"
                >
                  Voltar ao Dashboard
                </button>
              </div>
              
              {/* Futuristic Tips */}
              <div className="mt-12 p-8 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800 rounded-3xl max-w-4xl mx-auto">
                <h4 className="text-2xl font-black text-purple-900 dark:text-purple-100 mb-8">
                  💡 Dicas para começar:
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-sm text-purple-700 dark:text-purple-300">
                  <div className="flex items-start space-x-4">
                    <div className="w-3 h-3 bg-purple-500 rounded-full mt-2 animate-pulse"></div>
                    <div>
                      <p className="font-black">Use Ctrl+Shift+C</p>
                      <p>Para captura rápida de qualquer tela</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                    <div>
                      <p className="font-black">Modo Rápido</p>
                      <p>Para respostas imediatas</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mt-2 animate-pulse" style={{ animationDelay: '1s' }}></div>
                    <div>
                      <p className="font-black">Modo Estudo</p>
                      <p>Para análises detalhadas</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="w-3 h-3 bg-orange-500 rounded-full mt-2 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
                    <div>
                      <p className="font-black">Histórico</p>
                      <p>Todas as análises ficam salvas aqui</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Futuristic Pagination */}
        {analyses.length > 0 && (
          <div className="flex items-center justify-between p-8 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800 rounded-3xl animate-slide-in-up" style={{ animationDelay: '800ms' }}>
            <p className="text-lg font-bold text-purple-800 dark:text-purple-200">
              Mostrando {analyses.length} análises
            </p>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setFilters(prev => ({ ...prev, offset: Math.max(0, prev.offset - prev.limit!) }))}
                disabled={filters.offset === 0}
                className="btn btn-outline btn-md disabled:opacity-50"
              >
                ← Anterior
              </button>
              
              <button
                onClick={() => setFilters(prev => ({ ...prev, offset: prev.offset + prev.limit! }))}
                disabled={analyses.length < (filters.limit || 20)}
                className="btn btn-outline btn-md disabled:opacity-50"
              >
                Próximo →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default History