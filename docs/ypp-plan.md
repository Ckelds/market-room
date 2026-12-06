# Monetisation safety plan (YouTube Partner Program)

Owner's request (6 Dec 2026): make sure none of the channels ends up unable to earn money because of YouTube's
"AI slop" rules. This is the studio-wide plan. The canonical copy lives in shorts-studio and is copied to the
private repos. The short version is the "Originality and monetisation" rules in STUDIO.md.

## What YouTube actually checks

Source: YouTube's channel monetisation policies (support.google.com/youtube/answer/1311392, read 6 Dec 2026), plus
the July 2026 clarification reported by Tubefilter, TechCrunch and others.

- **Inauthentic content.** This was formerly called "repetitious content" and was renamed on 15 Jul 2025; the
  section's heading is "Generic or repetitive content". Content that "looks like it's made with a template, or that
  may feel repetitive to viewers after watching several videos in a row". The test: "the substance of each video
  should be materially varied and deliver creative, educational, or other value".
  - Allowed: the same intro and outro, as long as the bulk differs; a series with the same characters where each
    video has a distinct storyline, focus or concept.
  - Not allowed:
    - low-value similar content with minimal variation;
    - **characters put in the same situation over and over with the same outcome**;
    - image slideshows, templated storylines or scrolling text with minimal narrative;
    - AI content from generic templates that looks mass-produced and lacks the creator's own insight or perspective.
- **AI personas on sensitive topics** (July 2026). Content that "presents itself as a human expert providing advice"
  on health, legal issues, finances or politics cannot be monetised. One named example is AI podcast hosts giving
  financial guidance or investment tips. Characters "you invented" with their own narrative are listed as allowed.
- **Unsatisfying or off-putting content.** Content made to shock or manipulate emotions in order to chase views.
- **Reused content.** This applies "to your channel as a whole". Viewers must be able to tell there is a meaningful
  difference from the source. Not allowed:
  - compilations with little narrative;
  - readings of other people's text or news feeds with no original creation.
- **How enforcement works.** A human reviewer checks the **channel as a whole**. They look at:
  - its main theme;
  - its most-viewed and newest videos;
  - the videos with the biggest share of watch time;
  - titles, thumbnails and descriptions;
  - the About section.
- **What happens if a channel fails.** It is rejected from YPP, or monetisation is suspended or removed. Termination
  only happens in "exceptional circumstances" such as spam, deception or repeated violations. A channel can reapply.

Using AI is **not** itself a problem. Neither is the AI voice, as long as the label and the description disclose it.

## Studio-wide rules (every channel, every video)

1. **One distinct angle per video.** Every script states its `angle` in one sentence: the question this video
   answers, or the surprising thing it shows, specific to this video. The narration delivers it, and the critic
   checks that it does. A video whose angle would fit any other topic in its series is rejected.
2. **Originality gate before render.** The code compares the new video with the channel's last 50 videos and
   blocks it, or lists it in REVIEW.md, when:
   - word 5-gram Jaccard similarity of the narration is > 0.30;
   - the title's `difflib` ratio is > 0.80;
   - the hook opens with the same first 6 words;
   - the same story structure (the sequence of scene and visual types) appears 3 times in a row.

   Keep the history in `history/originality.jsonl`; in Actions, carry it with actions/cache, like Market Rewind's
   `history/`. Each channel implements it in its own repo, because repos do not share code.
3. **Narrative in every video.** No music-only videos, slideshows or scrolling-text videos without narration or an
   on-screen story. Data visualisations need a voice or on-screen story beats that explain what happens and why it
   is interesting.
4. **No AI expert personas.**
   - The narrator is a storyteller, never a named expert, analyst or adviser.
   - Characters are story characters, never "your financial adviser".
   - Never give advice to the viewer: no "you should", recommendations, tips, targets or predictions.
   - Checks reject advice phrasing and first-person expertise claims such as "as an analyst" or "in my experience
     as".
5. **Transform what we reuse.**
   - Archive photos and film, stock B-roll and news always sit under our own narrative and analysis.
   - Never make a compilation.
   - News is retold with our own framing and data ("what it means, what the numbers show"), never read out as a
     headline feed.
