from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base

class Stock(Base):
    __tablename__ = "stocks"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    sector = Column(String, index=True, nullable=False)
    price = Column(Float, nullable=False)
    change_percent = Column(Float, nullable=False)
    market_cap = Column(String, nullable=False)
    volume = Column(String, nullable=False)
    metrics = Column(JSON, default={})
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
