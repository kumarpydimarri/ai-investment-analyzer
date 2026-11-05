// Sample dataset: 10 companies + cryptos
export const SAMPLE_ASSETS = [
  {
    symbol: 'AAPL', name: 'Apple Inc.', type: 'stock', sector: 'Technology',
    price: 182.52, change: 1.24, changePercent: 0.68, marketCap: '2.84T',
    volume: '54.2M', pe: 28.5, description: 'Leading consumer electronics & software company'
  },
  {
    symbol: 'GOOGL', name: 'Alphabet Inc.', type: 'stock', sector: 'Technology',
    price: 140.93, change: -0.87, changePercent: -0.61, marketCap: '1.78T',
    volume: '24.1M', pe: 24.2, description: 'Global leader in search, cloud, and AI'
  },
  {
    symbol: 'MSFT', name: 'Microsoft Corp.', type: 'stock', sector: 'Technology',
    price: 415.32, change: 3.21, changePercent: 0.78, marketCap: '3.09T',
    volume: '18.7M', pe: 35.1, description: 'Cloud computing, software, and AI powerhouse'
  },
  {
    symbol: 'TSLA', name: 'Tesla Inc.', type: 'stock', sector: 'Automotive/EV',
    price: 202.64, change: -4.12, changePercent: -1.99, marketCap: '645B',
    volume: '112.3M', pe: 50.2, description: 'Electric vehicles and clean energy pioneer'
  },
  {
    symbol: 'NVDA', name: 'NVIDIA Corp.', type: 'stock', sector: 'Semiconductors',
    price: 875.40, change: 22.18, changePercent: 2.60, marketCap: '2.16T',
    volume: '42.8M', pe: 65.8, description: 'GPU leader powering AI revolution'
  },
  {
    symbol: 'AMZN', name: 'Amazon.com Inc.', type: 'stock', sector: 'E-Commerce/Cloud',
    price: 178.25, change: 1.85, changePercent: 1.05, marketCap: '1.86T',
    volume: '35.4M', pe: 48.3, description: 'World\'s largest e-commerce and cloud platform'
  },
  {
    symbol: 'META', name: 'Meta Platforms', type: 'stock', sector: 'Social Media',
    price: 505.83, change: 8.42, changePercent: 1.69, marketCap: '1.29T',
    volume: '21.6M', pe: 29.7, description: 'Social media conglomerate with AR/VR ambitions'
  },
  {
    symbol: 'BTC', name: 'Bitcoin', type: 'crypto', sector: 'Cryptocurrency',
    price: 67843.20, change: 1243.50, changePercent: 1.87, marketCap: '1.34T',
    volume: '28.4B', pe: null, description: 'Original and largest cryptocurrency by market cap'
  },
  {
    symbol: 'ETH', name: 'Ethereum', type: 'crypto', sector: 'Cryptocurrency',
    price: 3521.60, change: -87.30, changePercent: -2.42, marketCap: '423B',
    volume: '15.2B', pe: null, description: 'Smart contract platform powering DeFi & NFTs'
  },
  {
    symbol: 'SOL', name: 'Solana', type: 'crypto', sector: 'Cryptocurrency',
    price: 172.84, change: 5.63, changePercent: 3.37, marketCap: '78.6B',
    volume: '3.8B', pe: null, description: 'High-performance blockchain for DeFi and Web3'
  }
]

// Generate historical price data
export const generateHistoricalData = (symbol, days = 365) => {
  const basePrice = SAMPLE_ASSETS.find(a => a.symbol === symbol)?.price || 100
  const volatility = symbol === 'BTC' ? 0.04 : symbol === 'ETH' ? 0.05 : symbol === 'SOL' ? 0.06 : 0.02
  
  const data = []
  let price = basePrice * 0.65
  const now = new Date()
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    const change = (Math.random() - 0.45) * volatility * price
    price = Math.max(price + change, price * 0.5)
    data.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(price.toFixed(2)),
      volume: Math.floor(Math.random() * 50000000) + 10000000
    })
  }
  // Ensure last price matches current
  if (data.length > 0) data[data.length - 1].price = basePrice
  return data
}

