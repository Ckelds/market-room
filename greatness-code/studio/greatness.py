"""The Greatness Code (forked from The History of Greatness' pipeline): one episode from script.json + research.json + the licence register to a finished video.

    check     every fact proven on its page, every quote word for word, every number in the narration backed by a
              cited fact, every asset licensed (ok/approved) and downloaded. Rendering refuses an episode that fails.
    voice     Kokoro narration per scene, word times measured by Whisper (align.py), captions with gold keywords.
    mix       music (CC BY tracks from the register) under the voice, ducked while someone speaks.
    build     props for Remotion: scene timeline, media, on-screen labels (what, where, when), captions, chapters.
    render    Remotion (Greatness 1920x1080 / GreatnessShort 1080x1920), loudness, QC frames.
    describe  YouTube description with chapters, sources, archive credits, music credits and the AI disclosure,
              plus REVIEW.md: the brief's pre-publication checklist with this episode's answers filled in.

Script format (episodes/<slug>/script.json): chapters -> scenes. A scene has `narration` (with *gold keywords*),
`facts` (ids in research.json that back it), and `visual` (one) or `shots` (several, sharing the scene's time).
A scene without narration needs `seconds`.
"""
from __future__ import annotations

import datetime as dt
import json
import re
import shutil
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

from . import archive, research
from .config import ROOT, VIDEO_DIR, read_json, write_json

EPISODES = ROOT / "episodes"
OUT = ROOT / "out"
FPS = 30
VOICE = {"voice": "am_fenrir:0.5+am_onyx:0.5", "speed": 0.96}  # the channel's own blended narrator (F0 ~106 Hz); no other channel uses either voice
CHAPTER_WORDS = "ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN".split()
SCENE_GAP = 0.32      # pause between scenes inside a chapter
CHAPTER_GAP = 0.9     # pause before a new chapter
LEAD = 0.12           # a cut lands this long before the first word of its scene
MUSIC_LEVEL = 0.21    # music gain under the voice (before ducking), and between lines
MUSIC_SOLO = 0.55     # music gain in scenes without narration (brand sting, film, end card)
MUSIC_RMS_DB = -18.0  # every music part is levelled to this before the gains above
# STUDIO.md rule 3 (owner, 8 Dec 2026): template lines of the niche and the usual AI tells block the script
CLICHE = re.compile(r"\b(this is the story of|and so can you|master your|master the|did not live to see what came next|"
                    r"let'?s dive in|buckle up|here'?s the thing|game[- ]changer|the answer (might|will) surprise you|"
                    r"unlock (your|the)|level up|mindset shift|secret to success|change your life|"
                    r"you won'?t believe|most powerful (man|person) (in|on) (the world|earth)|"
                    r"never give up|be unstoppable|alpha|grindset)\b", re.I)
STUDY_CLAIM = re.compile(r"\b(stud(y|ies) (show|shows|found|suggests?)|research(ers)? (show|shows|found|suggests?)|"
                         r"scientists? (found|discovered|say)|according to (a|one|new) (study|survey|experiment)|"
                         r"psychologists? (found|discovered)|experiments? (show|shows|found))\b", re.I)
QUOTE_HOLD = 1.8      # extra seconds a quote card stays up after its last word, so it can be read in full
# STUDIO.md: say the video was made "with AI assistance" and reviewed by a human; never a model or vendor name
def disclosure(script: dict) -> str:
    """STUDIO.md rule 7: built from what this video actually used. No model or vendor names; "reviewed by a human" is
    added only at publish time, once a person has ticked the checklist."""
    reg = archive.registry()["assets"]
    ai = [aid for aid in used_assets(script) if reg.get(aid, {}).get("ai")]
    parts = ["Made with AI assistance: the narration is an AI voice."]
    if ai:
        parts.append("Some images are AI-generated illustrations, labelled on screen; none is presented as a "
                     "historical record.")
    else:
        parts.append("Every picture is a real photograph, artwork, object or document; none is AI-generated.")
    parts.append("Every fact and quote was checked against its source.")
    return " ".join(parts)


# ------------------------------------------------------------------ loading

def episode_dir(slug: str) -> Path:
    d = EPISODES / slug
    if not d.is_dir():
        raise SystemExit(f"No episode folder {d}")
    return d


def load(slug: str, script_name: str = "script.json") -> tuple[dict, dict]:
    d = episode_dir(slug)
    return read_json(d / script_name), read_json(d / "research.json")


def scenes(script: dict) -> list[dict]:
    """Flat list of scenes with their chapter number and title."""
    out = []
    for ci, ch in enumerate(script["chapters"]):
        for si, sc in enumerate(ch["scenes"]):
            out.append({**sc, "chapter": ci, "chapter_title": ch.get("title", ""), "first_in_chapter": si == 0})
    return out


def shots(scene: dict) -> list[dict]:
    if scene.get("shots"):
        return scene["shots"]
    return [scene["visual"]] if scene.get("visual") else []


def used_assets(script: dict) -> list[str]:
    found: list[str] = []

    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "asset" and isinstance(v, str) and v not in found:
                    found.append(v)
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(script)
    return found


def plain(text: str) -> str:
    return text.replace("*", "")


# ------------------------------------------------------------------ check

_NUM_WORDS = {w: i for i, w in enumerate(
    "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
    "seventeen eighteen nineteen".split())}
_NUM_WORDS.update({"twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80,
                   "ninety": 90})
_SCALES = {"hundred": 100, "thousand": 1000, "million": 1_000_000}


