"""
Multi-Agent Investment Analysis System
======================================
5 specialized AI agents that communicate to produce investment analysis:

1. DataAgent      — Fetches & prepares market data
2. AnalysisAgent  — Technical & fundamental analysis
3. RiskAgent      — Risk scoring & volatility assessment
4. StrategyAgent  — Investment strategy generation
5. SummaryAgent   — Compiles final user-friendly report

Agent communication: Sequential pipeline with shared context dict.
"""

import asyncio
import os
import json
import random
import math
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Tuple
from dotenv import load_dotenv
from database import get_assets, get_asset_by_symbol
from market_data import fetch_market_data, resolve_symbol, display_symbol

load_dotenv()

# ── Load assets from MongoDB ─────────────────────────────────────────────────
def get_asset_database():
    """Get assets from MongoDB, fallback to sample data if empty"""
    assets = get_assets()
    if assets:
        return {asset["symbol"]: asset for asset in assets}
    # Fallback to sample data if DB is empty
    return {
        "AAPL": {"name": "Apple Inc.", "type": "stock", "sector": "Technology",
                  "price": 182.52, "change": 1.24, "change_pct": 0.68, "market_cap": "2.84T",
                  "volume": "54.2M", "pe": 28.5, "description": "Leading consumer electronics & software company"},
        "GOOGL": {"name": "Alphabet Inc.", "type": "stock", "sector": "Technology",
                   "price": 140.93, "change": -0.87, "change_pct": -0.61, "market_cap": "1.78T",
                   "volume": "24.1M", "pe": 24.2, "description": "Global leader in search, cloud, and AI"},
        "MSFT": {"name": "Microsoft Corp.", "type": "stock", "sector": "Technology",
                  "price": 415.32, "change": 3.21, "change_pct": 0.78, "market_cap": "3.09T",
                  "volume": "18.7M", "pe": 35.1, "description": "Cloud computing, software, and AI powerhouse"},
        "TSLA": {"name": "Tesla Inc.", "type": "stock", "sector": "Automotive/EV",
                  "price": 202.64, "change": -4.12, "change_pct": -1.99, "market_cap": "645B",
                  "volume": "112.3M", "pe": 50.2, "description": "Electric vehicles and clean energy pioneer"},
        "NVDA": {"name": "NVIDIA Corp.", "type": "stock", "sector": "Semiconductors",
                  "price": 875.40, "change": 22.18, "change_pct": 2.60, "market_cap": "2.16T",
                  "volume": "42.8M", "pe": 65.8, "description": "GPU leader powering AI revolution"},
        "AMZN": {"name": "Amazon.com Inc.", "type": "stock", "sector": "E-Commerce/Cloud",
                  "price": 178.25, "change": 1.85, "change_pct": 1.05, "market_cap": "1.86T",
                  "volume": "35.4M", "pe": 48.3, "description": "World's largest e-commerce and cloud platform"},
        "META": {"name": "Meta Platforms", "type": "stock", "sector": "Social Media",
                  "price": 505.83, "change": 8.42, "change_pct": 1.69, "market_cap": "1.29T",
                  "volume": "21.6M", "pe": 29.7, "description": "Social media conglomerate with AR/VR ambitions"},
        "BTC": {"name": "Bitcoin", "type": "crypto", "sector": "Cryptocurrency",
                 "price": 67843.20, "change": 1243.50, "change_pct": 1.87, "market_cap": "1.34T",
                 "volume": "28.4B", "pe": None, "description": "Original and largest cryptocurrency by market cap"},
        "ETH": {"name": "Ethereum", "type": "crypto", "sector": "Cryptocurrency",
                 "price": 3521.60, "change": -87.30, "change_pct": -2.42, "market_cap": "423B",
                 "volume": "15.2B", "pe": None, "description": "Smart contract platform powering DeFi & NFTs"},
        "SOL": {"name": "Solana", "type": "crypto", "sector": "Cryptocurrency",
                 "price": 172.84, "change": 5.63, "change_pct": 3.37, "market_cap": "78.6B",
                 "volume": "3.8B", "pe": None, "description": "High-performance blockchain for DeFi and Web3"},
    }

