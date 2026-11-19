"""Shared dated delivery path; VIDEO_EXPORT_DATE optionally selects YYYY-MM-DD."""
import os
from datetime import date
from pathlib import Path

WORKSPACE = Path(__file__).resolve().parents[2]
MONTHS = ('jan', 'feb', 'mar', 'apr', 'may', 'jun',
          'jul', 'aug', 'sep', 'oct', 'nov', 'dec')


def export_dir():
    selected = os.environ.get('VIDEO_EXPORT_DATE')
    day = date.fromisoformat(selected) if selected else date.today()
    return WORKSPACE / f'{day.day:02d}-{MONTHS[day.month - 1]}-{day.year % 100:02d}'


MOVIE = export_dir() / 'The_Tiny_Transistor.mp4'
