import requests
import time
import random
from bs4 import BeautifulSoup
from typing import List, Dict
from app.utils.dedup import make_dedup_hash

BASE_URL = "https://www.linkedin.com/jobs/search/"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}

# Keyword -> title mein ye words mein se KOI EK hona CHAHIYE
KEYWORD_MUST = {
    "python":        ["python"],
    "django":        ["django"],
    "fastapi":       ["fastapi"],
    "flask":         ["flask"],
    "devops":        ["devops", "dev ops", "devsecops", "site reliability"],
    "sre":           ["sre", "site reliability", "devops"],
    "cloud":         ["cloud", "aws", "azure", "gcp"],
    "backend":       ["backend", "back-end", "back end"],
    "java":          ["java"],
    "javascript":    ["javascript", "js developer"],
    "frontend":      ["frontend", "front-end", "react", "angular", "vue"],
    "react":         ["react"],
    "angular":       ["angular"],
    "nodejs":        ["node", "nodejs"],
    "fullstack":     ["fullstack", "full stack", "full-stack"],
    "android":       ["android"],
    "flutter":       ["flutter"],
    "golang":        ["golang", "go developer", "go engineer"],
    "kubernetes":    ["kubernetes", "k8s"],
    "docker":        ["docker"],
    "data engineer": ["data engineer"],
    "ml":            ["machine learning", "ml engineer"],
    "php":           ["php"],
    "ruby":          ["ruby"],
    "swift":         ["swift", "ios"],
    "kotlin":        ["kotlin", "android"],
    "rust":          ["rust"],
    "scala":         ["scala"],
    "c++":           ["c++", "cpp"],
    "dotnet":        [".net", "dotnet", "c#"],
}

# Keyword mein ye aaye to - title mein YE ZAROOR NAHI HONA CHAHIYE
KEYWORD_BLOCKERS = {
    "python":     ["java ", "php", "ruby", "golang", "frontend", "front-end", "react developer", "angular developer", "vue developer", "android", "flutter", "ios", ".net", "dotnet"],
    "java":       ["python", "php", "golang", "frontend", "front-end", "react developer", "android developer", "flutter", "ios", ".net"],
    "devops":     ["frontend", "front-end", "android", "flutter", "ios", "react developer", "angular developer"],
    "frontend":   ["java ", "python", "devops", "android", "flutter", "ios", "backend developer"],
    "react":      ["java ", "python", "devops", "android", "flutter", "ios"],
    "android":    ["ios developer", "flutter developer", "python", "java developer", "frontend"],
    "flutter":    ["android developer", "ios developer", "python", "java developer"],
}


def _is_match(title: str, keyword: str) -> bool:
    t = title.lower().strip()
    k = keyword.lower().strip()

    # Step 1: keyword ka PRIMARY word title mein HONA CHAHIYE
    primary = k.split()[0]  # "python developer" -> "python"

    # KEYWORD_MUST table se check karo
    must_found = False
    for rule_key, must_words in KEYWORD_MUST.items():
        if rule_key in k:
            if any(must in t for must in must_words):
                must_found = True
            else:
                return False  # Rule mila but must word nahi = REJECT
            break

    if not must_found:
        # Table mein nahi mila to primary word check karo
        if primary not in t:
            return False

    # Step 2: BLOCKER check - ye words title mein NAHI HONE CHAHIYE
    for rule_key, block_words in KEYWORD_BLOCKERS.items():
        if rule_key in k:
            for bw in block_words:
                if bw in t:
                    return False
            break

    return True


def scrape_linkedin(keyword: str, location: str = "Ahmedabad", pages: int = 3) -> List[Dict]:
    jobs = []

    for page in range(pages):
        params = {
            "keywords": keyword,
            "location": location,
            "start": page * 25,
            "f_TPR": "r86400",
        }
        try:
            resp = requests.get(BASE_URL, headers=HEADERS, params=params, timeout=15)
            if resp.status_code != 200:
                continue

            soup = BeautifulSoup(resp.text, "html.parser")
            cards = soup.select("div.base-card") or soup.select("li.jobs-search-results__list-item")

            kept = 0
            for card in cards:
                title_el    = card.select_one("h3.base-search-card__title")
                company_el  = (
                    card.select_one("a.hidden-nested-link") or
                    card.select_one("h4.base-search-card__subtitle") or
                    card.select_one("span.base-search-card__subtitle")
                )
                location_el = card.select_one("span.job-search-card__location")
                posted_el   = card.select_one("time.job-search-card__listdate") or card.select_one("time")
                link_el     = (
                    card.select_one("a.base-card__full-link") or
                    card.select_one("a[href*='linkedin.com/jobs']")
                )

                title   = title_el.get_text(" ", strip=True) if title_el else "N/A"
                company = company_el.get_text(" ", strip=True).replace("\n", " ").strip() if company_el else "N/A"
                loc     = location_el.get_text(strip=True) if location_el else location
                posted  = posted_el.get("datetime", "") if posted_el else ""
                link    = link_el["href"].split("?")[0] if link_el and link_el.get("href") else BASE_URL

                if title == "N/A":
                    continue

                if not _is_match(title, keyword):
                    print(f"  [REJECT] {title}")
                    continue

                print(f"  [KEEP]   {title}")
                kept += 1

                jobs.append({
                    "platform":    "LinkedIn",
                    "title":       title,
                    "company":     company,
                    "location":    loc,
                    "salary":      "Not Disclosed",
                    "experience":  "N/A",
                    "job_type":    "Full-time",
                    "description": "",
                    "skills":      "",
                    "apply_link":  link,
                    "posted_date": posted,
                    "keyword":     keyword,
                    "match_score": 100.0,
                    "dedup_hash":  make_dedup_hash(title, company, loc, "LinkedIn"),
                })

            print(f"[LinkedIn] '{keyword}' page {page+1}: {len(cards)} scraped -> {kept} kept")
            time.sleep(random.uniform(2.0, 4.0))

        except Exception as e:
            print(f"[LinkedIn] Error: {e}")

    return jobs
