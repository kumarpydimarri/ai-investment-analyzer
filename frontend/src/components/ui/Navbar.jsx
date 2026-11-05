import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'
import { LayoutDashboard, Search, Calculator, Building2, History, TrendingUp, Menu, X, LogOut, User } from 'lucide-react'

const navLinks = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/search', label: 'Search', icon: Search },
  { path: '/companies', label: 'Companies', icon: Building2 },
  { path: '/opportunities', label: 'Opportunities', icon: TrendingUp },
  { path: '/risk-calculator', label: 'Risk Calc', icon: Calculator },
  { path: '/history', label: 'History', icon: History },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (path) => location.pathname === path

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-neon-blue/10"
      style={{ background: 'rgba(2,4,8,0.95)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate('/dashboard')}
          className="font-display text-lg font-bold tracking-widest neon-text flex items-center gap-2"
        >
          <svg width="24" height="24" viewBox="0 0 24 24">
            <polygon points="12,2 22,7 22,17 12,22 2,17 2,7" fill="none" stroke="#00D4FF" strokeWidth="1.5" />
            <polyline points="6,16 9,10 12,13 15,7 18,9" stroke="#00D4FF" strokeWidth="1.5" fill="none" />
          </svg>
          <span className="hidden sm:block">AI ANALYZER</span>
        </button>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map(({ path, label, icon: Icon }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-mono tracking-wider uppercase transition-all duration-200 rounded-sm
                ${isActive(path)
                  ? 'text-neon-blue bg-neon-blue/10 border border-neon-blue/30'
                  : 'text-slate-400 hover:text-neon-blue hover:bg-neon-blue/5'
                }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* User area */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400">
              <User size={14} className="text-neon-green" />
              <span>{user.user_metadata?.username || user.email?.split('@')[0] || 'Demo User'}</span>
            </div>
          )}
          <button
            onClick={() => { logout(); navigate('/auth') }}
            className="flex items-center gap-2 px-3 py-2 text-xs font-mono text-slate-500 hover:text-red-400 transition-colors border border-transparent hover:border-red-400/30 rounded-sm"
          >
            <LogOut size={14} />
            <span className="hidden sm:block">Exit</span>
          </button>
          <button
            className="lg:hidden text-slate-400 hover:text-neon-blue"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-neon-blue/10 overflow-hidden"
            style={{ background: 'rgba(2,4,8,0.98)' }}
          >
            <div className="px-4 py-3 grid grid-cols-2 gap-2">
              {navLinks.map(({ path, label, icon: Icon }) => (
                <button
                  key={path}
                  onClick={() => { navigate(path); setMobileOpen(false) }}
                  className={`flex items-center gap-2 px-3 py-3 text-xs font-mono tracking-wider uppercase transition-all
                    ${isActive(path) ? 'text-neon-blue bg-neon-blue/10' : 'text-slate-400'}`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
