import { motion } from 'framer-motion'

const getRiskColor = (score) => {
  if (score < 25) return { color: '#00FF88', label: 'LOW', bg: 'rgba(0,255,136,0.1)', border: 'rgba(0,255,136,0.3)' }
  if (score < 50) return { color: '#FBBF24', label: 'MEDIUM', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.3)' }
  if (score < 75) return { color: '#F97316', label: 'HIGH', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.3)' }
  return { color: '#EF4444', label: 'CRITICAL', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' }
}

export function RiskGauge({ score }) {
  const risk = getRiskColor(score)
  const angle = -135 + (score / 100) * 270

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-28 overflow-hidden">
        <svg viewBox="0 0 160 90" className="w-full">
          {/* Track */}
          <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" strokeLinecap="round" />
          {/* Colored segments */}
          <path d="M 20 80 A 60 60 0 0 1 55 26" fill="none" stroke="#00FF88" strokeWidth="10" strokeLinecap="round" opacity="0.5" />
          <path d="M 55 26 A 60 60 0 0 1 105 26" fill="none" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" opacity="0.5" />
          <path d="M 105 26 A 60 60 0 0 1 140 80" fill="none" stroke="#EF4444" strokeWidth="10" strokeLinecap="round" opacity="0.5" />
          {/* Needle */}
          <line
            x1="80" y1="80"
            x2={80 + 50 * Math.cos((angle - 90) * Math.PI / 180)}
            y2={80 + 50 * Math.sin((angle - 90) * Math.PI / 180)}
            stroke={risk.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 4px ${risk.color})` }}
          />
          <circle cx="80" cy="80" r="4" fill={risk.color} />
        </svg>
      </div>
      <div className="text-center -mt-2">
        <div className="font-display text-4xl font-black" style={{ color: risk.color, textShadow: `0 0 20px ${risk.color}` }}>
          {score}%
        </div>
        <div className="text-xs font-mono tracking-[0.3em] mt-1" style={{ color: risk.color }}>
          {risk.label} RISK
        </div>
      </div>
    </div>
  )
}

export function RiskBar({ score, showLabel = true, size = 'md' }) {
  const risk = getRiskColor(score)
  const heights = { sm: 'h-1', md: 'h-2', lg: 'h-3' }

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between mb-1">
          <span className="text-xs font-mono text-slate-500">Risk Score</span>
          <span className="text-xs font-mono font-bold" style={{ color: risk.color }}>{score}% {risk.label}</span>
        </div>
      )}
      <div className={`w-full bg-dark-600 rounded-full overflow-hidden ${heights[size]}`}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${risk.color}88, ${risk.color})`, boxShadow: `0 0 8px ${risk.color}` }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

export function RiskBadge({ score }) {
  const risk = getRiskColor(score)
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono rounded-full"
      style={{ background: risk.bg, border: `1px solid ${risk.border}`, color: risk.color }}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {score}% {risk.label}
    </span>
  )
}
