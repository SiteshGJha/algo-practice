from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional

from app.database import get_db
from app.models.stock import Stock
from app.schemas.stock import StockResponse

router = APIRouter(prefix="/stocks", tags=["Financial Stocks"])

INITIAL_SEED_STOCKS = [
    {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology", "price": 185.40, "change_percent": 1.17, "market_cap": "$2.85T", "volume": "48.2M"},
    {"symbol": "NVDA", "name": "NVIDIA Corporation", "sector": "Semiconductors", "price": 721.33, "change_percent": 3.51, "market_cap": "$1.78T", "volume": "62.1M"},
    {"symbol": "MSFT", "name": "Microsoft Corp.", "sector": "Software", "price": 404.87, "change_percent": -0.30, "market_cap": "$3.01T", "volume": "22.4M"},
    {"symbol": "TSLA", "name": "Tesla Inc.", "sector": "Automotive", "price": 198.80, "change_percent": -2.12, "market_cap": "$631.5B", "volume": "88.3M"},
]

@router.get("", response_model=List[StockResponse])
async def list_stocks(
    search: Optional[str] = Query(None),
    sector: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Stock)
    if search:
        stmt = stmt.filter(Stock.name.ilike(f"%{search}%") | Stock.symbol.ilike(f"%{search}%"))
    if sector and sector != "ALL":
        stmt = stmt.filter(Stock.sector == sector)

    result = await db.execute(stmt)
    stocks = result.scalars().all()

    # Seed fallback if DB empty
    if not stocks and not search:
        for item in INITIAL_SEED_STOCKS:
            stk = Stock(**item)
            db.add(stk)
        await db.commit()
        result = await db.execute(select(Stock))
        stocks = result.scalars().all()

    return stocks

@router.get("/compare")
async def compare_stocks(
    symbols: str = Query(..., example="AAPL,NVDA"),
    db: AsyncSession = Depends(get_db)
):
    symbol_list = [s.strip().upper() for s in symbols.split(",")]
    stmt = select(Stock).filter(Stock.symbol.in_(symbol_list))
    result = await db.execute(stmt)
    stocks = result.scalars().all()
    
    return {
        "compared_symbols": symbol_list,
        "stocks": stocks,
        "count": len(stocks)
    }
