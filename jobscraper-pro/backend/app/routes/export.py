"""
routes/export.py — Excel and CSV export endpoints
"""
from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List
from app.database import get_db
from app.models.job import Job
from app.models.saved_job import SavedJob
from app.models.user import User
from app.services.export_service import generate_excel, generate_csv
from app.utils.auth import get_current_user
from datetime import datetime

router = APIRouter(prefix="/export", tags=["Export"])


def _get_jobs(db, current_user, saved_only: bool, keyword: Optional[str]) -> List[Job]:
    if saved_only:
        q = (
            db.query(Job)
            .join(SavedJob, SavedJob.job_id == Job.id)
            .filter(SavedJob.user_id == current_user.id)
        )
    else:
        q = db.query(Job).filter(Job.is_active == True)

    if keyword:
        q = q.filter(Job.title.ilike(f"%{keyword}%"))

    return q.order_by(desc(Job.scraped_at)).limit(500).all()


@router.post("/excel")
def export_excel(
    saved_only: bool = Query(False),
    keyword: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs = _get_jobs(db, current_user, saved_only, keyword)
    filename = f"jobs_export_{datetime.now().strftime('%d-%b-%Y')}.xlsx"
    content = generate_excel(jobs)
    return Response(
        content=content,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/csv")
def export_csv(
    saved_only: bool = Query(False),
    keyword: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs = _get_jobs(db, current_user, saved_only, keyword)
    filename = f"jobs_export_{datetime.now().strftime('%d-%b-%Y')}.csv"
    content = generate_csv(jobs)
    return Response(
        content=content,
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
