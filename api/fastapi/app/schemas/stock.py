from pydantic import BaseModel
from typing import Dict, Any, Optional

class StockBase(BaseModel):
    symbol: str
    name: str
    sector: str
    price: float
    change_percent: float
    market_cap: str
    volume: str
    metrics: Optional[Dict[str, Any]] = {}

class StockCreate(StockBase):
    pass

class StockResponse(StockBase):
    id: int

    class Config:
        from_attributes = True
