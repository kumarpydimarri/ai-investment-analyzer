import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const ParticleField = () => {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 0.5,
      color: Math.random() > 0.5 ? '#00D4FF' : '#00FF88',
      opacity: Math.random() * 0.6 + 0.2
    }))

    let animId
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2, '0')
        ctx.fill()
      })
      // Draw connections
      particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dx = p1.x - p2.x, dy = p1.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgba(0,212,255,${0.15 * (1 - dist / 120)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })
      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [])
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
}

const FloatingChart = ({ delay = 0, x = 0, y = 0 }) => {
  const points = Array.from({ length: 8 }, (_, i) => ({
    x: i * 40,
    y: 60 - Math.random() * 50
  }))
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  return (
    <motion.div
      className="absolute opacity-10"
      style={{ left: x, top: y }}
      animate={{ y: [0, -15, 0], opacity: [0.05, 0.15, 0.05] }}
      transition={{ duration: 4 + delay, repeat: Infinity, delay }}
    >
      <svg width="280" height="80" viewBox="0 0 280 80">
        <path d={d} stroke="#00D4FF" strokeWidth="1.5" fill="none" />
        <path d={d + ' L 280 80 L 0 80 Z'} fill="url(#chartGrad)" opacity="0.3" />
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#00D4FF" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  )
}

export default function SplashScreen() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('loading') // loading → reveal → ready
  const [loadProgress, setLoadProgress] = useState(0)
  const [systemChecks, setSystemChecks] = useState([])

  const checks = [
    'Initializing AI Neural Networks...',
    'Loading Market Data Streams...',
    'Calibrating Risk Models...',
    'Connecting Multi-Agent System...',
    'System Ready.'
  ]

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      setLoadProgress(prev => Math.min(prev + 2, 100))
      if (i < checks.length && loadProgress >= i * 20) {
        setSystemChecks(prev => [...prev, checks[i]])
        i++
      }
    }, 40)
    const timer = setTimeout(() => {
      clearInterval(interval)
      setLoadProgress(100)
      setSystemChecks(checks)
      setPhase('reveal')
      setTimeout(() => setPhase('ready'), 1500)
    }, 2500)
    return () => { clearInterval(interval); clearTimeout(timer) }
  }, [])

  return (
    <div className="relative min-h-screen bg-dark-900 overflow-hidden flex flex-col items-center justify-center">
      {/* Background */}
      <ParticleField />
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Floating charts */}
      <FloatingChart x={50} y={100} delay={0} />
      <FloatingChart x={window.innerWidth - 340} y={80} delay={1.5} />
      <FloatingChart x={100} y={window.innerHeight - 140} delay={0.8} />
      <FloatingChart x={window.innerWidth - 360} y={window.innerHeight - 160} delay={2} />

      {/* Center glow */}
      <div className="absolute w-96 h-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)' }} />

      {/* Loading phase */}
      <AnimatePresence>
        {phase === 'loading' && (
          <motion.div
            className="relative z-10 flex flex-col items-center gap-8 w-full max-w-lg px-8"
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
          >
            <div className="cyber-loader scale-150" />
            <div className="w-full">
              <div className="flex justify-between mb-2 font-mono text-xs text-neon-blue">
                <span>SYSTEM BOOT</span>
                <span>{loadProgress}%</span>
              </div>
              <div className="h-1 bg-dark-600 w-full">
                <motion.div
                  className="h-full bg-gradient-to-r from-neon-blue to-neon-green"
                  style={{ boxShadow: '0 0 10px #00D4FF' }}
                  animate={{ width: `${loadProgress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </div>
            <div className="w-full space-y-1">
              {systemChecks.map((check, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-mono text-xs flex items-center gap-3"
                >
                  <span className="text-neon-green">✓</span>
                  <span className="text-slate-400">{check}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <AnimatePresence>
        {(phase === 'reveal' || phase === 'ready') && (
          <motion.div
            className="relative z-10 flex flex-col items-center gap-8 text-center px-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: 'spring' }}
          >
            {/* Logo */}
            <motion.div
              className="relative"
              animate={{ filter: ['drop-shadow(0 0 8px #00D4FF)', 'drop-shadow(0 0 20px #00D4FF)', 'drop-shadow(0 0 8px #00D4FF)'] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="w-24 h-24 border-2 border-neon-blue flex items-center justify-center relative"
                style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
                <div className="w-20 h-20 flex items-center justify-center"
                  style={{ background: 'rgba(0,212,255,0.1)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
                  <svg width="40" height="40" viewBox="0 0 40 40">
                    <polyline points="4,30 10,18 16,22 22,10 28,14 36,4" stroke="#00D4FF" strokeWidth="2.5" fill="none" />
                    <polyline points="4,36 10,28 16,30 22,20 28,24 36,12" stroke="#00FF88" strokeWidth="1.5" fill="none" strokeOpacity="0.6" />
                  </svg>
                </div>
              </div>
            </motion.div>

            {/* Title */}
            <div>
              <motion.p
                className="font-mono text-neon-blue text-sm tracking-[0.5em] mb-3 uppercase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Multi-Agent System
              </motion.p>
              <motion.h1
                className="font-display text-4xl md:text-6xl font-black text-white leading-none tracking-wider"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                <span className="text-glitch block" data-text="AI INVESTMENT">AI INVESTMENT</span>
                <span className="neon-text block mt-1">RISK ANALYZER</span>
              </motion.h1>
              <motion.p
                className="text-slate-400 font-body mt-4 text-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
              >
                Powered by 5 Specialized AI Agents
              </motion.p>
            </div>

            {/* Agent badges */}
            <motion.div
              className="flex flex-wrap justify-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
            >
              {[
                { label: 'Data Agent', color: 'border-neon-blue text-neon-blue' },
                { label: 'Analysis Agent', color: 'border-purple-400 text-purple-400' },
                { label: 'Risk Agent', color: 'border-red-400 text-red-400' },
                { label: 'Strategy Agent', color: 'border-yellow-400 text-yellow-400' },
                { label: 'Summary Agent', color: 'border-neon-green text-neon-green' },
              ].map((agent, i) => (
                <motion.span
                  key={agent.label}
                  className={`agent-badge ${agent.color} text-xs`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.2 + i * 0.1 }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {agent.label}
                </motion.span>
              ))}
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              className="flex gap-4 mt-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 }}
            >
              <button
                onClick={() => navigate('/auth')}
                className="btn-primary text-base px-10 py-4"
              >
                Launch System
              </button>
              <button
                onClick={() => navigate('/auth?mode=signup')}
                className="btn-success text-base px-10 py-4"
              >
                Get Started
              </button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              className="flex gap-8 text-center mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.8 }}
            >
              {[
                { val: '10+', label: 'Assets Tracked' },
                { val: '5', label: 'AI Agents' },
                { val: '99.9%', label: 'Uptime' },
                { val: 'Real-time', label: 'Analysis' },
              ].map(stat => (
                <div key={stat.label}>
                  <div className="font-display text-neon-blue text-lg font-bold">{stat.val}</div>
                  <div className="text-slate-500 text-xs font-mono uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
