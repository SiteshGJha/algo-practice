from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from app.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    action = Column(String, index=True, nullable=False)
    user_email = Column(String, index=True, nullable=False)
    ip_address = Column(String, nullable=False)
    status = Column(String, nullable=False)
    details = Column(Text, nullable=True)
