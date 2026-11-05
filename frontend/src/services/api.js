import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sb-access-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor
api.interceptors.response.use(
  res => res.data,
  err => {
    const message = err.response?.data?.detail || err.message || 'Unknown error'
    throw new Error(message)
  }
)

export const searchAsset = async (query) => {
  return api.get(`/search?q=${encodeURIComponent(query)}`)
}

export const analyzeAsset = async (symbol) => {
  return api.post('/analyze', { symbol })
}

export const calculateRisk = async (payload) => {
  return api.post('/risk', payload)
}

export const getHistory = async (symbol, days = 365) => {
  return api.get(`/history/${symbol}?days=${days}`)
}

export const getRecommendations = async (userId) => {
  return api.get(`/recommend?user_id=${userId}`)
}

export const getAllAssets = async () => {
  return api.get('/assets')
}

export const runMultiAgent = async (symbol, investmentData) => {
  return api.post('/multi-agent', { symbol, ...investmentData })
}

export default api
