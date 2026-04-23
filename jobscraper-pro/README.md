# 💼 JobScraper Pro

A full-stack professional job scraping platform — LinkedIn + Naukri — with React dashboard, FastAPI backend, PostgreSQL, Celery background jobs, JWT auth, admin panel, job alerts, and Excel/CSV export.

---

## 🗂️ Project Structure

```
jobscraper-pro/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Settings (env vars)
│   │   ├── database.py          # SQLAlchemy engine + session
│   │   ├── models/              # DB models (User, Job, Alert, etc.)
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── routes/              # API route handlers
│   │   │   ├── auth.py          # POST /auth/register, /auth/login, /auth/me
│   │   │   ├── jobs.py          # GET/POST /jobs, /jobs/saved, /jobs/save/{id}
│   │   │   ├── alerts.py        # CRUD /alerts
│   │   │   ├── export.py        # POST /export/excel, /export/csv
│   │   │   └── admin.py         # GET/POST /admin/*
│   │   ├── scrapers/
│   │   │   ├── naukri_scraper.py
│   │   │   └── linkedin_scraper.py
│   │   ├── services/
│   │   │   ├── scraper_service.py   # Orchestrates scraper runs
│   │   │   ├── export_service.py    # Excel + CSV generation
│   │   │   └── email_service.py     # SMTP alert emails
│   │   └── utils/
│   │       ├── auth.py          # JWT + bcrypt helpers
│   │       └── dedup.py         # MD5 dedup hash
│   ├── celery_worker.py         # Celery app + scheduled tasks
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Router + auth guards
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── api/
│   │   │   ├── client.js        # Axios instance (auto-JWT + 401 redirect)
│   │   │   └── index.js         # authAPI, jobsAPI, alertsAPI, exportAPI, adminAPI
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Page wrapper with sidebar
│   │   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   │   ├── JobCard.jsx      # Job listing card (Apply + Save)
│   │   │   ├── SearchBar.jsx    # Keyword / location / filters
│   │   │   ├── Pagination.jsx   # Page navigator
│   │   │   └── StatCard.jsx     # Admin metric card
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Register.jsx
│   │       ├── Dashboard.jsx    # Main job feed with search + export
│   │       ├── JobDetail.jsx    # Full job detail page
│   │       ├── Saved.jsx        # Bookmarked jobs
│   │       ├── Alerts.jsx       # Job alert subscriptions
│   │       ├── Profile.jsx      # User profile
│   │       ├── Admin.jsx        # Admin overview + manual scraper trigger
│   │       ├── AdminSources.jsx # Enable/disable scraping sources
│   │       └── AdminPages.jsx   # Admin logs + all jobs tables
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── docker-compose.yml           # Postgres + Redis + Backend + Celery + Frontend
```

---

## 🚀 Quick Start (Docker — Recommended)

### 1. Clone and configure

```bash
git clone <your-repo-url>
cd jobscraper-pro

# Copy and edit env file
cp backend/.env.example backend/.env
# Edit backend/.env — set SECRET_KEY, SMTP credentials if needed
```

### 2. Launch everything

```bash
docker-compose up --build
```

That's it. Services start on:

| Service   | URL                        |
|-----------|----------------------------|
| Frontend  | http://localhost:3000      |
| API       | http://localhost:8000      |
| API Docs  | http://localhost:8000/docs |
| PostgreSQL| localhost:5432             |
| Redis     | localhost:6379             |

### 3. Default admin login

```
Email:    admin@jobscraper.pro
Password: Admin@123456
```
> Change these in `backend/.env` → `ADMIN_EMAIL` and `ADMIN_PASSWORD`

---

## 🛠️ Local Development (No Docker)

### Backend

