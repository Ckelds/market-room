# The studio: the owner's YouTube channels

Shared notes for every channel repo and every Claude session that works on one of them. The channels are separate
repos and are usually worked on in separate sessions; this file is how they stay in step.

- **Read it** before changing anything that could matter to another channel: content rules, disclosure wording,
  voice and pronunciation, music, motion, thumbnails, upload settings, schedules, costs.
- **Update it** when you make such a change: add a line to the change log at the bottom (date, what, which repos have
  it, which still need it as `TODO <repo>`).
- **Canonical copy:** `Ckelds/shorts-studio/STUDIO.md`. The private channel repos carry an identical copy;
  money-twins is public and only points here (it must not describe the other channels). The top-level session
  "Studio (overmappe)" copies this file to the other private repos and works through the `TODO` lines in
  its daily review. A session that can only see its own repo writes its change log line in its own copy; the
  top-level session merges it into the canonical copy.
- **Before work in a repo:** `git pull` its main branch. Work on main, or rebase a branch onto main before merging
  (a branch cut from an old main silently drops later fixes). Never start the same GitHub Actions run from two
  sessions; say in the change log which session owns a running job.

## Sessions (who to ask)

Each channel has its own Claude session in the owner's Claude app. Above them sits "Studio (overmappe)", the
owner's top-level session for all channels and repos: it keeps this file, runs the daily review of every channel,
starts new channels and passes work to the right channel session.
A session can message another with `send_message` (find it by title with `list_sessions`). Message another channel's
session only when it matters there: a change to a shared building block or rule, a fix it should copy, a job you
own in its repo. Say what changed and where (repo, commit); the receiving session decides and tells the owner. Then
add the change log line here. Never ask another session to upload, publish, push to a public repo or change secrets.

| Session title | Repo |
|---|---|
| Studio (overmappe): all channels, this file, daily review | all repos |
| Market Rewind | shorts-studio |
| Youtube Deep Dive Studio | deep-dive-studio |
| Odd Footnotes | odd-footnotes |
| Money twins | money-twins (public: send it no private details) |
| The History of Greatness | greatness-studio |
| The Market Room (now The Greatness Code) | market-room |
| The Human Experiment | The-Human-Experiment (PUBLIC until the owner makes it private: send it no private details) |
| Planlægger: starts scheduled workflows on time (only `gh workflow run` from its slot table) | shorts-studio, deep-dive-studio, odd-footnotes |

## Channels

| Channel | Repo | Format | Schedule | Voice | Upload |
|---|---|---|---|---|---|
| Market Rewind | shorts-studio (private) | Shorts only (owner, Dec 2026): 9 data formats + World Race (2 min, 16:9) | several a day, see `.github/workflows/` | Kokoro, several (`config/channels/*.json`) | private |
| Deep Dive | deep-dive-studio (private) | long 8-15 min, 16:9, animated finance history, plus a Shorts teaser per episode (cold open) | every other day 05:23 UTC for the first month, then 2-3 a week | Kokoro `af_heart` | private only |
| Odd Footnotes | odd-footnotes (private) | long only (owner): 5-20 min 16:9 with chapters, branch `claude/long-form-v2` (module `studio/oddlong.py`, Shorts code kept), not merged until the owner approves the first long video | workflow disabled; long-form plan: Mon, Wed, Fri | Kokoro `af_bella` | scheduled with a review window |
| Money Twins | money-twins (PUBLIC) | long only (owner): 5-20 min 16:9, twins Max and Sam, facts computed from EODHD SPY prices; branch `claude/long-videos`, not merged until the owner approves the first long video; daily Shorts workflow disabled | Mon, Wed, Fri 13:47 UTC once merged | Kokoro `bm_fable` | private |
| The History of Greatness | greatness-studio (private) | long ~10 min 16:9 + 2-3 Shorts per person (owner approved the Wright pilot), real archive photos/film only with a licence register that blocks rendering, facts proven on their pages; plan in `PLAN.md` | phase 1: one long video every 2 weeks, no workflow yet (made in its session) | Kokoro `am_michael` (speed 0.92) | private |
| The Greatness Code (was The Market Room) | market-room (private) | **new channel from the owner's own plan (7 Dec 2026):** Stoic philosophy, psychology, discipline and true stories of achievement; Shorts 90-175 s, long 8-15 min; black/gold/bronze; PD/CC0 archive plus labelled AI reconstructions. Built as a fork of greatness-studio's pipeline in `market-room/greatness-code/` (PLAN.md, CLAUDE.md) until the owner creates its own repo. Split from The History of Greatness decided by the owner (7 Dec): Greatness is person-first archive documentary, Greatness Code is idea-first (one mental skill per video, labelled AI illustrations allowed), no person on both channels within 6 months. Old AI-host podcast dropped. | pilot (Marcus Aurelius Short) rendering; nothing uploaded | Kokoro, two voices (to test) | private, owner approves each |
| The Human Experiment | The-Human-Experiment (PUBLIC for now) | **new channel (owner's production guide, 7 Dec 2026):** evidence-led psychology and behavioral science; Shorts 120-150 s (90-175), documentaries 8-15 min (under 15:00: channel cannot be phone-verified); navy/teal/violet; claim-level research ledger, fail-closed rights registry, licensed stock + labelled synthetic reconstructions + original diagrams. Guide, prompt and moodboards in shorts-studio `docs/human-experiment/`. Split with The Greatness Code decided by the owner (7 Dec): studies and experiments here, philosophy and historical example there; shared topic register `docs/topic-register.md` (shorts-studio). Same quality rules as every channel from day one. | phase 0 audit and plan, then pilot "Why Humans Follow the Crowd" (Short + documentary); nothing uploaded | Kokoro (to choose) | private, owner approves each |
| Ember & Moss | red-pandas (local only, no GitHub repo) | AI 3D Shorts (Veo) | paused by the owner | none (no dialogue) | scheduled with a review window |

**Voice register (3-month plan: one voice per channel, no channel uses another's; corrected 8 Dec after the AI-slop audit).** Deep Dive: af_heart. Odd Footnotes: af_bella. The History of Greatness: am_michael (speed 0.92). The Greatness Code: blend am_fenrir 0.5 + am_onyx 0.5. The Human Experiment: blend af_sarah 0.6 + bf_emma 0.4 (speed 0.95). Market Rewind: am_eric for all its voiced formats (2158e07, 8 Dec). Money Twins (claude/long-videos 5f2ae11 + 8a6f9c2, main after merge): narrator am_puck; twins' quoted lines Max am_echo, Sam am_liam. A channel that takes a voice adds it here via the Studio session.

Owner's voice decision (Dec 2026): stay with Kokoro `af_heart`-quality voices; ElevenLabs was tested (same passage,
George, v2 and v3) and not taken. The ElevenLabs key sits only as a network secret on the cloud environment
(api.elevenlabs.io) for tests, never in a repo.

## Rules for every channel

- **One Short a day** on Deep Dive, Odd Footnotes and Money Twins (owner, December 2026; Market Rewind already posts several a day). Shorts are uploaded private with a publish time about 24 hours later, so the owner can stop each one; full long videos stay private until the owner publishes. Find the matching long video on the channel by title (no ids by hand); the Shorts "related video" field has no API, the owner sets it in Studio.
- **Shorts are complete stories that loop** (owner, 2026-12-06, every channel and format). Viewers dislike Shorts that only set
  something up and end before the answer. Every Short gives its own payoff on screen and in the voice-over, so it never depends on the long video. Aim for
  60-90 s, longer when the story needs it (YouTube allows up to 3 min); never cut it short to hit a length. YouTube
  replays Shorts by itself, so each one is built to loop: the last line and frame lead straight back into the
  first, with no dead frames, fade to black or long end card at the end. A pointer to the long video is at most
  one short line or about 1 s; the Shorts "related video" link does the rest.
- **Originality and monetisation (YPP)** (owner, 2026-12-06, all channels; full plan `docs/ypp-plan.md`). YouTube reviews a channel as a whole and
  will not monetise templated or repetitive content, music-only or slideshow videos without narrative, AI personas giving
  finance, health or legal advice, emotional bait, or reused material without our own narrative. Every video therefore has:
  - one distinct `angle`, delivered by the narration and checked by the critic;
  - an originality gate against the channel's last 50 videos (narration 5-gram Jaccard > 0.30, title ratio > 0.80, same
    6-word hook opening, or the same structure 3 times in a row are blocked or flagged);
  - a narrative (voice or on-screen story beats);
  - a narrator or characters who never act as experts or give advice;
  - titles and descriptions written for that video.
  Quality over volume. Apply for YPP with the strongest channels first; the overmappe self-audits each channel monthly.