def numbers_in(text: str) -> set[int]:
    """Every number in a sentence, written as digits ("852", "1903", "10:35") or words ("fifty thousand")."""
    t = plain(text).lower().replace("-", " ")
    t = re.sub(r"\ba (hundred|thousand|million)\b", r"one \1", t)
    nums = {int(x.replace(",", "")) for x in re.findall(r"\d[\d,]*", t)}
    for x, scale in re.findall(r"(\d[\d,]*(?:\.\d+)?) (hundred|thousand|million)\b", t):  # "$1 million", "2.5 million"
        nums.add(int(round(float(x.replace(",", "")) * _SCALES[scale])))
    cur, total, active = 0, 0, False
    for tok in re.findall(r"[a-z]+|\d+|[^\sa-z\d]", t) + ["."]:
        if tok in _NUM_WORDS:
            cur += _NUM_WORDS[tok]
            active = True
        elif tok in _SCALES and active:
            if _SCALES[tok] == 100:
                cur *= 100
            else:
                total += cur * _SCALES[tok]
                cur = 0
        elif tok == "a" and not active:
            continue
        elif tok == "and" and active:
            continue
        else:
            if active:
                nums.add(total + cur)
            cur, total, active = 0, 0, False
    return nums


def _fact_numbers(f: dict) -> set[int]:
    nums = set()
    for s in [f.get("text", ""), f.get("when", "")] + f.get("evidence", []):
        nums |= numbers_in(s)
    return nums


# Small numbers that are part of ordinary phrasing, not claims ("one of", "two brothers", "a third").
_TRIVIAL = set(range(0, 4))


def check(slug: str, *, refresh: bool = False, allow_review: bool = False,
          script_name: str = "script.json") -> tuple[list[str], list[str]]:
    """(problems, warnings). Problems block rendering; warnings go into REVIEW.md for a human."""
    d = episode_dir(slug)
    if refresh:
        research.check(d / "research.json")
    script, res = load(slug, script_name)
    facts = {f["id"]: f for f in res["facts"]}
    problems, warnings = [], []
    # STUDIO.md originality rule: one distinct angle per video, in one sentence, specific to this video
    if len(str(script.get("angle", "")).split()) < 8:
        problems.append("script has no `angle`: one sentence (8+ words) saying what this video shows that no other does")
    for f in res["facts"]:
        if f.get("checked") != "found":
            problems.append(f"fact {f['id']}: evidence {f.get('checked', 'never checked')} on {f['url']}")
    for i, sc in enumerate(scenes(script)):
        where = f"chapter {sc['chapter']} scene {i}"
        if not sc.get("narration") and not sc.get("seconds"):
            problems.append(f"{where}: no narration and no `seconds`")
        if not shots(sc):
            problems.append(f"{where}: no visual")
        for fid in sc.get("facts", []):
            if fid not in facts:
                problems.append(f"{where}: unknown fact {fid}")
        for v in shots(sc):
            if v["type"] == "quote":
                q = facts.get(v.get("fact"))
                if not q or q.get("kind") != "quote":
                    problems.append(f"{where}: quote card needs a fact of kind quote")
                elif research.norm(re.sub(r"[.!?…\s]+", " ", plain(sc["narration"]).replace("...", " "))) != \
                        research.norm(re.sub(r"[.!?…\s]+", " ", q["text"].replace("...", " "))):
                    problems.append(f"{where}: narration is not the quote word for word: {q['text']!r}")
        # numbers said must be in a cited fact
        if sc.get("narration"):
            cited = set().union(*[_fact_numbers(facts[f]) for f in sc.get("facts", []) if f in facts]) \
                if sc.get("facts") else set()
            computed = {int(k): v for k, v in sc.get("computed", {}).items()}
            for n, why in computed.items():
                warnings.append(f"{where}: {n} is computed ({why}); check the sum")
            for n in sorted(numbers_in(sc["narration"]) - _TRIVIAL - set(computed)):
                if n not in cited:
                    msg = f"{where}: the number {n} in {plain(sc['narration'])[:70]!r} is not in its cited facts"
                    (warnings if n < 100 and not sc.get("facts") else problems).append(msg)
    texts_all = [("title", script.get("title", "")), ("youtube_title", script.get("youtube_title", ""))]
    for i, sc in enumerate(scenes(script)):
        texts_all.append((f"chapter {sc['chapter']} scene {i}", plain(sc.get("narration", ""))))
        texts_all += [(f"chapter {sc['chapter']} scene {i} card", str(v.get("text", "")) + " " + str(v.get("kicker", "")))
                      for v in shots(sc)]
    for where, text in texts_all:
        m = CLICHE.search(text)
        if m:
            problems.append(f"{where}: cliché {m.group(0)!r} (STUDIO.md rule 3): say it in this story's own words")
    # owner's split with The Human Experiment (7 Dec 2026): no study-claims here; philosophy and history only
    for i, sc in enumerate(scenes(script)):
        m = STUDY_CLAIM.search(plain(sc.get("narration", "")))
        if m:
            problems.append(f"chapter {sc['chapter']} scene {i}: study-claim {m.group(0)!r}: The Greatness Code cites a "
                            "philosopher's own words or a historical event, not research (that is The Human Experiment)")
    # owner rule (Dec 2026): a non-USD amount needs the dollar figure in the same sentence, or a comparison
    from . import money
    texts = [("title", script.get("title", ""), None), ("youtube_title", script.get("youtube_title", ""), None),
             ("description_intro", script.get("description_intro", ""), None)]
    for i, sc in enumerate(scenes(script)):
        where = f"chapter {sc['chapter']} scene {i}"
        texts.append((where, plain(sc.get("narration", "")), sc))
        texts += [(f"{where} {v['type']} card", " ".join(str(x) for k, x in v.items()
                   if isinstance(x, str) and k not in ("type", "asset", "at", "fit")), sc) for v in shots(sc)]
        if sc.get("usd_none"):
            warnings.append(f"{where}: no USD figure exists, comparison used ({sc['usd_none']})")
    for where, text, sc in texts:
        for sent in money.unconverted(text):
            if not (sc and sc.get("usd_none")):
                problems.append(f"{where}: a non-USD amount without its US-dollar figure: {sent[:90]!r} "
                                f"(add it from money.usd_equivalent or a cited fact, or set `usd_none`)")
    reg = archive.registry()["assets"]
    for aid in used_assets(script):
        a = reg.get(aid)
        if not a:
            problems.append(f"asset {aid}: not in the licence register")
            continue
        if a["status"] == "review":
            (warnings if allow_review else problems).append(
                f"asset {aid}: licence status review ({a['status_reason'][:120]}) — needs `archive approve`")
        elif a["status"] not in ("ok", "approved"):
            problems.append(f"asset {aid}: licence status {a['status']} ({a['status_reason'][:120]})")
        if not archive.local_path(aid, a).exists():
            problems.append(f"asset {aid}: not downloaded (run fetch)")
    return problems, warnings


