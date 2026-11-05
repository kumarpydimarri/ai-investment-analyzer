import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const AGENTS = [
  { id: 'data', name: 'Data Agent', icon: '📡', color: '#00D4FF', task: 'Fetching market data & price history...' },
  { id: 'analysis', name: 'Analysis Agent', icon: '🔬', color: '#8B5CF6', task: 'Running technical analysis & trend detection...' },
  { id: 'risk', name: 'Risk Agent', icon: '⚠️', color: '#EF4444', task: 'Calculating volatility & risk score...' },
  { id: 'strategy', name: 'Strategy Agent', icon: '♟️', color: '#FBBF24', task: 'Generating short & long-term plans...' },
  { id: 'summary', name: 'Summary Agent', icon: '📊', color: '#00FF88', task: 'Compiling insights & final report...' },
]

export default function AgentPipeline({ symbol, onComplete, autoRun = false }) {
  const [activeAgent, setActiveAgent] = useState(-1)
  const [completedAgents, setCompletedAgents] = useState([])
  const [running, setRunning] = useState(false)
  const [logs, setLogs] = useState([])

  const addLog = (msg, color = '#94a3b8') => {
    setLogs(prev => [...prev.slice(-20), { msg, color, ts: new Date().toLocaleTimeString() }])
  }

  const runPipeline = async () => {
    setRunning(true)
    setCompletedAgents([])
    setLogs([])
    setActiveAgent(-1)

    addLog(`[SYSTEM] Initializing multi-agent pipeline for ${symbol}`, '#00D4FF')

    for (let i = 0; i < AGENTS.length; i++) {
      const agent = AGENTS[i]
      setActiveAgent(i)
      addLog(`[${agent.name}] ${agent.task}`, agent.color)

      // Simulate agent processing time
      const delay = 800 + Math.random() * 600
      await new Promise(r => setTimeout(r, delay))

      // Simulate agent output
      const outputs = {
        data: `[Data Agent] ✓ Retrieved ${365} days of price data, ${Math.floor(Math.random()*30+20)}M avg volume`,
        analysis: `[Analysis Agent] ✓ RSI: ${Math.floor(Math.random()*30+40)}, MACD: ${Math.random()>0.5?'Bullish':'Bearish'} crossover, MA50/200: ${Math.random()>0.5?'Golden':'Death'} cross`,
        risk: `[Risk Agent] ✓ Volatility σ=${(Math.random()*3+1).toFixed(1)}%, Beta: ${(Math.random()*0.8+0.6).toFixed(2)}, VaR(95%): -${(Math.random()*5+2).toFixed(1)}%`,
        strategy: `[Strategy Agent] ✓ Short-term: ${Math.random()>0.5?'BUY':'HOLD'} | Long-term: ${Math.random()>0.3?'STRONG BUY':'BUY'}`,
        summary: `[Summary Agent] ✓ Analysis complete. Report generated with ${Math.floor(Math.random()*3+3)} pros and ${Math.floor(Math.random()*3+2)} cons`,
      }
      addLog(outputs[agent.id], agent.color)
      setCompletedAgents(prev => [...prev, agent.id])
    }

    setActiveAgent(-1)
    setRunning(false)
    addLog('[SYSTEM] Pipeline complete. Results ready.', '#00FF88')
    if (onComplete) onComplete()
  }

  useEffect(() => {
    if (autoRun) runPipeline()
  }, [symbol, autoRun])

  return (
    <div className="glass-card rounded-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-sm font-bold text-white tracking-widest uppercase flex items-center gap-2">
          <span className="text-neon-blue">🤖</span> Multi-Agent Pipeline
        </h3>
        {!autoRun && (
          <button
            onClick={runPipeline}
            disabled={running}
            className="btn-primary text-xs py-2 px-4 flex items-center gap-2"
          >
            {running && <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />}
            {running ? 'Processing...' : 'Run Agents'}
          </button>
        )}
      </div>

      {/* Agent flow */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {AGENTS.map((agent, i) => {
          const isActive = activeAgent === i
          const isDone = completedAgents.includes(agent.id)
          return (
            <div key={agent.id} className="flex items-center gap-2">
              <motion.div
                className="flex flex-col items-center gap-1"
                animate={isActive ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 0.8 }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all duration-300"
                  style={{
                    borderColor: isDone ? agent.color : isActive ? agent.color : 'rgba(255,255,255,0.1)',
                    background: isDone ? `${agent.color}20` : isActive ? `${agent.color}15` : 'transparent',
                    boxShadow: isActive ? `0 0 15px ${agent.color}60` : isDone ? `0 0 8px ${agent.color}30` : 'none',
                  }}
                >
                  {isDone ? '✓' : agent.icon}
                </div>
                <span className="text-[9px] font-mono text-center leading-tight"
                  style={{ color: isDone || isActive ? agent.color : '#475569', maxWidth: 50 }}>
                  {agent.name.split(' ')[0]}
                </span>
              </motion.div>
              {i < AGENTS.length - 1 && (
                <motion.div
                  className="w-6 h-px mt-[-12px]"
                  style={{
                    background: completedAgents.includes(AGENTS[i+1].id) || activeAgent > i
                      ? `linear-gradient(90deg, ${agent.color}, ${AGENTS[i+1].color})`
                      : 'rgba(255,255,255,0.1)'
                  }}
                  animate={activeAgent === i ? { opacity: [0.3, 1, 0.3] } : {}}
                  transition={{ repeat: Infinity, duration: 1 }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Log terminal */}
      <div className="bg-dark-900 border border-white/5 rounded-sm p-3 h-32 overflow-y-auto font-mono text-xs space-y-1">
        {logs.length === 0 ? (
          <p className="text-slate-600">// Waiting for pipeline to start...</p>
        ) : (
          logs.map((log, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-2"
            >
              <span className="text-slate-600 shrink-0">{log.ts}</span>
              <span style={{ color: log.color }}>{log.msg}</span>
            </motion.div>
          ))
        )}
        {running && (
          <motion.span
            className="text-neon-blue"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
          >█</motion.span>
        )}
      </div>
    </div>
  )
}
