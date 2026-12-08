# The Greatness Code

Pipeline for the English-language YouTube channel "The Greatness Code": *Learn from history. Master yourself.* One idea
per video (self-control, discipline, deciding under pressure, thinking differently), proven with true human stories,
philosophy and psychology, and a practical lesson. Shorts 90-175 s (target 120-150 s), long videos 8-15 min. Plan,
recommendations and the owner's open decisions (Danish): `PLAN.md`. Owner's production guide: the PDF they supplied
(Dec 2026); its visual references are in `assets/references/`.

This is an independent fork of The History of Greatness' pipeline (greatness-studio). It changes nothing in other
channels. Shared rules for all the owner's channels: `../STUDIO.md` (canonical copy in Ckelds/shorts-studio); read it
before changing voice, music, disclosure, uploads or schedules. Reply to the owner in Danish; code, prompts and
everything in the videos are in English.

## Rules

- **Facts are proven, not remembered.** `episodes/<slug>/research.json`: every fact has a URL and `evidence` copied
  from that page; `python -m studio research-check <slug>` confirms each passage on the page. Quotes are facts of kind
  `quote`, word for word from a public-domain translation (e.g. George Long's Meditations, 1862) or a primary source,
  with the translator shown on the card. Never a quote website, never an invented or "popular" misattributed quote.
  Interpretation is narrated as interpretation, never as quotation.
- **Every asset is licensed, or nothing renders** (`assets/registry.json`): US public domain, CC0, CC BY. CC BY-SA, NC,
  ND, fair use and unknown are blocked. Hand-added files and AI illustrations stay `review` until the owner approves.
- **AI illustrations are never archive.** They are registered with `archive.add_illustration` and always carry the
  on-screen badge "AI · AI-generated illustration · not a historical record". No AI image of a real person's face
  presented as that person in a historical scene; no cloned voices; YouTube's synthetic-content flag on.
- **No AI expert persona.** The narrator is a storyteller. Lessons are framed as the Stoic (or the person's) idea and a
  practical question or exercise, never as personal, medical, legal or financial advice.
- **One angle per video** (`angle` in the script); the originality gate compares with the channel's earlier videos.
- Shorts resolve what they set up, end on the line that loops back to the first, no end card.
- **Split with The History of Greatness (owner's decision, 7 Dec 2026, binding):** History of Greatness is person-first
  archive documentary; The Greatness Code is idea-first, one mental skill per video, labelled AI illustrations allowed.
  **No person appears on both channels within 6 months**: before choosing a person, check greatness-studio's PLAN.md
  (release table and episode list). Shackleton is theirs on 2 Jan 2027, so not here before July 2027.
- **Split with The Human Experiment (owner's decision, 7 Dec 2026, binding):** The Human Experiment is evidence-led
  behavioural science (studies, experiments, research ledger). Here: philosophy and historical example only, **no
  study-claims**. Cite a philosopher's own words or a historical event, never "studies show" (`check` blocks such
  phrases). "Quiet Confidence" and "Why Your Brain Chooses Comfort" are theirs. **No topic runs on both channels within
  6 months**: check the shared topic register (shorts-studio `docs/topic-register.md`) and send new planned/published
  topics to "Studio (overmappe)" to merge.
- Uploads are private until the owner ticks the checklist. No paid services without the owner's yes.
- Commits: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`; no model names in repo files.

## Look and sound

Black #101014, gold #D3AA64, bronze #8C6240, ivory #F5F0E8; Marcellus (titles), Cormorant Garamond (quotes), Inter
(captions), all SIL OFL in `video/public/fonts`. Pictures keep colour under a warm cinematic grade. Visual types: photo
(Ken Burns), quote, words (animated typography), questions, map (world), timeline, stat, lesson, title. Voice: Kokoro
blend `am_fenrir:0.5+am_onyx:0.5` at 0.96 (own voice: no other channel uses either; scenes may set `speed`); every
proper noun goes through the Whisper name check, respellings in the script's `pronounce`. Music: sparse beds made in
code per series (`studio/ambient.py`: stone = The Stoic Mind, current = Minds That Changed the World, ice = Hard
Decisions), seeded per video; no epic stock tracks.

## Against AI slop (STUDIO.md rules, owner-approved 8 Dec 2026)

- Open and close on real material (a primary source, an artwork, a document). AI illustrations only for abstract ideas,
  never the first or last picture (`quality` blocks it).
- No formula: test the idea against the person's own failure or limit, no second-person advice block, no question
  stacks, no slogan card at the end. `check` blocks the niche's stock lines ("Master your…", "And so can you", …).
- Quotes in their context, with the passage cited; interpretation said as interpretation.
- No full-bleed picture under 1080 px on the short side (it is framed instead); fetch originals, not thumbnails.
- The disclosure is generated from the assets actually used. The originality gate compares beats, cold open, ending
  image, music and title shape with `history/originality.jsonl`.

## Commands

```bash
bash scripts/setup.sh
python -m studio research-check marcus-aurelius
python -m studio check marcus-aurelius --script short1.json [--allow-review]
python episodes/marcus-aurelius/assets.py           # register the episode's assets
python -m studio fetch marcus-aurelius --script short1.json
python -m studio make marcus-aurelius --script short1.json --vertical [--allow-review] [--dry]
python -m studio archive approve <id> "<why>"       # the owner approves an asset in review
```
