import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { History, ExternalLink, Trash2 } from 'lucide-react'
import { RiskBadge } from '../components/ui/RiskMeter'
import { getSearchHistory } from '../services/supabase'
import { useAuth } from '../hooks/useAuth'

const actionColor = (action) => {
  if (action === 'STRONG BUY') return '#00FF88'
  if (action === 'BUY') return '#22d3ee'
  if (action === 'HOLD') return '#FBBF24'
  if (action === 'AVOID') return '#EF4444'
  return '#94a3b8'
}

export default function TradeHistory() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!user) return
    getSearchHistory(user.id).then(rows => setHistory(rows.map(row => ({
      ...row,
      symbol: row.symbol || row.query,
      name: row.result?.name || row.symbol || row.query,
      type: row.result?.type || 'stock',
      risk: row.risk_score ?? 50,
      timestamp: row.created_at,
      result: row.result?.result || row.action || 'REVIEW'
    })))).catch(console.error)
  }, [user])

  const filtered = filter === 'all' ? history : history.filter(h => h.type === filter)

  const fmt = (ts) => {
    const d = new Date(ts)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' · ' +
           d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  }

  const remove = (id) => setHistory(h => h.filter(x => x.id !== id))

  return (
    <div className="min-h-screen bg-dark-900 grid-bg p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-mono text-xs text-neon-blue tracking-widest uppercase mb-2">Search & Analysis</p>
          <h1 className="font-display text-4xl font-bold text-white flex items-center gap-3">
            <History className="text-neon-blue" size={32} /> History
          </h1>
          <p className="text-slate-400 mt-2">All your past analyses and risk calculations</p>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex gap-1 border border-white/10 rounded-sm w-fit">
          {['all','stock','crypto'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-5 py-2.5 text-xs font-mono uppercase tracking-wider transition-all ${
                filter === f ? 'bg-neon-blue/20 text-neon-blue' : 'text-slate-500 hover:text-slate-300'
              }`}>{f === 'all' ? `All (${history.length})` : f === 'stock' ? 'Stocks' : 'Crypto'}</button>
          ))}
        </div>

        {/* History list */}
        <div className="space-y-3">
          {filtered.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass-card rounded-sm p-5 border border-white/5 hover:border-neon-blue/15 transition-all"
            >
              <div className="flex items-center gap-4">
                {/* Symbol */}
                <div className="w-12 h-12 rounded-sm flex items-center justify-center font-display font-black text-sm shrink-0"
                  style={{ background: item.type === 'crypto' ? 'rgba(0,255,136,0.1)' : 'rgba(0,212,255,0.1)',
                           color: item.type === 'crypto' ? '#00FF88' : '#00D4FF' }}>
                  {item.symbol.slice(0,2)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-display font-bold text-white">{item.symbol}</span>
                    <span className="text-xs font-mono text-slate-500 bg-white/5 px-2 py-0.5 rounded-sm">{item.action}</span>
                    <RiskBadge score={item.risk} />
                  </div>
                  <p className="text-slate-400 text-sm">{item.name}</p>
                  <p className="text-slate-600 text-xs font-mono mt-1">{fmt(item.timestamp)}</p>
                </div>

                {/* Result */}
                <div className="text-right shrink-0">
                  <div className="text-sm font-display font-bold px-3 py-1 rounded-sm mb-2"
                    style={{ color: actionColor(item.result), background: `${actionColor(item.result)}15`, border: `1px solid ${actionColor(item.result)}30` }}>
                    {item.result}
                  </div>
                  <div className={`text-xs font-mono ${item.sentiment === 'Bullish' ? 'text-neon-green' : 'text-red-400'}`}>
                    {item.sentiment}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 ml-2">
                  <button onClick={() => navigate(`/asset/${item.symbol}`)}
                    className="p-2 text-slate-500 hover:text-neon-blue border border-transparent hover:border-neon-blue/30 rounded-sm transition-all">
                    <ExternalLink size={14} />
                  </button>
                  <button onClick={() => remove(item.id)}
                    className="p-2 text-slate-500 hover:text-red-400 border border-transparent hover:border-red-400/30 rounded-sm transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">📂</p>
            <p className="font-display text-slate-400 text-xl">No history found</p>
            <p className="text-slate-600 text-sm mt-2">Start analyzing assets to build your history</p>
          </div>
        )}
      </div>
    </div>
  )
}
