import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home, 
  Clock, 
  Settings, 
  Camera, 
  Menu, 
  X,
  Brain
} from 'lucide-react'
import { useAppStore } from '../stores/appStore'

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { settings, isAnalyzing } = useAppStore()
  const location = useLocation()

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Histórico', href: '/history', icon: Clock },
    { name: 'Configurações', href: '/settings', icon: Settings },
  ]

  const isActive = (href: string) => {
    return location.pathname === href
  }

  const handleQuickCapture = async () => {
    try {
      await window.electronAPI.captureScreen()
    } catch (error) {
      console.error('Erro ao iniciar captura:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Futuristic Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-96 bg-gradient-to-b from-white/95 via-purple-50/95 to-pink-50/95 dark:from-gray-900/95 dark:via-purple-900/95 dark:to-pink-900/95 backdrop-blur-2xl shadow-2xl transform transition-all duration-700 ease-out border-r-2 border-purple-200/50 dark:border-purple-700/50
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        {/* Header with Futuristic Design */}
        <div className="flex items-center justify-between h-24 px-8 border-b-2 border-purple-200/50 dark:border-purple-700/50">
          <div className="flex items-center space-x-4">
            <div className="p-4 rounded-3xl bg-gradient-to-br from-purple-600 via-pink-600 to-red-500 shadow-2xl animate-glow">
              <Brain className="h-10 w-10 text-white animate-float" />
            </div>
            <div>
              <span className="text-3xl font-black gradient-text">
                CogniView
              </span>
              <p className="text-sm text-purple-600 dark:text-purple-400 font-bold">Desktop Pro</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200 p-3 rounded-2xl hover:bg-purple-100 dark:hover:bg-purple-800/50 transition-all duration-300"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Futuristic Navigation */}
        <nav className="mt-8 px-6">
          <div className="space-y-3">
            {navigation.map((item, index) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    nav-item animate-slide-in-up
                    ${isActive(item.href) ? 'nav-item-active' : ''}
                  `}
                  style={{ animationDelay: `${index * 200}ms` }}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className={`mr-4 h-6 w-6 flex-shrink-0 transition-all duration-500 ${isActive(item.href) ? 'text-white scale-110' : 'text-purple-600 group-hover:text-purple-800 dark:text-purple-400 dark:group-hover:text-purple-200 group-hover:scale-110'}`} />
                  {item.name}
                </Link>
              )
            })}
          </div>

          {/* Futuristic Quick Capture Button */}
          <div className="mt-12 px-6">
            <button
              onClick={handleQuickCapture}
              disabled={isAnalyzing}
              className="w-full btn btn-success btn-lg animate-bounce-in"
              style={{ animationDelay: '800ms' }}
            >
              <Camera className="mr-3 h-6 w-6" />
              {isAnalyzing ? 'Analisando...' : 'Captura Rápida'}
            </button>
          </div>

          {/* Futuristic App Info */}
          <div className="mt-12 pt-6 border-t-2 border-purple-200/50 dark:border-purple-700/50">
            <div className="px-6">
              <div className="card-glass p-6 animate-scale-in" style={{ animationDelay: '1000ms' }}>
                <p className="body-small text-purple-700 dark:text-purple-300">
                  Modo: <span className="font-black text-purple-900 dark:text-purple-100">{settings.defaultMode === 'quick' ? 'Rápido' : 'Estudo'}</span>
                </p>
                <p className="body-small text-purple-700 dark:text-purple-300 mt-2">
                  Atalho: <span className="font-black text-purple-900 dark:text-purple-100">{settings.globalShortcuts.capture}</span>
                </p>
              </div>
            </div>
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="lg:pl-96">
        {/* Futuristic Top bar */}
        <div className="sticky top-0 z-10 glass-panel border-b-2 border-purple-200/50 dark:border-purple-700/50">
          <div className="flex items-center justify-between h-20 px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200 p-3 rounded-2xl hover:bg-purple-100 dark:hover:bg-purple-800/50 transition-all duration-300"
            >
              <Menu className="h-6 w-6" />
            </button>

            <div className="flex items-center space-x-8">
              {/* Futuristic Status indicator */}
              <div className="flex items-center space-x-4 animate-slide-in-right">
                <div className="relative">
                  <div className="status-online"></div>
                  <div className="absolute inset-0 w-3 h-3 bg-emerald-400 rounded-full animate-ping opacity-75"></div>
                </div>
                <span className="body-medium font-bold text-purple-800 dark:text-purple-200">
                  Sistema Online
                </span>
              </div>
              
              {/* Futuristic Quick actions */}
              <div className="hidden lg:flex items-center space-x-6 body-small">
                <div className="flex items-center space-x-2">
                  <kbd className="px-3 py-2 text-xs bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800 rounded-xl font-bold text-purple-800 dark:text-purple-200">Ctrl+Shift+V</kbd>
                  <span className="text-purple-700 dark:text-purple-300 font-medium">Mostrar janela</span>
                </div>
                <div className="flex items-center space-x-2">
                  <kbd className="px-3 py-2 text-xs bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800 dark:to-pink-800 rounded-xl font-bold text-purple-800 dark:text-purple-200">Ctrl+Shift+C</kbd>
                  <span className="text-purple-700 dark:text-purple-300 font-medium">Captura rápida</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout