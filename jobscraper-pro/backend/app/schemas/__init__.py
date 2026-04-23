"""
schemas/__init__.py — All Pydantic v2 request/response schemas
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    full_name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Jobs ─────────────────────────────────────────────────────────────────────

class JobOut(BaseModel):
    id: int
    platform: str
    title: str
    company: str
    location: str
    salary: Optional[str]
    experience: Optional[str]
    job_type: Optional[str]
    description: Optional[str]
    skills: Optional[str]
    apply_link: str
    posted_date: Optional[str]
    keyword: Optional[str]
    match_score: Optional[float]
    scraped_at: datetime
    is_saved: bool = False

    class Config:
        from_attributes = True

class JobListResponse(BaseModel):
    jobs: List[JobOut]
    total: int
    page: int
    pages: int


# ── Saved Jobs ────────────────────────────────────────────────────────────────

class SavedJobOut(BaseModel):
    id: int
    job_id: int
    saved_at: datetime
    job: JobOut

    class Config:
        from_attributes = True


# ── Alerts ────────────────────────────────────────────────────────────────────

class AlertCreate(BaseModel):
    keyword: str
    location: Optional[str] = None
    experience: Optional[str] = None

class AlertOut(BaseModel):
    id: int
    keyword: str
    location: Optional[str]
    experience: Optional[str]
    is_active: bool
    created_at: datetime
    last_sent: Optional[datetime]

    class Config:
        from_attributes = True


# ── Admin ─────────────────────────────────────────────────────────────────────

class AdminStats(BaseModel):
    total_jobs: int
    total_users: int
    jobs_today: int
    scraping_errors: int
    sources: List[dict]

class ScrapingLogOut(BaseModel):
    id: int
    source: str
    keyword: str
    jobs_found: int
    jobs_added: int
    status: str
    error_msg: Optional[str]
    started_at: datetime
    finished_at: Optional[datetime]

    class Config:
        from_attributes = True

class SourceToggle(BaseModel):
    name: str
    is_enabled: bool

class RunScraperRequest(BaseModel):
    keywords: List[str]
    location: str = "Ahmedabad"
    sources: List[str] = ["naukri", "linkedin"]
