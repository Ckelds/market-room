"""NYSE trading calendar from config/nyse_calendar.json (copied from the NYSE holidays page; update it each year).

The daily episode covers the last completed trading day; weekends and holidays get no "today's numbers" episode.
"""
from __future__ import annotations

import datetime as dt
import json
from functools import lru_cache

from .config import ROOT


@lru_cache(maxsize=1)
def _cal() -> dict:
    return json.loads((ROOT / "config" / "nyse_calendar.json").read_text())


def _known(day: dt.date) -> None:
    years = {int(d[:4]) for d in _cal()["holidays"]}
    if day.year not in years:
        raise SystemExit(f"NYSE calendar has no {day.year}: add that year from {_cal()['source']}")


def is_trading_day(day: dt.date) -> bool:
    _known(day)
    return day.weekday() < 5 and day.isoformat() not in _cal()["holidays"]


def close_time(day: dt.date) -> str:
    """'16:00', or '13:00' on an early close (the 'As of' time shown with prices)."""
    return _cal()["early_closes"].get(day.isoformat(), _cal()["regular_close"])


def last_trading_day(before: dt.date) -> dt.date:
    """The most recent trading day strictly before `before` (the session the morning episode covers)."""
    d = before - dt.timedelta(days=1)
    while not is_trading_day(d):
        d -= dt.timedelta(days=1)
    return d


def episode_due(morning: dt.date) -> bool:
    """A Market Close episode goes out on the morning after each trading day (Tue-Sat normally). Other mornings get
    the weekly review or an explainer, never a "today's numbers" episode."""
    return is_trading_day(morning - dt.timedelta(days=1))
