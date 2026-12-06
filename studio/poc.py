"""Phase 1 proof of concept: a ~40 second conversation of the two rigged hosts on DEMO data.

Each script line carries behaviour tags the animation engine reads (video/src/show/behavior.ts):
  act   what the speaker is doing: calm, warm, question, explain, skeptical, agree, concern, enthusiastic
  look  where the speaker looks: audience (camera) or host (the other host)
  react what the listener does meanwhile: listen, nod, agree, skeptical, smile
  shot  camera: wide, medium, close, split, chart:index, chart:sectors
In production these tags come from the script writer together with the words.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import time
from pathlib import Path

import numpy as np
import soundfile as sf

from . import align, lipsync, tts
from .config import OUT_DIR, VIDEO_DIR, write_json
from .hosttest import DEMO, VOICES

FPS = 30
TURN_GAP = 0.3

SCRIPT = [
    {"speaker": "nolan", "act": "calm", "look": "audience", "react": "smile", "shot": "wide",
     "text": "Good morning, and welcome to The Market Room. I'm Nolan Reed."},
    {"speaker": "maya", "act": "warm", "look": "audience", "react": "listen", "shot": "medium",
     "text": "And I'm Maya Chen. Quick note: every number in this clip is demo data, made up to test the studio."},
    {"speaker": "nolan", "act": "question", "look": "host", "react": "listen", "shot": "chart:index",
     "text": "So, Maya. Our demo index closed up 1.2%. Was that one big stock, or the whole market?"},
    {"speaker": "maya", "act": "explain", "look": "host", "react": "agree", "shot": "chart:sectors",
     "text": "Mostly the whole market. Eight of ten demo sectors finished higher, and that breadth matters more than the headline number."},
    {"speaker": "nolan", "act": "skeptical", "look": "host", "react": "listen", "shot": "close",
     "text": "Then why did the two weakest sectors fall?"},
    {"speaker": "maya", "act": "concern", "look": "host", "react": "nod", "shot": "split",
     "text": "We can't say yet. The data shows that they fell, not why. That's what we'll check tomorrow."},
    {"speaker": "nolan", "act": "warm", "look": "audience", "react": "smile", "shot": "wide",
     "text": "Fair enough. That's The Market Room. See you tomorrow."},
]


def _envelope(audio: np.ndarray, sr: int) -> list[float]:
    hop = sr // FPS
    rms = np.array([np.sqrt(np.mean(audio[i:i + hop] ** 2)) if len(audio[i:i + hop]) else 0.0 for i in range(0, len(audio), hop)])
    peak = np.percentile(rms[rms > 0], 97) if (rms > 0).any() else 1.0
    return [round(float(min(1.0, r / peak)), 3) for r in rms]


def voice(job: Path) -> dict:
    sr = 24000
    lead, tail = 0.7, 1.2
    clips, lines, t = [], [], lead
    for i, line in enumerate(SCRIPT):
        v = VOICES[line["speaker"]]
        wav = job / f"line{i}.wav"
        timings = tts.synthesize([{"narration": line["text"], "kind": line["speaker"]}], v["voice"], v["speed"], wav)
        timings = align.refine(wav, timings)
        audio, sr = sf.read(wav, dtype="float32")
        a = max(0, int((tts.LEAD_IN - 0.08) * sr))
        b = len(audio) - max(0, int((tts.TAIL - 0.12) * sr))
        audio = audio[a:b]
        shift = t - a / sr
        words = []
        for w in timings["words"]:
            ww = {"text": w["text"], "start": round(float(w["start"]) + shift, 3), "end": round(float(w["end"]) + shift, 3)}
            ww["vis"] = lipsync.timed(ww)
            words.append(ww)
        lines.append({**line, "start": round(t, 3), "end": round(t + len(audio) / sr, 3), "words": words})
        clips.append((line["speaker"], int(t * sr), audio))
        t += len(audio) / sr + TURN_GAP
    n = int((t - TURN_GAP + tail) * sr)
    tracks = {h: np.zeros(n, dtype=np.float32) for h in ("nolan", "maya")}
    for who, at, audio in clips:
        tracks[who][at:at + len(audio)] += audio
    for h, tr in tracks.items():  # separate audio track per host (for mixing and the mouth's openness)
        sf.write(job / f"{h}.wav", tr, sr)
    mix = tracks["nolan"] + tracks["maya"]
    sf.write(job / "voice.wav", mix, sr)
    data = {"duration": round(n / sr, 3), "lines": lines,
            "env": {h: _envelope(tr, sr) for h, tr in tracks.items()}}
    write_json(job / "voice.json", data)
    return data


def make(skip_voice: bool = False, only: str | None = None) -> Path:
    job = OUT_DIR / "poc"
    job.mkdir(parents=True, exist_ok=True)
    data = json.loads((job / "voice.json").read_text()) if skip_voice and (job / "voice.json").exists() else voice(job)
    props = {"job": "poc", **data, "demo": DEMO}
    write_json(job / "props.json", props)
    public = VIDEO_DIR / "public" / "jobs" / "poc"
    public.mkdir(parents=True, exist_ok=True)
    shutil.copy(job / "voice.wav", public / "voice.wav")
    from .render import _browser_args
    report = []
    for comp, name in (("Podcast", "poc-16x9.mp4"), ("PodcastShort", "poc-9x16.mp4")):
        if only and only not in name:
            continue
        raw = job / f"raw-{name}"
        t0 = time.time()
        subprocess.run(["npx", "remotion", "render", "src/index.ts", comp, str(raw), f"--props={job / 'props.json'}",
                        "--codec=h264", "--crf=18", "--log=error", *_browser_args()], cwd=VIDEO_DIR, check=True)
        secs = time.time() - t0
        final = job / name
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)], check=True)
        raw.unlink(missing_ok=True)
        report.append(f"{name}: {data['duration']:.1f} s video rendered in {secs:.0f} s ({secs / data['duration']:.1f} s per video second)")
    shutil.rmtree(public, ignore_errors=True)
    (job / "render-times.txt").write_text("\n".join(report) + "\n")
    print("\n".join(report))
    return job
