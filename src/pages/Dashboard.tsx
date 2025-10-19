import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Camera, RefreshCw, Zap, Clock, HardDrive, Brain } from 'lucide-react'
import { useAppStore } from '../stores/appStore'

const Dashboard: React.FC = () => {
  const { settings } = useAppStore()

  const { data: stats, refetch } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const response = await fetch('http://localhost:8000/api/health')
      if (!response.ok) throw new Error('Failed to fetch stats')
      return response.json()
    },
    refetchInterval: 30000,
  })

  const { data: recentAnalyses } = useQuery({
    queryKey: ['recent-analyses'],
    queryFn: async () => {
      const response = await fetch('http://localhost:8000/api/history?limit=5')
      if (!response.ok) throw new Error('Failed to fetch analyses')
      return response.json()
    },
  })

  const handleQuickCapture = async () => {
    try {
      await window.electronAPI.captureScreen()
    } catch (error) {
      console.error('Erro ao iniciar captura:', error)
    }
  }

  const statsCards = [
    {
      title: 'Total de Análises',
      value: stats?.total_analyses || 0,
      icon: Brain,
      bgColor: 'bg-gradient-to-br from-purple-500 to-pink-500',
      color: 'text-white',
    },
    {
      title: 'Cache Hits',
      value: stats?.cache_hits || 0,
      icon: Zap,
      bgColor: 'bg-gradient-to-br from-emerald-500 to-teal-500',
      color: 'text-white',
    },
    {
      title: 'Tempo Médio',
      value: `${stats?.avg_response_time || 0}ms`,
      icon: Clock,
      bgColor: 'bg-gradient-to-br from-blue-500 to-cyan-500',
      color: 'text-white',
    },
    {
      title: 'Armazenamento',
      value: `${stats?.storage_used || 0}MB`,
      icon: HardDrive,
      bgColor: 'bg-gradient-to-br from-orange-500 to-red-500',
      color: 'text-white',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      <div className="container-centered section-padding space-y-12">
        {/* Futuristic Hero Section */}
        <div className="card-elevated p-12 bg-gradient-to-br from-white/90 via-purple-50/90 to-pink-50/90 dark:from-gray-800/90 dark:via-purple-900/90 dark:to-pink-900/90 animate-slide-in-up">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="heading-1 mb-4 gradient-text">
                Bem-vindo ao CogniView
              </h1>
              <p className="body-large text-purple-700 dark:text-purple-300">
                Análise inteligente de questões com IA de última geração
              </p>
            </div>
            
            <div className="flex items-center space-x-6">
              <button
                onClick={() => refetch()}
                className="btn btn-outline btn-lg animate-bounce-in"
                style={{ animationDelay: '200ms' }}
              >
                <RefreshCw className="h-5 w-5 mr-3" />
                Atualizar
              </button>
              
              <button
                onClick={handleQuickCapture}
                className="btn btn-primary btn-lg animate-bounce-in"
                style={{ animationDelay: '400ms' }}
              >
                <Camera className="h-5 w-5 mr-3" />
                Captura Rápida
              </button>
            </div>
          </div>
        </div>

        {/* Futuristic Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {statsCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="stat-card animate-slide-in-up" style={{ animationDelay: `${index * 150}ms` }}>
                <div className="flex items-center">
                  <div className={`p-6 rounded-3xl ${stat.bgColor} transition-all duration-500 hover:scale-110 hover:rotate-6 shadow-2xl`}>
                    <Icon className={`h-10 w-10 ${stat.color} animate-float`} />
                  </div>
                  <div className="ml-6">
                    <p className="body-small text-purple-600 dark:text-purple-400 font-bold">
                      {stat.title}
                    </p>
                    <p className="heading-3 text-purple-900 dark:text-purple-100">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Futuristic Quick Capture Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-elevated p-10 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/50 dark:to-teal-900/50 animate-slide-in-up" style={{ animationDelay: '600ms' }}>
            <div className="text-center">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 w-fit mx-auto mb-6 shadow-2xl animate-glow">
                <Camera className="h-12 w-12 text-white" />
              </div>
              <h3 className="heading-3 mb-4 text-emerald-800 dark:text-emerald-200">
                Captura Rápida
              </h3>
              <p className="body-medium text-emerald-700 dark:text-emerald-300 mb-6">
                Capture qualquer questão e obtenha uma análise instantânea com IA
              </p>
              <button
                onClick={handleQuickCapture}
                className="btn btn-success btn-lg w-full"
              >
                <Camera className="h-5 w-5 mr-3" />
                Iniciar Captura
              </button>
            </div>
          </div>

          <div className="card-elevated p-10 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/50 dark:to-cyan-900/50 animate-slide-in-up" style={{ animationDelay: '800ms' }}>
            <div className="text-center">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-500 to-cyan-500 w-fit mx-auto mb-6 shadow-2xl animate-glow">
                <Brain className="h-12 w-12 text-white" />
              </div>
              <h3 className="heading-3 mb-4 text-blue-800 dark:text-blue-200">
                Modo Atual
              </h3>
              <p className="body-medium text-blue-700 dark:text-blue-300 mb-6">
                {settings.defaultMode === 'quick' 
                  ? 'Modo Rápido: Respostas instantâneas e diretas'
                  : 'Modo Estudo: Análises detalhadas e explicativas'
                }
              </p>
              <div className="bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-800 dark:to-cyan-800 rounded-2xl p-4">
                <p className="text-blue-800 dark:text-blue-200 font-bold">
                  {settings.defaultMode === 'quick' ? '⚡ Rápido' : '📚 Estudo'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Futuristic Recent Analyses */}
        <div className="card-elevated p-10 bg-gradient-to-br from-white/90 via-purple-50/90 to-pink-50/90 dark:from-gray-800/90 dark:via-purple-900/90 dark:to-pink-900/90 animate-slide-in-up" style={{ animationDelay: '1000ms' }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="heading-2 gradient-text mb-2">
                Análises Recentes
              </h2>
              <p className="body-medium text-purple-700 dark:text-purple-300">
                Suas últimas capturas e análises
              </p>
            </div>
            
            <button
              onClick={() => window.location.href = '/history'}
              className="btn btn-outline btn-md"
            >
              Ver Todas
            </button>
          </div>

          {recentAnalyses && recentAnalyses.length > 0 ? (
            <div className="space-y-6">
              {recentAnalyses.map((analysis: any, index: number) => (
                <div key={analysis.id} className="card-glass p-6 hover:scale-105 transition-all duration-300 animate-slide-in-up" style={{ animationDelay: `${1200 + index * 100}ms` }}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-bold text-purple-900 dark:text-purple-100 mb-2">
                        {analysis.question || 'Análise de questão'}
                      </h4>
                      <p className="body-small text-purple-600 dark:text-purple-400 line-clamp-2">
                        {analysis.answer || 'Resposta da IA...'}
                      </p>
                    </div>
                    <div className="ml-4 text-right">
                      <p className="text-xs text-purple-500 dark:text-purple-500 font-bold">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-purple-500 dark:text-purple-500">
                        {analysis.mode === 'quick' ? '⚡ Rápido' : '📚 Estudo'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="p-8 rounded-3xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800 w-fit mx-auto mb-8 animate-glow">
                <Camera className="h-16 w-16 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="heading-3 mb-4 text-purple-800 dark:text-purple-200">
                Nenhuma análise ainda
              </h3>
              <p className="body-medium text-purple-600 dark:text-purple-400 mb-8 max-w-md mx-auto">
                Faça sua primeira captura para começar a usar o CogniView
              </p>
              <button
                onClick={handleQuickCapture}
                className="btn btn-primary btn-lg"
              >
                <Camera className="h-5 w-5 mr-3" />
                Fazer Primeira Captura
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard