import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, TrendingUp, TrendingDown } from 'lucide-react'
import { searchAsset } from '../services/api'
import { RiskBadge } from '../components/ui/RiskMeter'
import { saveSearchHistory } from '../services/supabase'
import { useAuth } from '../hooks/useAuth'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleSearch = async (q = query) => {
    if (!q.trim()) return
    setLoading(true); setError(''); setSearched(true)
    try {
      const response = await searchAsset(q)
      const foundResults = response.results || []
      setResults(foundResults)
      foundResults.forEach(asset => saveSearchHistory(user?.id, asset.symbol, {
        symbol: asset.symbol, name: asset.name, type: asset.type, sector: asset.sector,
        action: 'SEARCHED', result: 'REVIEW'
      }))
    } catch (err) {
      setResults([]); setError(err.message || 'Unable to search market data')
    } finally { setLoading(false) }
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleSearch() }

  return (
    <div className="min-h-screen bg-dark-900 grid-bg p-6">
      <div className="max-w-5xl mx-auto">
        <motion.div className="mb-10 text-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-mono text-xs text-neon-blue tracking-widest uppercase mb-2">Multi-Agent Analysis</p>
          <h1 className="font-display text-4xl font-bold text-white mb-3">Search Assets</h1>
          <p className="text-slate-400">Search stocks or crypto and analyze real market history</p>
        </motion.div>

        <motion.div className="relative mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="relative flex items-center glass-card rounded-sm border border-neon-blue/30 focus-within:border-neon-blue/60 transition-all duration-300">
            <Search className="absolute left-5 text-neon-blue" size={20} />
            <input type="text" value={query}
              onChange={e => { setQuery(e.target.value); if (!e.target.value) { setResults([]); setSearched(false); setError('') } }}
              onKeyDown={handleKey} placeholder="Search AAPL, RELIANCE, TCS, Bitcoin, NVDA..."
              className="min-w-0 flex-1 bg-transparent text-white pl-14 pr-3 py-5 font-body text-lg focus:outline-none placeholder-slate-600" />
            {query && <button onClick={() => { setQuery(''); setResults([]); setSearched(false); setError('') }} aria-label="Clear search" title="Clear search" className="flex shrink-0 items-center justify-center px-3 text-slate-500 hover:text-white"><X size={16} /></button>}
            <button onClick={() => handleSearch()} disabled={loading}
              className="shrink-0 self-stretch px-6 bg-neon-blue/10 border-l border-neon-blue/30 text-neon-blue font-display text-xs tracking-widest uppercase hover:bg-neon-blue/20 disabled:opacity-50">
              {loading ? 'Loading' : 'Search'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="text-xs text-slate-500 font-mono">Quick:</span>
            {['AAPL', 'RELIANCE', 'TCS', 'NVDA', 'BTC'].map(sym => (
              <button key={sym} onClick={() => { setQuery(sym); handleSearch(sym) }}
                className="px-3 py-1 text-xs font-mono border border-neon-blue/20 text-neon-blue/70 hover:border-neon-blue/50 hover:text-neon-blue rounded-full transition-all">{sym}</button>
            ))}
          </div>
        </motion.div>

        <AnimatePresence>
          {searched && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {error && <div className="mb-4 p-3 border border-red-500/20 bg-red-500/5 text-red-300 text-sm font-mono">{error}</div>}
              {!loading && results.length === 0 ? (
                <div className="text-center py-20"><p className="text-6xl mb-4">🔍</p><p className="font-display text-xl text-slate-400">No market assets found for "{query}"</p><p className="text-slate-600 text-sm mt-2">Try AAPL, RELIANCE, TCS, Bitcoin, or NVDA</p></div>
              ) : (
                <div>
                  <p className="font-mono text-xs text-slate-500 mb-4 uppercase tracking-wider">{results.length} result{results.length !== 1 ? 's' : ''} found</p>
                  <div className="grid gap-3">
                    {results.map((asset, i) => {
                      const risk = asset.type === 'crypto' ? 65 : 40
                      return <motion.div key={`${asset.symbol}-${i}`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                        className="glass-card rounded-sm border border-white/5 hover:border-neon-blue/20 cursor-pointer transition-all group"
                        onClick={() => navigate(`/asset/${asset.symbol}`)}>
                        <div className="p-5 flex items-center gap-6">
                          <div className="w-14 h-14 rounded-sm flex items-center justify-center font-display font-black text-xl shrink-0" style={{ background: asset.type === 'crypto' ? 'rgba(0,255,136,0.1)' : 'rgba(0,212,255,0.1)', border: `1px solid ${asset.type === 'crypto' ? '#00FF8830' : '#00D4FF30'}` }}>
                            <span style={{ color: asset.type === 'crypto' ? '#00FF88' : '#00D4FF' }}>{asset.symbol.slice(0, 2)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3 mb-1"><span className="font-display font-bold text-white text-lg">{asset.symbol}</span><span className="text-xs px-2 py-0.5 rounded-full font-mono text-neon-blue bg-neon-blue/10">{asset.type === 'crypto' ? '₿ CRYPTO' : '📈 STOCK'}</span><RiskBadge score={risk} /></div>
                            <p className="text-slate-300 text-sm font-medium">{asset.name}</p><p className="text-slate-500 text-xs">{asset.sector} · MCap: {asset.market_cap || 'N/A'}</p>
                          </div>
                          <div className="text-right shrink-0"><p className="font-mono text-white font-bold text-lg">{asset.type === 'crypto' ? '$' : '₹'}{Number(asset.current_price).toLocaleString()}</p>
                            <div className={`flex items-center justify-end gap-1 text-sm font-mono mt-1 ${asset.change_percent >= 0 ? 'text-neon-green' : 'text-red-400'}`}>{asset.change_percent >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{asset.change_percent >= 0 ? '+' : ''}{Number(asset.change_percent).toFixed(2)}%</div></div>
                          <div className="shrink-0 ml-2"><div className="px-4 py-2 border border-neon-blue/30 text-neon-blue text-xs font-mono uppercase tracking-wider group-hover:bg-neon-blue/10">Analyze →</div></div>
                        </div>
                      </motion.div>
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!searched && <div className="glass-card rounded-sm p-8 text-center border border-neon-blue/10"><p className="text-neon-blue font-mono text-sm">REAL MARKET DATA</p><p className="text-slate-500 text-xs mt-2">Search any supported Yahoo Finance symbol. Historical prices are fetched by the backend.</p></div>}
      </div>
    </div>
  )
}
