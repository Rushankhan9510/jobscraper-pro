"""
scrapers/naukri_scraper.py
Calls Naukri's internal JSON API (same approach as original job_scraper.py).
No Selenium needed.
"""
import requests
import time
import random
from datetime import datetime
from typing import List, Dict
from app.utils.dedup import make_dedup_hash

NAUKRI_API_URL = "https://www.naukri.com/jobapi/v3/search"

NAUKRI_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json",
    "Accept-Language": "en-US,en;q=0.9",
    "Referer": "https://www.naukri.com/",
    "appid": "109",
    "systemid": "109",
    "Content-Type": "application/json",
}

BLOCKED_WORDS = ["intern", "internship", "trainee", "marketing", "sales", "bpo"]


def _is_blocked(title: str) -> bool:
    title_lower = title.lower()
    return any(word in title_lower for word in BLOCKED_WORDS)


def _normalize_salary(job: dict) -> str:
    label = job.get("salaryLabel") or job.get("salary", "")
    if not label or str(label).lower() in ("not disclosed", "", "none"):
        sal_min = job.get("minSalary")
        sal_max = job.get("maxSalary")
        if sal_min and sal_max:
            return f"₹{sal_min}–{sal_max} PA"
        return "Not Disclosed"
    return str(label)


def _normalize_location(job: dict) -> str:
    loc_raw = job.get("placeholders", [])
    if isinstance(loc_raw, list):
        parts = [p.get("label", "") for p in loc_raw if p.get("type") == "location"]
        return ", ".join(filter(None, parts)) or "N/A"
    return str(loc_raw) or "N/A"


def scrape_naukri(keyword: str, location: str = "Ahmedabad", pages: int = 3) -> List[Dict]:
    """
    Scrape jobs from Naukri's internal REST API.
    Returns a list of normalized job dicts ready for DB insertion.
    """
    jobs = []

    for page in range(1, pages + 1):
        params = {
            "noOfResults": 20,
            "urlType": "search_by_keyword",
            "searchType": "adv",
            "keyword": keyword,
            "location": location,
            "k": keyword,
            "l": location,
            "pageNo": page,
            "experience": 0,
        }

        try:
            resp = requests.get(
                NAUKRI_API_URL,
                headers=NAUKRI_HEADERS,
                params=params,
                timeout=15,
            )

            if resp.status_code != 200:
                print(f"[Naukri] Page {page} → HTTP {resp.status_code}")
                continue

            data = resp.json()
            job_list = data.get("jobDetails", [])

            if not job_list:
                print(f"[Naukri] '{keyword}' page {page}: no more results")
                break

            for job in job_list:
                title = job.get("title", "N/A").strip()
                if _is_blocked(title):
                    continue

                company = job.get("companyName", "N/A").strip()
                loc = _normalize_location(job)

                exp_min = job.get("minExp")
                exp_max = job.get("maxExp")
                if exp_min is not None and exp_max is not None:
                    experience = f"{exp_min}-{exp_max} Yrs"
                elif exp_min is not None:
                    experience = f"{exp_min}+ Yrs"
                else:
                    experience = "N/A"

                # Build apply link
                jd_url = job.get("jdURL") or job.get("jobId", "")
                if jd_url and not jd_url.startswith("http"):
                    apply_link = f"https://www.naukri.com{jd_url}"
                elif jd_url:
                    apply_link = jd_url
                else:
                    apply_link = "https://www.naukri.com"

                skills_raw = job.get("tagsAndSkills", "")

                jobs.append({
                    "platform": "Naukri",
                    "title": title,
                    "company": company,
                    "location": loc,
                    "salary": _normalize_salary(job),
                    "experience": experience,
                    "job_type": "Full-time",
                    "description": job.get("jobDescription", ""),
                    "skills": skills_raw,
                    "apply_link": apply_link,
                    "posted_date": job.get("createdDate", ""),
                    "keyword": keyword,
                    "match_score": 0.0,
                    "dedup_hash": make_dedup_hash(title, company, loc, "Naukri"),
                })

            print(f"[Naukri] '{keyword}' page {page}: {len(job_list)} listings")
            time.sleep(random.uniform(1.5, 3.0))

        except Exception as e:
            print(f"[Naukri] Error page {page}: {e}")

    return jobs
