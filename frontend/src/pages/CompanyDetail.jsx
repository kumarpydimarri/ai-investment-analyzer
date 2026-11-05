import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, TrendingUp, TrendingDown, CheckCircle, XCircle, Target, Clock, Zap } from 'lucide-react'
import { getHistory, analyzeAsset } from '../services/api'
import { saveSearchHistory } from '../services/supabase'
import { useAuth } from '../hooks/useAuth'
import { PriceChart, VolumeChart } from '../components/charts/PriceChart'
import { RiskGauge, RiskBar } from '../components/ui/RiskMeter'
import AgentPipeline from '../components/agents/AgentPipeline'

const PERIODS = ['1W', '1M', '3M', '6M', '1Y', 'ALL']

export default function CompanyDetail() {
  const { symbol } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [asset, setAsset] = useState(null)
  const [history, setHistory] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [period, setPeriod] = useState('1Y')
  const [loading, setLoading] = useState(true)
  const [agentDone, setAgentDone] = useState(false)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const [market, report] = await Promise.all([
          getHistory(symbol, 365),
          analyzeAsset(symbol)
        ])
        if (cancelled) return
        setAsset({
          symbol: market.symbol, name: market.name, type: market.type, sector: market.sector,
          price: market.current_price, changePercent: market.change_percent, change: market.change,
          marketCap: market.market_cap, volume: market.volume, pe: market.pe
        })
        setHistory(market.data || [])
        setAnalysis({
          riskScore: report.risk_score, sentiment: report.sentiment, trend: report.trend,
          shortTermPlan: {
            horizon: report.short_term_plan?.horizon, action: report.short_term_plan?.action,
            targetPrice: report.short_term_plan?.target_price, stopLoss: report.short_term_plan?.stop_loss,
            confidence: report.short_term_plan?.confidence
          },
          longTermPlan: {
            horizon: report.long_term_plan?.horizon, action: report.long_term_plan?.action,
            targetPrice: report.long_term_plan?.target_price, confidence: report.long_term_plan?.confidence
          },
          pros: report.pros || [], cons: report.cons || [],
          agentInsights: report.agent_insights || {},
          technical: report.technical || {}, stats: report.stats || {}, riskBreakdown: report.risk_breakdown || {},
          pipelineLog: report.pipeline_log || []
        })
        if (user) {
          saveSearchHistory(user.id, market.symbol, {
            symbol: market.symbol,
            action: 'ANALYZED',
            risk_score: report.risk_score,
            sentiment: report.sentiment,
            name: market.name,
            type: market.type,
            result: report.short_term_plan?.action || 'REVIEW'
          })
        }
      } catch (err) {
        console.error(err)
        if (!cancelled) navigate('/search')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [symbol, navigate, user])

  if (loading || !asset) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="cyber-loader scale-150" />
    </div>
  )

  const currency = asset.type === 'stock' && ['RELIANCE','TCS','INFY','HDFCBANK','ICICIBANK','SBIN','ITC','BHARTIARTL','LT','AXISBANK','KOTAKBANK','MARUTI','TATAMOTORS','WIPRO','HCLTECH','ADANIENT','BAJFINANCE'].includes(asset.symbol) ? '₹' : '$'
  const priceChange = history.length > 1 ? asset.price - history[0].price : 0
  const priceChangePct = history.length > 1 ? ((priceChange / history[0].price) * 100) : 0

  return (
    <div className="min-h-screen bg-dark-900 grid-bg">
      <div className="max-w-7xl mx-auto p-6 space-y-6">

        {/* Back + Header */}
        <div className="flex items-start gap-4">
          <button onClick={() => navigate(-1)}
            className="mt-1 text-slate-500 hover:text-neon-blue transition-colors flex items-center gap-1 text-sm font-mono">
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="font-display text-3xl font-black text-white">{asset.symbol}</h1>
              <span className="text-xs px-2 py-1 rounded-full font-mono border"
                style={{ color: asset.type === 'crypto' ? '#00FF88' : '#00D4FF',
                         borderColor: asset.type === 'crypto' ? '#00FF8840' : '#00D4FF40',
                         background: asset.type === 'crypto' ? '#00FF8810' : '#00D4FF10' }}>
                {asset.type === 'crypto' ? '₿ CRYPTO' : '📈 STOCK'}
              </span>
              <span className={`text-xs px-2 py-1 rounded-full font-mono border ${
                analysis?.sentiment === 'Bullish' ? 'text-neon-green border-neon-green/30 bg-neon-green/10' : 'text-red-400 border-red-400/30 bg-red-400/10'
              }`}>
                {analysis?.sentiment || 'NEUTRAL'}
              </span>
            </div>
            <p className="text-slate-400 text-sm">{asset.name} · {asset.sector}</p>
          </div>
          <div className="text-right">
            <p className="font-display font-black text-3xl text-white">
              {currency}{asset.price > 1000 ? asset.price.toLocaleString() : asset.price}
            </p>
            <div className={`flex items-center justify-end gap-1 font-mono text-sm mt-1 ${asset.changePercent >= 0 ? 'text-neon-green' : 'text-red-400'}`}>
              {asset.changePercent >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {asset.changePercent >= 0 ? '+' : ''}{asset.changePercent.toFixed(2)}% today
            </div>
          </div>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Market Cap', value: asset.marketCap },
            { label: '24h Volume', value: asset.volume },
            { label: '1Y Change', value: `${priceChangePct >= 0 ? '+' : ''}${priceChangePct.toFixed(1)}%`, color: priceChangePct >= 0 ? '#00FF88' : '#EF4444' },
            { label: asset.pe ? 'P/E Ratio' : 'Type', value: asset.pe ? asset.pe.toString() : 'Cryptocurrency' },
          ].map(m => (
            <div key={m.label} className="glass-card rounded-sm p-4">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">{m.label}</p>
              <p className="font-display font-bold text-lg" style={{ color: m.color || '#00D4FF' }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Chart + Risk side by side */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="lg:col-span-2 glass-card rounded-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-sm font-bold text-slate-300 tracking-wider uppercase">Price History</h3>
              <span className="ml-3 text-[10px] font-mono text-neon-green/70">LIVE MARKET DATA</span>
              <div className="flex gap-1">
                {PERIODS.map(p => (
                  <button key={p} onClick={() => setPeriod(p)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-sm transition-all ${
                      period === p ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/40' : 'text-slate-500 hover:text-slate-300'
                    }`}>{p}</button>
                ))}
              </div>
            </div>
            <PriceChart data={history} height={280} period={period} />
            <div className="mt-4">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">Volume (30d)</p>
              <VolumeChart data={history} height={80} />
            </div>
          </div>

          {/* Risk gauge */}
          <div className="space-y-4">
            <div className="glass-card rounded-sm p-6 flex flex-col items-center">
              <h3 className="font-display text-xs font-bold text-slate-400 tracking-widest uppercase mb-4 self-start">
                AI Risk Score
              </h3>
              <RiskGauge score={analysis?.riskScore || 50} />
              <div className="mt-4 w-full space-y-2">
                <RiskBar score={analysis?.riskScore || 50} size="sm" showLabel={false} />
                <div className="flex justify-between text-xs font-mono text-slate-600">
                  <span>0% Safe</span><span>100% Extreme</span>
                </div>
              </div>
            </div>

            {/* Confidence */}
            <div className="glass-card rounded-sm p-4">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-3">AI Confidence</p>
              <div className="space-y-2">
                {[
                  { label: 'Short-term', val: analysis?.shortTermPlan?.confidence || 70 },
                  { label: 'Long-term', val: analysis?.longTermPlan?.confidence || 75 },
                ].map(c => (
                  <div key={c.label}>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-slate-400">{c.label}</span>
                      <span className="text-neon-blue">{c.val}%</span>
                    </div>
                    <div className="h-1.5 bg-dark-600 rounded-full">
                      <motion.div
                        className="h-full bg-gradient-to-r from-neon-blue/50 to-neon-blue rounded-full"
                        initial={{ width: 0 }} animate={{ width: `${c.val}%` }} transition={{ duration: 1, delay: 0.3 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-white/5 flex gap-1">
          {['overview', 'strategy', 'agents'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-3 text-xs font-mono uppercase tracking-wider transition-all border-b-2 ${
                tab === t ? 'text-neon-blue border-neon-blue' : 'text-slate-500 border-transparent hover:text-slate-300'
              }`}>
              {t === 'agents' ? '🤖 AI Agents' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Overview tab */}
          {tab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="grid md:grid-cols-2 gap-6">
              {/* Pros */}
              <div className="glass-card rounded-sm p-6">
                <h3 className="font-display text-sm font-bold text-neon-green tracking-widest uppercase mb-4 flex items-center gap-2">
                  <CheckCircle size={14} /> Pros
                </h3>
                <ul className="space-y-3">
                  {(analysis?.pros || []).map((pro, i) => (
                    <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="text-neon-green mt-0.5 shrink-0">✓</span>
                      {pro}
                    </motion.li>
                  ))}
                </ul>
              </div>
              {/* Cons */}
              <div className="glass-card rounded-sm p-6">
                <h3 className="font-display text-sm font-bold text-red-400 tracking-widest uppercase mb-4 flex items-center gap-2">
                  <XCircle size={14} /> Cons
                </h3>
                <ul className="space-y-3">
                  {(analysis?.cons || []).map((con, i) => (
                    <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="text-red-400 mt-0.5 shrink-0">✗</span>
                      {con}
                    </motion.li>
                  ))}
                </ul>
              </div>
              {/* Description */}
              <div className="md:col-span-2 glass-card rounded-sm p-6">
                <h3 className="font-display text-xs font-bold text-slate-400 tracking-widest uppercase mb-3">About {asset.name}</h3>
                <p className="text-slate-300 text-sm leading-relaxed">{asset.description}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-mono">
                  <span className="px-3 py-1 bg-neon-blue/10 border border-neon-blue/20 text-neon-blue rounded-full">{asset.sector}</span>
                  <span className="px-3 py-1 bg-white/5 border border-white/10 text-slate-400 rounded-full">
                    Trend: {analysis?.trend || 'Mixed'}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Strategy tab */}
          {tab === 'strategy' && (
            <motion.div key="strategy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="grid md:grid-cols-2 gap-6">
              {/* Short-term */}
              <div className="glass-card rounded-sm p-6 border border-yellow-500/20">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={16} className="text-yellow-400" />
                  <h3 className="font-display text-sm font-bold text-yellow-400 tracking-widest uppercase">Short-Term Plan</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Horizon</span>
                    <span className="font-mono text-white text-sm">{analysis?.shortTermPlan?.horizon}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Action</span>
                    <span className={`font-display font-bold px-3 py-1 rounded-sm text-sm ${
                      analysis?.shortTermPlan?.action?.includes('BUY') ? 'text-neon-green bg-neon-green/10' : 'text-yellow-400 bg-yellow-400/10'
                    }`}>{analysis?.shortTermPlan?.action}</span>
                  </div>
                  {analysis?.shortTermPlan?.targetPrice && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Target Price</span>
                      <span className="font-mono text-neon-green">${analysis.shortTermPlan.targetPrice}</span>
                    </div>
                  )}
                  {analysis?.shortTermPlan?.stopLoss && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Stop Loss</span>
                      <span className="font-mono text-red-400">${analysis.shortTermPlan.stopLoss}</span>
                    </div>
                  )}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500 font-mono">Confidence</span>
                      <span className="text-neon-blue font-mono">{analysis?.shortTermPlan?.confidence}%</span>
                    </div>
                    <div className="h-2 bg-dark-600 rounded-full">
                      <motion.div className="h-full bg-neon-blue rounded-full"
                        initial={{ width: 0 }} animate={{ width: `${analysis?.shortTermPlan?.confidence}%` }}
                        transition={{ duration: 1 }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Long-term */}
              <div className="glass-card rounded-sm p-6 border border-neon-green/20">
                <div className="flex items-center gap-2 mb-4">
                  <Target size={16} className="text-neon-green" />
                  <h3 className="font-display text-sm font-bold text-neon-green tracking-widest uppercase">Long-Term Plan</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Horizon</span>
                    <span className="font-mono text-white text-sm">{analysis?.longTermPlan?.horizon}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Action</span>
                    <span className={`font-display font-bold px-3 py-1 rounded-sm text-sm ${
                      analysis?.longTermPlan?.action?.includes('BUY') ? 'text-neon-green bg-neon-green/10' : 'text-yellow-400 bg-yellow-400/10'
                    }`}>{analysis?.longTermPlan?.action}</span>
                  </div>
                  {analysis?.longTermPlan?.targetPrice && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Target Price</span>
                      <span className="font-mono text-neon-green">${analysis.longTermPlan.targetPrice?.toLocaleString() || '—'}</span>
                    </div>
                  )}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500 font-mono">Confidence</span>
                      <span className="text-neon-green font-mono">{analysis?.longTermPlan?.confidence}%</span>
                    </div>
                    <div className="h-2 bg-dark-600 rounded-full">
                      <motion.div className="h-full bg-neon-green rounded-full"
                        initial={{ width: 0 }} animate={{ width: `${analysis?.longTermPlan?.confidence}%` }}
                        transition={{ duration: 1 }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Agent insights */}
              <div className="md:col-span-2 glass-card rounded-sm p-6">
                <h3 className="font-display text-xs font-bold text-slate-400 tracking-widest uppercase mb-4 flex items-center gap-2">
                  <Zap size={12} className="text-neon-blue" /> Agent Insights Summary
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.entries(analysis?.agentInsights || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-700 rounded-sm p-3 border border-white/5">
                      <p className="text-xs font-mono text-neon-blue uppercase tracking-wider mb-1 capitalize">{key} Agent</p>
                      <p className="text-xs text-slate-400 leading-relaxed">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Agents tab */}
          {tab === 'agents' && (
            <motion.div key="agents" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <AgentPipeline symbol={asset.symbol} onComplete={() => setAgentDone(true)} />
              {agentDone && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 border border-neon-green/30 bg-neon-green/5 rounded-sm">
                  <p className="text-neon-green font-mono text-sm">
                    ✓ All 5 agents completed analysis for {asset.symbol}. View Overview and Strategy tabs for results.
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