# ------------------------------------------------------------------ voice

def voice(slug: str, job: Path, script: dict) -> dict:
    """Synthesize every narrated scene; returns timings with words (and key flags) and silent-scene slots."""
    from . import align, tts
    flat = scenes(script)
    segs, seg_scene = [], []
    for i, sc in enumerate(flat):
        if not sc.get("narration"):
            continue
        segs.append({"narration": sc["narration"], "kind": "scene", **({"speed": sc["speed"]} if sc.get("speed") else {})})
        seg_scene.append(i)
    # pause after each segment: the gap to the next narrated scene plus any silent scenes in between
    for k, i in enumerate(seg_scene):
        nxt = seg_scene[k + 1] if k + 1 < len(seg_scene) else len(flat)
        silent = sum(float(flat[j].get("seconds", 0)) for j in range(i + 1, nxt))
        new_chapter = nxt < len(flat) and any(flat[j]["first_in_chapter"] for j in range(i + 1, nxt + 1))
        hold = QUOTE_HOLD if any(v.get("type") == "quote" for v in shots(flat[i])) else 0.0
        segs[k]["pause_after"] = silent + hold + (CHAPTER_GAP if new_chapter else SCENE_GAP)
    wav = job / "voice.wav"
    tts.PRONOUNCE = dict(script.get("pronounce", {}))
    timings = tts.synthesize(segs, VOICE["voice"], VOICE["speed"], wav)
    timings = align.refine(wav, timings)
    # key flags from the *markup*, then clean the word text
    for k, seg in enumerate(segs):
        inside = False
        for w in [w for w in timings["words"] if w["segment"] == k]:
            t = w["text"]
            starts, ends = t.startswith("*") or "*" in t[:2], t.rstrip(".,;:!?\"'").endswith("*")
            w["key"] = inside or starts
            if starts and not ends:
                inside = True
            if ends:
                inside = False
            w["text"] = t.replace("*", "")
    timings["seg_scene"] = seg_scene
    timings["names"] = name_check(segs, timings)
    return timings


NUMBER_WORDS = {"One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"}


def name_check(segs: list[dict], timings: dict) -> list[str]:
    """Every proper noun (capitalised word not opening a sentence, plus SAY_AS / the script's `pronounce` entries) that
    Whisper heard neither as written nor as its respelling goes to REVIEW.md as "check pronunciation" (owner rule,
    Dec 2026). Archaic words in quotes (thou, thee, dost) are checked the same way."""
    from . import tts
    from .align import _norm
    names = {**tts.SAY_AS, **tts.PRONOUNCE}
    out = []
    for k, seg in enumerate(segs):
        timing = timings["segments"][k]
        text = plain(seg["narration"])
        heard = _norm(timing.get("heard", ""))
        found = set(re.findall(r"(?<![.!?]\s)(?<!^)\b([A-Z][a-z]{2,})\b", text))
        found |= {w for w in re.findall(r"\b(thou|thee|thy|dost|hath|art)\b", text, re.I)}
        found |= {n for n in names if re.search(r"(?<!\w)" + re.escape(n) + r"(?!\w)", text, re.I)}
        for name in sorted(found - NUMBER_WORDS):
            said = names.get(name, name)
            if _norm(name) not in heard and _norm(said) not in heard:
                m, s_ = divmod(int(timing["start"]), 60)
                out.append(f"check pronunciation: {name!r} at {m}:{s_:02d} (Whisper heard {timing.get('heard', '')[:80]!r})")
    return out


def timeline(script: dict, timings: dict, end_extra: float = 0.0) -> list[dict]:
    """Start and end of every scene on the video's clock."""
    flat = scenes(script)
    seg_of = {s: k for k, s in enumerate(timings["seg_scene"])}
    segs = timings["segments"]
    out = []
    for i, sc in enumerate(flat):
        if i in seg_of:
            start = max(0.0, segs[seg_of[i]]["start"] - LEAD)
        else:  # silent scene: after the previous narrated scene's last word
            prev = [seg_of[j] for j in range(i) if j in seg_of]
            start = (segs[prev[-1]]["end"] + 0.25) if prev else 0.0
            # stack several silent scenes after one another
            if out and out[-1]["silent"]:
                start = out[-1]["start"] + float(flat[i - 1].get("seconds", 0))
        out.append({"index": i, "start": round(start, 3), "silent": i not in seg_of})
    total = timings["duration"] + end_extra
    for k, s in enumerate(out):
        s["end"] = out[k + 1]["start"] if k + 1 < len(out) else round(total, 3)
    return out


# ------------------------------------------------------------------ music

