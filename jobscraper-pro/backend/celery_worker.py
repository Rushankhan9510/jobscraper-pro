"""
celery_worker.py — Celery app with scheduled scraping + alert tasks
Run: celery -A celery_worker worker --beat -l info
"""
from celery import Celery
from celery.schedules import crontab
from app.config import settings

celery_app = Celery(
    "jobscraper",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.timezone = "Asia/Kolkata"
celery_app.conf.beat_schedule = {
    # Daily scrape at 8 AM IST
    "daily-scrape": {
        "task": "celery_worker.run_daily_scrape",
        "schedule": crontab(hour=8, minute=0),
    },
    # Send alerts daily at 9 AM IST
    "daily-alerts": {
        "task": "celery_worker.send_daily_alerts",
        "schedule": crontab(hour=9, minute=0),
    },
}

# Default keywords for the daily automated run
DEFAULT_KEYWORDS = [
    "devops", "python developer", "backend developer",
    "sre", "cloud engineer", "django", "fastapi",
]
DEFAULT_LOCATION = "Ahmedabad"


@celery_app.task(name="celery_worker.run_daily_scrape")
def run_daily_scrape():
    """Celery task: scrape jobs for default keywords every day."""
    print("[Celery] Starting daily scrape...")
    from app.services.scraper_service import run_scraper
    result = run_scraper(
        keywords=DEFAULT_KEYWORDS,
        location=DEFAULT_LOCATION,
        sources=["naukri", "linkedin"],
        pages=3,
    )
    print(f"[Celery] Daily scrape done: {result}")
    return result


@celery_app.task(name="celery_worker.send_daily_alerts")
def send_daily_alerts():
    """Celery task: process active alerts and send email notifications."""
    print("[Celery] Processing job alerts...")
    from app.database import SessionLocal
    from app.models.alert import Alert
    from app.models.user import User
    from app.models.job import Job
    from app.services.email_service import send_alert_email
    from datetime import datetime, timezone, timedelta
    from sqlalchemy import desc

    db = SessionLocal()
    try:
        alerts = db.query(Alert).filter(Alert.is_active == True).all()
        for alert in alerts:
            user = db.query(User).filter(User.id == alert.user_id).first()
            if not user:
                continue

            # Jobs scraped in last 24 hours matching this alert
            cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
            q = db.query(Job).filter(
                Job.scraped_at >= cutoff,
                Job.title.ilike(f"%{alert.keyword}%"),
            )
            if alert.location:
                q = q.filter(Job.location.ilike(f"%{alert.location}%"))

            matching_jobs = q.order_by(desc(Job.scraped_at)).limit(20).all()

            if matching_jobs:
                send_alert_email(user.email, alert.keyword, matching_jobs)
                alert.last_sent = datetime.now(timezone.utc)
                db.commit()

    finally:
        db.close()

    print("[Celery] Alert processing done.")
