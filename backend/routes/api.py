"""
API Route handlers for the AI Investment Risk Analyzer
"""
from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from models import RiskCalculationRequest, MultiAgentRequest
from agents import (
    ASSET_DATABASE,
    generate_historical_data,
    orchestrator,
    calculate_investment_risk,
)
from market_data import fetch_market_data, search_market, resolve_symbol, display_symbol

router = APIRouter()


# ── GET /assets — list all tracked assets ─────────────────────────────────────
@router.get("/assets")
async def get_all_assets():
    symbols = list(ASSET_DATABASE.keys())
    assets = []
    for symbol in symbols:
        try:
            data = fetch_market_data(symbol, days=30)
            assets.append({
                "symbol": data["symbol"], "name": data["name"], "type": data["type"],
                "sector": data["sector"], "price": data["price"], "change": data["change"],
                "change_percent": data["change_pct"], "market_cap": data["market_cap"],
                "volume": data["volume"], "pe": data.get("pe"), "description": data["description"],
                "data_source": data["data_source"], "last_updated": data["last_updated"],
            })
        except Exception:
            # Keep the asset visible if the provider is temporarily unavailable.
            old = ASSET_DATABASE[symbol]
            assets.append({
                "symbol": symbol, "name": old["name"], "type": old["type"], "sector": old["sector"],
                "price": old["price"], "change": old.get("change", 0), "change_percent": old.get("change_pct", 0),
                "market_cap": old.get("market_cap", "N/A"), "volume": old.get("volume", "N/A"),
                "pe": old.get("pe"), "description": old.get("description", ""),
                "data_source": "fallback metadata", "last_updated": None,
            })
    return {"assets": assets, "total": len(assets)}


# ── GET /search — search assets ──────────────────────────────────────────────
@router.get("/search")
async def search_assets(q: str = Query(..., min_length=1)):
    results = search_market(q, limit=8)
    return {"results": results, "query": q, "count": len(results)}


# ── POST /analyze — run full multi-agent analysis ────────────────────────────
@router.post("/analyze")
async def analyze_asset(payload: dict):
    symbol = payload.get("symbol", "").upper()
    if not symbol:
        raise HTTPException(status_code=400, detail="Symbol is required")

    # The DataAgent resolves the symbol against the real market-data provider.
    try:
        context = await orchestrator.run(symbol)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Unable to fetch market data for '{symbol}': {exc}")
    result = orchestrator.format_result(context)
    return result


# ── GET /history/{symbol} — get price history ────────────────────────────────
@router.get("/history/{symbol}")
async def get_history(symbol: str, days: int = Query(default=365, ge=30, le=1825)):
    try:
        market = fetch_market_data(symbol, days=days)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Unable to fetch history for '{symbol}': {exc}")

    return {
        "symbol": market["symbol"], "name": market["name"], "type": market["type"],
        "days": days, "data": market["history"], "current_price": market["price"],
        "change": market["change"], "change_percent": market["change_pct"],
        "data_points": market["data_points"], "data_source": market["data_source"],
        "last_updated": market["last_updated"], "market_cap": market["market_cap"],
        "volume": market["volume"], "pe": market.get("pe"), "sector": market["sector"],
    }


# ── POST /risk — calculate investment risk ───────────────────────────────────
@router.post("/risk")
async def calculate_risk(request: RiskCalculationRequest):
    sym = request.symbol.upper()
    try:
        result = await calculate_investment_risk(
            symbol=sym,
            amount=request.amount,
            period=request.period,
            tolerance=request.tolerance,
            orchestrator=orchestrator,
        )
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Unable to calculate risk for '{sym}': {exc}")
    return result


# ── GET /recommend — get AI recommendations ──────────────────────────────────
@router.get("/recommend")
async def get_recommendations(user_id: Optional[str] = None, limit: int = Query(default=5, le=10)):
    # Rank all assets by opportunity score
    OPPORTUNITY_SCORES = {
        "AAPL": 87, "MSFT": 90, "NVDA": 82, "AMZN": 79, "GOOGL": 81,
        "META": 76, "ETH": 71, "BTC": 68, "TSLA": 60, "SOL": 65,
    }

    recommendations = []
    for symbol, score in sorted(OPPORTUNITY_SCORES.items(), key=lambda x: x[1], reverse=True)[:limit]:
        asset = ASSET_DATABASE.get(symbol, {})
        from agents import BASE_RISK
        risk = BASE_RISK.get(symbol, 50)
        recommendations.append({
            "symbol": symbol,
            "name": asset.get("name"),
            "type": asset.get("type"),
            "opportunity_score": score,
            "risk_score": risk,
            "price": asset.get("price"),
            "change_percent": asset.get("change_pct"),
            "sector": asset.get("sector"),
        })

    return {
        "recommendations": recommendations,
        "user_id": user_id,
        "generated_at": __import__("datetime").datetime.utcnow().isoformat(),
    }


# ── POST /multi-agent — full multi-agent pipeline with optional risk calc ─────
@router.post("/multi-agent")
async def run_multi_agent(request: MultiAgentRequest):
    sym = request.symbol.upper()
    try:
        # Run full pipeline using real market history.
        context = await orchestrator.run(sym)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Unable to fetch market data for '{sym}': {exc}")
    analysis = orchestrator.format_result(context)

    # Optionally run risk calculation
    risk_result = None
    if request.amount and request.period and request.tolerance:
        risk_result = await calculate_investment_risk(
            symbol=sym,
            amount=request.amount,
            period=request.period,
            tolerance=request.tolerance,
            orchestrator=orchestrator,
        )

    return {
        "symbol": sym,
        "analysis": analysis,
        "risk_calculation": risk_result,
        "pipeline_log": context.get("log", []),
        "execution_time_ms": context.get("execution_time_ms", 0),
    }
