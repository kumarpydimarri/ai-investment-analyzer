import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Filter, TrendingUp, TrendingDown } from 'lucide-react'
import { getAllAssets } from '../services/api'
import { RiskBadge } from '../components/ui/RiskMeter'

export default function AllCompanies() {
  const navigate = useNavigate()
  const [assets, setAssets] = useState([])
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('name')
  const [loading, setLoading] = useState(true)

  useEffect(() => { getAllAssets().then(r => setAssets(r.assets || [])).catch(console.error).finally(() => setLoading(false)) }, [])

  const filtered = [...assets].filter(a => filter === 'all' || a.type === filter).sort((a, b) => {
    if (sort === 'price') return b.price - a.price
    if (sort === 'change') return b.change_percent - a.change_percent
    return a.name.localeCompare(b.name)
  })

  return <div className="min-h-screen bg-dark-900 grid-bg p-6"><div className="max-w-7xl mx-auto space-y-6">
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}><p className="font-mono text-xs text-neon-blue tracking-widest uppercase mb-2">Market Data</p><h1 className="font-display text-4xl font-bold text-white">All Assets</h1><p className="text-slate-400 mt-2">Prices are fetched from the market-data backend instead of demo data.</p></motion.div>
    <div className="flex flex-wrap gap-3 items-center"><div className="flex items-center gap-1 border border-white/10 rounded-sm overflow-hidden">{['all','stock','crypto'].map(f => <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 text-xs font-mono uppercase ${filter === f ? 'bg-neon-blue/20 text-neon-blue' : 'text-slate-500'}`}>{f}</button>)}</div><div className="flex items-center gap-2 ml-auto"><Filter size={14} className="text-slate-500"/><select value={sort} onChange={e => setSort(e.target.value)} className="bg-dark-700 border border-white/10 text-slate-300 text-xs font-mono px-3 py-2"><option value="name">Name</option><option value="price">Price</option><option value="change">Change %</option></select></div></div>
    <div className="glass-card rounded-sm overflow-hidden"><div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-white/5">{['Asset','Type','Price','24h Change','Market Cap','Data','Action'].map(h => <th key={h} className="px-5 py-4 text-left text-xs font-mono text-slate-500 uppercase">{h}</th>)}</tr></thead><tbody>
      {loading ? <tr><td colSpan="7" className="text-center p-10 text-slate-500 font-mono">Fetching market data...</td></tr> : filtered.map((asset, i) => <motion.tr key={asset.symbol} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .03 }} className="border-b border-white/5 hover:bg-white/2 cursor-pointer" onClick={() => navigate(`/asset/${asset.symbol}`)}>
        <td className="px-5 py-4"><p className="font-display font-bold text-white text-sm">{asset.symbol}</p><p className="text-slate-500 text-xs">{asset.name}</p></td>
        <td className="px-5 py-4 text-xs font-mono text-slate-400">{asset.type}</td><td className="px-5 py-4 font-mono text-white font-bold">{asset.type === 'crypto' ? '$' : '₹'}{Number(asset.price).toLocaleString()}</td>
        <td className="px-5 py-4"><div className={`flex items-center gap-1 font-mono text-sm ${asset.change_percent >= 0 ? 'text-neon-green' : 'text-red-400'}`}>{asset.change_percent >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>} {asset.change_percent >= 0 ? '+' : ''}{Number(asset.change_percent).toFixed(2)}%</div></td>
        <td className="px-5 py-4 font-mono text-slate-300 text-sm">{asset.market_cap || 'N/A'}</td><td className="px-5 py-4"><RiskBadge score={asset.type === 'crypto' ? 65 : 40}/><p className="text-[9px] text-neon-green/60 mt-1">{asset.data_source === 'Yahoo Finance via yfinance' ? 'LIVE SOURCE' : 'FALLBACK'}</p></td><td className="px-5 py-4 text-xs font-mono text-neon-blue">Analyze →</td>
      </motion.tr>)}
    </tbody></table></div></div><p className="text-center text-slate-600 text-xs font-mono">{filtered.length} assets · Historical charts and AI risk use real market history</p>
  </div></div>
}
