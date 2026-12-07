# Voice & Delivery: natural speech from Kokoro (all channels)

Owner's request (7 Dec 2026): make the AI voice sound natural and human, not robotic or choppy
(e.g. "high [pause] school" instead of a flowing "highschool"). This is the studio-wide plan.
The canonical copy lives in shorts-studio and is copied to the private repos. The short rule is in
STUDIO.md under Shared building blocks > Voice.

Every channel uses the same engine: Kokoro (kokoro-onnx 0.6.1) with the espeak-ng phonemizer, voice
`am_michael`-style, text cleaned by `speakable()` in `studio/tts.py`. Everything below was **measured on
that engine** (phonemes and silence gaps), not guessed.

## What we measured

### 1. "High [pause] school" is a stress problem, not a silence problem

There is no extra silence between "high" and "school". espeak gives **both** words a primary stress, so the
voice says two separate, equally loud words. A real compound noun has one main stress on the first part.

| Text | Phonemes | Sounds like |
|---|---|---|
| `high school` | `hˈaɪ skˈuːl` | HIGH. SCHOOL. (two stresses) |
| `high-school` | `hˈaɪskˈuːl` | still two stresses: a hyphen does not help |
| `highschool` | `hˈaɪskuːl` | one stress: natural |
| `stock market` | `stˈɑːk mˈɑːɹkɪt` | two stresses |
| `stockmarket` | `stˈɑːkmɑːɹkˌɪt` | natural |

Joining the words works for real compound nouns. It **breaks** other words, so it only uses a tested list:

- Good when joined: high school, stock market, bull market, bear market, credit card, real estate, gold
  rush, break even, video game, card game, bubble burst, web site, middle class, health care, short
  squeeze, hedge fund, bank run, chip maker, car maker, drug maker, news paper, work force, head quarters,
  life savings, pay check.
- Bad when joined, so keep them apart:
  - interest rate → "intrist-rate";
  - price tag → "pricit-tag";
  - trading card → "trad-ing";
  - gas station;
  - state of the art;
  - all-time high;
  - year over year;
  - every day, an adverb that must stay two words;
  - fire sale → "fire-zale";
  - Wall Street, which shows no change;
  - function phrases such as "a lot of", "going to", "kind of" (they come out as nonsense).

### 2. Pauses: what each mark really does

Silence measured after the mark, at speed 1.0:

| Mark | Pause | Use it for |
|---|---|---|
| `.` (between full sentences) | ~0.45 s | a full stop, a new thought |
| `...` | ~0.27 s | a deliberate suspense beat (rarely) |
| `:` | ~0.25 s | a reveal: "The answer: nothing." |
| `;` | ~0.23 s | avoid it; write two sentences |
| `,` | ~0.13 s | a short breath inside a sentence |
| `—` (em dash) | ~0.06 s | **almost none**: the voice runs on |
| ` - ` / `--` | **0 s** | **dropped entirely**: the words run together |

So dashes, which writers love, are the main cause of run-on lines. In speech they become a comma, or a full
stop for a bigger beat. Parentheses are read flat and should not be used in narration.

### 3. Pronunciation traps found

| Text | The voice says | Write or convert to |
|---|---|---|
| `vs.` | "vee-ess" plus a stop | versus |
| `e.g.` / `i.e.` | "ee-jee", "eye-ee" | for example / that is |
| `U.S.` | "you. ess." with stops | the US |
| `Louis XIV` | "Louis **roman** fourteen" | Louis the Fourteenth |
| `World War II`, `Henry VIII` | "World War **roman** two", "Henry **roman** eight" | World War Two, Henry the Eighth |
| `NEVER` (caps) | same as "never" | caps do **nothing** in this engine; emphasis comes from word order |
| `$1.2B` | "one point two billion dollars" | already fine (`speakable`) |
| years | fixed by the year rule (Dec 7) | — |

## Rules for the code (each channel's `speakable()`; spoken text only, captions keep the script's spelling)

1. **`COMPOUNDS`**: replace the tested good pairs above with their joined form before the voice (word
   boundaries, case-insensitive, plurals too: "stock markets" → "stockmarkets"). Never join anything that
   is not on the tested list. Add a pair only after checking its phonemes
   (`kokoro.tokenizer.phonemize(text, "en-us")`).
2. **Dashes**: " — ", " – ", " - " and "--" between words become ", " (a dash at the very end of a clause
   followed by a capital letter becomes ". "). Keep hyphens inside words ("long-term").
3. **Parentheses**: "(...)" becomes ", ..., " so the aside gets breaths around it.
4. **Abbreviations**: vs. → versus, e.g. → for example, i.e. → that is, etc. → and so on, approx. →
   about, U.S. → US, U.K. → UK; a Roman numeral after a name ("Louis XIV", "Henry VIII", "World War II") → the
   ordinal or cardinal in words.
5. **Alignment**: Whisper aligns against the caption words (the original script). Use `speakable(...,
   years=False)` (or the same flag for these changes) wherever the text is compared with Whisper, and
   check that word timing still matches 100% on a test clip.
6. **Test** with one Kokoro clip of: "She went to high school before the stock market crash - then the
   bull market came. Louis XIV vs. the U.S., e.g. in 1905." Listen for one stress per compound, a pause at
   the dash, and no spelled-out abbreviations.
7. **Optional, later (a bigger change, ask first):** a phoneme layer. Phonemize the text, remove the
   primary stress on the second part of listed compounds (`hˈaɪ skˈuːl` → `hˈaɪ skuːl`), then call
   `create(..., is_phonemes=True)`. This fixes the compounds that break when joined (interest rate, price
   tag), but it touches the whole voice path.

## Rules for the writer (paste this block into every writer system prompt)

```
VOICE & DELIVERY (narration is read aloud by a synthetic English voice; write for the ear)

Flow
- Write like a narrator talks: contractions (it's, didn't), plain words, active verbs.
- Avoid noun stacks. Not "the chip export control rule" but "the rule that limits chip exports".
- Use normal spelling for compound words ("high school", "stock market"); the code fixes how they sound.

Rhythm
- One idea per sentence, mostly 6-18 words. Vary the length: after a long sentence, a short one.
- A full stop is a beat; a comma is a breath. For a pause, use a full stop or a comma.
- Never use dashes (—, –, -, --) between words in narration: the voice ignores them and runs on.
- A colon can set up a reveal ("The answer: nothing."). Use "..." at most once per video, for real suspense.
- No parentheses, no semicolons, no headline fragments, no lists read aloud.

Pronunciation
- Write words the way they are said: "versus", "for example", "that is", "the US", "Louis the Fourteenth",
  "World War Two". No symbols except $ and % (no &, /, +, ~, arrows).
- Give at most two figures per sentence. Round when the exact number does not matter ("about 3 billion").
- Years as digits (the code says them correctly).
- Capitals do not add emphasis. To stress a word, put it at the end of the sentence or alone in a short one:
  "It was never about the money. It was about control."

Before/after
- Before: "Nvidia - once a gaming company (really!) - became the AI boom's king vs. Intel."
- After: "Nvidia was once a gaming company. Then it became the king of the AI boom, ahead of Intel."
```

(Under 300 words.)

## Rollout

- Every channel puts the block above into its writer prompt(s) and implements rules 1-6 in its own
  `speakable()`.
- Each channel tests with the clip in rule 6 and adds a STUDIO.md change-log line.
- Money Twins (public repo) gets this text by message and keeps it in its CLAUDE.md.
- New tested compound pairs and new SAY_AS fixes go into every channel (STUDIO.md rule).