def _moving_mean(x: np.ndarray, win: int) -> np.ndarray:
    """Centred moving average in O(n) (np.convolve with a seconds-long window is O(n*win): far too slow)."""
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)])
    i = np.arange(len(x))
    lo = np.clip(i - win // 2, 0, len(x))
    hi = np.clip(i + win // 2 + 1, 0, len(x))
    return (c[hi] - c[lo]) / (hi - lo)


def mix(job: Path, script: dict, tl: list[dict], duration: float) -> Path:
    """Music bed: each cue from its chapter on, crossfaded, ducked under the voice (sidechain), louder in silent
    scenes. Output mix.wav = voice + music."""
    flat = scenes(script)
    chap_start = {}
    for s in tl:
        chap_start.setdefault(flat[s["index"]]["chapter"], s["start"])
    cues = sorted(script.get("music", []), key=lambda c: c["from_chapter"])
    voice_wav = job / "voice.wav"
    sr = 48000
    bed = np.zeros(int(duration * sr) + sr, dtype=np.float32)
    reg = archive.registry()["assets"]
    for k, cue in enumerate(cues):
        start = chap_start.get(cue["from_chapter"], 0.0)
        end = chap_start.get(cues[k + 1]["from_chapter"], duration) if k + 1 < len(cues) else duration
        if cue.get("generated"):  # a bed made in code (studio/ambient.py): seeded per video, no licence, no Content ID
            from . import ambient
            src = ambient.make(job / f"bed_{k}.wav", end - start + 4.0,
                               seed=f"{script.get('slug')}:{script.get('title')}:{k}", mood=cue["generated"])
        else:
            src = archive.local_path(cue["asset"], reg[cue["asset"]])
        tmp = job / f"music_{k}.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-ar", str(sr),
                        str(tmp)], check=True)
        audio, _ = sf.read(tmp, dtype="float32")
        tmp.unlink()
        offset = float(cue.get("offset", 0.0))
        need = int((end - start + 3.0) * sr)
        piece = audio[int(offset * sr):]
        while len(piece) < need:  # loop with a short crossfade if a track is shorter than its part
            xf = int(2.0 * sr)
            tail, head = piece[-xf:], audio[:xf]
            ramp = np.linspace(0, 1, xf, dtype=np.float32)
            piece = np.concatenate([piece[:-xf], tail * (1 - ramp) + head * ramp, audio[xf:]])
        piece = piece[:need]
        # the three tracks are mastered at different levels: bring each part to the same loudness
        rms = float(np.sqrt(np.mean(piece[: int((end - start) * sr)] ** 2))) or 1e-6
        piece = piece * min(4.0, 10 ** ((MUSIC_RMS_DB - 20 * np.log10(rms)) / 20))
        # quiet stretches inside a track (a soft intro) vanish under the ducking: lift any 3 s window that sits more
        # than 10 dB under the target, by up to 12 dB, smoothly
        local = np.sqrt(_moving_mean(piece.astype(np.float64) ** 2, int(3.0 * sr))) + 1e-6
        floor = 10 ** ((MUSIC_RMS_DB - 10) / 20)
        lift = _moving_mean(np.clip(floor / local, 1.0, 4.0), int(2.0 * sr)).astype(np.float32)
        piece = np.clip(piece * lift, -1.0, 1.0)
        fade_in = int((0.05 if k == 0 else 2.5) * sr)
        fade_out = int(3.0 * sr)
        env = np.ones(len(piece), dtype=np.float32)
        env[:fade_in] = np.linspace(0, 1, fade_in)
        env[-fade_out:] = np.linspace(1, 0, fade_out)
        a = int(start * sr)
        b = min(len(bed), a + len(piece))
        bed[a:b] += (piece * env)[: b - a]
    # level: louder in silent scenes, normal under narration; the sidechain below ducks it further while speaking
    gain = np.full(len(bed), MUSIC_LEVEL, dtype=np.float32)
    for s in tl:
        if s["silent"]:
            a, b = int(s["start"] * sr), int(s["end"] * sr)
            gain[a:b] = MUSIC_SOLO
    gain = _moving_mean(gain, int(0.6 * sr)).astype(np.float32)
    # the end card: music fades out over the last 4 s. A Short loops into its first frame, so its music holds to the
    # end (only a click-free 0.25 s)
    has_end = any(v.get("type") == "end" for sc in scenes(script) for v in shots(sc))
    tail = int((4.0 if has_end else 0.25) * sr)
    end_i = int(duration * sr)
    gain[end_i - tail:end_i] *= np.linspace(1, 0, tail)
    gain[end_i:] = 0
    bed = bed * gain
    bed_path = job / "music.wav"
    sf.write(bed_path, bed[: end_i], sr)
    out = job / "mix.wav"
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(voice_wav), "-i", str(bed_path), "-filter_complex",
        f"[0:a]aresample={sr},apad=whole_dur={duration:.3f},asplit=2[v][sc];"
        "[1:a][sc]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=450:makeup=1[m];"
        "[v][m]amix=inputs=2:duration=longest:normalize=0[out]",
        "-map", "[out]", "-ar", str(sr), "-ac", "2", str(out)], check=True)
    return out


# ------------------------------------------------------------------ props

def photo_year(a: dict) -> int | None:
    m = re.search(r"\b(1[6-9]\d\d|20\d\d)\b", str(a.get("date", "")))
    return int(m.group(1)) if m else None


def label(a: dict) -> str:
    """The on-screen source line: what it shows, where, when. A modern photo (1950 or later) says when it was
    taken, so a 2017 photo of a 1890s house is never read as period material."""
    if a.get("ai"):
        return "AI-generated illustration · not a historical record"
    date = a.get("date")
    y = photo_year(a)
    if y and y >= 1950:
        date = f"photographed {date}"
    parts = [a.get("depicts") or a["title"], a.get("place"), date]
    return " · ".join(p for p in parts if p)


def frames_photo(m: dict, shot: dict, vertical: bool) -> bool:
    """The one rule for 'whole photo in a box on a blurred copy' (Visuals.tsx Photo uses the same numbers)."""
    if not m.get("w") or not m.get("h"):
        return False
    if min(m["w"], m["h"]) < 1080:  # STUDIO.md rule 5: a small scan is shown whole, never blown up full-screen
        return True
    ar, target = m["w"] / m["h"], (9 / 16 if vertical else 16 / 9)
    if vertical:
        return m["w"] > m["h"] or shot.get("fit") == "frame"
    return shot.get("fit") == "frame" or ar < 0.5 or ar > target * 1.6


