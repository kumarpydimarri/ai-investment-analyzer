from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class AssetType(str, Enum):
    stock = "stock"
    crypto = "crypto"


class RiskLevel(str, Enum):
    low = "LOW"
    medium = "MEDIUM"
    high = "HIGH"
    critical = "CRITICAL"


class InvestmentPlan(BaseModel):
    horizon: str
    action: str
    target_price: Optional[float] = None
    stop_loss: Optional[float] = None
    confidence: int


class AgentInsights(BaseModel):
    data: str
    analysis: str
    risk: str
    strategy: str
    summary: str


class AnalysisResult(BaseModel):
    symbol: str
    name: str
    type: AssetType
    current_price: float
    risk_score: int = Field(ge=0, le=100)
    risk_level: RiskLevel
    sentiment: str
    trend: str
    short_term_plan: InvestmentPlan
    long_term_plan: InvestmentPlan
    pros: List[str]
    cons: List[str]
    agent_insights: AgentInsights
    analysis_timestamp: datetime = Field(default_factory=datetime.utcnow)


class HistoricalDataPoint(BaseModel):
    date: str
    price: float
    volume: int
    open: Optional[float] = None
    high: Optional[float] = None
    low: Optional[float] = None


class SearchResult(BaseModel):
    symbol: str
    name: str
    type: AssetType
    sector: str
    current_price: float
    change_percent: float
    market_cap: str
    description: str


class RiskCalculationRequest(BaseModel):
    symbol: str
    amount: float = Field(gt=0)
    period: str  # "1week" | "1month" | "3months" | "6months" | "1year" | "3years"
    tolerance: str  # "conservative" | "moderate" | "aggressive"
    user_id: Optional[str] = None


class RiskCalculationResult(BaseModel):
    symbol: str
    amount: float
    period: str
    tolerance: str
    risk_score: int
    risk_level: RiskLevel
    recommendation: str
    action: str
    max_potential_loss: float
    expected_gain: float
    suggestions: List[str]
    agent_breakdown: Dict[str, Any]


class MultiAgentRequest(BaseModel):
    symbol: str
    amount: Optional[float] = None
    period: Optional[str] = None
    tolerance: Optional[str] = None
    user_id: Optional[str] = None


class MultiAgentResult(BaseModel):
    symbol: str
    analysis: AnalysisResult
    risk_calculation: Optional[RiskCalculationResult] = None
    pipeline_log: List[str]
    execution_time_ms: int
