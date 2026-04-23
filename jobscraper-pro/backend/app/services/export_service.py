"""
services/export_service.py
Generates Excel (.xlsx) and CSV exports of job listings.
Replicates the professional formatting from the original job_scraper.py.
"""
import io
import csv
import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from datetime import datetime
from typing import List
from app.models.job import Job

# ── Style constants ────────────────────────────────────────────────────────────
HEADER_FILL   = PatternFill("solid", start_color="0F172A")   # Dark navy
ALT_FILL_A    = PatternFill("solid", start_color="1E293B")
ALT_FILL_B    = PatternFill("solid", start_color="0F172A")
NAUKRI_ACCENT = PatternFill("solid", start_color="164E63")
LI_ACCENT     = PatternFill("solid", start_color="1E3A5F")
BORDER = Border(
    left=Side(style="thin", color="334155"),
    right=Side(style="thin", color="334155"),
    top=Side(style="thin", color="334155"),
    bottom=Side(style="thin", color="334155"),
)
COL_WIDTHS = {
    "A": 12, "B": 40, "C": 30, "D": 22,
    "E": 18, "F": 20, "G": 15, "H": 18, "I": 50,
}


def _jobs_to_rows(jobs: List[Job]) -> List[dict]:
    return [
        {
            "Platform":   j.platform,
            "Job Title":  j.title,
            "Company":    j.company,
            "Location":   j.location,
            "Experience": j.experience,
            "Salary":     j.salary,
            "Job Type":   j.job_type,
            "Posted":     j.posted_date or "",
            "Apply Link": j.apply_link,
        }
        for j in jobs
    ]


def generate_excel(jobs: List[Job]) -> bytes:
    """Return in-memory .xlsx bytes with full formatting + summary sheet."""
    rows = _jobs_to_rows(jobs)
    df = pd.DataFrame(rows)

    wb = Workbook()
    ws = wb.active
    today = datetime.now().strftime("%d-%b-%Y")
    ws.title = f"Jobs {today}"

    columns = list(df.columns)

    # ── Header row ────────────────────────────────────────────────────────────
    for col_idx, col_name in enumerate(columns, start=1):
        cell = ws.cell(row=1, column=col_idx, value=col_name)
        cell.font      = Font(bold=True, color="E2E8F0", size=11, name="Calibri")
        cell.fill      = HEADER_FILL
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border    = BORDER

    # ── Data rows ─────────────────────────────────────────────────────────────
    for row_idx, (_, row) in enumerate(df.iterrows(), start=2):
        platform = row.get("Platform", "")
        row_fill = LI_ACCENT if platform == "LinkedIn" else NAUKRI_ACCENT

        for col_idx, (col_name, value) in enumerate(row.items(), start=1):
            cell           = ws.cell(row=row_idx, column=col_idx, value=value)
            cell.font      = Font(name="Calibri", size=10, color="CBD5E1")
            cell.border    = BORDER
            cell.alignment = Alignment(vertical="center", wrap_text=False)
            cell.fill      = row_fill

            if col_name == "Apply Link" and isinstance(value, str) and value.startswith("http"):
                cell.hyperlink = value
                cell.value     = "Apply →"
                cell.font      = Font(name="Calibri", size=10, color="38BDF8", underline="single")

    # ── Column widths & freeze ─────────────────────────────────────────────────
    for col_letter, width in COL_WIDTHS.items():
        ws.column_dimensions[col_letter].width = width
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions

    # ── Summary sheet ─────────────────────────────────────────────────────────
    ws_sum = wb.create_sheet("Summary")
    ws_sum["A1"] = "JobScraper Pro — Export Summary"
    ws_sum["A1"].font = Font(bold=True, size=14, name="Calibri", color="38BDF8")

    sum_headers = ["Date", "Total Jobs", "Naukri", "LinkedIn", "Unique Companies"]
    for i, h in enumerate(sum_headers, 1):
        c = ws_sum.cell(row=3, column=i, value=h)
        c.font      = Font(bold=True, color="E2E8F0", name="Calibri")
        c.fill      = HEADER_FILL
        c.border    = BORDER
        c.alignment = Alignment(horizontal="center")

    naukri_count  = len(df[df["Platform"] == "Naukri"])
    li_count      = len(df[df["Platform"] == "LinkedIn"])
    unique_cos    = df["Company"].nunique()

    for i, val in enumerate([today, len(df), naukri_count, li_count, unique_cos], 1):
        c = ws_sum.cell(row=4, column=i, value=val)
        c.font      = Font(name="Calibri", size=10, color="CBD5E1")
        c.fill      = ALT_FILL_A
        c.border    = BORDER
        c.alignment = Alignment(horizontal="center")

    for col in ["A", "B", "C", "D", "E"]:
        ws_sum.column_dimensions[col].width = 22

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf.read()


def generate_csv(jobs: List[Job]) -> bytes:
    """Return in-memory CSV bytes."""
    rows = _jobs_to_rows(jobs)
    buf = io.StringIO()
    if not rows:
        return b""
    writer = csv.DictWriter(buf, fieldnames=list(rows[0].keys()))
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue().encode("utf-8")
