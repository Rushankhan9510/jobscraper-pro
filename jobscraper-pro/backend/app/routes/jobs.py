"""
routes/jobs.py — Job listing, detail, save/unsave endpoints
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_, func, desc
from typing import Optional, List
from app.database import get_db
from app.models.job import Job
from app.models.saved_job import SavedJob
from app.models.user import User
from app.schemas import JobOut, JobListResponse
from app.utils.auth import get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs"])


def _enrich(job: Job, user_id: int, db: Session) -> JobOut:
    """Attach is_saved flag to a job."""
    saved = db.query(SavedJob).filter(
        SavedJob.job_id == job.id, SavedJob.user_id == user_id
    ).first()
    out = JobOut.model_validate(job)
    out.is_saved = saved is not None
    return out


@router.get("", response_model=JobListResponse)
def list_jobs(
    keyword:    Optional[str]  = Query(None),
    location:   Optional[str]  = Query(None),
    experience: Optional[str]  = Query(None),
    platform:   Optional[str]  = Query(None),
    job_type:   Optional[str]  = Query(None),
    salary_min: Optional[str]  = Query(None),
    page:       int            = Query(1, ge=1),
    limit:      int            = Query(20, ge=1, le=100),
    db:         Session        = Depends(get_db),
    current_user: User         = Depends(get_current_user),
):
    q = db.query(Job).filter(Job.is_active == True)

    if keyword:
        pattern = f"%{keyword}%"
        q = q.filter(or_(
            Job.title.ilike(pattern),
            Job.company.ilike(pattern),
            Job.skills.ilike(pattern),
            Job.keyword.ilike(pattern),
        ))
    if location:
        q = q.filter(Job.location.ilike(f"%{location}%"))
    if platform:
        q = q.filter(Job.platform.ilike(platform))
    if job_type:
        q = q.filter(Job.job_type.ilike(f"%{job_type}%"))
    if experience:
        q = q.filter(Job.experience.ilike(f"%{experience}%"))

    total = q.count()
    pages = max(1, (total + limit - 1) // limit)
    jobs  = q.order_by(desc(Job.scraped_at)).offset((page - 1) * limit).limit(limit).all()

    return JobListResponse(
        jobs=[_enrich(j, current_user.id, db) for j in jobs],
        total=total,
        page=page,
        pages=pages,
    )


@router.get("/saved", response_model=List[JobOut])
def get_saved_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    saved = (
        db.query(Job)
        .join(SavedJob, SavedJob.job_id == Job.id)
        .filter(SavedJob.user_id == current_user.id)
        .order_by(desc(SavedJob.saved_at))
        .all()
    )
    return [_enrich(j, current_user.id, db) for j in saved]


@router.get("/{job_id}", response_model=JobOut)
def get_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return _enrich(job, current_user.id, db)


@router.post("/save/{job_id}")
def toggle_save(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = db.query(SavedJob).filter(
        SavedJob.job_id == job_id, SavedJob.user_id == current_user.id
    ).first()

    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "message": "Job removed from saved"}
    else:
        db.add(SavedJob(user_id=current_user.id, job_id=job_id))
        db.commit()
        return {"saved": True, "message": "Job saved successfully"}
