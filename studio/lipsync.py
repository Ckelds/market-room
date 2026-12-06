"""Mouth shapes (visemes) from the words the voice actually says.

Kokoro turns text into IPA phonemes before it speaks; we ask its phonemizer for each script word (after the same
`speakable()` rewrite the voice gets), map the phonemes to nine mouth shapes and spread them over the word's measured
Whisper time (vowels a little longer than consonants). The rig in video/src/rig draws the shapes.
"""
from __future__ import annotations

from functools import lru_cache

from . import tts

# rest, M (p b m), F (f v), L (th l), D (most consonants, schwa), A (open), E (wide), O (round), U (small round)
VOWELS = {
    "a": "A", "ɑ": "A", "æ": "A", "ʌ": "A", "ɐ": "A", "ɒ": "O",
    "ɛ": "E", "e": "E", "ɪ": "E", "i": "E", "ᵻ": "E", "j": "E",
    "ɔ": "O", "o": "O",
    "u": "U", "ʊ": "U", "w": "U",
    "ə": "D", "ɚ": "D", "ɜ": "D", "ɝ": "D",
}
CONS = {"p": "M", "b": "M", "m": "M", "f": "F", "v": "F", "θ": "L", "ð": "L", "l": "L"}
SKIP = set("ˈˌːˑ.,!?;:—-–'\"()… ")


@lru_cache(maxsize=4096)
def phonemes(word: str) -> str:
    text = tts.speakable(word).strip()
    if not text:
        return ""
    return tts._engine().tokenizer.phonemize(text, "en-us")


def visemes(word: str) -> list[tuple[str, float]]:
    """[(shape, weight)] for one script word."""
    out: list[tuple[str, float]] = []
    for ch in phonemes(word):
        if ch in SKIP:
            continue
        if ch in VOWELS:
            shape, w = VOWELS[ch], 1.6 if VOWELS[ch] != "D" else 1.1
        else:
            shape, w = CONS.get(ch, "D"), 1.0
        if out and out[-1][0] == shape:
            out[-1] = (shape, out[-1][1] + w * 0.6)
        else:
            out.append((shape, w))
    return out or [("D", 1.0)]


def timed(word: dict) -> list[list]:
    """[[shape, start, end], ...] across the word's measured time."""
    seq = visemes(word["text"])
    total = sum(w for _, w in seq)
    t, out = word["start"], []
    dur = max(0.05, word["end"] - word["start"])
    for shape, w in seq:
        d = dur * w / total
        out.append([shape, round(t, 3), round(t + d, 3)])
        t += d
    return out
