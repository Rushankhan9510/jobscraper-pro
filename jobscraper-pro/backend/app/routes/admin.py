"""
routes/admin.py — Admin-only endpoints
"""
from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, date, timezone
from typing import List
from app.database import get_db
from app.models.job import Job
from app.models.user import User
from app.models.scraping_log import ScrapingLog
from app.models.scraper_source import ScraperSource
from app.schemas import AdminStats, ScrapingLogOut, SourceToggle, RunScraperRequest
from app.utils.auth import require_admin
from app.services.scraper_service import run_scraper

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=AdminStats)
def get_stats(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    total_jobs  = db.query(Job).count()
    total_users = db.query(User).filter(User.is_admin == False).count()
    today_start = datetime.combine(date.today(), datetime.min.time())
    jobs_today  = db.query(Job).filter(Job.scraped_at >= today_start).count()
    errors      = db.query(ScrapingLog).filter(ScrapingLog.status == "failed").count()
    sources     = [
        {"name": s.name, "label": s.label, "is_enabled": s.is_enabled}
        for s in db.query(ScraperSource).all()
    ]
    return AdminStats(
        total_jobs=total_jobs,
        total_users=total_users,
        jobs_today=jobs_today,
        scraping_errors=errors,
        sources=sources,
    )


@router.get("/logs", response_model=List[ScrapingLogOut])
def get_logs(
    limit: int = 50,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return db.query(ScrapingLog).order_by(desc(ScrapingLog.started_at)).limit(limit).all()


@router.post("/run-scraper")
def trigger_scraper(
    payload: RunScraperRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Trigger a scraper run in the background."""
    background_tasks.add_task(
        run_scraper,
        keywords=payload.keywords,
        location=payload.location,
        sources=payload.sources,
    )
    return {"message": f"Scraper started for {len(payload.keywords)} keyword(s)"}


@router.post("/source/toggle")
def toggle_source(
    payload: SourceToggle,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    source = db.query(ScraperSource).filter(ScraperSource.name == payload.name).first()
    if not source:
        source = ScraperSource(name=payload.name, label=payload.name.capitalize())
        db.add(source)
    source.is_enabled = payload.is_enabled
    db.commit()
    return {"name": source.name, "is_enabled": source.is_enabled}


@router.get("/users", response_model=List[dict])
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    users = db.query(User).order_by(desc(User.created_at)).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "is_active": u.is_active,
            "is_admin": u.is_admin,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.get("/jobs")
def list_all_jobs(
    page: int = 1,
    limit: int = 30,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    total = db.query(Job).count()
    jobs  = db.query(Job).order_by(desc(Job.scraped_at)).offset((page - 1) * limit).limit(limit).all()
    return {
        "total": total,
        "page": page,
        "jobs": [
            {
                "id": j.id, "title": j.title, "company": j.company,
                "platform": j.platform, "location": j.location,
                "scraped_at": j.scraped_at.isoformat() if j.scraped_at else None,
            }
            for j in jobs
        ],
    }