// Mock analysis responses
export const MOCK_ANALYSIS = {
  AAPL: {
    riskScore: 28,
    sentiment: 'Bullish',
    trend: 'Upward',
    shortTermPlan: {
      horizon: '1-3 months',
      action: 'BUY',
      targetPrice: 195,
      stopLoss: 175,
      confidence: 78
    },
    longTermPlan: {
      horizon: '1-3 years',
      action: 'STRONG BUY',
      targetPrice: 240,
      confidence: 85
    },
    pros: [
      'Strong brand loyalty and ecosystem lock-in',
      'Services segment growing at 15% YoY',
      'Consistent dividend growth history',
      'AI integration in products driving revenue'
    ],
    cons: [
      'High valuation vs peers (P/E 28.5)',
      'China market revenue risk (~20% of revenue)',
      'Slowing iPhone upgrade cycles',
      'Regulatory antitrust scrutiny'
    ],
    agentInsights: {
      data: 'Fetched 365 days of price data with strong volume confirmation',
      analysis: 'RSI at 58, MACD bullish crossover, above 200-day MA',
      risk: 'Low volatility (σ=1.8%), max drawdown 14% in last year',
      strategy: 'Dollar-cost averaging recommended over 3-month window',
      summary: 'Apple remains a strong hold/buy for both retail and institutional investors'
    }
  },
  BTC: {
    riskScore: 72,
    sentiment: 'Bullish',
    trend: 'Volatile Upward',
    shortTermPlan: {
      horizon: '1-3 months',
      action: 'HOLD/BUY DIP',
      targetPrice: 75000,
      stopLoss: 58000,
      confidence: 62
    },
    longTermPlan: {
      horizon: '2-5 years',
      action: 'BUY',
      targetPrice: 120000,
      confidence: 70
    },
    pros: [
      'Post-halving supply reduction bullish pressure',
      'ETF approvals driving institutional adoption',
      'Limited 21M supply, deflationary by design',
      'Global macro hedge against inflation'
    ],
    cons: [
      'Extreme volatility (60-80% drawdowns possible)',
      'Regulatory uncertainty in multiple jurisdictions',
      'Energy consumption ESG concerns',
      'Competition from other layer-1 protocols'
    ],
    agentInsights: {
      data: 'Aggregated data from CoinGecko, Binance & on-chain metrics',
      analysis: 'Strong on-chain accumulation, exchange reserves at 3-year low',
      risk: 'High volatility (σ=4.2%), requires position sizing discipline',
      strategy: 'Never exceed 5-10% of portfolio; use DCA over 6 months',
      summary: 'Bitcoin shows strong institutional momentum but requires high risk tolerance'
    }
  }
}

export const getDefaultAnalysis = (symbol, type) => ({
  riskScore: type === 'crypto' ? Math.floor(Math.random() * 30 + 55) : Math.floor(Math.random() * 30 + 20),
  sentiment: Math.random() > 0.4 ? 'Bullish' : 'Bearish',
  trend: 'Mixed',
  shortTermPlan: {
    horizon: '1-3 months',
    action: Math.random() > 0.5 ? 'BUY' : 'HOLD',
    targetPrice: null,
    confidence: Math.floor(Math.random() * 20 + 60)
  },
  longTermPlan: {
    horizon: '1-3 years',
    action: 'HOLD',
    confidence: Math.floor(Math.random() * 20 + 65)
  },
  pros: [
    'Strong market position in sector',
    'Growing revenue trajectory',
    'Experienced management team'
  ],
  cons: [
    'Market competition intensifying',
    'Macroeconomic headwinds',
    'Valuation concerns at current levels'
  ],
  agentInsights: {
    data: `Fetched historical data for ${symbol}`,
    analysis: 'Technical indicators show mixed signals',
    risk: 'Standard market risk with sector-specific factors',
    strategy: 'Diversification recommended',
    summary: `${symbol} presents a balanced risk/reward opportunity for informed investors`
  }
})
