import time
from app.workers.celery_app import celery

@celery.task(name="tasks.send_email_task")
def send_email_task(recipient_email: str, subject: str, body_html: str):
    """
    Celery background worker task to render and send HTML template emails.
    """
    print(f"[Celery Worker] Transmitting email to '{recipient_email}' - Subject: '{subject}'...")
    time.sleep(1.5)  # Simulate SMTP transmission
    print(f"[Celery Worker] Successfully delivered email to '{recipient_email}'!")
    return {"status": "DELIVERED", "recipient": recipient_email}

@celery.task(name="tasks.send_push_notification_task")
def send_push_notification_task(title: str, body: str, push_token: str = None):
    """
    Celery background worker task to dispatch push notifications to mobile clients.
    """
    print(f"[Celery Push Worker] Sending push notification: '{title}' - {body}...")
    time.sleep(1)  # Simulate Expo push gateway call
    print(f"[Celery Push Worker] Successfully dispatched push notification '{title}'!")
    return {"status": "SENT", "title": title}
