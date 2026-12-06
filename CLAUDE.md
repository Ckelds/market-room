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
- `studio/lipsync.py`: visemes from Kokoro's own phonemes, spread over Whisper's word times.
- `studio/poc.py`: phase 1 proof of concept: script lines with behaviour tags (act, look, react, shot), one voice
  track per host, props for Remotion, render + render times (`out/poc/render-times.txt`).
- `studio/hosttest.py`: phase 0 test with the owner's photos as camera shots (superseded by the rig PoC).
- `video/src/rig/`: the hosts. `geom.ts` (2.5D turn on a sphere), `Head.tsx` (eyes/lids, brows, nose, 9 mouth
  shapes, painted shading), `characters.tsx` (Nolan and Maya: hair, clothes, colours), `Host.tsx` (layers, forearms,
  hands: clasp/rest/open/steeple/point).
- `video/src/set/Studio.tsx`: the studio in layers after the reference images. `video/src/show/Scene.tsx`: camera with
  per-layer parallax. `behavior.ts`: tags + word times -> pose per frame (gaze, blinks, nods, listening reactions,
  gestures, breathing), seeded. `Podcast.tsx`: camera planner and the 16:9 and 9:16 compositions.
- `video/src/brand.tsx` (logo, ON AIR), `src/show/HostTest.tsx` (graphics shared by the compositions).

## Commands

```bash
bash scripts/setup.sh                       # venv, npm, Kokoro model (Whisper downloads itself)
.venv/bin/python -m studio poc [--skip-voice] [--only 16x9]   # rig proof of concept -> out/poc/
.venv/bin/python -m studio hosttest         # photo-shot test, 16:9 + 9:16 -> out/hosttest/
.venv/bin/python -m studio audition         # one line in several Kokoro voices -> out/voice-audition/
```

In cloud sessions Remotion renders with the pre-installed headless shell (`studio/render.py` finds it).