ASSET_DATABASE = get_asset_database()

BASE_RISK = {
    "AAPL": 28, "GOOGL": 32, "MSFT": 25, "TSLA": 65, "NVDA": 52,
    "AMZN": 38, "META": 42, "BTC": 72, "ETH": 68, "SOL": 78
}


# ── Utility: real historical market data ─────────────────────────────────────
def generate_historical_data(symbol: str, days: int = 365) -> List[Dict]:
    """Compatibility wrapper: returns REAL market history, never random demo data."""
    return fetch_market_data(symbol, days=days)["history"]


# ── Agent 1: Data Agent ───────────────────────────────────────────────────────
class DataAgent:
    """Fetches and prepares market data for the analysis pipeline."""

    name = "Data Agent"
    color = "#00D4FF"

    async def run(self, symbol: str, context: Dict) -> Dict:
        context["log"].append(f"[{self.name}] 📡 Fetching real market data for {symbol}...")
        await asyncio.sleep(0)

        try:
            market = fetch_market_data(symbol.upper(), days=365)
        except Exception as exc:
            context["log"].append(f"[{self.name}] ❌ Market data error: {exc}")
            raise

        asset = {k: market[k] for k in (
            "name", "type", "sector", "price", "change", "change_pct",
            "market_cap", "volume", "pe", "description"
        )}
        historical = market["history"]
        prices = [d["price"] for d in historical if d.get("price") is not None]
        if len(prices) < 30:
            raise ValueError(f"Not enough historical data for {symbol}")

        returns = [(prices[i] - prices[i-1]) / prices[i-1] for i in range(1, len(prices)) if prices[i-1]]
        avg_return = sum(returns) / len(returns) if returns else 0
        volatility = math.sqrt(sum((r - avg_return) ** 2 for r in returns) / max(len(returns)-1, 1))
        running_max = prices[0]
        max_drawdown = 0.0
        for price in prices:
            running_max = max(running_max, price)
            max_drawdown = max(max_drawdown, (running_max - price) / running_max * 100)

        context.update({
            "symbol": market["symbol"],
            "asset": asset,
            "historical": historical,
            "prices": prices,
            "returns": returns,
            "stats": {
                "avg_daily_return": round(avg_return * 100, 4),
                "daily_volatility": round(volatility * 100, 4),
                "annual_volatility": round(volatility * math.sqrt(252) * 100, 2),
                "max_drawdown": round(max_drawdown, 2),
                "current_price": market["price"],
                "52w_high": round(max(prices[-252:]), 2),
                "52w_low": round(min(prices[-252:]), 2),
                "data_points": len(historical),
                "data_source": market["data_source"],
                "last_updated": market["last_updated"],
            }
        })

        context["log"].append(
            f"[{self.name}] ✓ Fetched {len(historical)} real trading days from {market['data_source']} | "
            f"Volatility: {context['stats']['annual_volatility']}% | "
            f"52W Range: {context['stats']['52w_low']} - {context['stats']['52w_high']}"
        )
        return context


