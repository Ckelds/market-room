"""Phase 0 host test: a 20-second two-host exchange on DEMO data (no real numbers), 16:9 and 9:16.

Each line is voiced with its host's Kokoro voice, Whisper measures the word times (captions, speaking indicator),
and the audio envelope drives the waveform. The host pictures are the owner's approved images in assets/hosts/.
"""
from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

from . import align, tts
from .config import OUT_DIR, ROOT, VIDEO_DIR, write_json

FPS = 30
VOICES = {"nolan": {"voice": "am_michael", "speed": 1.0}, "maya": {"voice": "af_heart", "speed": 1.0}}
TURN_GAP = 0.32  # pause between speakers

# Illustrative only: "Demo Index" and its sectors do not exist. Every frame says DEMO.
SCRIPT = [
    {"speaker": "nolan", "text": "Good morning. I'm Nolan Reed, and this is The Market Room."},
    {"speaker": "maya", "text": "And I'm Maya Chen. Everything on screen today is demo data."},
    {"speaker": "nolan", "text": "Maya, our demo index closed up 1.2%. What stands out?"},
    {"speaker": "maya", "text": "The move was broad. Eight of ten demo sectors finished higher."},
]

DEMO = {
    "label": "DEMO · ILLUSTRATIVE DATA",
    "index": {"name": "Demo Index", "change_pct": 1.2,
              "path": [100, 99.7, 99.9, 100.3, 100.1, 100.6, 100.5, 100.9, 101.0, 100.8, 101.1, 101.2]},
    "sectors": [["A", 2.1], ["B", 1.6], ["C", 1.4], ["D", 1.1], ["E", 0.9], ["F", 0.7], ["G", 0.5], ["H", 0.2],
                ["I", -0.3], ["J", -0.8]],
}


def _voice_lines(job: Path) -> tuple[Path, list[dict], float]:
    pieces, lines, t, sr = [], [], 0.0, 24000
    for i, line in enumerate(SCRIPT):
        v = VOICES[line["speaker"]]
        wav = job / f"line{i}.wav"
        timings = tts.synthesize([{"narration": line["text"], "kind": line["speaker"]}], v["voice"], v["speed"], wav)
        timings = align.refine(wav, timings)
        audio, sr = sf.read(wav, dtype="float32")
        # trim the per-line lead-in/tail so the hosts answer each other at podcast pace
        a = max(0, int((tts.LEAD_IN - 0.08) * sr))
        b = len(audio) - max(0, int((tts.TAIL - 0.15) * sr))
        audio = audio[a:b]
        shift = t - a / sr
        words = [{"text": w["text"], "start": round(w["start"] + shift, 3), "end": round(w["end"] + shift, 3)}
                 for w in timings["words"]]
        lines.append({"speaker": line["speaker"], "text": line["text"], "start": round(t, 3),
                      "end": round(t + len(audio) / sr, 3), "words": words})
        pieces += [audio, np.zeros(int(TURN_GAP * sr), dtype=np.float32)]
        t += len(audio) / sr + TURN_GAP
    lead = np.zeros(int(0.6 * sr), dtype=np.float32)  # a beat of studio before the first word
    full = np.concatenate([lead, *pieces, np.zeros(int(0.9 * sr), dtype=np.float32)])
    for ln in lines:
        ln["start"] += 0.6
        ln["end"] += 0.6
        for w in ln["words"]:
            w["start"] = round(w["start"] + 0.6, 3)
            w["end"] = round(w["end"] + 0.6, 3)
    out = job / "voice.wav"
    sf.write(out, full, sr)
    return out, lines, len(full) / sr


def _envelope(wav: Path) -> list[float]:
    audio, sr = sf.read(wav, dtype="float32")
    hop = sr // FPS
    rms = [float(np.sqrt(np.mean(audio[i:i + hop] ** 2))) for i in range(0, len(audio), hop)]
    peak = np.percentile(rms, 98) or 1.0
    return [round(min(1.0, r / peak), 3) for r in rms]


def make(skip_voice: bool = False) -> Path:
    job = OUT_DIR / "hosttest"
    job.mkdir(parents=True, exist_ok=True)
    meta = job / "voice.json"
    if skip_voice and meta.exists():
        data = json.loads(meta.read_text())
        wav, lines, dur = job / "voice.wav", data["lines"], data["duration"]
    else:
        wav, lines, dur = _voice_lines(job)
        write_json(meta, {"lines": lines, "duration": dur})
    props = {"job": "hosttest", "duration": round(dur, 3), "lines": lines, "env": _envelope(wav), "demo": DEMO}
    public = VIDEO_DIR / "public" / "jobs" / "hosttest"
    public.mkdir(parents=True, exist_ok=True)
    shutil.copy(wav, public / "voice.wav")
    for p in (ROOT / "assets" / "hosts").glob("0[1-3]_*.png"):
        shutil.copy(p, public / p.name)
    write_json(job / "props.json", props)
    from .render import _browser_args
    outs = []
    for comp, name in (("HostTest", "hosttest-16x9.mp4"), ("HostTestVertical", "hosttest-9x16.mp4")):
        raw = job / f"raw-{name}"
        subprocess.run(["npx", "remotion", "render", "src/index.ts", comp, str(raw), f"--props={job / 'props.json'}",
                        "--codec=h264", "--crf=18", "--log=error", *_browser_args()], cwd=VIDEO_DIR, check=True)
        final = job / name
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)], check=True)
        raw.unlink(missing_ok=True)
        outs.append(final)
    shutil.rmtree(public, ignore_errors=True)
    print("\n".join(str(o) for o in outs))
    return job


def audition(out: Path | None = None) -> Path:
    """One sentence in several Kokoro voices, so the owner can swap a host's voice."""
    out = out or OUT_DIR / "voice-audition"
    out.mkdir(parents=True, exist_ok=True)
    line = "Good morning. The demo index closed up 1.2%, and eight of ten demo sectors finished higher."
    for v in ["am_michael", "am_fenrir", "am_puck", "af_heart", "af_bella", "af_nicole"]:
        tts.synthesize([{"narration": f"{v.split('_')[1].title()}. {line}", "kind": v}], v, 1.0, out / f"{v}.wav")
    return out
