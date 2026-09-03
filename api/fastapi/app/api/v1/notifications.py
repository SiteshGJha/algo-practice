from fastapi import APIRouter, status
from pydantic import BaseModel, EmailStr
from typing import Optional

from app.workers.tasks import send_email_task, send_push_notification_task

router = APIRouter(prefix="/notifications", tags=["Celery Notification Workers"])

class EmailNotificationRequest(BaseModel):
    recipient_email: EmailStr
    subject: str = "Daily Financial Market Digest"
    body_html: Optional[str] = "<h2>FinPortal Report</h2><p>Your market update is ready.</p>"

class PushNotificationRequest(BaseModel):
    title: str
    body: str
    push_token: Optional[str] = None

@router.post("/send-email", status_code=status.HTTP_202_ACCEPTED)
async def trigger_email_task(payload: EmailNotificationRequest):
    task = send_email_task.delay(
        payload.recipient_email,
        payload.subject,
        payload.body_html
    )
    return {
        "status": "QUEUED",
        "task_id": task.id,
        "message": f"Email task queued for {payload.recipient_email} in Celery Worker"
    }

@router.post("/send-push", status_code=status.HTTP_202_ACCEPTED)
async def trigger_push_task(payload: PushNotificationRequest):
    task = send_push_notification_task.delay(
        payload.title,
        payload.body,
        payload.push_token
    )
    return {
        "status": "QUEUED",
        "task_id": task.id,
        "message": f"Push notification '{payload.title}' queued in Celery Worker"
    }
