"""
AI Investment Risk Analyzer — FastAPI Backend
=============================================
Endpoints:
  GET  /health
  GET  /assets
  GET  /search?q=AAPL
  POST /analyze        body: {"symbol": "AAPL"}
  GET  /history/{sym}  ?days=365
  POST /risk           body: RiskCalculationRequest
  GET  /recommend      ?user_id=...&limit=5
  POST /multi-agent    body: MultiAgentRequest

Run:
  uvicorn main:app --reload --port 8000
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from routes.api import router

load_dotenv()

# ── App setup ─────────────────────────────────────────────────────────────────
app = FastAPI(
    title="AI Investment Risk Analyzer",
    description="Multi-Agent AI system for investment risk analysis",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register routes ───────────────────────────────────────────────────────────
app.include_router(router, prefix="")


# ── Health check ─────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "AI Investment Risk Analyzer",
        "version": "1.0.0",
        "agents": ["DataAgent", "AnalysisAgent", "RiskAgent", "StrategyAgent", "SummaryAgent"],
        "assets_tracked": 10,
    }


# ── Root ─────────────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "message": "AI Investment Risk Analyzer API",
        "docs": "/docs",
        "health": "/health",
        "endpoints": [
            "GET  /assets",
            "GET  /search?q=AAPL",
            "POST /analyze",
            "GET  /history/{symbol}",
            "POST /risk",
            "GET  /recommend",
            "POST /multi-agent",
        ]
    }


# ── Global error handler ──────────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc), "type": type(exc).__name__}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