def place_shots(scene: dict, words: list[dict]) -> list[tuple[float, float]]:
    """Start/end of each shot in a scene. A shot with "at": "<word>" starts on that spoken word (Whisper time);
    the others share the remaining time equally."""
    shots_, a, b = scene["shots"], scene["start"], scene["end"]
    starts: list[float | None] = [a] + [None] * (len(shots_) - 1)
    inside = [w for w in words if a - 0.2 <= w["start"] < b]
    cursor = 0
    for k, sh in enumerate(shots_[1:], start=1):
        want = re.sub(r"[^a-z0-9']", "", str(sh.get("at", "")).lower())
        if not want:
            continue
        for j in range(cursor, len(inside)):
            if re.sub(r"[^a-z0-9']", "", inside[j]["text"].lower()) == want:
                starts[k] = max(a, inside[j]["start"] - LEAD)
                cursor = j + 1
                break
    # fill the gaps evenly between known starts
    k = 0
    while k < len(starts):
        if starts[k] is None:
            j = k
            while j < len(starts) and starts[j] is None:
                j += 1
            lo, hi = starts[k - 1], (starts[j] if j < len(starts) else b)
            for i in range(k, j):
                starts[i] = lo + (hi - lo) * (i - k + 1) / (j - k + 1)
            k = j
        k += 1
    ends = starts[1:] + [b]
    return [(round(x, 3), round(y, 3)) for x, y in zip(starts, ends)]


def build_props(script: dict, res: dict, timings: dict, tl: list[dict], job_id: str, *, vertical: bool = False,
                end_extra: float = 0.0) -> dict:
    from .tts import caption_groups
    flat = scenes(script)
    facts = {f["id"]: f for f in res["facts"]}
    reg = archive.registry()["assets"]
    media = {}
    for aid in used_assets(script):
        a = reg[aid]
        if a["kind"] in ("photo", "film"):
            media[aid] = {"src": f"jobs/{job_id}/media/{archive.local_path(aid, a).name}", "kind": a["kind"],
                          "w": (a.get("px") or [a.get("width"), a.get("height")])[0],
                          "h": (a.get("px") or [a.get("width"), a.get("height")])[1],
                          "label": label(a), "seconds": a.get("seconds"),
                          "modern": bool(photo_year(a) and photo_year(a) >= 1950), "ai": bool(a.get("ai"))}
    out_scenes = []
    for s in tl:
        sc = flat[s["index"]]
        vis = []
        for v in shots(sc):
            v = dict(v)
            if v["type"] == "quote":
                q = facts[v["fact"]]
                v["text"], v["speaker"], v["when"] = q["text"], q.get("speaker", ""), q.get("when", "")
            if v["type"] == "title":
                v["title"] = sc["chapter_title"]
                v["kicker"] = v.get("kicker") or f"CHAPTER {CHAPTER_WORDS[sc['chapter'] - 1]}"
            vis.append(v)
        scene = {"start": s["start"], "end": s["end"], "chapter": sc["chapter"], "shots": vis, "silent": s["silent"]}
        for v, (a0, b0) in zip(vis, place_shots(scene, timings["words"])):
            v["start"], v["end"] = a0, b0
        out_scenes.append(scene)
    caps = []
    for g in caption_groups(timings["words"], max_words=3 if vertical else 6):
        caps.append({"start": g["start"], "end": g["end"],
                     "words": [{"text": w["text"], "start": w["start"], "end": w["end"], "key": w.get("key", False)}
                               for w in g["words"]]})
    chapters = []
    for s in tl:
        sc = flat[s["index"]]
        if sc["first_in_chapter"]:
            chapters.append({"title": sc["chapter_title"] or "Introduction", "start": s["start"]})
    duration = timings["duration"] + end_extra
    return {"fps": FPS, "durationInFrames": int(round(duration * FPS)), "audio": f"jobs/{job_id}/mix.wav",
            "title": script["title"], "person": script.get("person", ""), "scenes": out_scenes,
            "captions": caps, "media": media, "chapters": chapters}


# ------------------------------------------------------------------ render

def render(job: Path, props: dict, job_id: str, composition: str, media_ids: list[str]) -> Path:
    from .render import _browser_args
    public_job = VIDEO_DIR / "public" / "jobs" / job_id
    (public_job / "media").mkdir(parents=True, exist_ok=True)
    shutil.copy(job / "mix.wav", public_job / "mix.wav")
    reg = archive.registry()["assets"]
    for aid in media_ids:
        a = reg[aid]
        if a["kind"] in ("photo", "film"):
            p = archive.local_path(aid, a)
            dst = public_job / "media" / p.name
            if not dst.exists():
                try:
                    dst.hardlink_to(p)
                except OSError:
                    shutil.copy(p, dst)
            blur = dst.with_name(dst.stem + ".blur.jpg")  # the backdrop behind framed photos/cards, blurred once here
            if a["kind"] == "photo" and not blur.exists():
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(p), "-vf",
                                "scale=480:-2,gblur=sigma=9", "-q:v", "3", str(blur)], check=True)
    props_path = job / "props.json"
    write_json(props_path, props)
    raw = job / "raw.mp4"
    cmd = ["npx", "remotion", "render", "src/index.ts", composition, str(raw), f"--props={props_path}",
           "--codec=h264", "--crf=17", "--log=error", "--concurrency=4", *_browser_args()]
    try:
        subprocess.run(cmd, cwd=VIDEO_DIR, check=True)
    finally:
        shutil.rmtree(public_job, ignore_errors=True)
    final = job / "final.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)], check=True)
    raw.unlink(missing_ok=True)
    return final