```bash
cd backend

# Create virtualenv
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start local Postgres + Redis (or use Docker for just these)
docker run -d -p 5432:5432 -e POSTGRES_USER=jobuser -e POSTGRES_PASSWORD=jobpass -e POSTGRES_DB=jobscraper postgres:16-alpine
docker run -d -p 6379:6379 redis:7-alpine

# Configure env
cp .env.example .env
# Edit .env → set DATABASE_URL=postgresql://jobuser:jobpass@localhost:5432/jobscraper
#              set REDIS_URL=redis://localhost:6379/0

# Run API (tables + admin seeded automatically on first start)
uvicorn app.main:app --reload --port 8000

# Run Celery worker + beat scheduler (separate terminal)
celery -A celery_worker worker --beat -l info
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint          | Description          |
|--------|-------------------|----------------------|
| POST   | /auth/register    | Create account       |
| POST   | /auth/login       | Get JWT token        |
| GET    | /auth/me          | Current user info    |

### Jobs
| Method | Endpoint          | Description                          |
|--------|-------------------|--------------------------------------|
| GET    | /jobs             | List jobs (keyword, location, filters, page) |
| GET    | /jobs/{id}        | Job detail                           |
| GET    | /jobs/saved       | Saved jobs for current user          |
| POST   | /jobs/save/{id}   | Toggle save/unsave a job             |

### Alerts
| Method | Endpoint          | Description          |
|--------|-------------------|----------------------|
| GET    | /alerts           | List user alerts     |
| POST   | /alerts           | Create alert         |
| DELETE | /alerts/{id}      | Delete alert         |
| PATCH  | /alerts/{id}/toggle | Enable/disable     |

### Export
| Method | Endpoint          | Description                       |
|--------|-------------------|-----------------------------------|
| POST   | /export/excel     | Download .xlsx (supports ?saved_only=true) |
| POST   | /export/csv       | Download .csv                     |

### Admin (requires `is_admin=true`)
| Method | Endpoint               | Description                |
|--------|------------------------|----------------------------|
| GET    | /admin/stats           | Dashboard metrics          |
| GET    | /admin/logs            | Scraping run logs          |
| GET    | /admin/users           | All users                  |
| GET    | /admin/jobs            | All jobs (paginated)       |
| POST   | /admin/run-scraper     | Trigger scraper manually   |
| POST   | /admin/source/toggle   | Enable/disable a source    |

---

## ⏰ Scheduled Tasks (Celery)

| Task               | Schedule       | Description                              |
|--------------------|----------------|------------------------------------------|
| `run_daily_scrape` | Daily 8:00 AM  | Scrape LinkedIn + Naukri for default keywords |
| `send_daily_alerts`| Daily 9:00 AM  | Email users matching new jobs to their alerts |

Timezone: `Asia/Kolkata`

Edit `celery_worker.py` → `DEFAULT_KEYWORDS` and `DEFAULT_LOCATION` to customize daily scrape targets.

---

## 📧 Email Alerts Setup

Edit `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail@gmail.com
SMTP_PASSWORD=your-app-password   # Use Gmail App Password, not account password
EMAIL_FROM=JobScraper Pro <your-gmail@gmail.com>
```

Gmail setup: Account → Security → 2-Step Verification → App Passwords → Generate

---

## 🎨 UI Pages

| Route              | Description                        |
|--------------------|------------------------------------|
| `/login`           | Login page                         |
| `/register`        | Registration page                  |
| `/dashboard`       | Main job feed — search, filter, export |
| `/job/:id`         | Full job detail with description   |
| `/saved`           | Bookmarked jobs                    |
| `/alerts`          | Job alert subscriptions            |
| `/profile`         | User profile                       |
| `/admin`           | Admin overview + manual scraper    |
| `/admin/sources`   | Enable/disable scraping sources    |
| `/admin/logs`      | Scraping run history               |
| `/admin/jobs`      | All scraped jobs table             |

---

## 🔧 Customization

### Add new keywords for daily scrape
Edit `backend/celery_worker.py`:
```python
DEFAULT_KEYWORDS = ["devops", "python developer", "your-keyword-here"]
DEFAULT_LOCATION = "Ahmedabad"  # change your city
```

### Change scrape pages (more results)
In `celery_worker.py` or admin trigger:
```python
run_scraper(..., pages=5)  # default 3
```

### Block certain job titles
Edit `BLOCKED_WORDS` in:
- `backend/app/scrapers/naukri_scraper.py`
- `backend/app/scrapers/linkedin_scraper.py`

---

## 🛡️ Security Notes

1. **Change `SECRET_KEY`** in `.env` to a random 32+ char string before production
2. **Change admin credentials** in `.env`
3. For production, set `allow_origins` in `main.py` to your actual domain only
4. LinkedIn scraping uses public HTML — rate limits apply. Add proxy rotation for high-volume use.

---

## 📦 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Backend    | FastAPI + Uvicorn                       |
| ORM        | SQLAlchemy 2.0                          |
| Database   | PostgreSQL 16                           |
| Cache/Queue| Redis 7 + Celery 5                      |
| Auth       | JWT (python-jose) + bcrypt (passlib)    |
| Scrapers   | requests + BeautifulSoup4 + rapidfuzz   |
| Export     | openpyxl + pandas                       |
| Frontend   | React 18 + Vite + Tailwind CSS 3        |
| HTTP       | Axios                                   |
| Deployment | Docker + docker-compose + Nginx         |
