import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { Building2, History, TrendingUp, Activity, DollarSign, BarChart2, Zap, Shield, Brain } from 'lucide-react'
import { getAllAssets } from '../services/api'

const AgentStatusCard = ({ name, status, color, icon, task }) => (
  <div className={`glass-card p-4 border ${color} rounded-sm`}>
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <span className="font-mono text-xs text-slate-300">{name}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className={`w-2 h-2 rounded-full animate-pulse ${status === 'Active' ? 'bg-neon-green' : 'bg-yellow-400'}`} />
        <span className="text-xs font-mono text-slate-500">{status}</span>
      </div>
    </div>
    <p className="text-xs text-slate-500">{task}</p>
  </div>
)

const MetricCard = ({ label, value, sub, trend, color = 'blue' }) => (
  <motion.div
    className="stat-card"
    whileHover={{ scale: 1.02 }}
  >
    <div className={`absolute top-0 left-0 w-1 h-full ${color === 'green' ? 'bg-neon-green' : color === 'red' ? 'bg-red-400' : 'bg-neon-blue'}`} />
    <div className="ml-3">
      <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`font-display text-2xl font-bold ${color === 'green' ? 'text-neon-green' : color === 'red' ? 'text-red-400' : 'text-neon-blue'}`}>
        {value}
      </p>
      <p className="text-xs text-slate-500 mt-1">{sub}</p>
      {trend && <p className={`text-xs mt-1 ${trend > 0 ? 'text-neon-green' : 'text-red-400'}`}>
        {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% from yesterday
      </p>}
    </div>
  </motion.div>
)