6. **No emotional bait.**
   - Titles and thumbnails may be dramatic but never false (owner's rule).
   - No staged distress and no fake urgency.
   - Motivational content stays factual.
7. **Varied metadata.**
   - Every title and description body is written for that video.
   - Only the credits and AI-disclosure block are shared.
   - Never mass-produce titles from one pattern such as "$1,000 in X since Y" on every video. Vary the phrasing.
8. **Quality over volume.**
   - No channel posts more than it can make materially different.
   - Market Rewind's volume is an owner decision (see below).
9. **Human review stays real.**
   - REVIEW.md plus the owner's approval of every video.
   - Keep each video's evidence pack (research, sources, data) in the repo; it is what an appeal or a re-review
     needs.
10. **Channel page.**
    - The About text says what the channel offers that is original: the research, own data work and own stories.
    - Avoid generic wording.
11. **Monthly self-audit (overmappe).**
    - Sample each channel the way YouTube's reviewer does: main theme, newest 10, most viewed 5 and metadata.
    - Score the sample against this plan and report to the owner.
    - A channel that slips gets fixed before it applies for YPP or before a re-review.
12. **YPP application order.** Apply first with the strongest channels: Deep Dive, Odd Footnotes, Greatness. Apply
    with Market Rewind only after its changes below are live for a few weeks, so the newest videos reviewers sample
    are the improved ones.

## Per channel

| Channel | Risk | Main reason |
|---|---|---|
| Market Rewind | high | many template formats a day; music-only races and World Race; news recaps |
| Money Twins | medium | "two paths" can become "same situation, same outcome"; twins talk money |
| Greatness | low–medium | archive photos (reused) carried by narration; motivational tone |
| Deep Dive | low | researched, unique episodes; keep structure and hooks varied |
| Odd Footnotes | low | own stories; Shorts are clips of our own videos (allowed) |
| The Market Room | paused | AI hosts discussing markets daily is the named not-allowed example |

### Market Rewind (do now, in its session)
- Add an `angle` to every format's writer and critic. Examples:
  - "Coca-Cola doubled while the market tripled: why the boring stock lost";
  - not "$1,000 in Coca-Cola since 2000".
- Rotate at least 4 hook styles and 3 structures per format.
- Vary title patterns.
- **Races and World Race get narrative.** Either a short voice-over (intro, the 2-3 turning points, the "why"), or at
  least on-screen story beats that explain each overtake. A music-only chart race is the clearest example of
  "templated with minimal narrative".
- **market-news / market-wrap**: every story gets our own "why it matters" with our own data, such as the share move
  or the history of similar moves. Never just a list of headlines.
- Originality gate (rule 2) across all formats.

### Market Rewind (owner decision)
- Cut volume from about 6 a day to about 3, so the channel reads as a curated series and not a feed. Proposal:
  - races once a day (bar and line alternating);
  - World Race 3 a week;
  - the other formats unchanged.
- Apply for YPP last.
- Changing the schedule also needs the Planlægger tasks updated (overmappe).

### Money Twins
- Vary the situation, the conflict and the **outcome**.
  - Sometimes the "careful" twin loses, sometimes luck decides, sometimes they end level.
  - Base each episode on one specific historical period or question.
- Never repeat a scenario template twice in a row.
- The twins are characters in a story. They never advise the viewer and never present themselves as experts.

### Greatness
- Every stretch of photos is carried by narration.
- No silent slideshow stretches over about 4 s, except deliberate beats.
- Keep the lesson factual, not manipulative.
- Shorts each tell a distinct story.

### Deep Dive and Odd Footnotes
- Keep varying episode structure, hook style and visual set-pieces.
- Add the originality gate.
- Odd Footnotes' clip Shorts come from our own videos, which is allowed.
- Make sure the clips' titles and descriptions are their own.

### The Market Room (paused)
- Restart only with a concept that has no AI host giving financial guidance. That means:
  - the owner's own voice or face, or
  - a data-led show with a narrator who is plainly a narrator and gives no advice.

## Readiness checklist before applying for YPP (per channel)

- [ ] The newest 10 videos each have a distinct angle, and no two titles share a pattern.
- [ ] The originality gate is live and has been in REVIEW.md for at least 2 weeks.
- [ ] No music-only or slideshow-only videos among the newest 20.
- [ ] No advice phrasing; no expert persona; AI disclosure in every description.
- [ ] The About text describes the original work.
- [ ] The overmappe's self-audit is passed.
