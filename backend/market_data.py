"""Free market-data adapter for the Investment Risk Analyzer.

Uses yfinance for educational/personal projects. It provides historical OHLCV
and the latest available price without requiring an API key.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, List
import math
import yfinance as yf

# Friendly names / common aliases. Add more symbols here as needed.
SYMBOL_ALIASES = {
    "RELIANCE": "RELIANCE.NS", "TCS": "TCS.NS", "INFY": "INFY.NS",
    "HDFCBANK": "HDFCBANK.NS", "ICICIBANK": "ICICIBANK.NS", "SBIN": "SBIN.NS",
    "ITC": "ITC.NS", "BHARTIARTL": "BHARTIARTL.NS", "LT": "LT.NS",
    "AXISBANK": "AXISBANK.NS", "KOTAKBANK": "KOTAKBANK.NS", "MARUTI": "MARUTI.NS",
    "TATAMOTORS": "TATAMOTORS.NS", "WIPRO": "WIPRO.NS", "HCLTECH": "HCLTECH.NS",
    "ADANIENT": "ADANIENT.NS", "BAJFINANCE": "BAJFINANCE.NS",
    "BTC": "BTC-USD", "ETH": "ETH-USD", "SOL": "SOL-USD",
}

KNOWN_META = {
    "AAPL": ("Apple Inc.", "Technology", "stock"), "GOOGL": ("Alphabet Inc.", "Technology", "stock"),
    "MSFT": ("Microsoft Corp.", "Technology", "stock"), "TSLA": ("Tesla Inc.", "Automotive/EV", "stock"),
    "NVDA": ("NVIDIA Corp.", "Semiconductors", "stock"), "AMZN": ("Amazon.com Inc.", "E-Commerce/Cloud", "stock"),
    "META": ("Meta Platforms", "Social Media", "stock"),
    "RELIANCE": ("Reliance Industries", "Diversified", "stock"), "TCS": ("Tata Consultancy Services", "Information Technology", "stock"),
    "INFY": ("Infosys", "Information Technology", "stock"), "HDFCBANK": ("HDFC Bank", "Banking", "stock"),
    "ICICIBANK": ("ICICI Bank", "Banking", "stock"), "SBIN": ("State Bank of India", "Banking", "stock"),
    "ITC": ("ITC Limited", "FMCG", "stock"), "BHARTIARTL": ("Bharti Airtel", "Telecom", "stock"),
    "BTC": ("Bitcoin", "Cryptocurrency", "crypto"), "ETH": ("Ethereum", "Cryptocurrency", "crypto"),
    "SOL": ("Solana", "Cryptocurrency", "crypto"),
}


def resolve_symbol(symbol: str) -> str:
    raw = symbol.strip().upper()
    return SYMBOL_ALIASES.get(raw, raw)


def display_symbol(symbol: str) -> str:
    raw = symbol.strip().upper()
    for friendly, provider in SYMBOL_ALIASES.items():
        if provider == raw:
            return friendly
    return raw.replace("-USD", "")


def _safe_float(value: Any, default: float | None = None):
    try:
        value = float(value)
        return value if math.isfinite(value) else default
    except (TypeError, ValueError):
        return default


def fetch_market_data(symbol: str, days: int = 365) -> Dict[str, Any]:
    """Fetch actual OHLCV history and the latest available quote."""
    friendly = display_symbol(symbol)
    provider_symbol = resolve_symbol(symbol)
    ticker = yf.Ticker(provider_symbol)

    # 5y covers the UI's 1Y/ALL needs while keeping requests reasonable.
    period = "5y" if days > 365 else "2y"
    hist = ticker.history(period=period, interval="1d", auto_adjust=False, actions=False)
    if hist is None or hist.empty:
        raise ValueError(f"No market data found for '{symbol}' ({provider_symbol})")

    hist = hist.dropna(subset=["Close"])
    if days > 0:
        hist = hist.tail(max(days, 30))

    data: List[Dict[str, Any]] = []
    for idx, row in hist.iterrows():
        data.append({
            "date": idx.strftime("%Y-%m-%d"),
            "price": round(float(row["Close"]), 4),
            "open": round(float(row["Open"]), 4) if _safe_float(row["Open"]) is not None else None,
            "high": round(float(row["High"]), 4) if _safe_float(row["High"]) is not None else None,
            "low": round(float(row["Low"]), 4) if _safe_float(row["Low"]) is not None else None,
            "volume": int(row["Volume"]) if _safe_float(row["Volume"]) is not None else 0,
        })

    latest = data[-1]
    previous = data[-2] if len(data) > 1 else latest
    current_price = latest["price"]
    change = current_price - previous["price"]
    change_pct = (change / previous["price"] * 100) if previous["price"] else 0

    name, sector, asset_type = KNOWN_META.get(friendly, (friendly, "Market", "crypto" if "-USD" in provider_symbol else "stock"))

    # Try lightweight metadata; failures do not break price history.
    market_cap = None
    pe = None
    try:
        fi = ticker.fast_info
        market_cap = _safe_float(fi.get("market_cap"))
    except Exception:
        pass
    try:
        info = ticker.info
        name = info.get("longName") or info.get("shortName") or name
        sector = info.get("sector") or sector
        market_cap = _safe_float(info.get("marketCap"), market_cap)
        pe = _safe_float(info.get("trailingPE"))
    except Exception:
        pass

    return {
        "symbol": friendly,
        "provider_symbol": provider_symbol,
        "name": name,
        "type": asset_type,
        "sector": sector,
        "price": current_price,
        "change": round(change, 4),
        "change_pct": round(change_pct, 4),
        "market_cap": f"{market_cap/1e12:.2f}T" if market_cap and market_cap >= 1e12 else (f"{market_cap/1e9:.2f}B" if market_cap else "N/A"),
        "volume": f"{latest['volume']/1e6:.2f}M" if latest["volume"] >= 1_000_000 else f"{latest['volume']:,}",
        "pe": pe,
        "description": f"Live market data for {name}",
        "history": data,
        "data_points": len(data),
        "data_source": "Yahoo Finance via yfinance",
        "last_updated": datetime.now(timezone.utc).isoformat(),
    }


def search_market(query: str, limit: int = 8) -> List[Dict[str, Any]]:
    """Search Yahoo Finance symbols. Falls back to known aliases."""
    q = query.strip().upper()
    results: List[Dict[str, Any]] = []
    seen = set()

    if q in SYMBOL_ALIASES:
        candidates = [q]
    else:
        candidates = []
        try:
            search = yf.Search(query)
            for quote in (search.quotes or [])[:limit]:
                symbol = quote.get("symbol")
                if symbol:
                    candidates.append(display_symbol(symbol))
        except Exception:
            pass

    # Ensure known direct matches are included.
    for key in KNOWN_META:
        if q in key or q in KNOWN_META[key][0].upper():
            candidates.append(key)

    for candidate in candidates:
        if candidate in seen:
            continue
        seen.add(candidate)
        try:
            item = fetch_market_data(candidate, days=30)
            results.append({
                "symbol": item["symbol"], "name": item["name"], "type": item["type"],
                "sector": item["sector"], "current_price": item["price"],
                "change_percent": item["change_pct"], "market_cap": item["market_cap"],
                "description": item["description"],
            })
        except Exception:
            continue
        if len(results) >= limit:
            break
    return results
