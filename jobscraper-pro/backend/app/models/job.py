"""
models/job.py — Scraped job listing model
"""
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, func
from app.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id          = Column(Integer, primary_key=True, index=True)
    platform    = Column(String(50), index=True)
    title       = Column(String(255), nullable=False, index=True)
    company     = Column(String(255), nullable=False, index=True)
    location    = Column(String(255), index=True)
    salary      = Column(String(100), default="Not Disclosed")
    experience  = Column(String(100), default="N/A")
    job_type    = Column(String(50), default="Full-time")
    description = Column(Text, nullable=True)
    skills      = Column(Text, nullable=True)
    apply_link  = Column(Text, nullable=False)
    posted_date = Column(String(50), nullable=True)
    keyword     = Column(String(255), nullable=True)
    match_score = Column(Float, default=0.0)
    dedup_hash  = Column(String(64), unique=True, index=True)
    is_active   = Column(Boolean, default=True)
    scraped_at  = Column(DateTime(timezone=True), server_default=func.now())
