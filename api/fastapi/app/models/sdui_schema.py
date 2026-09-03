from sqlalchemy import Column, Integer, String, Boolean, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base

class SduiSchema(Base):
    __tablename__ = "sdui_schemas"

    id = Column(Integer, primary_key=True, index=True)
    page_id = Column(String, index=True, nullable=False)
    version = Column(String, nullable=False)
    title = Column(String, nullable=False)
    schema_payload = Column(JSON, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
