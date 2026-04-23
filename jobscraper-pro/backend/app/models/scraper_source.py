"""
models/scraper_source.py — Toggleable scraper sources
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, func
from app.database import Base


class ScraperSource(Base):
    __tablename__ = "scraper_sources"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(100), unique=True, nullable=False)  # "naukri" / "linkedin"
    label      = Column(String(100))
    is_enabled = Column(Boolean, default=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