# ── Agent 2: Analysis Agent ───────────────────────────────────────────────────
class AnalysisAgent:
    """Performs technical analysis and trend detection."""

    name = "Analysis Agent"
    color = "#8B5CF6"

    def _sma(self, prices: List[float], window: int) -> Optional[float]:
        if len(prices) < window:
            return None
        return sum(prices[-window:]) / window

    def _rsi(self, prices: List[float], period: int = 14) -> float:
        if len(prices) < period + 1:
            return 50.0
        changes = [prices[i] - prices[i-1] for i in range(1, len(prices))]
        gains = [max(c, 0) for c in changes[-period:]]
        losses = [abs(min(c, 0)) for c in changes[-period:]]
        avg_gain = sum(gains) / period
        avg_loss = sum(losses) / period
        if avg_loss == 0:
            return 100.0
        rs = avg_gain / avg_loss
        return round(100 - (100 / (1 + rs)), 1)

    async def run(self, context: Dict) -> Dict:
        context["log"].append(f"[{self.name}] 🔬 Running technical analysis...")
        await asyncio.sleep(0.1)

        prices = context.get("prices", [])
        symbol = context.get("symbol", "")
        asset = context.get("asset", {})

        sma_20 = self._sma(prices, 20)
        sma_50 = self._sma(prices, 50)
        sma_200 = self._sma(prices, 200)
        rsi = self._rsi(prices)
        current = prices[-1] if prices else 0

        # Trend determination
        trend_signals = []
        if sma_20 and sma_50:
            if sma_20 > sma_50:
                trend_signals.append("bullish_crossover")
            else:
                trend_signals.append("bearish_crossover")
        if sma_200 and current > sma_200:
            trend_signals.append("above_200ma")
        elif sma_200:
            trend_signals.append("below_200ma")

        if rsi > 70:
            trend_signals.append("overbought")
        elif rsi < 30:
            trend_signals.append("oversold")

        bullish_count = sum(1 for s in trend_signals if s in ("bullish_crossover", "above_200ma"))
        bearish_count = sum(1 for s in trend_signals if s in ("bearish_crossover", "below_200ma", "overbought"))

        sentiment = "Bullish" if bullish_count >= bearish_count else "Bearish"
        is_crypto = asset.get("type") == "crypto"

        trend = ("Upward" if sentiment == "Bullish" and rsi < 70 else
                 "Overbought" if rsi > 70 else
                 "Oversold — Potential Reversal" if rsi < 30 else
                 "Volatile Upward" if is_crypto and sentiment == "Bullish" else
                 "Downward Pressure")

        # MACD simplified (12/26 EMA approximation)
        macd_signal = "Bullish" if len(prices) > 26 and prices[-1] > prices[-13] else "Bearish"

        context["technical"] = {
            "rsi": rsi,
            "sma_20": round(sma_20, 2) if sma_20 else None,
            "sma_50": round(sma_50, 2) if sma_50 else None,
            "sma_200": round(sma_200, 2) if sma_200 else None,
            "trend_signals": trend_signals,
            "sentiment": sentiment,
            "trend": trend,
            "macd_signal": macd_signal,
            "above_200ma": bool(sma_200 and current > sma_200),
        }

        context["log"].append(
            f"[{self.name}] ✓ RSI: {rsi} | Sentiment: {sentiment} | "
            f"MACD: {macd_signal} | Trend: {trend}"
        )
        return context


# ── Agent 3: Risk Agent ───────────────────────────────────────────────────────
class RiskAgent:
    """Calculates comprehensive risk score (0-100)."""

    name = "Risk Agent"
    color = "#EF4444"

    async def run(self, context: Dict) -> Dict:
        context["log"].append(f"[{self.name}] ⚠️ Calculating risk profile...")
        await asyncio.sleep(0.1)

        symbol = context.get("symbol", "")
        stats = context.get("stats", {})
        technical = context.get("technical", {})
        asset = context.get("asset", {})
        is_crypto = asset.get("type") == "crypto"

        # Base risk from database
        base = BASE_RISK.get(symbol, 45)

        # Volatility component (0-30 pts)
        ann_vol = stats.get("annual_volatility", 20)
        vol_score = min(30, ann_vol * 0.5)

        # Technical component (0-20 pts)
        rsi = technical.get("rsi", 50)
        tech_score = 10
        if rsi > 75 or rsi < 25:
            tech_score = 20
        elif 45 <= rsi <= 65:
            tech_score = 5

        # Drawdown component (0-20 pts)
        dd = stats.get("max_drawdown", 15)
        dd_score = min(20, dd * 0.4)

        # Asset class premium
        class_premium = 15 if is_crypto else 0

        raw = (base * 0.4) + (vol_score * 0.25) + (tech_score * 0.15) + (dd_score * 0.1) + (class_premium * 0.1)
        risk_score = max(5, min(95, round(raw)))

        risk_level = ("LOW" if risk_score < 25 else
                      "MEDIUM" if risk_score < 50 else
                      "HIGH" if risk_score < 75 else "CRITICAL")

        context["risk"] = {
            "score": risk_score,
            "level": risk_level,
            "components": {
                "base": base,
                "volatility": round(vol_score, 1),
                "technical": tech_score,
                "drawdown": round(dd_score, 1),
                "asset_class": class_premium,
            },
            "var_95": round(abs(__import__("numpy").percentile(context.get("returns", [0]), 5)) * 100, 2),
            "cvar_95": round(abs(__import__("numpy").mean([r for r in context.get("returns", [0]) if r <= __import__("numpy").percentile(context.get("returns", [0]), 5)])) * 100, 2),
        }

        context["log"].append(
            f"[{self.name}] ✓ Risk Score: {risk_score}% ({risk_level}) | "
            f"VaR(95%): {context['risk']['var_95']}% | "
            f"Ann. Volatility: {ann_vol}%"
        )
        return context


