import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calculator, Shield, DollarSign, Clock, AlertTriangle, Search, X } from 'lucide-react'
import { RiskGauge, RiskBar } from '../components/ui/RiskMeter'
import AgentPipeline from '../components/agents/AgentPipeline'
import { calculateRisk, searchAsset } from '../services/api'
import { saveSearchHistory } from '../services/supabase'
import { useAuth } from '../hooks/useAuth'

const ASSETS = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA', 'AMZN', 'META', 'BTC', 'ETH', 'SOL']
export default function RiskCalculator() {
  const [form, setForm] = useState({ asset: 'AAPL', amount: '10000', period: '6months', tolerance: 'moderate' })
  const [searchQuery, setSearchQuery] = useState('AAPL')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showAgents, setShowAgents] = useState(false)
  const { user } = useAuth()

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setSearchLoading(true); setSearchError('')
    try {
      const response = await searchAsset(searchQuery.trim())
      setSearchResults(response.results || [])
      if (!response.results?.length) setSearchError('No companies or assets found')
    } catch (err) {
      setSearchResults([]); setSearchError(err.message || 'Unable to search market data')
    } finally { setSearchLoading(false) }
  }

  const selectAsset = (asset) => {
    upd('asset', asset.symbol); setSearchQuery(asset.symbol); setSearchResults([]); setSearchError('')
  }

  const handleCalc = async () => {
    if (!form.asset || !form.amount || Number(form.amount) <= 0) return
    setLoading(true)
    setShowAgents(true)
    setResult(null)
    try {
      const response = await calculateRisk({ ...form, symbol: form.asset, amount: Number(form.amount) })
      const colors = { LOW: '#00FF88', MEDIUM: '#FBBF24', HIGH: '#F97316', CRITICAL: '#EF4444' }
      saveSearchHistory(user?.id, form.asset, {
        symbol: form.asset,
        action: 'RISK CALC',
        risk_score: response.risk_score,
        sentiment: response.risk_level,
        result: response.action || 'REVIEW',
        type: ['BTC', 'ETH', 'SOL', 'DOGE', 'XRP'].includes(form.asset) ? 'crypto' : 'stock'
      })
      setResult({ risk: response.risk_score, rec: {
        action: response.action, color: colors[response.risk_level] || '#00D4FF',
        title: response.risk_level ? `${response.risk_level} RISK` : 'Risk Assessment',
        desc: response.recommendation, suggestions: response.suggestions || [],
        maxLoss: `$${Number(response.max_potential_loss).toLocaleString()}`,
        expectedGain: `$${Number(response.expected_gain).toLocaleString()}`
      } })
    } catch (err) {
      setSearchError(err.message || 'Unable to calculate risk for this asset')
    } finally { setLoading(false) }
  }

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="min-h-screen bg-dark-900 grid-bg p-6">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <motion.div className="text-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-mono text-xs text-neon-blue tracking-widest uppercase mb-2">AI-Powered</p>
          <h1 className="font-display text-4xl font-bold text-white mb-3 flex items-center justify-center gap-3">
            <Calculator className="text-neon-blue" size={36} />
            Risk Calculator
          </h1>
          <p className="text-slate-400">Enter your investment parameters and let 5 AI agents calculate your risk profile</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <motion.div className="glass-card rounded-sm p-8 space-y-6" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="font-display text-sm font-bold text-slate-300 tracking-widest uppercase flex items-center gap-2">
              <Shield size={14} className="text-neon-blue" /> Investment Parameters
            </h2>

            {/* Asset */}
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">Search Company or Asset</label>
              <div className="relative flex items-center border border-white/10 focus-within:border-neon-blue/60 rounded-sm transition-all">
                <Search className="absolute left-3 text-neon-blue" size={16} />
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full bg-transparent text-white pl-10 pr-24 py-3 font-mono text-sm focus:outline-none placeholder-slate-600" placeholder="AAPL, Reliance, TCS, NVDA..." />
                {searchQuery && <button onClick={() => { setSearchQuery(''); setSearchResults([]); setSearchError('') }} className="absolute right-20 text-slate-500 hover:text-white"><X size={14} /></button>}
                <button onClick={handleSearch} disabled={searchLoading} className="absolute right-0 top-0 bottom-0 px-4 border-l border-white/10 text-neon-blue text-xs font-mono uppercase hover:bg-neon-blue/10 disabled:opacity-50">{searchLoading ? '...' : 'Search'}</button>
              </div>
              {searchResults.length > 0 && <div className="mt-2 border border-neon-blue/20 bg-dark-900 rounded-sm divide-y divide-white/5 max-h-48 overflow-y-auto">
                {searchResults.map(asset => <button key={asset.symbol} onClick={() => selectAsset(asset)} className="w-full p-3 text-left hover:bg-neon-blue/10 flex items-center justify-between gap-3">
                  <span><span className="font-mono text-neon-blue text-sm">{asset.symbol}</span><span className="block text-xs text-slate-400">{asset.name}</span></span><span className="text-xs text-slate-500">{asset.type}</span>
                </button>)}
              </div>}
              {searchError && <p className="mt-2 text-xs text-red-400">{searchError}</p>}
              <p className="text-xs text-slate-500 mt-2">Selected: <span className="font-mono text-neon-blue">{form.asset}</span></p>
              <div className="flex flex-wrap gap-2 mt-3">
                {ASSETS.map(a => (
                  <button key={a} onClick={() => { upd('asset', a); setSearchQuery(a) }}
                    className={`px-3 py-1 text-xs font-mono rounded-sm border transition-all ${form.asset === a ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300'}`}>{a}</button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                <DollarSign size={12} /> Investment Amount (USD)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neon-blue font-mono">$</span>
                <input type="number" value={form.amount} onChange={e => upd('amount', e.target.value)}
                  className="input-field w-full pl-8" placeholder="10000" min="100" />
              </div>
              <div className="flex gap-2 mt-2">
                {['1000', '5000', '10000', '50000'].map(v => (
                  <button key={v} onClick={() => upd('amount', v)}
                    className="text-xs px-2 py-1 border border-white/10 text-slate-500 hover:text-neon-blue hover:border-neon-blue/30 font-mono rounded-sm transition-all">
                    ${parseInt(v).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Time period */}
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                <Clock size={12} /> Investment Period
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: '1week', label: '1 Week' }, { val: '1month', label: '1 Month' },
                  { val: '3months', label: '3 Months' }, { val: '6months', label: '6 Months' },
                  { val: '1year', label: '1 Year' }, { val: '3years', label: '3+ Years' },
                ].map(p => (
                  <button key={p.val} onClick={() => upd('period', p.val)}
                    className={`py-2 text-xs font-mono rounded-sm border transition-all ${
                      form.period === p.val
                        ? 'bg-neon-blue/20 border-neon-blue text-neon-blue'
                        : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300'
                    }`}>{p.label}</button>
                ))}
              </div>
            </div>

            {/* Risk tolerance */}
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">Risk Tolerance</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: 'conservative', label: 'Conservative', color: 'text-neon-green', border: 'border-neon-green' },
                  { val: 'moderate', label: 'Moderate', color: 'text-yellow-400', border: 'border-yellow-400' },
                  { val: 'aggressive', label: 'Aggressive', color: 'text-red-400', border: 'border-red-400' },
                ].map(t => (
                  <button key={t.val} onClick={() => upd('tolerance', t.val)}
                    className={`py-3 text-xs font-mono rounded-sm border transition-all ${
                      form.tolerance === t.val ? `${t.color} ${t.border} bg-current/10` : 'border-white/10 text-slate-500 hover:border-white/20'
                    }`}>{t.label}</button>
                ))}
              </div>
            </div>

            <button onClick={handleCalc} disabled={loading}
              className="w-full btn-primary py-4 flex items-center justify-center gap-3 text-base">
              {loading && <div className="cyber-loader scale-50" />}
              {loading ? 'AI Agents Analyzing...' : '🤖 Calculate Risk with AI'}
            </button>
          </motion.div>

          {/* Results */}
          <motion.div className="space-y-6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <AnimatePresence>
              {showAgents && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <AgentPipeline symbol={form.asset} autoRun={showAgents} onComplete={() => {}} />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  {/* Risk gauge */}
                  <div className="glass-card rounded-sm p-6 text-center">
                    <p className="font-mono text-xs text-slate-500 uppercase tracking-widest mb-4">Calculated Risk Score</p>
                    <RiskGauge score={result.risk} />
                    <div className="mt-4">
                      <RiskBar score={result.risk} />
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="glass-card rounded-sm p-6" style={{ borderColor: `${result.rec.color}30`, borderWidth: 1 }}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wider" style={{ color: result.rec.color }}>
                        {result.rec.title}
                      </h3>
                      <span className="px-3 py-1 text-xs font-mono font-bold rounded-sm"
                        style={{ background: `${result.rec.color}20`, color: result.rec.color, border: `1px solid ${result.rec.color}40` }}>
                        {result.rec.action}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm mb-4">{result.rec.desc}</p>

                    {/* Max loss / expected gain */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-red-500/10 border border-red-500/20 rounded-sm p-3 text-center">
                        <p className="text-xs font-mono text-slate-500 mb-1">Max Potential Loss</p>
                        <p className="font-display font-bold text-red-400">{result.rec.maxLoss}</p>
                      </div>
                      <div className="bg-neon-green/10 border border-neon-green/20 rounded-sm p-3 text-center">
                        <p className="text-xs font-mono text-slate-500 mb-1">Expected Gain</p>
                        <p className="font-display font-bold text-neon-green">{result.rec.expectedGain}</p>
                      </div>
                    </div>

                    {/* Suggestions */}
                    <div>
                      <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <AlertTriangle size={10} /> AI Recommendations
                      </p>
                      <ul className="space-y-1.5">
                        {result.rec.suggestions.map((s, i) => (
                          <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                            <span style={{ color: result.rec.color }}>→</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!result && !loading && (
              <div className="glass-card rounded-sm p-10 text-center">
                <p className="text-5xl mb-4">🎯</p>
                <p className="font-display text-slate-400">Configure your investment parameters and click Calculate Risk</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
