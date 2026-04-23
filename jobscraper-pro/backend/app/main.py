"""
main.py — FastAPI application entry point
Registers all routers, sets up CORS, creates DB tables, seeds defaults.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, SessionLocal
from app.database import Base

# Import all models so Base.metadata sees them
import app.models  # noqa: F401

from app.routes import auth, jobs, alerts, export, admin
from app.config import settings


def seed_defaults():
    """Seed admin user and scraper sources on first run."""
    db = SessionLocal()
    try:
        from app.models.user import User
        from app.models.scraper_source import ScraperSource
        from app.utils.auth import hash_password

        # Seed admin
        if not db.query(User).filter(User.email == settings.ADMIN_EMAIL).first():
            db.add(User(
                email=settings.ADMIN_EMAIL,
                full_name="Admin",
                hashed_password=hash_password(settings.ADMIN_PASSWORD),
                is_admin=True,
            ))
            print(f"[Seed] Admin created: {settings.ADMIN_EMAIL}")

        # Seed scraper sources
        for name, label in [("naukri", "Naukri"), ("linkedin", "LinkedIn")]:
            if not db.query(ScraperSource).filter(ScraperSource.name == name).first():
                db.add(ScraperSource(name=name, label=label, is_enabled=True))

        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables
    Base.metadata.create_all(bind=engine)
    seed_defaults()
    yield


app = FastAPI(
    title="JobScraper Pro API",
    description="Professional job scraping platform — Naukri + LinkedIn",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(alerts.router)
app.include_router(export.router)
app.include_router(admin.router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "app": "JobScraper Pro API", "version": "1.0.0"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
