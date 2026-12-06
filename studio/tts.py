"""Voice-over with Kokoro (local, Apache-2.0, free for commercial use) plus word timings.

Each segment is synthesized separately, so segment boundaries are exact. Word timings
inside a segment are first estimated from character weights; studio/align.py then replaces
them with times measured by Whisper where the transcript matches the script.
"""
from __future__ import annotations

import re
from pathlib import Path

import numpy as np
import soundfile as sf

from .config import MODELS_DIR

LEAD_IN = 0.35     # seconds of silence before the first word
GAP = 0.12         # pause between segments
TAIL = 0.6         # silence after the last word

_kokoro = None


def _engine():
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        model = MODELS_DIR / "kokoro-v1.0.onnx"
        voices = MODELS_DIR / "voices-v1.0.bin"
        if not model.exists():
            raise SystemExit("Kokoro model missing. Run scripts/setup.sh first.")
        _kokoro = Kokoro(str(model), str(voices))
    return _kokoro


_MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"

_ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
         "sixteen seventeen eighteen nineteen").split()
_TENS = {2: "twenty", 3: "thirty", 4: "forty", 5: "fifty", 6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety"}
_ORD_IRREGULAR = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth",
                  "nine": "ninth", "twelve": "twelfth"}


def ordinal_words(n: int) -> str:
    """1 -> "first", 8 -> "eighth", 22 -> "twenty-second" (1-99)."""
    if n < 20:
        parts = [_ONES[n]]
    else:
        tens, ones = divmod(n, 10)
        parts = [_TENS[tens]] + ([_ONES[ones]] if ones else [])
    last = parts[-1]
    parts[-1] = _ORD_IRREGULAR.get(last) or (last[:-1] + "ieth" if last.endswith("y") else last + "th")
    return "-".join(parts)


def _spoken_dates(t: str) -> str:
    """Dates and ordinals as words, so the voice says "the eighth of October" and never "8" or "t h"."""
    day = r"(\d{1,2})(?:st|nd|rd|th)?"
    # "8 Oct", "Oct. 8" -> full month name first
    abbr = {"Jan": "January", "Feb": "February", "Mar": "March", "Apr": "April", "Jun": "June", "Jul": "July",
            "Aug": "August", "Sep": "September", "Sept": "September", "Oct": "October", "Nov": "November",
            "Dec": "December"}
    ab = "|".join(abbr)
    t = re.sub(rf"\b{day}\s+({ab})\b", lambda m: m[0].split()[0] + " " + abbr[m[2]], t)
    t = re.sub(rf"\b({ab})\b\.?\s+(?=\d{{1,2}}\b)", lambda m: abbr[m[1]] + " ", t)
    ok = lambda d: 1 <= int(d) <= 31
    # "8 October", "8th of October", "the 8 October" -> "the eighth of October"
    t = re.sub(rf"\b(?:[Tt]he\s+)?{day}\s+(?:of\s+)?({_MONTHS})\b",
               lambda m: f"the {ordinal_words(int(m[1]))} of {m[2]}" if ok(m[1]) else m[0], t)
    # "October 8", "October 8th, 1784" -> "October eighth" (a four-digit year is left alone)
    t = re.sub(rf"\b({_MONTHS})\s+{day}\b(?![\d.,]\d)",
               lambda m: f"{m[1]} {ordinal_words(int(m[2]))}" if ok(m[2]) else m[0], t)
    # any other "10th", "21st", "the 3rd" -> "tenth", "twenty-first", "the third"
    return re.sub(r"\b(\d{1,2})(st|nd|rd|th)\b", lambda m: ordinal_words(int(m[1])) if int(m[1]) > 0 else m[0], t)



# Words the voice says wrong as written, and a spelling it says right ("Pokémon" came out as "PAH-kay-mun").
SAY_AS = {"pokémon": "Pokemon", "Pénaud": "Paynoh", "Penaud": "Paynoh", "Lilienthal": "Lilly-en-tahl",
          "Hunaudières": "Oonoh-dyair", "Archdeacon": "Arch-deacon",
          "Wernher": "Verner"}


def speakable(text: str) -> str:
    """Make numbers and symbols read naturally. *keyword* markup (gold captions) is not spoken."""
    t = _spoken_dates(text.replace("*", ""))
    for word, said in SAY_AS.items():
        t = re.sub(re.escape(word), said, t, flags=re.I)
    # "$3.6 million" / "$3.6M" -> "3.6 million dollars" (the amount first, then "dollars")
    scale = {"k": "thousand", "m": "million", "b": "billion", "bn": "billion", "t": "trillion"}
    t = re.sub(r"\$(\d[\d,]*(?:\.\d+)?)\s?(thousand|million|billion|trillion|bn|[KMBT])\b",
               lambda m: f"{m[1]} {scale.get(m[2].lower(), m[2].lower())} dollars", t, flags=re.I)
    t = re.sub(r"\$(\d[\d,]*(?:\.\d+)?)", r"\1 dollars", t)
    t = re.sub(r"(\d)%", r"\1 percent", t)
    t = re.sub(r"(\d),(\d{3})", r"\1\2", t)
    t = t.replace("&", " and ")
    t = t.replace("ETF", "E T F")
    return re.sub(r"\s+", " ", t).strip()


