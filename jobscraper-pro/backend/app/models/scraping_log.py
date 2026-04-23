"""
models/scraping_log.py — Scraping job run log
"""
from sqlalchemy import Column, Integer, String, DateTime, Text, func
from app.database import Base


class ScrapingLog(Base):
    __tablename__ = "scraping_logs"

    id           = Column(Integer, primary_key=True, index=True)
    source       = Column(String(50))   # Naukri / LinkedIn / All
    keyword      = Column(String(255))
    jobs_found   = Column(Integer, default=0)
    jobs_added   = Column(Integer, default=0)
    status       = Column(String(20), default="success")  # success / failed
    error_msg    = Column(Text, nullable=True)
    started_at   = Column(DateTime(timezone=True), server_default=func.now())
    finished_at  = Column(DateTime(timezone=True), nullable=True)
