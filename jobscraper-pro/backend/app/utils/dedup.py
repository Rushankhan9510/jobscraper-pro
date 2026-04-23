"""
utils/dedup.py — Deduplication hash helper
"""
import hashlib


def make_dedup_hash(title: str, company: str, location: str, platform: str) -> str:
    """Create a stable md5 fingerprint for a job listing to prevent DB duplicates."""
    raw = f"{title.lower().strip()}|{company.lower().strip()}|{location.lower().strip()}|{platform.lower().strip()}"
    return hashlib.md5(raw.encode()).hexdigest()
