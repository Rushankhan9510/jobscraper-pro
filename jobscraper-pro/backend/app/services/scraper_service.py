from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.job import Job
from app.models.scraping_log import ScrapingLog
from app.models.scraper_source import ScraperSource
from app.scrapers.naukri_scraper import scrape_naukri
from app.scrapers.linkedin_scraper import scrape_linkedin
from app.database import SessionLocal

def _save_jobs(db, jobs):
    added = 0
    for job_data in jobs:
        existing = db.query(Job).filter(Job.dedup_hash == job_data['dedup_hash']).first()
        if existing:
            continue
        try:
            db.add(Job(**job_data))
            db.commit()
            added += 1
        except Exception as e:
            db.rollback()
    return added

def _is_enabled(db, name):
    source = db.query(ScraperSource).filter(ScraperSource.name == name).first()
    return source.is_enabled if source else True

def run_scraper(keywords, location='Ahmedabad', sources=None, pages=3, db=None):
    close_db = False
    if db is None:
        db = SessionLocal()
        close_db = True
    if sources is None:
        sources = ['naukri', 'linkedin']
    summary = {'total_found': 0, 'total_added': 0}
    try:
        for keyword in keywords:
            all_jobs = []
            if 'naukri' in sources and _is_enabled(db, 'naukri'):
                log = ScrapingLog(source='Naukri', keyword=keyword, started_at=datetime.now(timezone.utc))
                db.add(log)
                db.commit()
                try:
                    nj = scrape_naukri(keyword, location=location, pages=pages)
                    all_jobs.extend(nj)
                    log.jobs_found = len(nj)
                    log.status = 'success'
                    log.finished_at = datetime.now(timezone.utc)
                    db.commit()
                except Exception as e:
                    log.status = 'failed'
                    log.error_msg = str(e)
                    log.finished_at = datetime.now(timezone.utc)
                    db.commit()
            if 'linkedin' in sources and _is_enabled(db, 'linkedin'):
                log = ScrapingLog(source='LinkedIn', keyword=keyword, started_at=datetime.now(timezone.utc))
                db.add(log)
                db.commit()
                try:
                    lj = scrape_linkedin(keyword, location=location, pages=pages)
                    all_jobs.extend(lj)
                    log.jobs_found = len(lj)
                    log.status = 'success'
                    log.finished_at = datetime.now(timezone.utc)
                    db.commit()
                except Exception as e:
                    log.status = 'failed'
                    log.error_msg = str(e)
                    log.finished_at = datetime.now(timezone.utc)
                    db.commit()
            added = _save_jobs(db, all_jobs)
            summary['total_found'] += len(all_jobs)
            summary['total_added'] += added
            print(f'[Scraper] {keyword}: {len(all_jobs)} found, {added} new')
    finally:
        if close_db:
            db.close()
    return summary
