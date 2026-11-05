import { useEffect, useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
)

const defaultLineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: 'rgba(6,13,20,0.95)',
      borderColor: 'rgba(0,212,255,0.3)',
      borderWidth: 1,
      titleColor: '#00D4FF',
      bodyColor: '#94a3b8',
      titleFont: { family: 'JetBrains Mono', size: 11 },
      bodyFont: { family: 'JetBrains Mono', size: 11 },
      padding: 12,
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(0,212,255,0.05)', drawBorder: false },
      ticks: { color: '#475569', font: { family: 'JetBrains Mono', size: 10 }, maxTicksLimit: 8 },
    },
    y: {
      grid: { color: 'rgba(0,212,255,0.05)', drawBorder: false },
      ticks: { color: '#475569', font: { family: 'JetBrains Mono', size: 10 },
        callback: (val) => val > 999 ? `$${(val/1000).toFixed(1)}k` : `$${val}` },
    },
  },
  interaction: { mode: 'nearest', axis: 'x', intersect: false },
  elements: { point: { radius: 0, hoverRadius: 4 } },
}

export function PriceChart({ data, height = 250, period = '1Y' }) {
  if (!data || data.length === 0) return (
    <div className="flex items-center justify-center h-40 text-slate-500 font-mono text-sm">
      No data available
    </div>
  )

  // Filter by period
  const now = new Date()
  const periodMap = { '1W': 7, '1M': 30, '3M': 90, '6M': 180, '1Y': 365, 'ALL': 9999 }
  const days = periodMap[period] || 365
  const filtered = data.slice(-days)

  const isPositive = filtered[filtered.length-1]?.price >= filtered[0]?.price
  const color = isPositive ? '#00FF88' : '#FF4444'

  const chartData = {
    labels: filtered.map(d => {
      const date = new Date(d.date)
      return period === '1W' ? date.toLocaleDateString(undefined,{weekday:'short'}) :
             period === '1M' || period === '3M' ? date.toLocaleDateString(undefined,{month:'short',day:'numeric'}) :
             date.toLocaleDateString(undefined,{month:'short',year:'2-digit'})
    }),
    datasets: [{
      data: filtered.map(d => d.price),
      borderColor: color,
      borderWidth: 2,
      backgroundColor: (ctx) => {
        const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height)
        gradient.addColorStop(0, color + '40')
        gradient.addColorStop(1, color + '00')
        return gradient
      },
      fill: true,
      tension: 0.3,
    }]
  }

  return (
    <div style={{ height }}>
      <Line data={chartData} options={defaultLineOptions} />
    </div>
  )
}

export function VolumeChart({ data, height = 120 }) {
  if (!data || data.length === 0) return null

  const chartData = {
    labels: data.slice(-30).map(d => new Date(d.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})),
    datasets: [{
      data: data.slice(-30).map(d => d.volume),
      backgroundColor: 'rgba(0,212,255,0.3)',
      borderColor: 'rgba(0,212,255,0.6)',
      borderWidth: 1,
    }]
  }

  const options = {
    ...defaultLineOptions,
    scales: {
      ...defaultLineOptions.scales,
      y: {
        ...defaultLineOptions.scales.y,
        ticks: {
          ...defaultLineOptions.scales.y.ticks,
          callback: (val) => val > 1e9 ? `${(val/1e9).toFixed(1)}B` : val > 1e6 ? `${(val/1e6).toFixed(1)}M` : val
        }
      }
    }
  }

  return (
    <div style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  )
}

export function MiniSparkline({ data, width = 100, height = 40, positive }) {
  if (!data || data.length < 2) return null
  const prices = data.slice(-20).map(d => d.price)
  const min = Math.min(...prices), max = Math.max(...prices)
  const range = max - min || 1
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * width
    const y = height - ((p - min) / range) * height
    return `${x},${y}`
  }).join(' ')
  const color = positive ? '#00FF88' : '#FF4444'
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={pts} stroke={color} strokeWidth="1.5" fill="none" />
    </svg>
  )
}
