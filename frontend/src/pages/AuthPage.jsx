import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'

export default function AuthPage() {
  const [params] = useSearchParams()
  const [mode, setMode] = useState(params.get('mode') === 'signup' ? 'signup' : 'login')
  const [form, setForm] = useState({ email: '', password: '', username: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const { login, register, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { if (user) navigate('/dashboard') }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
        navigate('/dashboard')
      } else {
        await register(form.email, form.password, form.username)
        setMessage({ type: 'success', text: 'Account created! Check your email to verify, then login.' })
        setMode('login')
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Authentication failed' })
    } finally {
      setLoading(false)
    }
  }

  // Demo login
  const demoLogin = async () => {
    setLoading(true)
    setMessage({ type: 'info', text: 'Demo mode: Using mock data (no real auth required)' })
    setTimeout(() => {
      // For demo, bypass auth and navigate directly
      navigate('/dashboard')
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-dark-900 grid-bg flex items-center justify-center relative overflow-hidden">
      <div className="scan-line" />

      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #00D4FF 0%, transparent 70%)' }} />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-md px-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <button onClick={() => navigate('/')} className="font-display text-2xl font-bold neon-text tracking-widest">
            AI RISK ANALYZER
          </button>
          <p className="text-slate-500 mt-2 font-mono text-sm">
            {mode === 'login' ? 'ACCESS TERMINAL' : 'CREATE ACCOUNT'}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex mb-8 border border-neon-blue/20">
          {['login', 'signup'].map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setMessage(null) }}
              className={`flex-1 py-3 font-display text-xs tracking-widest uppercase transition-all duration-300
                ${mode === m
                  ? 'bg-neon-blue/10 text-neon-blue border-b-2 border-neon-blue'
                  : 'text-slate-500 hover:text-slate-300'
                }`}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Form */}
        <AnimatePresence mode="wait">
          <motion.form
            key={mode}
            onSubmit={handleSubmit}
            initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2 tracking-wider uppercase">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  className="input-field w-full"
                  placeholder="trader_pro"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 tracking-wider uppercase">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field w-full"
                placeholder="investor@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 tracking-wider uppercase">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input-field w-full pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-neon-blue"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Message */}
            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex items-start gap-3 p-3 border text-sm rounded-sm ${
                    message.type === 'error' ? 'border-red-500/40 bg-red-500/10 text-red-400' :
                    message.type === 'success' ? 'border-neon-green/40 bg-neon-green/10 text-neon-green' :
                    'border-neon-blue/40 bg-neon-blue/10 text-neon-blue'
                  }`}
                >
                  {message.type === 'error' ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> :
                   <CheckCircle size={16} className="mt-0.5 shrink-0" />}
                  <span>{message.text}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 flex items-center justify-center gap-3"
            >
              {loading ? <div className="cyber-loader scale-50" /> : null}
              {mode === 'login' ? 'ACCESS SYSTEM' : 'CREATE ACCOUNT'}
            </button>
          </motion.form>
        </AnimatePresence>

        {/* Demo Button */}
        <div className="mt-4">
          <div className="relative flex items-center gap-4 my-4">
            <div className="flex-1 h-px bg-slate-700" />
            <span className="text-slate-600 text-xs font-mono">OR</span>
            <div className="flex-1 h-px bg-slate-700" />
          </div>
          <button
            onClick={demoLogin}
            className="w-full py-3 border border-neon-green/30 text-neon-green font-display text-xs tracking-widest uppercase hover:bg-neon-green/10 transition-all duration-300"
          >
            🚀 Demo Mode (No Login Required)
          </button>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6 font-mono">
          Multi-Agent AI Investment Risk Analyzer v1.0
        </p>
      </motion.div>
    </div>
  )
}