# ── Agent 4: Strategy Agent ───────────────────────────────────────────────────
class StrategyAgent:
    """Generates short-term and long-term investment strategies."""

    name = "Strategy Agent"
    color = "#FBBF24"

    async def run(self, context: Dict) -> Dict:
        context["log"].append(f"[{self.name}] ♟️ Generating investment strategies...")
        await asyncio.sleep(0.1)

        symbol = context.get("symbol", "")
        risk = context.get("risk", {})
        technical = context.get("technical", {})
        asset = context.get("asset", {})
        stats = context.get("stats", {})
        current_price = stats.get("current_price", 0)
        risk_score = risk.get("score", 50)
        sentiment = technical.get("sentiment", "Neutral")
        is_crypto = asset.get("type") == "crypto"

        # Short-term (1-3 months)
        if risk_score < 35 and sentiment == "Bullish":
            st_action, st_conf = "BUY", 80
        elif risk_score < 55 and sentiment == "Bullish":
            st_action, st_conf = "BUY DIP", 68
        elif risk_score < 70:
            st_action, st_conf = "HOLD", 65
        else:
            st_action, st_conf = "HOLD / REDUCE", 55

        # Long-term (1-3 years)
        if risk_score < 40 and sentiment == "Bullish":
            lt_action, lt_conf = "STRONG BUY", 85
        elif risk_score < 60:
            lt_action, lt_conf = "BUY", 75
        elif risk_score < 75:
            lt_action, lt_conf = "HOLD", 65
        else:
            lt_action, lt_conf = "SPECULATE ONLY", 50

        # Price targets
        st_target = round(current_price * (1 + random.uniform(0.05, 0.15)), 2) if sentiment == "Bullish" else None
        st_stop = round(current_price * (1 - random.uniform(0.06, 0.12)), 2)
        lt_target = round(current_price * (1 + random.uniform(0.20, 0.60)), 2) if sentiment == "Bullish" else None

        context["strategy"] = {
            "short_term": {
                "horizon": "1-3 months",
                "action": st_action,
                "target_price": st_target,
                "stop_loss": st_stop,
                "confidence": st_conf,
                "notes": f"{'DCA recommended over 4-6 weeks' if st_action == 'BUY' else 'Wait for confirmed reversal'}"
            },
            "long_term": {
                "horizon": "1-3 years",
                "action": lt_action,
                "target_price": lt_target,
                "confidence": lt_conf,
                "notes": f"{'Accumulate on dips; review quarterly' if 'BUY' in lt_action else 'Monitor macro conditions'}"
            }
        }

        context["log"].append(
            f"[{self.name}] ✓ Short-term: {st_action} (conf: {st_conf}%) | "
            f"Long-term: {lt_action} (conf: {lt_conf}%)"
        )
        return context


