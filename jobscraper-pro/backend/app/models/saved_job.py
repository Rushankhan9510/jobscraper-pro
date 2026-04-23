"""
models/saved_job.py
"""
from sqlalchemy import Column, Integer, ForeignKey, DateTime, func
from app.database import Base


class SavedJob(Base):
    __tablename__ = "saved_jobs"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id     = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    saved_at   = Column(DateTime(timezone=True), server_default=func.now())
