"""EODHD end-of-day prices (https://eodhd.com). Needs EODHD_API_KEY.

EODHD only accepts the key as the `api_token` query parameter, so it cannot be injected by a proxy
header. In GitHub Actions it comes from the EODHD_API_KEY secret. EODHD's public key "demo" works
for a few symbols (e.g. AAPL.US) and is handy for testing.
"""
from __future__ import annotations

import os
import time

import requests



def clean_secret(value: str | None) -> str:
    """Strip whitespace, line breaks and quotes that often come along when a key is pasted into a secret."""
    return (value or "").strip().strip("\"'").strip()


class EODHD:
    BASE = "https://eodhd.com/api"

    def __init__(self, api_key: str | None = None):
        self.api_key = clean_secret(api_key or os.environ.get("EODHD_API_KEY"))
        if not self.api_key:
            raise SystemExit("EODHD_API_KEY is not set (use 'demo' to test with AAPL.US)")

    def _get(self, path: str, **params):
        for attempt in range(4):
            r = requests.get(f"{self.BASE}{path}", params={**params, "api_token": self.api_key, "fmt": "json"},
                             timeout=60)
            if r.status_code == 429:
                time.sleep(5 * (attempt + 1))
                continue
            if r.status_code in (401, 403):
                # Never echo the URL: it contains the key.
                raise SystemExit(f"EODHD refused {path} ({r.status_code}): the key or plan does not cover this symbol")
            r.raise_for_status()
            return r.json()
        raise RuntimeError(f"EODHD rate limit on {path}")

    def daily(self, symbol: str, start: str) -> list[dict]:
        """Daily bars from `start`, oldest first. adjusted_close is adjusted for splits and dividends."""
        import datetime as dt
        from zoneinfo import ZoneInfo
        rows = self._get(f"/eod/{symbol}", **{"from": start})
        now = dt.datetime.now(ZoneInfo("America/New_York"))
        if (now.hour, now.minute) < (16, 10):  # during the session today's bar is a live price, not a close
            rows = [r for r in rows if r["date"] != now.date().isoformat()]
        return [{"date": r["date"], "close": r["close"], "adj": r["adjusted_close"]} for r in rows if r.get("adjusted_close")]

    def day_quote(self, symbol: str, name: str, day) -> dict | None:
        """Close and change for `day` (a date), or None if EODHD has no final figure for that day yet.

        Tries the end-of-day endpoint first, then the 15-minute delayed quote (after the close it is the close).
        """
        import datetime as dt
        from zoneinfo import ZoneInfo
        rows = self._get(f"/eod/{symbol}", **{"from": (day - dt.timedelta(days=10)).isoformat(), "to": day.isoformat()})
        rows = [r for r in rows if r.get("close")]
        if len(rows) >= 2 and rows[-1]["date"] == day.isoformat():
            c, pc = rows[-1]["close"], rows[-2]["close"]
        else:
            q = self._get(f"/real-time/{symbol}")
            ts = dt.datetime.fromtimestamp(int(q.get("timestamp") or 0), ZoneInfo("America/New_York"))
            if ts.date() != day or ts.hour < 16 or not q.get("close") or not q.get("previousClose"):
                return None
            c, pc = q["close"], q["previousClose"]
        return {"symbol": symbol.split(".")[0], "name": name, "close": round(float(c), 2),
                "prev_close": round(float(pc), 2), "change": round(float(c) - float(pc), 2),
                "change_pct": round((float(c) / float(pc) - 1) * 100, 2), "is_index": True}

    def index_levels(self, symbols: dict, day) -> list[dict] | None:
        """All configured indices for `day`, or None if any one is unavailable (then the ETFs are used)."""
        rows = []
        for sym, name in symbols.items():
            try:
                q = self.day_quote(sym, name, day)
            except SystemExit as e:  # plan does not cover indices
                print(f"  ! index levels unavailable: {e}")
                return None
            if q is None:
                print(f"  ! no final close for {sym} on {day} yet; using the tracking ETFs")
                return None
            rows.append(q)
        return rows
