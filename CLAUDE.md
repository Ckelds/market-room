# The Market Room

Pipeline for the English-language YouTube channel "The Market Room": a daily two-host market podcast with two
fictional, AI-generated virtual hosts, Nolan Reed (anchor) and Maya Chen (analyst). Plan and the owner's decisions
(Danish): `PLAN.md`. The owner's animation brief: `docs/animation-brief.md`; the chosen architecture (route A, hosts
rigged in code): `docs/arkitektur.md`. Shared rules for all the owner's channels: `STUDIO.md`.

Reply to the owner in Danish. Code, prompts and everything in the videos are in English.

## Rules

- **Hosts:** drawn and rigged in code (layered SVG in Remotion) from the owner's reference images in
  `assets/hosts/` (rights in `assets/hosts/register.json`). Never copy a real person's face. Always labelled as
  fictional AI-generated virtual hosts; never presented as financial professionals; YouTube's synthetic-content flag on.
- **Numbers:** every number comes from licensed data (EODHD, permanently approved by the owner for public display;
  official sources: SEC EDGAR, BLS, BEA, Fed, Treasury, open-licence FRED series) with a source id and timestamp,
  never from model memory. Test clips use made-up data and say "DEMO · ILLUSTRATIVE DATA" on every frame.
- **Research:** web research only in Claude sessions; GitHub Actions only downloads data and official sources and
  writes from that evidence pack.
- **Publishing (option B):** rendered overnight, uploaded private, the owner approves in the morning, out ~06:30 ET.
- **No costs without the owner's yes:** no paid services, subscriptions or scheduled workflows unless approved.
- Market Rewind's `market-wrap`/`market-news` move here only after this channel's pilot is approved; do not touch
  shorts-studio until then.
- Commits: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`; no model names in repo files.

## Layout

- `studio/tts.py` (Kokoro, `speakable()`, `SAY_AS`), `studio/align.py` (Whisper word times), `studio/render.py`,
  `studio/config.py`: copied from greatness-studio; `studio/eodhd.py` from shorts-studio (for phase 3).
- `studio/hosttest.py`: phase 0 test with the owner's photos as camera shots (superseded by the rig PoC).
- `video/`: Remotion 4.0.548. `src/brand.tsx` (logo, ON AIR), `src/show/` compositions.

## Commands

```bash
bash scripts/setup.sh                       # venv, npm, Kokoro model (Whisper downloads itself)
.venv/bin/python -m studio hosttest         # photo-shot test, 16:9 + 9:16 -> out/hosttest/
.venv/bin/python -m studio audition         # one line in several Kokoro voices -> out/voice-audition/
```

In cloud sessions Remotion renders with the pre-installed headless shell (`studio/render.py` finds it).