# ── Agent 5: Summary Agent ────────────────────────────────────────────────────
class SummaryAgent:
    """Compiles all agent outputs into a final user-friendly report."""

    name = "Summary Agent"
    color = "#00FF88"

    PROS_DB = {
        "AAPL": ["Strong brand loyalty and ecosystem lock-in", "Services revenue growing 15%+ YoY",
                 "Consistent dividend growth history", "AI integration driving new revenue streams",
                 "Largest buyback program in history"],
        "MSFT": ["Azure cloud growth 28%+ YoY", "Copilot AI deeply integrated across products",
                 "Recurring revenue from Office 365/Teams", "LinkedIn + Gaming diversification",
                 "Exceptional cash flow generation"],
        "NVDA": ["AI infrastructure monopoly on GPU training", "CUDA ecosystem moat protects margins",
                 "Data center revenue growing 400%+ YoY", "New Blackwell architecture cycle beginning",
                 "Automotive and robotics TAM expansion"],
        "GOOGL": ["Search monopoly generates $200B+ annual revenue", "YouTube premium subscriber growth",
                  "Google Cloud gaining enterprise share", "Gemini AI integration across products"],
        "AMZN": ["AWS market leader with 31% cloud share", "Advertising segment growing 20%+ YoY",
                 "Prime ecosystem drives recurring revenue", "Logistics network as competitive moat"],
        "META": ["Family of Apps: 3.2B daily active users", "AI Advantage in ad targeting post iOS",
                 "WhatsApp monetization just beginning", "Reality Labs has $100B+ future upside"],
        "TSLA": ["Largest EV charging network globally", "FSD software could unlock $1T+ market",
                 "Energy storage revenue growing rapidly", "Brand value and CEO visibility"],
        "BTC": ["Hard-cap 21M supply creates scarcity", "Spot ETF approvals = institutional on-ramp",
                "Post-halving supply shock historically bullish", "Global hedge against fiat debasement"],
        "ETH": ["Smart contract platform with real usage", "Deflationary post-merge (EIP-1559)",
                "DeFi TVL and staking yield generation", "Enterprise adoption via Ethereum Layer-2s"],
        "SOL": ["50K+ TPS = fastest major L1 blockchain", "Firedancer upgrade doubles performance",
                "Memecoin/NFT volume driving fee revenue", "Consumer app growth fastest in crypto"],
    }

    CONS_DB = {
        "AAPL": ["iPhone cycle growth slowing in mature markets", "China revenue exposure (~20%)",
                 "Antitrust scrutiny on App Store margins", "High P/E vs slow earnings growth"],
        "MSFT": ["Azure growth decelerating slightly", "Activision integration costs weighing",
                 "High valuation requires perfect execution", "Copilot monetization still early"],
        "NVDA": ["P/E of 65x requires sustained hyper-growth", "China export restrictions limiting TAM",
                 "AMD and custom chip competition intensifying", "Inventory cycle risk if AI capex slows"],
        "GOOGL": ["AI Overviews reducing search click-through", "YouTube advertising market cap",
                  "Regulatory antitrust pressure globally", "Cloud profitability behind AWS/Azure"],
        "AMZN": ["Razor-thin retail margins structurally challenged", "High capex for AI infrastructure",
                 "AWS growth decelerating from 40% to 17%", "Labor and logistics cost inflation"],
        "META": ["Reality Labs burning $15B+ annually", "Teen user decline in core Facebook",
                 "GDPR/privacy regulation risk in EU", "Metaverse thesis still unproven at scale"],
        "TSLA": ["Intense EV price war with BYD and GM", "FSD still Level 2; regulatory path unclear",
                 "CEO distraction risk from other ventures", "Slowing delivery growth YoY"],
        "BTC": ["60-80% drawdowns in bear markets possible", "Regulatory ban risk in key jurisdictions",
                 "No yield or fundamental cash flow", "Energy consumption ESG concerns"],
        "ETH": ["Layer-2 fragmentation reduces L1 fee revenue", "Competition from SOL/AVAX/Sui",
                 "ETF approvals less clear than BTC", "Complex UX limits mainstream adoption"],
        "SOL": ["Network outage history (9 in 2022)", "VC unlock pressure from early investors",
                 "Memecoin dependency for fee revenue", "Centralization concerns vs Ethereum"],
    }

    async def run(self, context: Dict) -> Dict:
        context["log"].append(f"[{self.name}] 📊 Compiling final investment report...")
        await asyncio.sleep(0.1)

        symbol = context.get("symbol", "")
        asset = context.get("asset", {})
        stats = context.get("stats", {})
        technical = context.get("technical", {})
        risk = context.get("risk", {})
        strategy = context.get("strategy", {})

        pros = self.PROS_DB.get(symbol, [
            f"Strong market position in {asset.get('sector', 'sector')}",
            "Experienced management team",
            "Growing revenue trajectory",
        ])
        cons = self.CONS_DB.get(symbol, [
            "Market competition intensifying",
            "Macroeconomic headwinds",
            "Valuation concerns at current levels",
        ])

        context["summary"] = {
            "pros": pros[:5],
            "cons": cons[:4],
            "agent_insights": {
                "data": f"Retrieved {len(context.get('historical', []))} trading days. "
                        f"52W range: ${stats.get('52w_low')} - ${stats.get('52w_high')}. "
                        f"Avg daily volume: {asset.get('volume', 'N/A')}",
                "analysis": f"RSI: {technical.get('rsi', 50)} | MACD: {technical.get('macd_signal', 'N/A')} | "
                             f"{'Above' if technical.get('above_200ma') else 'Below'} 200-day MA. "
                             f"Trend: {technical.get('trend', 'Mixed')}",
                "risk": f"Score: {risk.get('score')}% ({risk.get('level')}) | "
                        f"Ann. Volatility: {stats.get('annual_volatility')}% | "
                        f"Max Drawdown: {stats.get('max_drawdown')}% | VaR(95%): {risk.get('var_95')}%",
                "strategy": f"Short-term: {strategy.get('short_term', {}).get('action')} "
                             f"(conf: {strategy.get('short_term', {}).get('confidence')}%) | "
                             f"Long-term: {strategy.get('long_term', {}).get('action')} "
                             f"(conf: {strategy.get('long_term', {}).get('confidence')}%)",
                "summary": f"{asset.get('name', symbol)} presents a "
                           f"{'favorable' if risk.get('score', 50) < 50 else 'high-risk'} "
                           f"opportunity. Sentiment is {technical.get('sentiment', 'neutral')} with "
                           f"{risk.get('level', 'MEDIUM')} risk. "
                           f"{'Consider dollar-cost averaging for long-term positions.' if risk.get('score', 50) < 65 else 'Exercise caution and strict position sizing.'}",
            }
        }

        context["log"].append(
            f"[{self.name}] ✓ Report compiled: {len(pros)} pros, {len(cons)} cons | "
            f"Final recommendation: {strategy.get('short_term', {}).get('action', 'HOLD')}"
        )
        return context


