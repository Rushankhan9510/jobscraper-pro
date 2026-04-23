"""
models/alert.py — Job alert subscription
"""
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, func
from app.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    keyword    = Column(String(255), nullable=False)
    location   = Column(String(255), nullable=True)
    experience = Column(String(50), nullable=True)
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_sent  = Column(DateTime(timezone=True), nullable=True)