def _word_weights(words: list[str]) -> list[float]:
    weights = []
    for w in words:
        spoken = speakable(w)
        weight = max(len(re.sub(r"[^\w]", "", spoken)), 1) + 1.5
        if w.endswith((".", "!", "?")):
            weight += 4.0
        elif w.endswith((",", ";", ":")):
            weight += 2.0
        weights.append(weight)
    return weights


def synthesize(segments: list[dict], voice: str, speed: float, out_wav: Path) -> dict:
    kokoro = _engine()
    sr_out = None
    chunks: list[np.ndarray] = []
    t = LEAD_IN
    seg_timings = []
    words_out = []
    for i, seg in enumerate(segments):
        text = seg["narration"].strip()
        audio, sr = kokoro.create(speakable(text), voice=voice, speed=speed, lang="en-us")
        sr_out = sr_out or sr
        if not chunks:
            chunks.append(np.zeros(int(LEAD_IN * sr), dtype=np.float32))
        dur = len(audio) / sr
        start, end = t, t + dur
        words = text.split()
        weights = _word_weights(words)
        total = sum(weights)
        cursor = start
        for w, wt in zip(words, weights):
            wd = dur * wt / total
            words_out.append({"text": w, "start": round(cursor, 3), "end": round(cursor + wd, 3), "segment": i})
            cursor += wd
        seg_timings.append({"index": i, "kind": seg["kind"], "start": round(start, 3), "end": round(end, 3)})
        chunks.append(audio.astype(np.float32))
        gap = seg.get("pause_after", GAP) if i < len(segments) - 1 else TAIL
        chunks.append(np.zeros(int(gap * sr), dtype=np.float32))
        t = end + gap
    wav = np.concatenate(chunks)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out_wav, wav, sr_out)
    return {"duration": round(len(wav) / sr_out, 3), "segments": seg_timings, "words": words_out}


def caption_groups(words: list[dict], max_words: int = 3) -> list[dict]:
    """Group words into short on-screen captions, never crossing a sentence end or segment."""
    groups, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or cur[-1]["segment"] != w["segment"]):
            groups.append(cur)
            cur = []
        cur.append(w)
        if w["text"].endswith((".", "!", "?", ",")):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return [{"text": " ".join(x["text"] for x in g), "start": g[0]["start"], "end": g[-1]["end"],
             "words": g} for g in groups]


def _srt_time(t: float) -> str:
    ms = int(round(max(0.0, t) * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def write_srt(words: list[dict], path: Path, max_chars: int = 84, max_sec: float = 6.5) -> Path:
    """Closed captions for YouTube from the measured word times: up to two lines of about 42 characters, cut at a
    sentence end, a segment change, or when a cue gets too long (but never leaving 1-2 words of a sentence alone)."""
    def sentence_left(i: int) -> int:
        n = 0
        for w in words[i:]:
            n += 1
            if w["text"].endswith((".", "!", "?")) or w["segment"] != words[i]["segment"]:
                break
        return n

    cues, cur = [], []
    for i, w in enumerate(words):
        if cur:
            text = " ".join(x["text"] for x in cur + [w])
            too_long = len(text) > max_chars or w["end"] - cur[0]["start"] > max_sec
            if cur[-1]["segment"] != w["segment"] or (too_long and (sentence_left(i) > 2 or len(text) > max_chars + 24)):
                cues.append(cur)
                cur = []
        cur.append(w)
        if w["text"].endswith((".", "!", "?")):
            cues.append(cur)
            cur = []
    if cur:
        cues.append(cur)
    out = []
    for i, c in enumerate(cues):
        text = " ".join(x["text"] for x in c)
        if len(text) > max_chars // 2:  # two balanced lines
            cut = min((k for k in range(len(text)) if text[k] == " "), key=lambda k: abs(k - len(text) / 2))
            text = text[:cut] + "\n" + text[cut + 1:]
        start_t = c[0]["start"]
        end = max(c[-1]["end"] + 0.2, start_t + 0.6)
        if i + 1 < len(cues):
            end = min(end, cues[i + 1][0]["start"])
        out.append(f"{i + 1}\n{_srt_time(start_t)} --> {_srt_time(end)}\n{text}\n")
    path.write_text("\n".join(out), encoding="utf-8")
    return path
