"""
services/email_service.py
Sends HTML job-alert emails via SMTP.
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List
from app.config import settings
from app.models.job import Job


def _build_html(keyword: str, jobs: List[Job]) -> str:
    rows = ""
    for j in jobs[:20]:   # cap at 20 per email
        rows += f"""
        <tr>
          <td style="padding:10px;border-bottom:1px solid #1e293b;">{j.title}</td>
          <td style="padding:10px;border-bottom:1px solid #1e293b;">{j.company}</td>
          <td style="padding:10px;border-bottom:1px solid #1e293b;">{j.location}</td>
          <td style="padding:10px;border-bottom:1px solid #1e293b;">{j.platform}</td>
          <td style="padding:10px;border-bottom:1px solid #1e293b;">
            <a href="{j.apply_link}" style="color:#38bdf8;">Apply →</a>
          </td>
        </tr>"""

    return f"""
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"></head>
    <body style="background:#0f172a;color:#e2e8f0;font-family:Calibri,sans-serif;padding:20px;">
      <div style="max-width:700px;margin:0 auto;background:#1e293b;border-radius:12px;overflow:hidden;">
        <div style="background:#0ea5e9;padding:24px;">
          <h1 style="margin:0;color:#fff;font-size:22px;">🔔 Job Alert: {keyword}</h1>
          <p style="margin:6px 0 0;color:#e0f2fe;">{len(jobs)} new job(s) found today</p>
        </div>
        <div style="padding:24px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <thead>
              <tr style="background:#0f172a;">
                <th style="padding:10px;text-align:left;color:#94a3b8;">Title</th>
                <th style="padding:10px;text-align:left;color:#94a3b8;">Company</th>
                <th style="padding:10px;text-align:left;color:#94a3b8;">Location</th>
                <th style="padding:10px;text-align:left;color:#94a3b8;">Source</th>
                <th style="padding:10px;text-align:left;color:#94a3b8;">Link</th>
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
          <p style="margin-top:24px;color:#64748b;font-size:12px;">
            You're receiving this because you set up a job alert on JobScraper Pro.
          </p>
        </div>
      </div>
    </body>
    </html>
    """


def send_alert_email(to_email: str, keyword: str, jobs: List[Job]) -> bool:
    """Send a job alert email. Returns True on success."""
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        print("[Email] SMTP not configured — skipping email send.")
        return False

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"🔔 {len(jobs)} New Jobs for '{keyword}' — JobScraper Pro"
        msg["From"]    = settings.EMAIL_FROM
        msg["To"]      = to_email

        html_body = _build_html(keyword, jobs)
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as smtp:
            smtp.starttls()
            smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            smtp.sendmail(settings.SMTP_USER, to_email, msg.as_string())

        print(f"[Email] Sent alert to {to_email} for '{keyword}'")
        return True

    except Exception as e:
        print(f"[Email] Failed to send to {to_email}: {e}")
        return False