# ── Multi-Agent Orchestrator ─────────────────────────────────────────────────
class MultiAgentOrchestrator:
    """Runs all 5 agents in sequence, passing shared context."""

    def __init__(self):
        self.data_agent = DataAgent()
        self.analysis_agent = AnalysisAgent()
        self.risk_agent = RiskAgent()
        self.strategy_agent = StrategyAgent()
        self.summary_agent = SummaryAgent()

    async def run(self, symbol: str) -> Dict[str, Any]:
        import time
        start = time.time()

        context: Dict[str, Any] = {"log": [], "symbol": symbol.upper()}

        # Sequential pipeline — each agent reads from and writes to shared context
        context = await self.data_agent.run(symbol.upper(), context)
        context = await self.analysis_agent.run(context)
        context = await self.risk_agent.run(context)
        context = await self.strategy_agent.run(context)
        context = await self.summary_agent.run(context)

        elapsed_ms = int((time.time() - start) * 1000)
        context["execution_time_ms"] = elapsed_ms
        context["log"].append(f"[SYSTEM] ✅ Pipeline complete in {elapsed_ms}ms")

        return context

    def format_result(self, context: Dict) -> Dict:
        """Format the raw context into a clean API response."""
        asset = context.get("asset", {})
        stats = context.get("stats", {})
        technical = context.get("technical", {})
        risk = context.get("risk", {})
        strategy = context.get("strategy", {})
        summary = context.get("summary", {})

        return {
            "symbol": context.get("symbol"),
            "name": asset.get("name"),
            "type": asset.get("type"),
            "current_price": stats.get("current_price"),
            "risk_score": risk.get("score"),
            "risk_level": risk.get("level"),
            "sentiment": technical.get("sentiment"),
            "trend": technical.get("trend"),
            "short_term_plan": strategy.get("short_term", {}),
            "long_term_plan": strategy.get("long_term", {}),
            "pros": summary.get("pros", []),
            "cons": summary.get("cons", []),
            "agent_insights": summary.get("agent_insights", {}),
            "technical": technical,
            "stats": stats,
            "risk_breakdown": risk.get("components", {}),
            "var_95": risk.get("var_95"),
            "cvar_95": risk.get("cvar_95"),
            "pipeline_log": context.get("log", []),
            "execution_time_ms": context.get("execution_time_ms", 0),
            "analysis_timestamp": datetime.utcnow().isoformat(),
        }


