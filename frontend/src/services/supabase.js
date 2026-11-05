import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export const signUp = async (email, password, username) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } }
  })
  if (error) throw error
  return data
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export const getUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Database helpers
const LOCAL_HISTORY_KEY = 'investment-analyzer-history'

export const saveSearchHistory = async (userId, query, result = {}) => {
  const entry = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    user_id: userId,
    query,
    symbol: result.symbol || query,
    result,
    action: result.action || 'ANALYZED',
    risk_score: result.risk_score ?? null,
    sentiment: result.sentiment || null,
    created_at: new Date().toISOString()
  }
  const localHistory = JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || '[]')
  localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify([entry, ...localHistory].slice(0, 50)))

  if (!userId) return
  const { error } = await supabase.from('search_history').insert({
    user_id: userId,
    query: entry.query,
    symbol: entry.symbol,
    result: entry.result,
    action: entry.action,
    risk_score: entry.risk_score,
    sentiment: entry.sentiment,
    created_at: entry.created_at
  })
  if (error) console.error('Error saving search history:', error)
}

export const getSearchHistory = async (userId) => {
  const { data, error } = await supabase
    .from('search_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10)
  const localHistory = JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || '[]')
    .filter(row => !userId || row.user_id === userId)
  const remoteHistory = error ? [] : (data || [])
  const merged = [...remoteHistory, ...localHistory]
  return merged.filter((row, index, rows) => rows.findIndex(item =>
    item.id === row.id || (item.symbol === row.symbol && item.created_at === row.created_at)
  ) === index)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 50)
}

export const saveInvestment = async (userId, investmentData) => {
  const { error } = await supabase.from('investments').insert({
    user_id: userId,
    ...investmentData,
    created_at: new Date().toISOString()
  })
  if (error) console.error('Error saving investment:', error)
}

export const getInvestments = async (userId) => {
  const { data, error } = await supabase
    .from('investments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) return []
  return data || []
}

export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data
}
