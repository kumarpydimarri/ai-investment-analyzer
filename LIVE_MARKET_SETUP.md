# Live / Historical Market Data Setup

This version replaces the random demo price generator with **real market history fetched by the FastAPI backend using yfinance**.

## What changed

- `backend/market_data.py` — new market-data adapter.
- `backend/agents.py` — DataAgent now uses real OHLCV history; risk metrics use those returns.
- `backend/routes/api.py` — `/history`, `/search`, `/assets`, `/analyze`, `/risk`, and `/multi-agent` use the real data pipeline.
- `frontend/src/pages/CompanyDetail.jsx` — loads history and analysis from FastAPI instead of `mockData.js`.
- `frontend/src/pages/SearchPage.jsx` — searches the backend market-data provider.
- `frontend/src/pages/AllCompanies.jsx` — displays backend prices instead of demo prices.
- `frontend/src/pages/Dashboard.jsx` and `Opportunities.jsx` — use current backend asset prices.

## Install backend dependency

From the `backend` folder:

```bash
python -m pip install -r requirements.txt
```

Or directly:

```bash
python -m pip install yfinance
```

No API key is required.

## Run backend

```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

## Run frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Test

Open:

```text
http://localhost:8000/docs
```

Try:

```text
GET /history/AAPL?days=365
GET /history/RELIANCE?days=365
GET /search?q=TCS
```

The frontend can then open:

```text
http://localhost:5173/asset/AAPL
http://localhost:5173/asset/RELIANCE
```

## Indian symbols

The backend maps common Indian symbols automatically:

- `RELIANCE` -> `RELIANCE.NS`
- `TCS` -> `TCS.NS`
- `INFY` -> `INFY.NS`
- `HDFCBANK` -> `HDFCBANK.NS`
- `ICICIBANK` -> `ICICIBANK.NS`
- `SBIN` -> `SBIN.NS`
- `ITC` -> `ITC.NS`

You can add more aliases in `backend/market_data.py`.

## Important

yfinance is intended for research/educational and personal use. It is not an exchange-licensed commercial market-data feed. The project should describe this as **latest available market data**, not guaranteed exchange-grade tick-by-tick data.