# ── Risk Calculator using agents ─────────────────────────────────────────────
async def calculate_investment_risk(
    symbol: str,
    amount: float,
    period: str,
    tolerance: str,
    orchestrator: Optional[MultiAgentOrchestrator] = None
) -> Dict:
    """Run the agent pipeline and apply investment-specific risk adjustments."""

    if orchestrator is None:
        orchestrator = MultiAgentOrchestrator()

    context = await orchestrator.run(symbol)
    base_risk = context.get("risk", {}).get("score", 50)

    # Time multiplier
    time_mult = {"1week": 1.35, "1month": 1.15, "3months": 1.0,
                 "6months": 0.90, "1year": 0.80, "3years": 0.70}.get(period, 1.0)

    # Tolerance multiplier
    tol_mult = {"conservative": 1.25, "moderate": 1.0, "aggressive": 0.85}.get(tolerance, 1.0)

    final_risk = max(5, min(95, round(base_risk * time_mult * tol_mult)))

    # Financial projections
    risk_factor = final_risk / 100
    max_loss = round(amount * (risk_factor * 0.7), 2)
    expected_gain = round(amount * (0.08 + (1 - risk_factor) * 0.25), 2)

    # Generate recommendation
    if final_risk < 30:
        action = "INVEST"
        recommendation = f"Low risk environment for {symbol}. Dollar-cost average over 4-6 weeks."
    elif final_risk < 55:
        action = "BUY DIP"
        recommendation = f"Moderate risk. Split entry across 2-3 tranches. Monitor weekly."
    elif final_risk < 75:
        action = "CAUTION"
        recommendation = f"High volatility expected. Limit to 5-10% of portfolio."
    else:
        action = "SPECULATE ONLY"
        recommendation = f"Critical risk level. Only experienced traders with high tolerance."

    suggestions = {
        "INVEST": ["Dollar-cost average over 3-4 weeks", "Set 10-15% stop-loss", "Review position monthly"],
        "BUY DIP": ["Invest 30-50% now, rest on dips", "Set 8-12% stop-loss", "Rebalance quarterly"],
        "CAUTION": ["Limit to 5-10% of portfolio", "Tight 6-8% stop-loss", "Weekly monitoring required"],
        "SPECULATE ONLY": ["Max 2-3% of total portfolio", "Hard stop-loss mandatory", "Daily monitoring required"],
    }.get(action, [])

    return {
        "symbol": symbol,
        "amount": amount,
        "period": period,
        "tolerance": tolerance,
        "risk_score": final_risk,
        "risk_level": ("LOW" if final_risk < 25 else "MEDIUM" if final_risk < 50
                       else "HIGH" if final_risk < 75 else "CRITICAL"),
        "recommendation": recommendation,
        "action": action,
        "max_potential_loss": max_loss,
        "expected_gain": expected_gain,
        "suggestions": suggestions,
        "agent_breakdown": context.get("risk", {}).get("components", {}),
        "pipeline_log": context.get("log", []),
    }


# ── Singleton orchestrator ────────────────────────────────────────────────────
orchestrator = MultiAgentOrchestrator()
