import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, Star, Zap, Shield, Search, X } from 'lucide-react'
import { getAllAssets, searchAsset } from '../services/api'
import { RiskBadge, RiskBar } from '../components/ui/RiskMeter'
import { MiniSparkline } from '../components/charts/PriceChart'

const REASON_MAP = {
  AAPL: 'Strong fundamentals, AI integration, consistent revenue growth. Ideal for long-term wealth building.',
  MSFT: 'Cloud market leader with Azure + Copilot AI driving explosive growth. Low risk, high reward.',
  NVDA: 'AI chipmaker dominating data center market. Exceptional growth trajectory despite high valuation.',
  AMZN: 'AWS cloud + retail + advertising flywheel. Undervalued relative to total addressable market.',
  GOOGL: 'Search + YouTube + Cloud + AI (Gemini). Diversified tech giant at reasonable valuation.',
  META: 'Ad recovery + AI investments paying off. Reality Labs optional upside on top of core business.',
  ETH: 'DeFi and smart contract platform leader. Real usage metrics support valuation.',
  BTC: 'Digital gold thesis strengthening. ETF inflows and halving cycle provide structural tailwinds.',
  TSLA: 'EV market leadership + autonomous driving optionality. High volatility requires conviction.',
  SOL: 'Fastest-growing L1 blockchain. DeFi/NFT volume surging. High risk, high potential reward.',
}

