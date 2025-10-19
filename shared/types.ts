// Tipos compartilhados entre frontend e backend

export interface AnalysisResult {
  id: string
  image: string
  question: string
  answer: string
  explanation?: string
  mode: 'quick' | 'study'
  createdAt: Date
  processingTime: number
  confidence?: number
}

export interface CacheEntry {
  id: string
  imageHash: string
  result: AnalysisResult
  createdAt: Date
  lastAccessed: Date
  accessCount: number
}

export interface AppSettings {
  geminiApiKey: string
  defaultMode: 'quick' | 'study'
  autoStart: boolean
  globalShortcuts: {
    capture: string
    showWindow: string
  }
  cache: {
    maxSize: number
    maxAge: number
  }
  theme: 'light' | 'dark' | 'system'
  language: string
}

export interface ScreenCaptureOptions {
  fullScreen?: boolean
  area?: {
    x: number
    y: number
    width: number
    height: number
  }
  quality?: number
  format?: 'png' | 'jpeg'
}

export interface GeminiRequest {
  image: string
  mode: 'quick' | 'study'
  prompt?: string
  context?: string
}

export interface GeminiResponse {
  success: boolean
  data?: {
    question: string
    answer: string
    explanation?: string
    confidence?: number
  }
  error?: string
  processingTime: number
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface HistoryFilters {
  mode?: 'quick' | 'study'
  dateFrom?: Date
  dateTo?: Date
  search?: string
  limit?: number
  offset?: number
}

export interface AppStats {
  totalAnalyses: number
  cacheHits: number
  cacheMisses: number
  averageProcessingTime: number
  lastAnalysis?: Date
  storageUsed: number
}

export interface PromptTemplate {
  id: string
  name: string
  description: string
  prompt: string
  category: string
  isDefault: boolean
}

export interface NotificationData {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  message: string
  duration?: number
  actions?: Array<{
    label: string
    action: () => void
  }>
}

// Enums
export enum AnalysisMode {
  QUICK = 'quick',
  STUDY = 'study'
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system'
}

export enum NotificationType {
  SUCCESS = 'success',
  ERROR = 'error',
  INFO = 'info',
  WARNING = 'warning'
}