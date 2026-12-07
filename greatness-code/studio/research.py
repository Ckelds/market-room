"""Facts with proof.

Every fact the narration relies on is in episodes/<slug>/research.json with the page it comes from and `evidence`: one or
more short passages copied from that page. `check` opens each page and confirms every passage is really there (after
normalising case, quotes, dashes and spaces), so a fact cannot quietly drift from its source. Quotes from real people
are facts of kind "quote": they need a primary or scholarly source (the letter, the speech, an authorised biography,
a museum or archive page), never a quote website.

Research itself is done in the Claude app with web search (owner's rule: no web research through the API in Actions);
this module only stores and checks it.
"""
from __future__ import annotations

import concurrent.futures as cf
import html as htmllib
import io
import re
import time
from pathlib import Path

import requests

from .config import read_json, write_json

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8"}
QUOTE_SITES = re.compile(r"brainyquote|goodreads\.com/quotes|azquotes|quotefancy|quotes\.net|wisdomquotes|"
                         r"quotlr|quotewise|allgreatquotes|quoteproject|todayinsci", re.I)
_cache: dict[str, str | None] = {}


def page_text(url: str) -> str | None:
    """Plain text of a page (HTML or PDF), or None if it cannot be read from here."""
    if url in _cache:
        return _cache[url]
    text = None
    try:
        for attempt in range(4):  # Wikipedia and others answer 429/503 to quick repeats
            r = requests.get(url, headers=UA, timeout=40)
            if r.status_code not in (429, 500, 502, 503, 504):
                break
            time.sleep(4 * (attempt + 1))
        if r.status_code == 200:
            if "pdf" in r.headers.get("content-type", "") or url.lower().endswith(".pdf"):
                from pypdf import PdfReader
                text = " ".join((pg.extract_text() or "") for pg in PdfReader(io.BytesIO(r.content)).pages[:400])
            else:
                t = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", r.text)
                text = htmllib.unescape(re.sub(r"<[^>]+>", " ", t))
    except requests.RequestException:
        text = None
    _cache[url] = text if text and len(text) > 500 else None
    return _cache[url]


def norm(s: str) -> str:
    s = s.replace(" ", " ").replace("’", "'").replace("‘", "'").replace("“", '"')
    s = s.replace("”", '"').replace("–", "-").replace("—", "-").replace("­", "")
    s = re.sub(r"(?<=\d),(?=\d{3}\b)", "", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def check(path: Path) -> list[str]:
    """Verify every fact's evidence on its page; writes `checked` into research.json and returns the problems."""
    doc = read_json(path)
    urls = sorted({f["url"] for f in doc["facts"]})
    with cf.ThreadPoolExecutor(8) as pool:
        pages = dict(zip(urls, pool.map(page_text, urls)))
    problems = []
    for f in doc["facts"]:
        page = pages.get(f["url"])
        if f.get("kind") == "quote" and QUOTE_SITES.search(f["url"]):
            f["checked"] = "bad_source"
            problems.append(f"{f['id']}: a quote needs a primary or scholarly source, not {f['url']}")
            continue
        if page is None:
            f["checked"] = "unreadable"
            problems.append(f"{f['id']}: page not readable from here ({f['url']}); check it by hand")
            continue
        hay = norm(page)
        missing = [e for e in f["evidence"] if norm(e) not in hay]
        f["checked"] = "found" if not missing else "not_found"
        if missing:
            problems.append(f"{f['id']}: not on {f['url']}: {missing}")
    write_json(path, doc)
    return problems
