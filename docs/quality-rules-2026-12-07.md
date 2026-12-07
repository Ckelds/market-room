# Four owner rules for every channel (7 Dec 2026)

The owner's request was written in Danish. Below it is rewritten as clear instructions for the AI writers and for the
code. The canonical copy lives in shorts-studio and is copied to the private repos. The short versions are in
STUDIO.md under "Rules for every channel".

## 1. Foreign currency: always give the US-dollar equivalent

**For the writer (paste into every writer prompt):**

```
MONEY IN OTHER CURRENCIES
Viewers think in US dollars. Whenever narration, on-screen text, a title or a description names an amount in any
currency other than US dollars (yen, won, euros, pounds, kroner, guilders, ...), give the US-dollar equivalent in
the same sentence, right after it: "500 million yen, about 3.4 million dollars at the time".
- Use only the USD figure supplied in the data or research (field `usd`); never estimate or convert yourself.
- Say which value it is: "at the time" (converted at that date's exchange rate) or "in today's money" (also
  adjusted for inflation). Do not mix the two in one video without saying so.
- Round it like a person would: "about 3.4 million dollars", not "3,412,876 dollars".
- If no USD figure is supplied, do not make one up. Compare the amount with something from the research instead
  ("about two years of a skilled worker's wages").
```

**For the code:**
- A helper `usd_equivalent(amount, currency, date)` puts the `usd` field next to every non-USD amount in the data or
  research before the writer sees it.
- From 1971: use FRED daily exchange rates for the date: DEXJPUS (yen), DEXKOUS (won), DEXUSEU (euro), DEXUSUK
  (pound), DEXDNUS (Danish krone), DEXSDUS (Swedish krona), DEXSZUS (Swiss franc), DEXCHUS (yuan), and the others
  as needed.
- Before 1971, or for currencies FRED lacks: use a USD figure from a cited source in the research, or none.
- "In today's money": CPI (FRED CPIAUCSL), computed in code, labelled as such.
- A check rejects a script that names a non-USD amount with no USD figure next to it, unless no `usd` exists.
  Then the script must use a comparison instead, and REVIEW.md lists it.

## 2. Names of games, franchises and characters are said correctly

**For the writer:**

```
NAMES
Write names with their official spelling (Pokémon, Monkey D. Luffy, Pikachu). For every name that is not plain
English (games, anime, characters, foreign people and places), add it to the script's `pronounce` list with how
English-speaking fans say it, as a simple respelling without hyphens: {"Luffy": "Loofy", "Pikachu": "Peekachoo"}.
```

**For the code:**
- `speakable()` applies `SAY_AS` plus the script's `pronounce` list, to the spoken text only. Captions keep the
  official spelling.
- Respellings have no hyphens, because a hyphen gives every part its own stress in Kokoro.
- Check a new respelling with `kokoro.tokenizer.phonemize(...)` before adding it.
- After voicing, compare Whisper's transcript with each name. A name Whisper did not hear as written goes into
  REVIEW.md as "check pronunciation", with the time.
- Shared starter list, tested on our Kokoro setup:

  | Name | What Kokoro said before | `SAY_AS` respelling |
  |---|---|---|
  | Luffy | "LUFF-ee" | Loofy |
  | Monkey D. Luffy | a stop after "D." | Monkey Dee Loofy |
  | Gol D. Roger | a stop after "D." | Gol Dee Roger |
  | Usopp | "YOU-zop" | Oosop |
  | Pikachu | "pi-KATCH-oo" | Peekachoo |
  | Shueisha | "shyoo-EE-sha" | Shooaysha |
  | Pokémon | already right ("POH-kay-mon") | Pokemon (existing entry) |

  Every channel keeps the same list. A fix found in one channel goes to all of them (STUDIO.md rule).

## 3. Better script and visual storytelling (the History of Greatness standard)

The owner finds that Greatness already does this well. The other channels lift their scripts and visuals to the same
standard, each in its own format and look (do not copy Greatness' look).

**For the writer (paste and adapt to the format):**

```
STORY
- One subject, one question. The hook asks it in the first sentence; the video answers it before the end.
- Give the story a shape: who and what is at stake, the obstacle or turn, the decisive moment, the answer and
  what it means. Link beats with "but", "so", "which meant", never a list of "and then".
- Concrete beats summaries: a name, a place, a date, one number that matters, and why it matters. At most
  one figure per sentence.
- Every scene must change something the viewer can see: a new place, an action, a chart reveal, a turning
  point. If a line has nothing new to show, cut the line.
- Write the visual for every line: what is on screen at that moment, and it must be the thing the voice names,
  when it names it.
- End on the answer, then loop or close cleanly. No summary of what we just saw.
```

**For the code and review (what Greatness does that the others should copy):**
- A quality gate before render that blocks:
  - holds over 9 s on long videos and 5 s on Shorts with nothing new on screen;
  - the same scene, place or visual twice in a row;
  - a hook that does not ask the video's question;
  - dead air.
- Each channel maps the gate onto its own scene types (Market Rewind: the chart must move while the voice talks
  about it).
- After the render, three independent reviews of contact sheets and audio:
  - story;
  - visuals;
  - sound and metadata.

  Fix every high finding before the owner sees the video. List the findings in REVIEW.md.
- On screen, label what is real (a photo or a chart with its date) and keep illustrations clearly illustrative.

## 4. No screen shake

The owner noticed the whole picture shaking in some videos. From now on **nothing shakes the whole frame or the
camera**, on any channel.

- Remove the camera and full-frame shake:
  - Market Rewind: `shake()` on chart falls in TimeMachine, HeadToHead and MonthlyPlan.
  - Odd Footnotes: the camera jolt in Scenes.tsx and the shakes in Wide.tsx and Scenes.tsx.
  - Deep Dive: the Stage `"shake"` effect.
  - Remove "shake" from the effect lists the writer can choose (deepdive.py, Odd Footnotes' scene effects).
- Mark an impact calmly instead:
  - a short scale punch on the element itself (at most 3 %, eased out over about 0.3 s);
  - a flash or ring;
  - the sound effect.
- Character trembles (fear, cold) may stay only on the character itself, at no more than 1.5 px, or go.
- Check: render the old impact moments as stills or a short preview and confirm that the frame edges do not move.
