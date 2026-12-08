"""Originality gate (STUDIO.md "Originality and monetisation", docs/ypp-plan.md rule 2).

A new video is compared with the channel's last 50 uploads (history/originality.jsonl, committed) and with its sister
scripts in the same episode folder (so the Shorts of one episode each tell a distinct story). Flagged when:
  - word 5-gram Jaccard similarity of the narration > 0.30 (quote cards are left out: a quote may recur);
  - title difflib ratio > 0.80;
  - the hook opens with the same first 6 words;
  - the same structure (sequence of visual types) was used by the last 2 videos of the same kind.
Findings block the upload like the quality gate, unless the script waives them ("qa_ok": {"originality": "why"}).
"""
from __future__ import annotations

import datetime as dt
import difflib
import json
import re
from pathlib import Path

from .config import ROOT

HISTORY = ROOT / "history" / "originality.jsonl"
LAST = 50


def _words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9']+", text.lower().replace("*", ""))


def fingerprint(script: dict, *, job: str, kind: str) -> dict:
    from .greatness import plain, scenes, shots
    flat = scenes(script)
    spoken = [plain(s["narration"]) for s in flat
              if s.get("narration") and not any(v.get("type") == "quote" for v in shots(s))]
    structure = []
    for s in flat:
        t = "+".join(v.get("type", "?") for v in shots(s))
        if not structure or structure[-1] != t:
            structure.append(t)
    first = next((plain(s["narration"]) for s in flat if s.get("narration")), "")
    # STUDIO.md rule 2: compare the narrative shape, not only words: beats, cold open, ending image, music, title shape
    beats = []
    for i, s in enumerate(flat):
        text = plain(s.get("narration", ""))
        types = [v.get("type") for v in shots(s)]
        if "quote" in types:
            b = "QUOTE"
        elif text.rstrip().endswith("?"):
            b = "QUESTION"
        elif re.match(r"(so |ask |start |try |next time|today|the next time)", text.lower()):
            b = "ADVICE"
        elif "words" in types or "questions" in types or "lesson" in types:
            b = "CARD"
        elif s.get("facts"):
            b = "HISTORY"
        else:
            b = "COMMENT"
        if not beats or beats[-1] != b:
            beats.append(b)
    last_shots = shots(flat[-1]) if flat else []
    ending = (last_shots[-1].get("asset") or last_shots[-1].get("type")) if last_shots else ""
    first_shots = shots(flat[0]) if flat else []
    cold_open = "+".join(v.get("type", "?") for v in first_shots[:2]) + "|" + \
        ("quote" if len(flat) > 1 and any(v.get("type") == "quote" for v in shots(flat[1])) else "")
    title = script.get("youtube_title", script.get("title", ""))
    names = set(re.findall(r"\b[A-Z][a-z]+\b", " ".join(plain(s.get("narration", "")) for s in flat)))
    title_shape = " ".join("N" if (w in names or re.match(r"\d", w)) else w.lower()
                           for w in re.findall(r"[A-Za-z0-9']+", title.split("|")[0].split("#")[0]))
    music = sorted(str(c.get("generated") or c.get("asset")) for c in script.get("music", []))
    return {"job": job, "kind": kind, "title": title,
            "angle": script.get("angle", ""), "narration": " ".join(spoken),
            "hook6": " ".join(_words(first)[:6]), "structure": structure,
            "beats": beats, "cold_open": cold_open, "ending": ending, "music": music, "title_shape": title_shape,
            "series": script.get("series", "")}


def _grams(text: str, n: int = 5) -> set:
    w = _words(text)
    return {tuple(w[i:i + n]) for i in range(len(w) - n + 1)}


def history() -> list[dict]:
    if not HISTORY.exists():
        return []
    return [json.loads(ln) for ln in HISTORY.read_text().splitlines() if ln.strip()][-LAST:]


def compare(fp: dict, others: list[dict]) -> list[str]:
    out = []
    mine = _grams(fp["narration"])
    for o in others:
        if o["job"] == fp["job"]:
            continue
        theirs = _grams(o["narration"])
        if mine and theirs:
            j = len(mine & theirs) / len(mine | theirs)
            if j > 0.30:
                out.append(f"narration overlaps {o['job']} (5-gram Jaccard {j:.2f} > 0.30)")
        r = difflib.SequenceMatcher(None, fp["title"].lower(), o["title"].lower()).ratio()
        if r > 0.80:
            out.append(f"title too close to {o['job']} ({r:.2f}): {o['title']!r}")
        if fp["hook6"] and fp["hook6"] == o.get("hook6"):
            out.append(f"hook opens like {o['job']}: {fp['hook6']!r}")
    # structure (STUDIO.md rule 2): the last 10 of the same kind; three or more matching parts block
    for o in [o for o in others if o["kind"] == fp["kind"] and o["job"] != fp["job"]][-10:]:
        if not o.get("beats"):
            continue
        same = []
        r = difflib.SequenceMatcher(None, fp["beats"], o["beats"]).ratio()
        if r > 0.75:
            same.append(f"narrative beats ({r:.2f})")
        if fp["cold_open"] == o.get("cold_open"):
            same.append("cold open")
        if fp["ending"] and fp["ending"] == o.get("ending"):
            same.append("ending image")
        if fp["music"] == o.get("music"):
            same.append("music")
        if difflib.SequenceMatcher(None, fp["title_shape"], o.get("title_shape", "")).ratio() > 0.8:
            same.append("title shape")
        if len(same) >= 3:
            out.append(f"same shape as {o['job']}: {', '.join(same)}")
    same_kind = [o for o in others if o["kind"] == fp["kind"] and o["job"] != fp["job"]][-2:]
    if len(same_kind) == 2 and all(o["structure"] == fp["structure"] for o in same_kind):
        out.append("same structure as the last 2 videos of this kind")
    return out


def check(slug: str, script_name: str, script: dict, *, vertical: bool) -> list[str]:
    from .greatness import episode_dir
    job = f"{slug}-{Path(script_name).stem}"
    fp = fingerprint(script, job=job, kind="short" if vertical else "long")
    others = history()
    seen = {o["job"] for o in others}
    from .greatness import EPISODES
    for p in sorted(EPISODES.glob("*/*.json")):  # every script of the channel not uploaded yet
        if p.parent.name == slug and p.name == script_name:
            continue
        if p.name in ("research.json",):
            continue
        sib = json.loads(p.read_text())
        if "chapters" not in sib:
            continue
        sjob = f"{p.parent.name}-{p.stem}"
        if sjob not in seen:
            others.append(fingerprint(sib, job=sjob, kind="long" if p.stem == "script" else "short"))
    return [f"originality: {m}" for m in compare(fp, others)]


def record(slug: str, script_name: str, script: dict, *, vertical: bool, video_id: str = "") -> None:
    """After an upload: add the video to the history (one line per job; a re-upload replaces it)."""
    job = f"{slug}-{Path(script_name).stem}"
    fp = fingerprint(script, job=job, kind="short" if vertical else "long")
    fp.update({"video_id": video_id, "date": dt.date.today().isoformat()})
    rows = [o for o in (json.loads(ln) for ln in HISTORY.read_text().splitlines() if ln.strip())
            if o["job"] != job] if HISTORY.exists() else []
    rows.append(fp)
    HISTORY.parent.mkdir(exist_ok=True)
    HISTORY.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
