from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional

from app.database import get_db
from app.models.audit_log import AuditLog
from app.schemas.audit_log import AuditLogResponse, AuditLogCreate

router = APIRouter(prefix="/audit", tags=["Security Audit Logs"])

INITIAL_SEED_LOGS = [
    {"action": "USER_LOGIN", "user_email": "trader@fintech.com", "ip_address": "192.168.1.45", "status": "SUCCESS", "details": "FastAPI OAuth2 login"},
    {"action": "SDUI_SCHEMA_UPDATED", "user_email": "admin@fintech.com", "ip_address": "10.0.0.12", "status": "SUCCESS", "details": "Published SDUI v2.5.0 layout"},
    {"action": "CELERY_EMAIL_DISPATCHED", "user_email": "system@fintech.com", "ip_address": "127.0.0.1", "status": "SUCCESS", "details": "Dispatched email task to Celery worker"},
]

@router.get("", response_model=List[AuditLogResponse])
async def get_audit_logs(
    action: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(AuditLog).order_by(AuditLog.id.desc())
    if action and action != "ALL":
        stmt = stmt.filter(AuditLog.action == action)

    result = await db.execute(stmt)
    logs = result.scalars().all()

    if not logs:
        for entry in INITIAL_SEED_LOGS:
            lg = AuditLog(**entry)
            db.add(lg)
        await db.commit()
        result = await db.execute(select(AuditLog).order_by(AuditLog.id.desc()))
        logs = result.scalars().all()

    return logs

@router.post("", response_model=AuditLogResponse)
async def create_audit_log(log_in: AuditLogCreate, db: AsyncSession = Depends(get_db)):
    log = AuditLog(**log_in.dict())
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log