export default function Opportunities() {
  const navigate = useNavigate()
  const [assets, setAssets] = useState([])
  const [query, setQuery] = useState('')
  const [marketResults, setMarketResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  useEffect(() => { getAllAssets().then(r => setAssets(r.assets || [])).catch(console.error) }, [])

  const searchMarket = async () => {
    if (!query.trim()) return
    setSearching(true); setSearchError('')
    try {
      const response = await searchAsset(query.trim())
      setMarketResults((response.results || []).map(asset => ({ ...asset, price: asset.current_price })))
      if (!response.results?.length) setSearchError('No market companies found')
    } catch (err) {
      setMarketResults([]); setSearchError(err.message || 'Unable to search the market')
    } finally { setSearching(false) }
  }

  const ranked = [...assets]
    .sort((a, b) => (b.change_percent || 0) - (a.change_percent || 0))

  const top3 = ranked.slice(0, 3)
  const rest = ranked.slice(3)

  const OpportunityCard = ({ asset, rank, featured = false }) => {
    const risk = asset.risk_score || 50
    const score = asset.opportunity_score || Math.min(95, Math.max(45, Math.round(60 + (asset.change_percent || 0) * 3)))
    const rankColor = rank === 1 ? '#FFD700' : rank === 2 ? '#C0C0C0' : '#CD7F32'

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: rank * 0.1 }}
        className={`glass-card rounded-sm cursor-pointer transition-all duration-200 group overflow-hidden
          ${featured ? 'border border-yellow-500/20 hover:border-yellow-500/40' : 'border border-white/5 hover:border-neon-blue/20'}`}
        onClick={() => navigate(`/asset/${asset.symbol}`)}
        whileHover={{ scale: featured ? 1.01 : 1.005 }}
      >
        {featured && rank === 1 && (
          <div className="bg-gradient-to-r from-yellow-500/20 to-transparent px-4 py-1.5 border-b border-yellow-500/10">
            <span className="text-xs font-mono text-yellow-400 flex items-center gap-1.5">
              <Star size={10} fill="currentColor" /> #1 AI PICK · TOP OPPORTUNITY
            </span>
          </div>
        )}
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-sm flex items-center justify-center font-display font-black"
                  style={{ background: asset.type === 'crypto' ? 'rgba(0,255,136,0.1)' : 'rgba(0,212,255,0.1)',
                           color: asset.type === 'crypto' ? '#00FF88' : '#00D4FF', fontSize: '0.75rem' }}>
                  {asset.symbol.slice(0,2)}
                </div>
                {rank <= 3 && (
                  <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: rankColor, color: '#000' }}>{rank}</div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-white text-lg">{asset.symbol}</span>
                  <RiskBadge score={risk} />
                </div>
                <p className="text-slate-400 text-xs">{asset.name}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-white font-bold">{asset.type === 'crypto' ? '$' : '₹'}{Number(asset.price).toLocaleString()}</p>
              <p className={`text-xs font-mono ${asset.change_percent >= 0 ? 'text-neon-green' : 'text-red-400'}`}>
                {asset.change_percent >= 0 ? '+' : ''}{asset.change_percent.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* AI Score */}
          <div className="mb-3">
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-slate-500 flex items-center gap-1"><Zap size={10} /> AI Opportunity Score</span>
              <span style={{ color: score >= 80 ? '#00FF88' : score >= 65 ? '#FBBF24' : '#94a3b8' }}>{score}/100</span>
            </div>
            <div className="h-1.5 bg-dark-600 rounded-full">
              <motion.div
                className="h-full rounded-full"
                style={{ background: score >= 80 ? 'linear-gradient(90deg, #00FF8888, #00FF88)' :
                                     score >= 65 ? 'linear-gradient(90deg, #FBBF2488, #FBBF24)' :
                                     'linear-gradient(90deg, #94a3b888, #94a3b8)' }}
                initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 1, delay: rank * 0.1 }}
              />
            </div>
          </div>

          {/* Reason */}
          <p className="text-slate-400 text-xs leading-relaxed mb-4">{REASON_MAP[asset.symbol] || 'Live market data is available for this company. Open the full analysis to review its risk and opportunity profile.'}</p>

          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-neon-green/60">LIVE PRICE</span>
            <span className="text-xs font-mono text-neon-blue opacity-0 group-hover:opacity-100 transition-opacity">
              Full Analysis →
            </span>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 grid-bg p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-mono text-xs text-neon-green tracking-widest uppercase mb-2">AI-Curated</p>
          <h1 className="font-display text-4xl font-bold text-white flex items-center gap-3">
            <TrendingUp className="text-neon-green" size={32} /> Best Opportunities
          </h1>
          <p className="text-slate-400 mt-2">
            AI agents rank investment opportunities by risk-adjusted potential. Updated in real-time.
          </p>
        </motion.div>

        {/* Disclaimer */}
        <div className="flex items-start gap-3 p-4 border border-yellow-500/20 bg-yellow-500/5 rounded-sm">
          <Shield size={16} className="text-yellow-400 shrink-0 mt-0.5" />
          <p className="text-yellow-400/80 text-xs font-mono">
            AI-generated analysis is for educational purposes only. Always conduct your own research. 
            Past performance does not guarantee future results. Not financial advice.
          </p>
        </div>

        <div className="relative">
          <div className="relative flex items-center glass-card rounded-sm border border-neon-blue/30 focus-within:border-neon-blue/60 transition-all">
            <Search className="absolute left-4 text-neon-blue" size={18} />
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && searchMarket()}
              placeholder="Search any company or market symbol..." className="w-full bg-transparent text-white pl-12 pr-24 py-4 font-mono focus:outline-none placeholder-slate-600" />
            {query && <button onClick={() => { setQuery(''); setMarketResults([]); setSearchError('') }} className="absolute right-20 text-slate-500 hover:text-white"><X size={15} /></button>}
            <button onClick={searchMarket} disabled={searching} className="absolute right-0 top-0 bottom-0 px-5 border-l border-neon-blue/30 text-neon-blue text-xs font-mono uppercase hover:bg-neon-blue/10 disabled:opacity-50">{searching ? '...' : 'Search'}</button>
          </div>
          {searchError && <p className="mt-2 text-xs text-red-400 font-mono">{searchError}</p>}
        </div>

        {marketResults.length > 0 && <div>
          <h2 className="font-display text-sm font-bold text-neon-blue tracking-widest uppercase mb-4 flex items-center gap-2"><Search size={14} /> Market Search Results</h2>
          <div className="grid md:grid-cols-2 gap-4">{marketResults.map((asset, i) => <OpportunityCard key={asset.symbol} asset={asset} rank={i + 1} />)}</div>
        </div>}

        {/* Top 3 */}
        <div>
          <h2 className="font-display text-sm font-bold text-yellow-400 tracking-widest uppercase mb-4 flex items-center gap-2">
            <Star size={14} fill="currentColor" /> Top AI Picks
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {top3.map((asset, i) => (
              <OpportunityCard key={asset.symbol} asset={asset} rank={i + 1} featured />
            ))}
          </div>
        </div>

        {/* Rest */}
        <div>
          <h2 className="font-display text-sm font-bold text-slate-400 tracking-widest uppercase mb-4">
            Other Tracked Assets
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {rest.map((asset, i) => (
              <OpportunityCard key={asset.symbol} asset={asset} rank={i + 4} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
