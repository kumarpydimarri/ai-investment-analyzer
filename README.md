# 🤖 Multi-Agent AI Investment Risk Analyzer

A full-stack production-ready web application for AI-powered investment risk analysis, built as a Final Year Project.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 5 AI Agents | DataAgent, AnalysisAgent, RiskAgent, StrategyAgent, SummaryAgent |
| 📊 Price Charts | Interactive Chart.js graphs with period selectors |
| 🎯 Risk Gauge | Visual risk meter (0-100%) per asset |
| 💡 Recommendations | AI-ranked opportunity scores |
| 🔐 Auth | Supabase email/password + demo mode |
| 📱 Responsive | Mobile-first dark futuristic UI |
| ⚡ Real-time DB | Supabase stores search history & investments |

---

## 🏗️ Tech Stack

**Frontend:** React 18 · Vite · Tailwind CSS · Framer Motion · Chart.js  
**Backend:** Python 3.11 · FastAPI · Uvicorn  
**Database:** Supabase (PostgreSQL + Real-time)  
**AI:** Multi-agent pipeline (Claude/OpenAI ready)  

---

## 📁 Project Structure

```
ai-investment-analyzer/
├── frontend/                  # React + Vite app
│   ├── src/
│   │   ├── pages/             # Route pages
│   │   │   ├── SplashScreen.jsx
│   │   │   ├── AuthPage.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── SearchPage.jsx
│   │   │   ├── CompanyDetail.jsx
│   │   │   ├── RiskCalculator.jsx
│   │   │   ├── AllCompanies.jsx
│   │   │   ├── TradeHistory.jsx
│   │   │   └── Opportunities.jsx
│   │   ├── components/
│   │   │   ├── ui/            # Navbar, RiskMeter
│   │   │   ├── charts/        # PriceChart, Sparklines
│   │   │   └── agents/        # AgentPipeline (live log)
│   │   ├── services/
│   │   │   ├── api.js         # Backend API calls
│   │   │   ├── supabase.js    # Supabase client
│   │   │   └── mockData.js    # 10 sample assets
│   │   └── hooks/
│   │       └── useAuth.jsx    # Auth context
│   └── package.json
│
├── backend/                   # FastAPI backend
│   ├── main.py                # App entry + CORS
│   ├── agents.py              # 5 AI agents system
│   ├── models.py              # Pydantic models
│   ├── routes/
│   │   └── api.py             # All API endpoints
│   ├── requirements.txt
│   └── .env.example
│
└── supabase_schema.sql        # DB setup script
```

---

## 🚀 Quick Start

### Option A: Demo Mode (No setup required)

1. Open the app and click **"🚀 Demo Mode"** on the login page
2. All features work with mock data — no API keys needed!

---

### Option B: Full Setup

#### 1. Clone & Install Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm run dev
```

Frontend runs at: **http://localhost:5173**

#### 2. Setup Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
uvicorn main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**  
API docs at: **http://localhost:8000/docs**

#### 3. Setup Supabase

1. Go to [supabase.com](https://supabase.com) → Create new project
2. Open **SQL Editor** and paste the contents of `supabase_schema.sql`
3. Click **Run** to create all tables
4. Go to **Project Settings → API** and copy:
   - `Project URL` → `VITE_SUPABASE_URL` and `SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_KEY`
5. Go to **Authentication → Email Templates** and enable email confirmation (or disable for dev)

#### 4. Add AI API Key (Optional but recommended)

To enable real AI analysis (vs rule-based):

```bash
# In backend/.env, set ONE of:
ANTHROPIC_API_KEY=sk-ant-...      # Recommended
# OPENAI_API_KEY=sk-...           # Alternative
AI_PROVIDER=anthropic
```

---

## 🤖 Multi-Agent System

The 5 agents run sequentially in a pipeline, sharing a context object:

```
User Request
    ↓
┌─────────────────────────────────────────────────────┐
│  1. DataAgent     → Fetches price data & stats      │
│  2. AnalysisAgent → RSI, MACD, SMA, trend signals   │
│  3. RiskAgent     → Volatility, drawdown, risk score│
│  4. StrategyAgent → Buy/Hold/Sell plans + targets   │
│  5. SummaryAgent  → Pros/cons, final insights       │
└─────────────────────────────────────────────────────┘
    ↓
Final Analysis Report
```

Each agent:
- **Reads** from shared `context` dict
- **Writes** its results back to `context`
- **Logs** its activity (visible in the UI's terminal)

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/assets` | List all 10 tracked assets |
| GET | `/search?q=AAPL` | Search assets |
| POST | `/analyze` | Full 5-agent analysis |
| GET | `/history/{symbol}?days=365` | Price history |
| POST | `/risk` | Risk calculation |
| GET | `/recommend?limit=5` | AI recommendations |
| POST | `/multi-agent` | Combined analysis + risk |

---

## 🎨 UI Pages

| Page | Route | Description |
|---|---|---|
| Splash Screen | `/` | Animated landing with particle effects |
| Auth | `/auth` | Login/Signup + Demo mode |
| Dashboard | `/dashboard` | Overview + agent status + quick actions |
| Search | `/search` | Search any stock or crypto |
| Asset Detail | `/asset/:symbol` | Charts, analysis, strategy, agents |
| Risk Calculator | `/risk-calculator` | Input params → AI risk score |
| All Companies | `/companies` | Filterable/sortable asset table |
| History | `/history` | Past analyses and searches |
| Opportunities | `/opportunities` | AI-ranked top picks |

---

## 📦 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy /dist folder to Vercel
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel env vars
# Set VITE_API_URL to your backend URL
```

### Backend → Railway / Render
```bash
# Railway: connect GitHub repo, set /backend as root
# Add env vars: ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY
# Start command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## 🛡️ Disclaimer

This application is for **educational purposes only**. AI-generated analysis does not constitute financial advice. Always conduct your own research before making investment decisions. Past performance does not guarantee future results.

---

## 📝 License

MIT — Final Year Project · 2025