def qc(video: Path, job: Path, size: tuple[int, int], n_frames: int = 12) -> list[str]:
    probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json",
                                       str(video)], capture_output=True, text=True, check=True).stdout)
    v = next((s for s in probe["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
    dur = float(probe["format"]["duration"])
    problems = []
    if not v or (int(v["width"]), int(v["height"])) != size:
        problems.append(f"video is not {size[0]}x{size[1]}")
    if not a:
        problems.append("no audio stream")
    # loudness of the final file
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    if m and not -16 <= float(m[-1]) <= -12:
        problems.append(f"integrated loudness {m[-1]} LUFS (target -14)")
    frames = job / "frames"
    shutil.rmtree(frames, ignore_errors=True)
    frames.mkdir()
    for i in range(n_frames):
        t = 1.0 + (dur - 2.0) * i / max(1, n_frames - 1)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                        "-vf", "scale=640:-1", str(frames / f"f{i:02d}_{t:06.1f}s.jpg")], check=True)
    return problems


# ------------------------------------------------------------------ quality gate (retention / readability)

def quality(script: dict, props: dict, *, vertical: bool) -> list[str]:
    """Things the first review found by eye, checked by numbers. Each one blocks the upload (REVIEW.md lists it as
    blocking) unless the script waives it with a reason: "qa_ok": {"<rule>": "why"}."""
    waived = script.get("qa_ok", {})
    out: list[tuple[str, str]] = []
    shots = []  # (type, asset, fit, start, end)
    media = props.get("media", {})
    for sc in props["scenes"]:
        n = max(1, len(sc["shots"]))
        for k, sh in enumerate(sc["shots"]):
            a = sh.get("start", sc["start"] + (sc["end"] - sc["start"]) * k / n)
            b = sh.get("end", sc["start"] + (sc["end"] - sc["start"]) * (k + 1) / n)
            framed = sh["type"] == "photo" and frames_photo(media.get(sh.get("asset"), {}), sh, vertical)
            shots.append((sh["type"], sh.get("asset"), "frame" if framed else None, a, b))
    total = props["durationInFrames"] / props["fps"]
    words = [w for c in props["captions"] for w in c["words"]]
    # first words: a hook cannot wait
    if words and words[0]["start"] > 0.6:
        out.append(("hook", f"the first word comes at {words[0]['start']:.1f} s; start talking at once"))
    # one picture on screen too long
    hold = 5.0 if vertical else 9.0
    for ty, aid, _, a, b in shots:
        if ty in ("photo", "film") and b - a > hold:
            out.append(("hold", f"{aid} stays {b - a:.1f} s at {_ts(a)} (max {hold:.0f} s): split it into shots"))
    # the same photo again and again
    from collections import Counter
    # (per scene: detail shots of one photo inside a scene count once)
    reps = Counter(aid for sc in props["scenes"] for aid in {sh.get("asset") for sh in sc["shots"] if sh["type"] == "photo"})
    for aid, n in reps.items():
        if n > (2 if vertical else 3):
            out.append(("repeat", f"{aid} is used in {n} scenes"))
    # framed photos (small box on blur) feel like a slideshow when they dominate
    if not vertical:
        framed = sum(b - a for ty, aid, fit, a, b in shots if ty == "photo" and fit == "frame")
        if framed > 0.3 * total:
            out.append(("framed", f"framed photos fill {framed / total:.0%} of the video (max 30%)"))
    # quotes must be readable in full: time on screen after the last word of the quote
    for sc in props["scenes"]:
        if any(sh["type"] == "quote" for sh in sc["shots"]):
            last = max((w["end"] for w in words if sc["start"] <= w["start"] < sc["end"]), default=sc["start"])
            if sc["end"] - last < 1.5:
                out.append(("quote", f"quote at {_ts(sc['start'])} leaves only {sc['end'] - last:.1f} s to read"))
    # a number needs time to land
    for ty, _, _, a, b in shots:
        if ty == "stat" and b - a < 4.0:
            out.append(("stat", f"stat card at {_ts(a)} is up {b - a:.1f} s (min 4 s)"))
    # lesson cards are static: keep them short
    for ty, _, _, a, b in shots:
        if ty == "lesson" and b - a > 7.0:
            out.append(("lesson", f"lesson card at {_ts(a)} lasts {b - a:.1f} s (max 7 s)"))
    # no silent slideshow (docs/ypp-plan.md, Greatness): photos without narration for more than 4 s, unless the scene
    # is marked as a deliberate beat ("beat": "why") in the script
    flat = scenes(script)
    placed = []  # (scene index, type, start, end)
    for i, sc in enumerate(props["scenes"]):
        n = max(1, len(sc["shots"]))
        for j, sh in enumerate(sc["shots"]):
            placed.append((i, sh["type"], sh.get("start", sc["start"] + (sc["end"] - sc["start"]) * j / n),
                           sh.get("end", sc["start"] + (sc["end"] - sc["start"]) * (j + 1) / n)))
    beat = lambda i: i < len(flat) and bool(flat[i].get("beat"))
    edges = [(0.0, 0.0)] + sorted((w["start"], w["end"]) for w in words) + [(total, total)]
    for (_, g0), (g1, _) in zip(edges, edges[1:]):
        if g1 - g0 <= 4.0:
            continue
        photo = sum(min(b, g1) - max(a, g0) for i, ty, a, b in placed
                    if ty == "photo" and not beat(i) and min(b, g1) > max(a, g0))
        if photo > 4.0:
            out.append(("slideshow", f"{photo:.1f} s of photos without narration at {_ts(g0)} (max 4 s; mark a "
                                     "deliberate beat with \"beat\": \"why\")"))
        elif g1 - g0 > 6.0 and not any(beat(i) for i, _, a, b in placed if a < g1 and b > g0) \
                and not any(ty in ("film", "end") for _, ty, a, b in placed if a < g1 and b > g0):
            out.append(("silence", f"{g1 - g0:.1f} s without narration at {_ts(g0)}"))
    # STUDIO.md rule 6: no slogan card as the ending, and the Short ends on picture/voice, not a lesson card
    if vertical and shots and shots[-1][0] in ("words", "lesson"):
        out.append(("ending", "the Short ends on a text card; end on the story's own picture"))
    # AI images never open or close a video (owner, 8 Dec 2026)
    media_ai = {aid for aid, m in media.items() if m.get("ai")}
    if shots and (shots[0][1] in media_ai or shots[-1][1] in media_ai):
        out.append(("ai-frame", "an AI illustration is the first or last picture; open and close on real material"))
    if vertical:
        # owner, Dec 2026 (all channels): Shorts resolve what they set up, about 60-90 s, up to YouTube's 3 min
        if total > 180:
            out.append(("length", f"the Short is {total:.1f} s (YouTube's limit is 3 min)"))
        elif total < 40:
            out.append(("length", f"the Short is only {total:.1f} s; does it pay off what it sets up?"))
        if shots and shots[-1][0] in ("brand", "end"):
            out.append(("loop", "the Short ends on a brand/end card; end on the last line so it loops"))
        if shots and shots[0][0] == "photo" and shots[0][3] == 0 and shots[0][4] > 3.5:
            out.append(("hook", "the Short opens on one photo for more than 3.5 s; open on the quote, number or a "
                                "fast cut"))
    title = script.get("youtube_title", script["title"])
    if len(title) > 70:
        out.append(("title", f"title is {len(title)} characters; YouTube cuts it after about 70"))
    return [f"quality ({r}): {msg}" for r, msg in out if r not in waived]


# ------------------------------------------------------------------ description + review

def _ts(t: float) -> str:
    t = int(t)
    return f"{t // 3600}:{t // 60 % 60:02d}:{t % 60:02d}" if t >= 3600 else f"{t // 60}:{t % 60:02d}"


def describe(script: dict, res: dict, props: dict, *, short: bool = False, long_title: str = "") -> str:
    reg = archive.registry()["assets"]
    used = used_assets(script)
    lines = [script.get("description_intro", "").strip()]
    if short and long_title:
        lines += ["", f"The full story: \"{long_title}\" on this channel."]
    if not short and len(props["chapters"]) >= 3:
        lines += ["", "Chapters"]
        for i, c in enumerate(props["chapters"]):
            lines.append(f"{_ts(0 if i == 0 else c['start'])} {c['title']}")
    cited = []
    for sc in scenes(script):
        for fid in sc.get("facts", []):
            if fid not in cited:
                cited.append(fid)
    facts = {f["id"]: f for f in res["facts"]}
    urls = []
    for fid in cited:
        u = facts[fid]["url"]
        if u not in urls:
            urls.append(u)
    names = res.get("sources", {})
    def source_name(u: str) -> str:
        for key, pat in [("kelly", "gutenberg"), ("nps", "nps.gov"), ("nasa_tunnel", "tunnel.html"),
                         ("nasa_results", "results.html"), ("nasm", "airandspace"), ("nara_film", "archive.org")]:
            if pat in u and key in names:
                return names[key]
        return ""
    lines += ["", "Sources"]
    for u in urls:
        n = source_name(u)
        lines.append(f"• {n + ': ' if n else ''}{u}")
    visual = [reg[aid] for aid in used if reg[aid]["kind"] in ("photo", "film")]
    lines += ["", "Images (cropped, graded and slowly zoomed)"]
    groups: dict[str, list[str]] = {}
    for a in visual:
        if a["license_code"] in ("pd", "cc0"):  # no attribution required by law; credited anyway, grouped by archive
            lic = {"pd": "public domain", "cc0": "CC0"}[a["license_code"]]
            groups.setdefault(f"{a.get('origin') or 'Wikimedia Commons'} ({lic})", []).append(
                a.get("depicts") or a["title"])
        else:  # CC BY: the full attribution with licence link is required
            lines.append("• " + archive.credit_line(a))
    for head, items in groups.items():
        lines.append(f"• {head}: " + "; ".join(items))
    music = [reg[aid] for aid in used if aid in reg and reg[aid]["kind"] == "music"]
    if music:
        lines += ["", "Music"]
        lines += ["• " + archive.credit_line(a) for a in music]
    if any(c.get("generated") for c in script.get("music", [])):
        lines += ["", "Music", "• Original music made in code for this channel"]
    lines += ["", " ".join(x for x in (disclosure(script), script.get("film_note", "")) if x)]
    if script.get("hashtags"):
        lines += ["", " ".join(script["hashtags"])]
    text = "\n".join(lines).strip() + "\n"
    if len(text) > 5000:
        raise SystemExit(f"Description is {len(text)} characters; YouTube allows 5000. Shorten the credits.")
    return text


CHECKLIST = [
    ("Concrete source page and rights status documented for every asset",
     lambda c: all((a.get("source_page") or a.get("file_url", "").startswith("repo:")) and a.get("status")
                   for a in c["assets"])),
    ("Licence allows commercial use, editing and distribution (PD, CC0 or CC BY only; no SA/NC/ND)",
     lambda c: all((a["license_code"] in ("pd", "cc0", "cc-by") and a["status"] in ("ok", "approved"))
                   or (a["license_code"] == "owner-ai" and a["status"] == "approved")  # the owner's own AI images
                   for a in c["assets"])),
    ("Original sound, music, third-party rights and personality rights checked", None),
    ("Original script, verified facts, own narrative angle and relevant archive material",
     lambda c: not c["fact_problems"]),
    ("Credits in the description (music, sources, licence links, changes)", lambda c: c["description_ok"]),
    ("No misleading quotes or fake reconstructions presented as fact", lambda c: not c["quote_problems"]),
    ("Advertiser-friendliness and AI label checked; YouTube Studio Checks run", None),
    ("Project files, permissions, licence evidence, metadata and research saved", None),
]


def review_md(slug: str, script: dict, problems: list[str], warnings: list[str], description: str,
              video: Path, frames: Path) -> str:
    reg = archive.registry()["assets"]
    assets = [dict(reg[a], id=a) for a in used_assets(script)]
    ctx = {"assets": assets,
           "fact_problems": [p for p in problems if p.startswith("fact") or "number" in p],
           "quote_problems": [p for p in problems if "quote" in p],
           "description_ok": all(archive.credit_line(a).split(" · ")[0] in description for a in assets)}
    lines = [f"# REVIEW: {script['title']}", "", f"Rendered {dt.datetime.now().strftime('%Y-%m-%d %H:%M')} · "
             f"`{video.name}` · frames in `{frames.name}/`", "",
             "Upload stays blocked until every box is ticked by a human.", "", "## Pre-publication checklist", ""]
    for text, test in CHECKLIST:
        if test is None:
            lines.append(f"- [ ] {text} *(human)*")
        else:
            ok = test(ctx)
            lines.append(f"- [{' ' if not ok else 'x'}] {text} *({'automatic: passed' if ok else 'automatic: FAILED'})*")
    lines += ["", "## Things only a human can judge", "",
              "- [ ] Watch it once with sound: voice pace, music level, captions in sync",
              "- [ ] Every on-screen label (what · where · when) matches its photo",
              "- [ ] No photo or film is presented as a different event, place or date than its label says",
              "- [ ] The lessons follow from the story and do not overclaim",
              "- [ ] Music: after upload, release any Content ID claim (the credit is in the description)",
              "- [ ] Upload as private; add the AI disclosure (altered/synthetic: AI voice and labelled AI illustrations) in Studio", ""]
    if problems or warnings:
        lines += ["## Open points", ""] + [f"- **blocking:** {p}" for p in problems] + [f"- {w}" for w in warnings] + [""]
    lines += ["## Assets and licences", "", "| id | licence | status | source |", "|---|---|---|---|"]
    for a in assets:
        lines.append(f"| {a['id']} | {a['license']} | {a['status']} | {a['source_page']} |")
    return "\n".join(lines) + "\n"


# ------------------------------------------------------------------ the whole run

def make(slug: str, *, script_name: str = "script.json", vertical: bool = False, allow_review: bool = False,
         refresh: bool = False, skip_voice: bool = False, reuse_video: bool = False, dry: bool = False) -> Path:
    """reuse_video: keep the last rendered video (needs --skip-voice) and only redo QC, description and REVIEW.md.
    dry: voice, timeline and the quality gate only (minutes, not an hour), no render."""
    problems, warnings = check(slug, refresh=refresh, allow_review=allow_review, script_name=script_name)
    if problems:
        raise SystemExit("Not rendering, fix these first:\n  " + "\n  ".join(problems))
    script, res = load(slug, script_name)
    name = Path(script_name).stem
    job_id = f"{slug}-{name}"
    job = OUT / job_id
    job.mkdir(parents=True, exist_ok=True)
    if skip_voice and (job / "timings.json").exists():
        timings = read_json(job / "timings.json")
    else:
        timings = voice(slug, job, script)
        write_json(job / "timings.json", timings)
    warnings += timings.get("names", [])
    for n in timings.get("names", []):
        print("  " + n)
    end_extra = float(scenes(script)[-1].get("seconds", 0)) if not scenes(script)[-1].get("narration") else 0.0
    tl = timeline(script, timings, end_extra)
    duration = timings["duration"] + end_extra
    mix(job, script, tl, duration)
    props = build_props(script, res, timings, tl, job_id, vertical=vertical, end_extra=end_extra)
    from .tts import write_srt
    write_srt(timings["words"], job / "captions.srt")
    from . import originality
    q = quality(script, props, vertical=vertical)
    if "originality" not in script.get("qa_ok", {}):
        q += originality.check(slug, script_name, script, vertical=vertical)
    write_json(job / "props.json", props)
    if dry:
        print("\n".join(q) or "quality gate: nothing to fix")
        print(f"duration {duration:.1f} s; props in {job / 'props.json'}")
        return job / "props.json"
    problems += q
    comp, size = ("GreatnessShort", (1080, 1920)) if vertical else ("Greatness", (1920, 1080))
    final_name = job / f"{slug}{'' if name == 'script' else '-' + name}.mp4"
    if not (reuse_video and skip_voice and final_name.exists()):
        video = render(job, props, job_id, comp, used_assets(script))
        video.replace(final_name)
    problems += qc(final_name, job, size)
    # a Short points to its long video when there is one (a standalone pilot Short has none yet)
    long_title = load(slug)[0]["title"] if vertical and (episode_dir(slug) / "script.json").exists() else ""
    desc = describe(script, res, props, short=vertical, long_title=long_title)
    (job / "description.txt").write_text(desc, encoding="utf-8")
    reg = archive.registry()["assets"]
    (job / "credits.txt").write_text("\n".join(archive.credit_line(reg[aid]) for aid in used_assets(script)) + "\n",
                                     encoding="utf-8")
    write_json(job / "metadata.json", {"title": script.get("youtube_title", script["title"]),
                                       "tags": script.get("tags", []), "description_file": "description.txt",
                                       "privacy": "private", "made_for_kids": False,
                                       "synthetic_media": True, "duration": round(duration, 2)})
    (job / "REVIEW.md").write_text(review_md(slug, script, problems, warnings, desc, final_name, job / "frames"),
                                   encoding="utf-8")
    return final_name