- **Claude runs on the owner's Claude Max subscription** (owner, December 2026, all channels): GitHub Actions calls headless Claude Code (`llm.py` backend `cli`, run in an empty temp folder) with the secret `CLAUDE_CODE_OAUTH_TOKEN` (one token from `claude setup-token`, the same value in every repo). The workflow unsets `ANTHROPIC_API_KEY` when the token is there; the API key secret has been deleted (Dec 2026).
- **Web research only in the Claude app** (owner, December 2026, all channels): research with web search is done in the Claude sessions (the owner's subscription) and committed to the repo; GitHub Actions uses the Anthropic API key only to write from research files already in the repo, and skips a run when none is waiting. Data downloads (EODHD, FRED, World Bank, Finnhub) are not research and stay in Actions.
- The owner is Danish: reply in Danish. Code, prompts and everything in the videos are in English.
- Never invent numbers, quotes, causes or sources; every figure traces to a cited fact or downloaded data. Finance
  content describes what happened: no advice, predictions or hype.
- No clips, faces or cloned voices of real people, no news footage, no copyrighted music. Cartoon people are generic
  roles. Genre inspiration only: never copy another creator's characters, names, scripts, voice, art or titles.
- A human approves every video: automated uploads are private, or scheduled with a review window where the repo says
  so (daily Shorts: about 24 hours). Never publish instantly.
- Disclose AI: `containsSyntheticMedia` plus a description line that says the video was made "with AI assistance"
  (never a model or vendor name) and reviewed by a human.
- Secrets: API keys live only in GitHub secrets (the owner adds them) or as cloud-environment network secrets. Never
  print keys or URLs that contain them (EODHD and Pixabay take the key as a query parameter), never store the
  Anthropic key in the cloud environment, never put the owner's personal details in requests to outside services,
  never commit secrets, EODHD price data, unapproved videos or personal details to the public money-twins repo.
- The owner creates repos and secrets; do not work around a blocked `gh repo create`, a denied push or a download
  that a site refuses.
- Commits: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, with the session's attribution
  lines; no model names in repo files.

- **Against AI slop: the seven studio rules** (owner, 2026-12-08, after the AI-slop audit `docs/ai-slop-audit-2026-12-08.md`,
  every channel). The audit found no classic slop (facts and sources are good) but one template per channel and checks that
  find problems without stopping them. YouTube reads exactly that as mass-produced.
  1. **Checks block (fail closed).** Any open HIGH finding (critic, fact check, combined review, layout or visual check)
     stops the upload on every run, manual or scheduled. A review that crashes, is skipped or times out counts as failed.
     A rewrite is reviewed again; a saved script is reviewed again before it is reused. A critic must be able to give
     HIGH. Pacing and variety rules (holds, repeated place, stage share) are blocking, not warnings; fix only the scenes
     that break them.
  2. **Originality on structure, not only words.** Compare each new video with the last 10 of the same channel on
     premise and angle, cold-open shape, chapter sequence, ending image, music cues and title shape (plus overlapping
     source URLs). Mask numbers, names and dates before comparing. A repeated premise or structure blocks. The history
     file is merged, never overwritten, and kept somewhere that does not expire.
  3. **No template lines in any prompt.** Never: "This is the story of", a stack of two or more questions in the cold
     open, "did not live to see what came next", "And so can you", "Master your…", second-person advice or lesson
     cards, a rule that every chapter ends on a question, an obligatory "where it stands" chapter, earlier videos fed
     in as style examples, or fixed example gags. Each channel keeps a cliché list in code that blocks them, plus the
     usual AI tells ("let's dive in", "buckle up", "here's the thing", "game-changer", "the answer might surprise you").
  4. **A sound of its own.** One voice per channel (the voice register above), different from every other channel.
     Music chosen for the mood of the scene, not the most-used Creative Commons tracks; vary tracks and their offsets
     per video. No identical whoosh on every cut: vary or drop transition sounds. Loudness to a target, not only peak.
  5. **The picture fits time and place.** Costumes, props, places, habits and prices belong to the period told. Every
     archive photo carries a date from its own time or says "date unknown" (never a scan or upload date). Anything the
     voice names must exist as a drawing, photo or asset, checked in code before the voice-over. No full-screen photo
     below 1080 px on the short side.
  6. **Shorts give a payoff, not a teaser.** Checked in code: the last line answers what the Short opened with, and the
     title is a hook, not a chapter label. No slogan cards as endings.
  7. **Disclosure from the real content.** Description and disclosure are built from the assets and process the video
     actually used: AI images only when there are some; no model or vendor names; "reviewed by a human" only when a
     person has ticked that video's checklist.

## 3-month plan: focus on the channels that work (owner, 7 Dec 2026 to 7 Mar 2027)

Goal: by **7 March 2027** keep and grow the channels viewers choose, stop the rest, and apply for the YouTube Partner
Program (YPP) only with channels that look like original work, not mass uploads. YouTube reviews the applying
channel's main theme, most-viewed videos, newest videos and watch-time share, so quality in these three months is
the application.

**Pace during the test (lower than before; each channel session sets its workflows and tells Planlægger):**

| Channel | Long videos | Shorts |
|---|---|---|
| Market Rewind | none | at most 2 a day (the formats with the best viewed-vs-swiped; World Race counts as one) |
| Deep Dive | 2 a week after the first month (until then every other day, as now) | 1 a day |
| Odd Footnotes | Mon, Wed, Fri | 1 a day |
| Money Twins | Mon, Wed, Fri once the owner approves the first long video | none until then |
| The History of Greatness | 1 every 2 weeks | 2-3 per person |
| The Greatness Code | 1 a week after the owner approves the pilot | 1 a day after the pilot |
| The Human Experiment | 1 a week after the owner approves the pilot | 1 a day after the pilot |
| Ember & Moss | paused | paused |

No channel raises its pace during the test without the owner. A video that fails the quality gate or the combined
review is skipped, never pushed out to keep a slot.

**Distinct channels.** Each channel keeps its own voice, look, music and title style; no two channels share a Kokoro
voice (Greatness Code and Human Experiment choose ones not used elsewhere) or a recognisable template.

**What we measure** (YouTube Analytics per channel; each session needs its token with `yt-analytics.readonly`;
the Studio session reports it in the daily review and in a monthly summary on 7 Jan, 7 Feb and 7 Mar):
- Shorts: viewed-vs-swiped share, average percentage viewed, subscribers per 1,000 views.
- Long videos: average percentage viewed and average view duration, click-through rate, returning viewers,
  subscribers per 1,000 views.
- Trend: month on month growth of views, watch hours and subscribers.
- Pace toward YPP: 1,000 subscribers plus 4,000 public watch hours in 12 months, or 1,000 subscribers plus
  10 million Shorts views in 90 days.

**Decision on 7 March 2027** (the owner decides; Studio prepares a ranked table):
- **Keep and focus:** clear upward trend and retention at or above the channel's own first-month level; apply for
  YPP as soon as the thresholds are met and the newest and most-viewed videos pass the quality gate.
- **Pause:** flat or falling with weak retention. Stop uploads and hide the channel (reversible in YouTube settings).
  Do not delete.
- **Delete** only a channel whose content could itself count against the owner (template volume, reused content).
- Phone verification (custom thumbnails, videos over 15 min): a new number goes to the two channels with the best
  results after the first month, not to the next channels in line.
- The freed time goes to the channels that are kept (better research, more original visuals), not to new channels.

## Shared building blocks (keep them in step)

- **Voice:** Kokoro (kokoro-onnx) through `speakable()` in `studio/tts.py`; word times from faster-whisper.
  Pronunciation fixes go in `SAY_AS` (word -> spelling the voice says right). A fix found in one channel goes into
  every channel's `SAY_AS`.
- **Foreign currency always with its US-dollar equivalent** (owner, 2026-12-07, all channels; `docs/quality-rules-2026-12-07.md` §1).
  Any non-USD amount in narration, on screen, title or description gets the USD figure in the same sentence ("500 million
  yen, about 3.4 million dollars at the time"). The USD figure comes from code (FRED exchange rate for the date; CPI for
  "in today's money") or a cited source, never from the model; without one, use a comparison from the research instead.
- **Names said right** (owner, 2026-12-07, all channels; §2). Games, franchises, characters and foreign names are said the
  way English-speaking fans say them: shared `SAY_AS` starter list (Luffy "Loofy", Monkey D. Luffy "Monkey Dee Loofy",
  Usopp "Oosop", Pikachu "Peekachoo", Shueisha "Shooaysha"), a per-script `pronounce` list from the writer, respellings
  without hyphens, and a Whisper check that lists unheard names in REVIEW.md.
- **Script and visual storytelling at the Greatness standard** (owner, 2026-12-07, all channels except Greatness, which
  sets the standard; §3): one question, a story shape with causal links, concrete beats, every scene changes what the
  viewer sees and shows what the voice names, a quality gate (holds, repeats, hook, dead air) and three independent
  reviews (story, visuals, sound/metadata) before the owner sees the video.
- **No screen shake** (owner, 2026-12-07, all channels; §4): nothing shakes the whole frame or camera. Impacts get a small
  scale punch (<= 3 %), a flash or ring and the sound; character trembles <= 1.5 px or none; "shake" is removed from
  writer effect lists.
- **Voice & Delivery** (owner, 2026-12-07, every channel with a voice; full guide with measurements `docs/voice-delivery.md`).
  Natural, flowing speech instead of robotic and choppy. Every writer prompt carries the guide's "VOICE & DELIVERY" block
  (contractions, one idea per sentence, varied length, no dashes or parentheses in narration, words as they are said:
  versus, for example, the US, Louis the Fourteenth, World War Two). Every `speakable()` (spoken text only, captions
  keep the script): joins the tested compound nouns (`high school` -> `highschool`, so the voice gives one stress, not
  two), turns dashes between words into commas (Kokoro drops ` - ` and `--` and barely pauses at `—`), turns
  parentheses into commas, and writes out vs./e.g./i.e./U.S. and Roman numerals after names. Caps add no emphasis in
  Kokoro. Join a new compound only after checking its phonemes; it breaks some words (interest rate, price tag).
- **Years are spoken like a native English speaker** (owner, 2026-12-07, every channel and format, voice-over and any
  text written for speech). Never read a 4-digit year as a plain number. Convert it in code in `speakable()` (or the
  channel's equivalent) before the voice, and keep captions and on-screen text as digits:
  - default: split into two pairs: 1995 = "nineteen ninety-five", 1776 = "seventeen seventy-six";
  - a zero in the tens place is "oh", never "zero": 1905 = "nineteen oh-five", 1809 = "eighteen oh-nine";
  - years ending in 00 use "hundred": 1900 = "nineteen hundred", 1800 = "eighteen hundred";
  - 2000-2009 as a whole number (US style, our channels' default): 2000 = "two thousand", 2008 = "two thousand eight";
  - 2010 and later: two pairs: 2012 = "twenty twelve", 2026 = "twenty twenty-six";
  - never "hundred and" in a normal year (not "nineteen hundred and ninety").
  Only 4-digit numbers that are years (1000-2099 in a date or year context: "in 1995", "since 2008", "1990s" ->
  "nineteen nineties", "the 2000s" -> "the two thousands"); amounts ("$1,995", "2,026 shares") stay numbers. Test with a
  short Kokoro clip before pushing.
- **Music and sound:** code-made music bed (`studio/music.py`), whooshes on cuts; Odd Footnotes also has cued pops and
  booms (`_sfx_events`), the model for the others.
- **Video:** Remotion 4.0.548; in cloud sessions render with
  `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- **Motion:** the character motion layer, cued beats, camera, transitions and motion QC were built in Odd Footnotes
  and ported to Market Rewind; Deep Dive and Money Twins still need them.
- **Long-form retention rules** (Deep Dive, Dec 2026; use them for every long format): the hook is the first scene and
  lands in 5-8 s (no greeting), a new picture every 6-10 s, each chapter opens with a small hook and ends on an open
  question, a running callback from the cold open that the ending closes on, chapters with timestamps from 00:00 in
  the description, full source list.
- **Thumbnails** (Deep Dive `Thumb.tsx`, reuse for other long formats): five layouts and a colour rotated so the
  channel page never repeats a look; company logos from EODHD's public logo files (no key), country flags, crowds,
  mood (`trend`); three versions per video (A uploaded, B and C for YouTube Studio's Test & compare, added by hand).
  Custom thumbnails and videos over 15 minutes need a phone-verified channel.
- **GitHub Actions minutes:** the owner pays for a GitHub plan (Dec 2026) and keeps the channel repos private; its
  monthly Actions allowance is shared by all private repos (public money-twins is free).
  Measured Dec 2026: Market Rewind ~750/month, Deep Dive ~1,500/month (30-120 min a run); Odd Footnotes long-form
  will add more. Keep run artifacts 1 day (videos are on YouTube; Deep Dive episode files 30 days), cancel runs that are not needed, and ask the owner before adding schedules.

## Change log

- 2026-12-05 Descriptions say "AI assistance" without naming the model (all four repos).
- 2026-12-05 Deep Dive thumbnails: layouts, logos, flags, crowds, A/B/C versions; `python -m studio thumbnail <slug>
  --video-id` and the `deep-dive-thumbnail` workflow replace an uploaded thumbnail. TODO odd-footnotes (long-form),
  money-twins (if it gets long videos).
- 2026-12-05 Deep Dive long-form retention rules (above). TODO odd-footnotes (long-form branch).
- 2026-12-05 `SAY_AS` pronunciation fixes ("Pokémon") in deep-dive-studio and shorts-studio. Done in odd-footnotes
  and money-twins too.
- 2026-12-05 Odd Footnotes long-form rebuilt on main e98c474 as `claude/long-form-v2` (replaces `claude/long-form`):
  own module `studio/oddlong.py`, `"format": "long"` picks it, `Effect`/`MapScene` take a frame size. Has the 20-word
  hook, the callback and `SAY_AS`. TODO odd-footnotes: A/B/C thumbnails, motion beats in the wide scene. Owned by the
  "Odd Footnotes" session.
- 2026-12-05 The 5 Deep Dive re-runs (Elon, 2008, obesity, Nvidia, Pokémon) and their new thumbnails are handled by
  the coordinator session; the "Youtube Deep Dive Studio" session should not start that queue again.
- 2026-12-05 Daily video review (animation and sound first) runs as a scheduled task at 10:43 Copenhagen time in the
  coordinator session.
- 2026-12-05 Formats decided by the owner: Market Rewind Shorts only (World Race continues as it is); Deep Dive long plus a Shorts teaser per episode (`studio/short.py`, `deep-dive-short` workflow); Odd Footnotes and Money Twins long videos only (chosen in their sessions; their Shorts code is kept).
- 2026-12-05 Money Twins long videos on branch `claude/long-videos` (public repo, free minutes): outline, parallel chapters, critic per chapter, chart thumbnail + two Test & compare variants, chapter timestamps, calm music styles, `SAY_AS`. Owned by the "Money twins" session.
- 2026-12-05 The Anthropic account ran out of credit (Odd Footnotes test run 47579972564 stopped). Every channel's writing step needs it; the owner tops it up.
- 2026-12-06 Repos stay private (owner); the owner upgraded the GitHub plan. Run artifacts kept 1 day in
  shorts-studio and deep-dive-studio, old uploaded artifacts deleted (~1.5 GB). TODO odd-footnotes (1 day).
- 2026-12-06 Deep Dive: closed captions (`captions.srt` from Whisper word times, uploaded as the English track; needs the youtube.force-ssl scope) and channel numbers from YouTube Analytics (`python -m studio stats`, `deep-dive-stats` workflow; yt-analytics.readonly). The owner re-authorises the token. TODO odd-footnotes, money-twins (long videos: captions), shorts-studio (stats for reviews).
- 2026-12-06 Web research only in the Claude app (owner, all channels; after the API credit ran out twice). Odd Footnotes (`research_in_app`, its session) and Deep Dive (`research_in_app`, `research-import`, queue check in the workflow) done. Market Rewind and Money Twins never web-search (data only), nothing to change.
- 2026-12-06 Claude on the Max subscription in Actions (owner): `CLAUDE_CODE_OAUTH_TOKEN` + headless Claude Code in shorts-studio (all 6 workflows) and deep-dive-studio; `_via_cli` passes effort and runs outside the repo. The owner adds the same token as a secret to every repo. TODO money-twins (its session was told; odd-footnotes done, see below).
- 2026-12-06 The owner deleted the ANTHROPIC_API_KEY secret and added CLAUDE_CODE_OAUTH_TOKEN to all four repos; verified with the `claude-check` workflow in shorts-studio (backend cli). Any workflow still on the API key now fails. TODO money-twins (switch before its next run; session told; odd-footnotes done).
- 2026-12-06 One Short a day, scheduled ~24 h ahead (owner): Deep Dive `daily-short` (15:13 UTC; teaser then chapter clips of live episodes, tag `dd-short-<slug>-<part>`, long video found by title). TODO money-twins (daily Short next to the long videos; session told; odd-footnotes done).
- 2026-12-06 New channel pilot "The History of Greatness" (owner's brief): `greatness-studio`, built on Deep Dive's voice/align/render code. Licence register `assets/registry.json` (Commons templates incl. PD-Art/PD-scan parameters, Library of Congress rights field, archive.org PD mark on U.S. government work; CC BY-SA/NC/ND blocked; hand-added files and foreign-law PD wait for a human); render refuses unlicensed assets; every spoken number must be in a cited fact. Wikimedia now refuses full-size originals to scripts (HTTP 429): fetch standard thumbnail widths (3840/1920/1280...) or the LOC original. Music: Scott Buckley (CC BY 4.0, exact credit line in the description; his tracks are in Content ID, claims are released for credited videos). Market Rewind channel About text drafted for the owner to paste in Studio.
- 2026-12-06 Odd Footnotes daily Short (owner chose: cut from the long videos, like Deep Dive): `studio/clip.py`,
  `OddClip`, workflow `odd-footnotes-daily-short.yml` at 18:41 UTC with a light check job; private, scheduled 24 h
  later, tagged `odd-short-<slug>-<part>`. Branch `claude/long-form-v2` (not merged until the owner approves the
  first long video). Claude on the subscription (`CLAUDE_CODE_OAUTH_TOKEN`) is in odd-footnotes too.
- 2026-12-06 Odd Footnotes long format is live (owner approved the first video, The Great Emu War, uploaded private
  by hand): `claude/long-form-v2` merged into main, workflows on (long Mon/Wed/Fri 07:17 UTC, daily Short 18:41 UTC),
  `auto_publish` on (uploads private + scheduled; they stay private until Google's API audit). Episode scripts are
  committed to `episodes/` so the main branch does not redo them (caches are per branch).
- 2026-12-06 Odd Footnotes storytelling and pictures (owner: "moderate" quality step): stage `props` (animals and
  things on the stage with the cast, moving: run/walk/scatter/fall/stand) in `Wide.tsx`; writer rules (each chapter
  a small story, show events on stage, cards only for spoken numbers/dates/read quotes, at most one text and one list
  card per chapter, fewer and varied jokes) with code checks; a story-editor pass that reads the whole script and
  sends chapters back once with notes. Deep Dive / Money Twins long formats could use the same editor pass.
- 2026-12-06 The History of Greatness: repo Ckelds/greatness-studio (private), own session "The History of Greatness"; `scripts/setup.sh` for fresh checkouts; Sessions table above (how channel sessions message each other). The owner approved the Scott Buckley music and the Goddard archive photos.
- 2026-12-06 The History of Greatness: YouTube side wired (`auth youtube`, `channel setup` for description/keywords/banner/playlists, `upload` private only and refused while `check` blocks, `publish` refused until every box in the committed `published/<job>.md` checklist is ticked) and a manual `greatness-make` workflow (media cache, render, optional private upload). Needs the owner: channel id, `YOUTUBE_TOKEN_JSON` secret. Only in greatness-studio.
- 2026-12-06 Sessions (owner): Market Rewind gets its own session "Market Rewind" (repo shorts-studio); the former coordinator "YouTube shorts daily market" is renamed "Studio (overmappe)", the top-level session for all channels and repos (STUDIO.md, daily review, new channels, hand-offs). Channel sessions message each other only when it matters to them (Sessions table).
- 2026-12-06 New channel "The Market Room" (owner's brief): phase 0 in "Studio (overmappe)", folder `market-room` (local until the owner creates the repo; then its own session). Owner decided: (1) publish option B: render overnight, owner approves in the morning, out ~06:30 ET; (2) Market Rewind's daily `market-wrap` and `market-news` move to The Market Room once its pilot is approved; until then they keep running in Market Rewind, which keeps the history/data formats; (3) EODHD is permanently approved by the owner for public display of prices and index levels in videos (in place for months; do not ask the owner about it again). Finnhub's free plan stays personal-use only. The brief's host name "Alex Morgan" is a famous footballer: proposed Nolan Reed + Maya Chen; host faces are new and fictional (the brief's photos are mood only).
- 2026-12-06 The Market Room: repo Ckelds/market-room created by the owner, own session "The Market Room". Hosts Nolan Reed and Maya Chen (owner approved), drawn by Claude in code (SVG/Remotion), not photo generation (owner: Claude instead of Gemini).
- 2026-12-06 The Market Room: route A chosen by the owner (hosts rigged in code, no paid avatar service; Live2D parked). Phase 1 proof of concept in market-room: rig in `video/src/rig/`, behaviour engine `video/src/show/behavior.ts`, visemes from Kokoro's own phonemes on Whisper word times (`studio/lipsync.py`, no Rhubarb binary: running downloaded binaries is blocked in cloud sessions), one Kokoro track per host (Nolan `am_michael`, Maya `af_heart`). Only in market-room.
- 2026-12-06 Shorts rule (owner, all channels): Shorts must resolve what they set up (no teaser that ends before the answer), aim 60-90 s (up to 3 min when needed), and loop seamlessly (end leads back into the start; no fade-out or long end card). See "Rules for every channel". Each channel session adapts its writer prompts, checks and Short compositions.
- 2026-12-06 Scheduling (owner approved): GitHub cron started runs 5-13 h late on Dec 3-6, so from Dec 7 the session "Planlægger" dispatches the scheduled workflows on time. It is driven by 11 Claude scheduled tasks named "Planlægger: ..." at the same UTC times as the crons (evergreen/history/weekly at :27 instead of :30). It skips a dispatch if the workflow ran in the last 3 h (race 2 h). GitHub crons stay as a backup; each channel adds a guard so a scheduled run stops when the workflow already ran in the last 4 h (race 2 h). New or changed schedules: tell the overmappe so the Planlægger tasks match.
- 2026-12-06 Deep Dive (review of 5 episodes, owner asked for fixes going forward only): every episode now ends with a 12 s end card (room for YouTube's end screen; music fades out, no "like and subscribe" in the narration); chapter cards may not repeat the line that ended the chapter before (checked); accusations against named people need who says it and their reply, research collects replies as facts, REVIEW.md lists accusations with no reply nearby; one colour per company per episode; thumbnails must sell the title's story and carry logos (fallback: the episode's stock series); subtitles never leave one or two words alone; faster count-up, round chart ticks, first list/flow/versus item shown at once, a trading-card icon. Only in deep-dive-studio; the end card and the accusation check may be worth copying to other long formats.
- 2026-12-06 Deep Dive Shorts follow the owner's "complete story that loops" rule: Claude writes each Short (part 0 the whole episode in short, part N one chapter) from the episode's facts, 60-90 s, hook ≤ 15 words, one question set up and answered, last line leading back into the first; checked like the episode (numbers vs facts, no "watch the full episode"); no end card, only one small line in the last 3 s, 0.3 s after the voice. Kept in `episodes/<slug>/shorts/part<N>.json`. Only in deep-dive-studio.
- 2026-12-06 Deep Dive: `deep-dive` and `deep-dive-daily-short` skip a scheduled (cron) run that comes within 4 hours of another run of the same workflow (Planlægger dispatches them on time; the crons are the backup). The daily Short now goes public at a fixed slot, 17:00 UTC at least 16 hours ahead (normally about 26 hours after the run). Shorts workflows install Claude Code (CLAUDE_CODE_OAUTH_TOKEN), since Shorts are now written by Claude.
- 2026-12-06 Market Rewind review and fixes (owner: "fix everything"): shared caption gap (`Captions.tsx`: active word never touches its neighbours); figures keep their unit on one line (`keepUnits` in `motion.ts`); Shorts loop back to frame 0 (`HookCard loop`, `LoopBack`, races cross-fade into their first frame; race music loops seamlessly, `music.synthesize(loop=True)`); chart intros show today's value with the preview sweep, bigger end cards, no fade to black. Scripts: disclaimer no longer spoken in chart formats (on screen + description), 60-90 s targets, outros lead back into the opening line, crash-files counts down #5 to #1, sentence-case titles that lead with the result, no "X fell 9% after a report" links in any format (`script.linked_cause`), market-news/weekly skip stories built on allegations against named people. Pipeline: a topic whose script fails rests 14 days; invest-history adds milestones inside long gaps (Nvidia failed 3 times); late cron runs skip a slot already produced (`scripts/late_cron_guard.py`).
- 2026-12-06 The Market Room paused by the owner. No further building and no workflows. Market Rewind keeps `market-wrap` and `market-news` (the planned move waits for the restart). Before any restart, re-assess YouTube's July 2026 inauthentic-content rule: AI personas discussing finance are not to be monetised.
- 2026-12-06 Monetisation safety plan (owner asked for it): `docs/ypp-plan.md` (from YouTube's monetisation policy page and the July 2026 inauthentic-content clarification), "Originality and monetisation" rule above. Risk: Market Rewind high (template volume, music-only races), Money Twins medium, Greatness low-medium, Deep Dive and Odd Footnotes low, Market Room paused. Each channel session implements its part; Market Rewind volume cut awaits the owner.
- 2026-12-06 Market Rewind, YPP plan and audit (owner via the overmappe): every voiced script has an `angle` (critic-checked), a hook style and structure rotated by code (4+ hooks, 3 structures per format), varied title patterns, no "we/our" narrator; daily formats add own-data context per story (week/YTD/52-week range vs the market) and a computed day angle (streaks, "highest since"); chart formats add computed context (same money in the S&P 500, after inflation, worst year) on the end card; crash-files pairs each fall with its recovery, softer visuals, no fear words. Races and World Race get on-screen story beats at computed turning points (race slows at each, takeaway on the end card; races 60 s); World Race never repeats a measure or family back to back. Originality gate (`studio/originality.py`, `history/channel/originality.jsonl`, own actions/cache entry): 5-gram > 0.30, title > 0.80 or same 6-word hook blocks; a company stays out of the other chart formats for 40 days. Captions keep a 170 px right margin; the on-screen disclaimer moved under the header; seeded layout/accent and sound-effect variants per video. Volume cut to ~3 a day prepared on branch `claude/volume-3-a-day` (owner decision; Planlægger would change with it).
- 2026-12-07 Market Rewind volume cut (owner approved the overmappe's plan): about 3 videos a day instead of 6. One race a day at 14:10 UTC, bars on even and lines on odd days of the year (`race-shorts.yml`, `date -u +%j`); World Race Mon/Wed/Fri 12:20 UTC (`world-race.yml`). Planlægger switched in step (17:40 line-race task disabled). Other formats unchanged.
- 2026-12-07 Odd Footnotes: daily Shorts go out at a fixed 18:41 UTC (the first one at least 20 h after the run, on a day with no Short yet; `studio/clip.py _publish_at`), so a late backup cron run no longer schedules a Short in the night (as Deep Dive did with 17:00 UTC). Long format: the title and description are repaired on their own when they use numbers the facts lack (a run failed all 6 attempts on it). The 07:17 Planlægger slot could not dispatch odd-footnotes (repo access needs the owner); the session dispatched it by hand.
- 2026-12-06 Deep Dive: YPP plan implemented (`studio/originality.py`; angle, structure and hook style in the outline; Shorts with angle, shape and their own titles; critic notes in REVIEW.md; stricter advice and first-person checks). History in `history/deep-dive/originality.jsonl` (Actions cache) plus committed scripts.
- 2026-12-07 Years spoken like a native English speaker (owner rule, above under Voice): pairs, "oh" for a zero tens digit, "hundred" for 00, "two thousand (eight)" for 2000-2009, pairs from 2010; captions keep digits. TODO shorts-studio, deep-dive-studio, odd-footnotes, greatness-studio, money-twins (each session implements it in its `speakable()` and tests).
- 2026-12-07 Greatness: years spoken per the owner rule (`studio/tts.py year_words`/`_spoken_years` in `speakable()`, decades too; 4-digit numbers before a unit word or with $ stay numbers; captions keep digits; tested with a Kokoro clip). Goddard voice regenerated and re-rendered before upload. Done in greatness-studio.
- 2026-12-07 Odd Footnotes: owner rule on spoken years applied (`tts.year_words`, `_spoken_years` in `speakable`): 4-digit years after a year word, month, day or at a sentence start, decades, BC/AD and 3-digit years like "in 896," are read the natural way ("nineteen oh-five", "nineteen hundred", "two thousand eight", "twenty twelve", "eight ninety-six"); counts and money stay numbers. Captions keep digits; Whisper alignment matches against digits (`speakable(years=False)`), since Whisper writes years as digits. Writer prompt: years and decades as digits after a year word.
- 2026-12-07 Market Rewind: years read the owner's way (`tts.year_words`/`_spoken_years` in `speakable()`: 1995 "nineteen ninety-five", 1905 "nineteen oh-five", 1900 "nineteen hundred", 2008 "two thousand eight", 2012 "twenty twelve", decades "the 1990s" "nineteen nineties", ranges "1983-1997" "… to …"); money, percentages and counts stay numbers; captions keep digits; `align.py` compares with years as digits (Whisper writes them so); writer prompts get a YEARS rule (digits in text). Tested with a Kokoro clip (Whisper heard the years right, word timing 100%).
- 2026-12-07 Deep Dive: years and decades are spoken by the owner's rule (`tts.year_words`, `_spoken_years` in speakable(): 1905 "nineteen oh-five", 1900 "nineteen hundred", 2008 "two thousand eight", 2012 "twenty twelve", 1990s "nineteen nineties"); amounts stay numbers; captions keep digits (Whisper timing checked on a Kokoro clip); the writer prompt keeps years as digits.
- 2026-12-07 Deep Dive (owner): every episode run makes its first two Shorts (whole story + chapter 1) right after the upload, private and unscheduled; the daily Short job schedules one a day once the episode is public or scheduled.
- 2026-12-07 Voice & Delivery (owner rule, above under Voice; `docs/voice-delivery.md` with Kokoro measurements and the writer block). TODO shorts-studio, deep-dive-studio, odd-footnotes, greatness-studio, money-twins (each session: writer prompts + `speakable()` rules 1-6, test clip, change-log line).
- 2026-12-07 Greatness: Voice & Delivery rules 1-6 in `speakable()` (`delivery()`: tested COMPOUNDS joined, dashes and parentheses to commas/stops, vs./e.g./i.e./etc./U.S./U.K., Roman numerals after names; alignment uses `speakable(..., years=False)` so Whisper digits match); writer block in CLAUDE.md; rule-6 clip tested (phonemes one stress per compound, 23/24 words aligned, the bare "-" token has no letters). Goddard re-voiced with it before upload. Done in greatness-studio.
- 2026-12-07 Four owner rules (above; `docs/quality-rules-2026-12-07.md`): USD equivalent for foreign currency, names said right (shared SAY_AS starter list), Greatness-standard storytelling, no screen shake. TODO shorts-studio, deep-dive-studio, odd-footnotes, greatness-studio (currency, names, shake check), money-twins.
- 2026-12-07 Market Rewind: Voice & Delivery (docs/voice-delivery.md) in all 7 voiced writers (`script.VOICE_RULES` in `STORY_RULES`) and in `speakable()` (`tts._delivery`): tested COMPOUNDS joined (one stress), dashes to commas (or a full stop before a capital), parentheses to commas, vs./e.g./i.e./etc./approx./U.S./U.K., Roman numerals after names ("Louis the Fourteenth", "World War Two"; not after Chapter/Part/...). Alignment view (`speakable(..., years=False)`) keeps years and numerals as Whisper writes them. Rule-6 clip: one stress per compound, abbreviations said in words, Whisper timing 100% (96% only when a bare " - " token is in the script).
- 2026-12-07 Odd Footnotes: Voice & Delivery (docs/voice-delivery.md) in place: the VOICE & DELIVERY block ends both writer prompts (long and Shorts, `tts.VOICE_DELIVERY`); `speakable()` joins the tested compounds, turns dashes into a comma (a full stop before a new sentence), parentheses into commas, expands vs./e.g./i.e./etc./approx./U.S./U.K., and reads Roman numerals after names ("Pope Stephen VI" -> "Stephen the Sixth", "World War II" -> "World War two"; "I" only after a name of 3+ letters). Alignment compares with Whisper using the expanded abbreviations but digits and numerals, and does not count mark-only words such as a lone "-": the rule-6 clip aligns 100%.
- 2026-12-07 Market Rewind, the four owner rules (docs/quality-rules-2026-12-07.md): (1) MONEY, NAMES and STORY blocks in all 7 voiced writers (`studio/quality.py` WRITER_RULES); a check rejects any non-USD amount (DATA has no `usd` field here), (2) shared SAY_AS starter list in `tts.py`; REVIEW.md lists names Whisper did not hear as written (`align` now keeps the transcript), (3) REVIEW.md marks any stretch of 5 s or more with nothing new on screen as HIGH (not yet blocking; the three post-render reviews wait for the owner, see below), (4) no screen shake: `shake()` and the camera lean on falls removed from TimeMachine, HeadToHead and MonthlyPlan (falls keep the pop, ring and sound; title strip checked still across the falls).
- 2026-12-07 Odd Footnotes: the four owner rules (docs/quality-rules-2026-12-07.md). 1) MONEY block in both writer prompts; a scene naming foreign money (guilders, livres, francs, £...) without a dollar figure is sent back when a fact it cites gives one, else REVIEW.md lists it (comparison instead). 2) Shared SAY_AS starters; the outline gives a `pronounce` list (one respelling per word, no hyphens) used for the voice only; REVIEW.md "Check pronunciation" lists names (pronounce list, people, places) Whisper did not hear as written, with the time (`align.refine` keeps the transcript as `heard`). 3) STORY block in both writer prompts; a stage/split scene over 21 words (~9 s) with no cue is sent back; the critic flags a cold open that never poses the angle question. Three post-render reviews proposed to the owner (not built). 4) No screen shake: Shorts camera jolt, wide-stage and date-card shakes and the whole-frame jitter removed; an impact is a <=3% punch on the cast and props (frame edges measured still), character tremble 1.5 px; "shake" left the writer effect lists ("impact" instead).
- 2026-12-07 Greatness: quality rules 1, 2 and 4 (docs/quality-rules-2026-12-07.md). Money: `studio/money.py` (`usd_equivalent` with FRED daily rates from 1971 and CPIAUCSL for today's money; `unconverted()`), and `check` blocks a non-USD amount in narration, cards or titles without a dollar figure in the same sentence unless the scene sets `usd_none` (REVIEW.md lists it). Names: shared SAY_AS starter list, the script's `pronounce` list in `speakable()` (whole words), and `name_check()`: a respelled name Whisper heard neither as written nor as respelled goes into REVIEW.md as "check pronunciation". No shake in Greatness (grep of video/src/greatness: none). Writer blocks in CLAUDE.md. Goddard re-rendered with all of it. Done in greatness-studio.
- 2026-12-07 The Market Room: owner drops the AI-host market podcast; a completely new topic, angle and plan will be chosen from 3 concepts the session prepares (`docs/new-direction.md`). Owner also chose one combined post-render review per video (story, visuals, sound/metadata) instead of three, and Market Rewind's 5 s holds stay a REVIEW mark for one week before maybe blocking.
- 2026-12-07 Market Rewind (owner decision): holds of 5 s or more stay a HIGH mark in REVIEW.md for one week (not blocking). One combined video review per video (`studio/review.py`): Claude looks at time-stamped contact sheets (1 frame/s) plus narration, timing, title, description and checks (story, visuals, sound, metadata). High story/metadata findings send the script back to the writer once (re-voice, re-render; round 1 stays if the rewrite fails); high visual/sound findings are listed first in REVIEW.md. `llm.structured(images=...)` passes images (cli: Read tool in the temp folder; api: image blocks). One extra Claude call per video, two when a rewrite is needed.
- 2026-12-07 The Market Room session becomes **The Greatness Code** (owner's own plan, production guide + reference images): fork of greatness-studio's pipeline in `market-room/greatness-code/`; overlap with The History of Greatness to be split (proposal in its PLAN.md §1, owner decides). Shared fix: `studio/archive.py _templates()` must also read unnamed parameters of `{{self|...}}` (CC0 files uploaded as `{{self|cc-zero}}` were wrongly blocked). TODO greatness-studio (copy the fix).
- 2026-12-07 Odd Footnotes: one combined review per video (owner chose it over three): before the render, `video/stills.mjs` (one Remotion bundle, `renderStill` per scene) makes contact sheets `frames/preview-N.jpg`; one Claude call with the images (`llm.structured(images=...)`, API image blocks or the CLI reading copies with Read) reviews story, visuals and sound/metadata; high findings go back to their chapter or the title/description once and the voice is redone; all findings in REVIEW.md.
- 2026-12-07 Owner chose the split History of Greatness / The Greatness Code: person-first archive documentary vs idea-first (one mental skill per video, labelled AI illustrations), no person on both channels within 6 months. Both sessions told.
- 2026-12-07 New channel **The Human Experiment** (owner's production guide): repo Ckelds/The-Human-Experiment (PUBLIC; recommended private: no secrets, renders, guide or this file there; Actions artifacts would be public), own session "The Human Experiment". Guide, prompt and the two moodboards in `docs/human-experiment/` here. Phase 0: reuse audit (read-only on the other repos), plan, costs, risks; then the pilot. Proposed split with The Greatness Code: Human Experiment = studies and experiments with a research ledger; Greatness Code = philosophy and historical example, no study-claims; shared topic register, no topic on both within 6 months (owner decides).
- 2026-12-07 Greatness: `archive._templates()` also reads the unnamed parameters of `{{self|...}}` (fix from Greatness Code: `{{self|cc-zero}}` was blocked). Register checked: the 2 blocked assets stay blocked for real reasons (plaque_emily_bysa is `{{self|cc-by-sa-4.0}}`; brainerd_construction has only Flickr "no known copyright restrictions"). Done in greatness-studio.
- 2026-12-07 Greatness: owner's split with The Greatness Code noted in PLAN.md §1 and CLAUDE.md (person-first archive documentary here, idea-first there, no person on both within 6 months). Plans unchanged, Shackleton stays 2 Jan. Done in greatness-studio.
- 2026-12-07 The Greatness Code (owner's new channel, built in market-room/greatness-code/ until it has its own repo; pipeline forked from greatness-studio): split with The History of Greatness decided by the owner and binding in greatness-code/PLAN.md and CLAUDE.md (person-first archive documentary there, idea-first with labelled AI illustrations here, no person on both channels within 6 months). Topics checked against greatness-studio PLAN.md: Shackleton (theirs 2 Jan 2027) blocked here until July 2027; Tesla and Marcus Aurelius free. Fix for greatness-studio to copy: archive._templates() missed licences given as {{self|...}} parameters (CC0 files read as blocked). TODO greatness-studio (the {{self}} fix).
- 2026-12-07 Owner chose the split The Human Experiment / The Greatness Code: evidence-led studies and experiments (research ledger) vs philosophy and historical example (no study-claims). Shared topic register `docs/topic-register.md` in shorts-studio (History of Greatness, Greatness Code, Human Experiment; no person or topic on two channels within 6 months; the Studio session merges lines). Owner: The Human Experiment gets every shared improvement from day one (years, Voice & Delivery, USD, names, STORY gate, no shake, one combined review, YPP rule) as pilot acceptance criteria. Both sessions told.
- 2026-12-07 The Greatness Code: split with The Human Experiment (owner's decision) binding in greatness-code/PLAN.md and CLAUDE.md: philosophy and historical example only, no study-claims (`check` blocks phrases like "studies show"); shared topic register in shorts-studio docs/topic-register.md. Topics for the register sent to the overmappe. Only in market-room/greatness-code.
- 2026-12-07 Deep Dive: Voice & Delivery rules 1-4 in `tts._delivery` (tested COMPOUNDS joined, dashes and parentheses as breaths, vs./e.g./i.e./etc./approx./U.S./U.K., Roman numerals after names and World War I/II); the VOICE & DELIVERY block is in the episode and Short writer prompts, with "round when it does not matter" replaced by "exactly as the facts give them" (content rule 1). Rule-6 clip: Whisper matched 94% and 75% (the abbreviation sentence differs from its caption words by design), above the alignment threshold.
- 2026-12-07 Deep Dive: the four owner rules of 7 Dec. (1) USD equivalents computed in code from FRED FX for the fact's month (`_add_usd`, fact field `usd`), checked per sentence. (2) SAY_AS starter list (Loofy, Monkey Dee Loofy, Gol Dee Roger, Oosop, Peekachoo, Shooaysha) + outline `pronounce` list + Whisper name check in REVIEW.md. (3) STORY block in the writer prompts and a "same picture twice in a row" check; the full quality gate and three post-render reviews are proposed to the owner. (4) No screen shake: stage "shake" → 3% punch + flash and removed from the writer's effects, trembles ≤1.5 px, the 1.5 px scene jitter removed.
- 2026-12-07 Market Rewind (owner: "go with your recommendations"): (1) each "$X into a stock" format asks its own question in its writer (`quality.FORMAT_QUESTION`: invest-history WHEN the money was made, versus WHICH ONE a holder would have regretted, monthly-plan WHAT IT FELT LIKE to keep paying in, crash-files HOW LONG the way back took); not merged. (2) YouTube category Education (27) for the evergreen formats and races; market-wrap, market-news and weekly-wrap stay News & Politics (25). (3) `python -m studio stats` and the `stats` workflow (dispatch only): per-video views, average view, % viewed, likes, subscribers. Needs the owner to run `python -m studio auth youtube` once more (adds yt-analytics.readonly) and update the YOUTUBE_TOKEN_JSON secret; uploads keep working with the old token. (4) Sourced "why" research in the app for the chart formats: not now (risk of invented causes; revisit after YPP).
- 2026-12-07 Deep Dive (owner chose one combined review instead of three): `combined_review` after each render (story, visuals, sound, metadata) at the top of REVIEW.md, high findings first; USD figures of every converted amount are allowed in the number check.
- 2026-12-07 Owner approved the **3-month plan** (section above): lower pace on every channel during the test (Market Rewind at most 2 Shorts a day, new channels 1 Short a day and 1 long a week after their pilots), distinct voices and looks, YouTube Analytics measures, monthly summaries on 7 Jan, 7 Feb and 7 Mar, decision on 7 Mar 2027: keep and apply for YPP, pause (hide, not delete) or delete only harmful channels. TODO each channel session: set its workflows to the pace table and tell Planlægger.
- 2026-12-08 Market Rewind 3-month plan pace (owner): at most 2 Shorts a day, 14 a week, every format kept in the test until `stats` shows viewed-vs-swiped (then the weakest are dropped). Mon market-wrap 21:40 + versus 11:30; Tue market-news 21:40 + monthly-plan 11:30; Wed market-wrap 21:40 + invest-history 10:30; Thu market-news 21:40 + race 14:10; Fri crash-files 11:30 + World Race 12:20; Sat weekly-wrap 08:30 + race 14:10; Sun invest-history 10:30 + World Race 12:20 (UTC; Planlægger keeps its :27 for :30 slots). daily-shorts now picks one channel by the slot's weekday (dispatch input `channel`).
- 2026-12-07 Greatness: 3-month plan noted; pace unchanged (1 long every 2 weeks, 2-3 Shorts per person: Goddard 9 Dec, Roebling 19 Dec, Shackleton 2 Jan). Its only workflow (greatness-make) is manual, so no schedule to change; uploads stay private until the owner approves. Measures for 7 Mar 2027: average % viewed, CTR, returning viewers, subscribers per 1,000 views. Done in greatness-studio.
- 2026-12-07 Odd Footnotes, 3-month plan: pace unchanged (long Mon/Wed/Fri, 1 Short a day). A video whose combined review still has high findings with no attempt left now fails (skipped, its episode stays first in line) instead of going out with warnings; the code checks (facts, numbers, money, quotes) already fail a video. Pacing/variety misses (`DIRECTION_SOFT`: holds, same place twice, stage share) stay warnings in REVIEW.md. The YouTube token has youtube + youtube.upload only, not yt-analytics.readonly: the owner re-runs `python -m studio auth youtube` with that scope added to read the 7 Mar 2027 measures.
- 2026-12-07 The Greatness Code: the owner's 3-month plan in greatness-code/PLAN.md (after the pilot is approved: at most 1 Short a day and 1 long video a week until 7 Mar 2027); own narrator voice: Kokoro blend `am_fenrir:0.5+am_onyx:0.5`, used by no other channel (replaces the am_michael blend). Only in market-room/greatness-code.
- 2026-12-07 Voice register added under Channels (no two channels share a Kokoro voice). Deep Dive 3-month pace on its branch (8309c1a, main after the owner's OK there): long episodes odd dates until 6 Jan 2027, then Mon and Thu 05:23 UTC; a HIGH finding in the combined review stops the upload; deep-dive-stats has yt-analytics.readonly. Planlægger told about the slot change from 7 Jan.
- 2026-12-07 The Human Experiment: own voice af_sarah 0.6 + bf_emma 0.4 (speed 0.95; its pilot had used af_heart + af_bella, both taken, re-voiced before any upload). Built in from day one: years, Voice & Delivery `speakable()`, money check, names (pronounce + shared SAY_AS + Whisper check), STORY gate (Short holds flag-only until 14 Dec), no shake, one combined review (`studio/review.py`, ported from odd-footnotes; upload refuses without it or with open high findings), originality gate. Budget figures kept out of the public repo.
- 2026-12-08 AI-slop audit of all channels (`docs/ai-slop-audit-2026-12-08.md`, Danish, for the owner): no classic slop, but one template per channel and checks that warn instead of block. Owner approved the **seven studio rules** (Rules for every channel) and sending each channel its fixes. Voice register corrected: Market Rewind (six voices, three of them other channels') and Money Twins (am_michael, Greatness') must move to their own. Held for fixes: Odd Footnotes Emperor Norton, Greatness Goddard (fixed in 2da9d76, re-rendering), Deep Dive One Piece (two private copies), Money Twins first long video. TODO every channel session: implement rules 1-7 and its own fixes, then a change-log line.
- 2026-12-07 Deep Dive (3-month plan): long episodes on odd dates until 6 Jan 2027, then Mon and Thu at 05:23 UTC (`STEP_DOWN` in deep-dive.yml's queue step; the cron is daily and the step keeps the plan's days); a run whose combined review has a HIGH finding is not uploaded (slot skipped). Planlægger's slot table changes on 7 Jan.
- 2026-12-08 Shared bug (found by Greatness, fixed there in edaa61b): `youtube.set_visibility()` reads `videos.list` status, which never returns `containsSyntheticMedia`, and writes it back with `videos.update`, which replaces the whole status, so every publish or schedule silently removed the AI disclosure set at upload. Fix: set `containsSyntheticMedia` (from the channel config, default True) in `set_visibility` before the update. TODO money-twins (branch 5f2ae11, main after the owner approves the first video); Greatness Code done (main, no video ever exposed); Human Experiment done on its branch 2b84e2c; Deep Dive done on main b071324, shorts-studio on main f2f348c (same code). Videos already published or scheduled through it may need the flag set again (owner decides). The Human Experiment: owner approved pilot 1; pilot 2 Quiet Confidence in the topic register.
- 2026-12-08 Odd Footnotes, "Against AI slop" (owner approved the audit): 1) checks block: DIRECTION_SOFT off (pacing/variety block), the combined review runs on every draft that reaches the voice and fails closed, no "0-3 high" anchor, the critic flags title/description (to _fix_meta) and false-belief framing as high and the verifier keeps it. 2) structural originality vs the last 10 (masked angle, cold-open sequence, chapter shapes, ending, title shape, shared sources), record in records/originality.jsonl committed by the workflow with finished scripts. 3) template lines out of the prompts (no "say what the video will answer", "names the story", open-loop rule, undercut habit, sources read aloud); cliché list blocks in narration and on screen; cold open: at most one question, no list card; a short undercut twice is sent back. 4) music by chapter mood (playful/tense/grave), per-video whooshes on chapter changes and ~1/3 of cuts, varied pops; final mix -14 LUFS; SAY_AS Anagni, Deptford, Spoleto. 5) costumes digger, police, gentleman; tighter period table; pyramids only for Egypt; finished scripts swapped to period-fitting drawings when cut into Shorts and for thumbnails. 6) Shorts end on a marked payoff (`short_end`) with a hook title, clichés dropped, no Short from a chapter without one (Emu War and Cadaver Synod marked by hand). 7) disclosure without a model name or "reviewed by a human"; hashtags capitalised. Also: decades like "the 1810s" crashed the voice (Ice King run) and are fixed; topic prompt prefers less-covered stories. Open: checking that everything the voice names is drawn.
- 2026-12-08 Odd Footnotes: `youtube.set_visibility` now sets containsSyntheticMedia from the channel config before videos.update (Greatness found it drops the AI disclosure). Affected Odd Footnotes videos: none found: every upload is scheduled at insert (publishAt in videos.insert); set_visibility only runs in the manual `approve`/`reject` commands, which no workflow or session has run.
- 2026-12-08 Money Twins (branch claude/long-videos, 5f2ae11): anti-slop fixes (era-fit topics via WINDOWS and existed_since, originality blocks vs last 3/2 videos, check_drawable, visual check 1 s after every cue, no upload with an open HIGH, three-significant-figure rounding and FRED CPI, full-line subtitles plus captions.srt, AI_TELLS guru cliches, an in-code signature theme replaces the MacLeod tracks) and set_visibility keeps containsSyntheticMedia; no affected videos found (only local `approve` calls it). Voices: narrator am_puck, Max am_eric (clashed with Market Rewind; moved to am_echo in 8a6f9c2), Sam am_liam.
- 2026-12-08 Odd Footnotes: the daily-Short check job failed (clip._clean imported oddlong, which needs numpy); the cliché list moved to the dependency-free studio/cliches.py.
- 2026-12-08 Greatness: AI-slop rules, step 1 (owner chose "fix and postpone" for Goddard). Labels: "date unknown" instead of scan dates, `check` blocks a missing or file-name date (rule 5). Goddard: lesson cards, slogan endings and "did not live to see" removed, Short 2 overclaim and Apollo repeat removed; Shorts unscheduled and re-rendered for a new owner review. `set_visibility` no longer drops the AI disclosure (rule 7). Next: cliché list in code, structure/music/ending originality gate, per-episode music, new tags/playlist/About proposal for the owner, thesis per episode from Roebling. Done in greatness-studio.
- 2026-12-08 Deep Dive (against AI slop): gates block (critic "angle not delivered" rejects the script; a combined review that cannot run or has a HIGH finding blocks the upload); 円/億円 amounts converted; cold-open template removed (≤1 question, no "This is the story of", no "Where it stands", ≤1 in 3 chapters ends on a question, `_example` without cold opens); premise check against the last 10 episodes (critic model at outline time + source/tag/title overlap) as HIGH; no colour words in narration; question_marks/shrug ≤2; varied whooshes; hashtags without "&".
- 2026-12-08 Deep Dive: set_visibility() sets containsSyntheticMedia again before videos.update (it was dropped on every schedule/publish; Greatness edaa61b). Videos that went through it are listed for the owner; the flag is not re-set without the owner's yes.
- 2026-12-08 Deep Dive: `python -m studio disclose <ids>` and the `deep-dive-disclose` workflow re-set containsSyntheticMedia on videos already uploaded or scheduled. They use the YOUTUBE_TOKEN_JSON secret, because a local token without youtube.force-ssl cannot call videos.update. They ran for dJrFfrX0T8w. Other channels can copy them if the owner wants affected videos re-flagged (the API can't read the flag back).
- 2026-12-08 Market Rewind, AI-slop fixes (owner approved; insight layer waits, design in `docs/insight-layer-design.md`): (1) gates block: any open HIGH (critic, combined video review incl. "opening question not answered", holds of 5 s+, QC, a failed or skipped review) sets `needs_attention` and nothing uploads or approves it; a rewrite is reviewed again and a failed rewrite fails the job; `quality.payoff_problems` checks the answer in code. (2) originality on structure: masked skeleton vs the format's last 10 (block > 0.36), masked title shape (> 0.75), the same structure twice in a row blocks (races and World Race pick another topic/measure instead); history append-only, merged across per-workflow cache slots (`history/originality-slots/*`). (3) a daily-shorts dispatch without a channel runs that weekday's format. (4) at most 2 figures per sentence and 4 per ~10 s (`quality.figure_problems`); market-wrap reads at most one index move aloud; cliché list in code. (5) races: start year per five-stock set (2005-2019), early leader and all beats from the month-end series shown on screen, no "$10 a day into" titles. (6) one voice, am_eric. (7) no fixed slogan cards (outros recap the hook), phrase captions instead of word-by-word pops, sector race bars always in rank order with labels inside their row, a lower "#1 … × the money put in" strip; seeded sound cues, fewer whooshes. (8) B-roll off in the chart formats; no clip reused within the last 50 videos (`history/channel/broll.json`). (9) mood-fitting music sets per format (trap, phonk, etc. dropped), seeded offsets. (10) news sources link the publisher (Finnhub/Google redirects resolved or shown as name + homepage), machine-made sources (ChartMill, MarketBeat, …) filtered from weekly; "reviewed by a human" only added by `approve`; no "I hold no positions"; seeded hashtags. Also: `set_visibility` keeps containsSyntheticMedia and uses the token's own scopes; `auth youtube` asks for youtube.force-ssl (needed by videos.update) and yt-analytics.readonly. Writers get 4 attempts. invest-history gets `stretches` (dollars added between milestones) for its "when was the money made" question.
- 2026-12-08 The Human Experiment (branch claude/pilot-follow-the-crowd 2b84e2c): pilot 2 Quiet Confidence rendered: Short 2:05, documentary 8:05, 30 claims from 5 sources all found in full text, 0 open HIGH, not uploaded. The seven studio rules are built in (PLAN.md section 13, 10 gate tests). set_visibility keeps containsSyntheticMedia. Owner to check the 'Ranehill' pronunciation and the Short title.
- 2026-12-08 The Greatness Code: anti-slop rules in code (stock-line and study-claim lint blocking; AI never first/last frame; no text-card ending; resolution floor; disclosure from assets used; structural originality gate seeded with the pilots; Whisper check of every proper noun). Own music beds made in code per series (studio/ambient.py), no CC epic tracks. All three pilots rewritten from primary sources. set_visibility sends containsSyntheticMedia (no Greatness Code video was ever exposed).