const DashCard = ({ title, description, icon: Icon, color, onClick, badge }) => (
  <motion.div
    className="glass-card rounded-sm cursor-pointer relative overflow-hidden group"
    whileHover={{ scale: 1.02, boxShadow: `0 0 30px ${color}22` }}
    onClick={onClick}
  >
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      style={{ background: `linear-gradient(135deg, ${color}08 0%, transparent 60%)` }} />
    {badge && (
      <div className="absolute top-4 right-4 px-2 py-0.5 text-xs font-mono rounded-full"
        style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}>
        {badge}
      </div>
    )}
    <div className="p-8">
      <div className="w-12 h-12 flex items-center justify-center mb-4 rounded-sm"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon size={24} style={{ color }} />
      </div>
      <h3 className="font-display text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
      <div className="mt-6 flex items-center gap-2 text-xs font-mono tracking-wider uppercase"
        style={{ color }}>
        <span>Explore</span>
        <span>→</span>
      </div>
    </div>
  </motion.div>
)

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [time, setTime] = useState(new Date())
  const [topMovers, setTopMovers] = useState([])
  const [assetCount, setAssetCount] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    getAllAssets().then(({ assets = [] }) => {
      const sorted = [...assets].sort((a, b) => Math.abs(b.change_percent) - Math.abs(a.change_percent))
      setTopMovers(sorted.slice(0, 5))
      setAssetCount(assets.length)
    }).catch(console.error)
    return () => clearInterval(t)
  }, [])

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Demo Trader'

  return (
    <div className="min-h-screen bg-dark-900 grid-bg p-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <motion.p
              className="text-xs font-mono text-neon-blue tracking-widest uppercase mb-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Welcome back
            </motion.p>
            <motion.h1
              className="font-display text-3xl font-bold text-white"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {username}
            </motion.h1>
          </div>
          <div className="text-right">
            <p className="font-mono text-neon-blue text-lg">{time.toLocaleTimeString()}</p>
            <p className="text-slate-500 text-xs font-mono">{time.toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Portfolio Value" value="$24,850" sub="10 positions tracked" trend={2.3} color="green" />
          <MetricCard label="Today's P&L" value="+$342" sub="Net gain today" trend={1.4} color="green" />
          <MetricCard label="Risk Level" value="34%" sub="Portfolio avg risk" color="blue" />
          <MetricCard label="Assets Watched" value={assetCount || "—"} sub="Stocks & Crypto" color="blue" />
        </div>

        {/* Agent Status */}
        <div>
          <h2 className="font-display text-sm font-bold text-slate-400 tracking-widest uppercase mb-3 flex items-center gap-2">
            <Brain size={14} className="text-neon-blue" />
            Multi-Agent AI System Status
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <AgentStatusCard name="Data Agent" status="Active" color="border-neon-blue/30" icon="📡" task="Fetching live market feeds" />
            <AgentStatusCard name="Analysis Agent" status="Active" color="border-purple-500/30" icon="🔬" task="Running technical analysis" />
            <AgentStatusCard name="Risk Agent" status="Active" color="border-red-500/30" icon="⚠️" task="Calculating risk scores" />
            <AgentStatusCard name="Strategy Agent" status="Active" color="border-yellow-500/30" icon="♟️" task="Generating trade plans" />
            <AgentStatusCard name="Summary Agent" status="Active" color="border-neon-green/30" icon="📊" task="Compiling insights" />
          </div>
        </div>

        {/* Main Dashboard Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <DashCard
            title="All Companies & Crypto"
            description="Browse our complete database of 10 tracked assets including stocks and cryptocurrencies with live data."
            icon={Building2}
            color="#00D4FF"
            badge="10 Assets"
            onClick={() => navigate('/companies')}
          />
          <DashCard
            title="Trade History"
            description="View all your past searches, analyses, and investment decisions with detailed AI reports."
            icon={History}
            color="#8B5CF6"
            badge="Recent"
            onClick={() => navigate('/history')}
          />
          <DashCard
            title="Best Opportunities"
            description="AI-curated list of highest potential investments based on risk/reward analysis across all assets."
            icon={TrendingUp}
            color="#00FF88"
            badge="AI Picks"
            onClick={() => navigate('/opportunities')}
          />
        </div>

        {/* Top Movers + Quick Actions */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top Movers */}
          <div className="glass-card rounded-sm p-6">
            <h3 className="font-display text-sm font-bold text-slate-400 tracking-widest uppercase mb-4 flex items-center gap-2">
              <Activity size={14} className="text-neon-green" />
              Top Movers Today
            </h3>
            <div className="space-y-3">
              {topMovers.map(asset => (
                <motion.button
                  key={asset.symbol}
                  className="w-full flex items-center justify-between p-3 bg-dark-700 hover:bg-dark-600 border border-white/5 hover:border-neon-blue/20 rounded-sm transition-all"
                  onClick={() => navigate(`/asset/${asset.symbol}`)}
                  whileHover={{ x: 4 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-xs"
                      style={{ background: asset.type === 'crypto' ? 'rgba(0,255,136,0.15)' : 'rgba(0,212,255,0.15)',
                               color: asset.type === 'crypto' ? '#00FF88' : '#00D4FF' }}>
                      {asset.symbol.slice(0,2)}
                    </div>
                    <div className="text-left">
                      <p className="text-white text-sm font-medium">{asset.symbol}</p>
                      <p className="text-slate-500 text-xs">{asset.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white text-sm font-mono">
                      ${asset.type === 'crypto' ? '$' : '₹'}{Number(asset.price).toLocaleString()}
                    </p>
                    <p className={`text-xs font-mono ${asset.change_percent >= 0 ? 'text-neon-green' : 'text-red-400'}`}>
                      {asset.change_percent >= 0 ? '+' : ''}{asset.change_percent.toFixed(2)}%
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card rounded-sm p-6">
            <h3 className="font-display text-sm font-bold text-slate-400 tracking-widest uppercase mb-4 flex items-center gap-2">
              <Zap size={14} className="text-yellow-400" />
              Quick Actions
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Search Asset', desc: 'Find stocks or crypto', icon: '🔍', path: '/search', color: '#00D4FF' },
                { label: 'Risk Calculator', desc: 'Calculate your risk score', icon: '🎯', path: '/risk-calculator', color: '#FF4444' },
                { label: 'AI Opportunities', desc: 'See AI recommendations', icon: '🤖', path: '/opportunities', color: '#00FF88' },
                { label: 'Market Overview', desc: 'View all tracked assets', icon: '📈', path: '/companies', color: '#8B5CF6' },
              ].map(action => (
                <motion.button
                  key={action.path}
                  className="w-full flex items-center gap-4 p-4 bg-dark-700 hover:bg-dark-600 border border-white/5 hover:border-current/20 rounded-sm transition-all text-left"
                  style={{ '--tw-border-opacity': 1 }}
                  onClick={() => navigate(action.path)}
                  whileHover={{ x: 4 }}
                >
                  <span className="text-2xl">{action.icon}</span>
                  <div>
                    <p className="font-medium text-sm" style={{ color: action.color }}>{action.label}</p>
                    <p className="text-slate-500 text-xs">{action.desc}</p>
                  </div>
                  <span className="ml-auto text-slate-600">→</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
