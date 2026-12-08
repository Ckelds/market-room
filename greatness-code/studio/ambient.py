"""Sparse music beds made in code (STUDIO.md rule 4: a sound of its own, not the niche's epic CC tracks).

Each bed is synthesised from a seed, so nothing is licensed and nothing can be claimed by Content ID. Three moods, one
per series, and the seed picks key, tempo, chord order and where the notes fall, so no two videos share a bed:

  stone   (The Stoic Mind)                  low drone, slow open fifths, a few soft piano notes, lots of air
  current (Minds That Changed the World)    pulsing muted plucks over a held chord, slightly brighter
  ice     (Hard Decisions)                  cold high pad, distant low pulse, very sparse

Deliberately quiet and slow: it sits under the narration (ducked further by the mix) and never swells into a "build".
"""
from __future__ import annotations

import hashlib
import random
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
MOODS = {
    "stone": dict(scale=[0, 2, 3, 5, 7, 8, 10], bpm=(52, 60), root=(36, 41), piano=0.18, pluck=0.0, pad=0.55, bright=0.6),
    "current": dict(scale=[0, 2, 4, 7, 9], bpm=(70, 78), root=(38, 43), piano=0.08, pluck=0.22, pad=0.4, bright=0.9),
    "ice": dict(scale=[0, 2, 3, 7, 8], bpm=(48, 54), root=(40, 45), piano=0.1, pluck=0.0, pad=0.5, bright=1.2),
}


def _hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def _pad(freq: float, n: int, bright: float, rng: random.Random) -> np.ndarray:
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, amp in ((1, 1.0), (2, 0.35 * bright), (3, 0.12 * bright)):
        for det in (-0.12, 0.0, 0.13):  # a slow chorus from three detuned voices
            out += amp * np.sin(2 * np.pi * freq * k * (1 + det / 100) * t + rng.random() * 6.28)
    env = np.minimum(1, np.minimum(t / 2.5, (t[-1] - t) / 2.5 + 1e-9))
    return out * np.clip(env, 0, 1) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.07 * t))


def _piano(freq: float, n: int) -> np.ndarray:
    t = np.arange(n) / SR
    out = sum(a * np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (1.6 + k * 0.9)) for k, a in
              ((1, 1.0), (2, 0.4), (3, 0.18), (4, 0.08)))
    return out * np.minimum(1, t / 0.004)


def _pluck(freq: float, n: int) -> np.ndarray:
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.003)


def _reverb(x: np.ndarray, seconds: float = 2.8, mix: float = 0.35, seed: int = 0) -> np.ndarray:
    rs = np.random.default_rng(seed)
    n = int(seconds * SR)
    ir = rs.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.0 / seconds))
    ir /= np.sqrt(np.sum(ir ** 2))
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return (1 - mix) * x + mix * wet


def make(out_wav: Path, duration: float, seed: str, mood: str = "stone") -> Path:
    m = MOODS[mood]
    rng = random.Random(int(hashlib.sha256(f"{mood}:{seed}".encode()).hexdigest()[:12], 16))
    bpm = rng.uniform(*m["bpm"])
    beat = 60.0 / bpm
    bar = beat * 4
    root = rng.randint(*m["root"])
    scale = m["scale"]
    degrees = [0, rng.choice([3, 4, 5]), rng.choice([2, 5]), rng.choice([4, 6]) % len(scale)]
    rng.shuffle(degrees[1:])
    n = int((duration + 4) * SR)
    mix = np.zeros(n)
    chord_bars = rng.choice([2, 3])
    t, i = 0.0, 0
    while t < duration + 2:
        d = degrees[i % len(degrees)] % len(scale)
        base = root + scale[d]
        length = int(min(chord_bars * bar + 2.5, duration + 4 - t) * SR)
        if length <= SR:
            break
        a = int(t * SR)
        for interval, g in ((0, 1.0), (7, 0.6), (12 + scale[(d + 2) % len(scale)] - scale[d], 0.35)):
            mix[a:a + length] += m["pad"] * g * _pad(_hz(base + interval), length, m["bright"], rng)[: n - a]
        # sparse piano: at most two notes per chord, never on every beat
        for _ in range(rng.choice([0, 1, 1, 2])):
            when = t + rng.choice([1, 2, 3, 5, 6]) * beat
            if when < duration:
                note = root + 24 + rng.choice(scale) + rng.choice([0, 12])
                k = int(when * SR)
                p = _piano(_hz(note), min(int(4 * SR), n - k))
                mix[k:k + len(p)] += m["piano"] * p
        if m["pluck"]:
            for s in range(chord_bars * 8):
                if rng.random() < 0.55:
                    k = int((t + s * beat / 2) * SR)
                    if k < n - SR:
                        p = _pluck(_hz(base + 12 + rng.choice([0, 7, 12])), int(0.6 * SR))
                        mix[k:k + len(p)] += m["pluck"] * p
        t += chord_bars * bar
        i += 1
    mix = _reverb(mix, seed=rng.randint(0, 10_000))
    mix = mix[: int(duration * SR)]
    mix /= (np.max(np.abs(mix)) or 1.0) / 0.5
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out_wav, mix.astype(np.float32), SR)
    return out_wav
