# The Greatness Code – plan og anbefalinger

Ejerens produktionsguide (PDF, 10 sider) og de 7 referencebilleder er læst og set igennem (7. dec. 2026). Billederne ligger
i `assets/references/`. Denne plan siger, hvordan kanalen bygges i studiet, hvad der genbruges, hvilke teknikker der
anbefales, og hvordan vi kommer fra pilot til daglig drift.

**Løfte:** *Learn from history. Master yourself.* Sande menneskelige historier, filosofi og psykologi, fortalt med
verificerede fakta, egen analyse og en praktisk lektie. Det hele er på engelsk.

## 1. Vigtigt før alt andet: overlap med The History of Greatness

The History of Greatness (`greatness-studio`) ligger meget tæt på:
- samme løfte (sande historier og en lektie);
- samme farver (sort og guld; deres guld #D3B775, vores #D3AA64) og serif-titler;
- Shackleton er planlagt dér til 2. januar 2027;
- en playliste dér hedder "Against All Odds", ligesom guidens serie.

Navnene ligner også hinanden. Kører begge kanaler med samme emner, konkurrerer de om de samme seere, og YouTube ser to
næsten ens kanaler.

**Arbejdsdeling (besluttet af ejeren 7. dec. 2026, bindende):**

| | The History of Greatness | The Greatness Code |
|---|---|---|
| Udgangspunkt | personen og bedriften (dokumentar) | *ideen*: én mental færdighed pr. video (selvkontrol, disciplin, beslutning under pres); personerne er beviset |
| Kilder | arkiv og fakta | fakta + filosofi og psykologi (primærtekster i fri oversættelse, forskning med kilde) |
| Billeder | kun ægte arkiv, sort-hvid | arkiv, kunst og museumsgenstande i farve + tydeligt mærkede AI-illustrationer + typografi |
| Lektie | følger af historien | er selve emnet, med en konkret øvelse |

Regel (bindende): **ingen person optræder på begge kanaler inden for 6 måneder.** Før en ny person vælges, tjekkes
greatness-studios `PLAN.md` (udgivelsesplan og afsnitsliste). Tjek 7. dec. 2026:
- **Shackleton** er Greatness' afsnit 2. januar 2027, så han er spærret her til **juli 2027**. Shackleton-piloten
  udskydes eller byttes ud; forslag: **Epiktet** (fra slave til lærer; George Longs oversættelse fra 1877 er offentligt
  domæne) eller **Seneca** (breve i fri oversættelse; licensen tjekkes).
- **Tesla** står ikke på Greatness' liste og er fri.
- **Marcus Aurelius** står ikke på Greatness' liste og er fri.
- Greatness' kommende personer (Goddard, Roebling, Carver, Ford, Tubman, Curie, Lindbergh, Apollo 13 m.fl.) bruges ikke
  her, før 6 måneder efter deres afsnit.
- Playlister: Greatness har "Against All Odds"; vores hedder "The Stoic Mind", "Hard Decisions" og "Minds That Changed
  the World".

Ejeren bør tjekke navnet "The Greatness Code" for varemærker og tilgængelighed (som guiden også siger), og om det er for
tæt på "The History of Greatness".

### Arbejdsdeling med The Human Experiment (besluttet af ejeren 7. dec. 2026, bindende)

- **The Human Experiment** er evidensbaseret adfærdsvidenskab: studier, eksperimenter og et forskningsregister.
- **The Greatness Code** er filosofi og historiske eksempler **uden påstande om studier**. Vi citerer en filosofs egne ord
  eller en historisk begivenhed, aldrig "studies show". `check` blokerer den slags formuleringer.
- "Quiet Confidence" og "Why Your Brain Chooses Comfort" hører til The Human Experiment.
- **Intet emne kører på begge kanaler inden for 6 måneder.** Fælles emneregister: shorts-studio `docs/topic-register.md`.
  Nye planlagte og udgivne emner sendes til overmappen, som fletter dem ind.
- Guidens serie "Stoic philosophy + psychology" bliver derfor ren filosofi: psykologien kommer fra filosofferne selv, ikke
  fra moderne forskning.

Tjek af vores emner 7. dec.: Marcus Aurelius "Master Your Mind" (stoisk selvkontrol; ingen studier i manus), Tesla "The
Price of Thinking Differently", Epiktet eller Seneca og den lange Marcus-pilot rører ikke The Human Experiments emner.

## 2. Hvad der genbruges fra studiet

Kanalen er bygget som en selvstændig kopi af Greatness' pipeline (ingen andre kanaler er ændret):

| Del | Fra | Status |
|---|---|---|
| Licensregister med Commons-licensskabeloner; blokerer ulicenserede billeder | greatness-studio `studio/archive.py` | genbrugt; CC0 via `{{self|cc-zero}}` rettet (fejlen findes også i Greatness) |
| Faktaregister med kildepassager, som koden selv tjekker på siden | `studio/research.py` | genbrugt |
| Kokoro-stemme, `speakable()`, `SAY_AS`, Whisper-ordtider, undertekster (SRT) | `studio/tts.py`, `align.py` | genbrugt + egen blandet stemme og tempo pr. scene |
| Musikmiks med ducking under stemmen, lydnormalisering (-14 LUFS) | `studio/greatness.py` | genbrugt |
| Remotion-render 16:9 og 9:16, Ken Burns, kort, tidslinje, citatkort | `video/src/greatness/` | genbrugt, nyt look |
| Kvalitetsspærre (stillbilleder højst 5 s i Shorts, gentagelser, tavshed, loop) | `quality()` | genbrugt |
| Originalitetsspærre, beskrivelse med kreditter, REVIEW.md, privat upload, publish-tjekliste | `originality.py`, `channel.py`, `youtube.py` | genbrugt (kanal-id mangler) |

Nyt for kanalen:
- **farver og skrift:** sort #101014, guld #D3AA64, bronze #8C6240 og elfenben #F5F0E8; titler i Marcellus (romerske
  versaler), citater i Cormorant Garamond, undertekster i Inter (alle SIL OFL);
- **varmt filmisk farvelook** (Greatness er sort-hvid);
- **AI-illustrationer** registreres (`add_illustration`) og står altid med "AI · AI-generated illustration · not a
  historical record" på skærmen;
- **to nye korttyper:** `words` (animeret typografi) og `questions` (nummererede spørgsmål, der kommer frem på det sagte
  ord);
- **verdenskort** i stedet for USA-kort.

## 3. Tekniske muligheder, rangeret

Karakterer fra 1 (dårligst) til 5 (bedst):

| Mulighed | Billedkvalitet | Rettigheder | YPP | Automatisering | Pris/md | Hastighed | Skalering | Originalitet | I alt |
|---|---|---|---|---|---|---|---|---|---|
| **A. Remotion + fri arkiv/kunst (PD/CC0) + mærkede AI-stills + typografi + Kokoro** (valgt) | 4 | 5 | 4 | 5 | 5 | 4 | 4 | 4 | **35** |
| B. A + AI-stills genereret pr. scene (billed-API, betalt) | 5 | 4 | 3 | 5 | 3 | 4 | 4 | 3 | 31 |
| C. A + gratis stock-video (Pexels/Pixabay) til moderne scener | 4 | 4 | 4 | 4 | 5 | 3 | 4 | 3 | 31 |
| D. AI-videoklip pr. scene (Veo, Runway o.l.) | 5 | 3 | 2 | 4 | 1 | 2 | 2 | 3 | 22 |
| E. Avatar/fortæller på skærmen (HeyGen o.l.) | 4 | 3 | 1 | 4 | 1 | 3 | 3 | 2 | 21 |
| F. 3D-rekonstruktioner (Blender) | 4 | 5 | 4 | 2 | 4 | 1 | 2 | 4 | 26 |

Anbefaling:
- **A nu**, og **C** som tilføjelse til moderne "menneske"-scener, når der er en Pexels- eller Pixabay-nøgle. Pixabay-
  nøglen findes allerede i Market Rewind; Pexels er gratis.
- **B kun hvis du vil**: dine egne AI-billeder fra ChatGPT (dit abonnement) er gratis for os og virker allerede (`assets/references/`).
- D og E er netop de dyre minutpriser, guiden vil undgå. Desuden rammer en avatar, der "giver livsråd", YouTubes regel om
  AI-personaer.
- Stemme: Kokoro (gratis, Apache 2.0). ElevenLabs blev testet og fravalgt af dig tidligere.

## 4. Pilot 1: Marcus Aurelius – Master Your Mind (Short, 9:16)

Filer: `episodes/marcus-aurelius/`:
- `short1.json`: manus, scener og billeder;
- `research.json`: 10 fakta, hver med kildepassage, som koden har fundet på siden;
- `assets.py`: licensregistrering.

Hvad der er tjekket og forbedret i forhold til guidens eksempeltekst:
- **Hook i første sætning:** "The emperor of Rome kept a private notebook." Slutningen leder tilbage til starten (loop).
- **Konkret historie i stedet for generelle råd:**
  - regeringstid 161–180;
  - pesten 165–180;
  - krigen ved Donau;
  - Meditations skrevet på græsk "for his own guidance" mellem 170 og 180, med titlen *Ta eis heauton* ("to himself");
  - linjen "Among the Quadi at the Granua".
- **To ægte citater, ordret fra George Longs oversættelse (1862, offentligt domæne):** Meditations 8.47 ("If thou art
  pained by any external thing...") og fra samme afsnit "Why dost thou not rather act than complain?". Stoisk fortolkning
  holdes adskilt fra citat, som guiden kræver.
- **Hvor ideen kommer fra:** Epiktet, der blev født som slave. Marcus' lærer Rusticus lånte ham Epiktets taler (Meditations
  1.7).
- **Guidens tre spørgsmål** er bevaret som skærmgrafik, der dukker op på ordet.
- **Billeder:** museumsbuste og mønt, rytterstatuen, malerier af Delacroix (1844) og Vien (1765), Marcus-søjlen i Rom,
  Epiktet (1715), et kort over Donau-fronten og 2 af dine AI-billeder (statuen og løberen), begge mærket på skærmen.
- **Musik:** "Hymn To The Dawn" af Scott Buckley (CC BY 4.0, kreditlinjen kommer i beskrivelsen).
- **Stemme:** kanalens egen blanding af Kokoro-stemmerne am_fenrir og am_onyx (50/50), som ingen anden kanal bruger
  (af_heart, af_bella, bm_fable, am_michael, am_adam, am_eric og bm_george er optaget). Langsommere ved citaterne og
  afslutningen.

Det mangler din godkendelse:
- de to AI-billeder: `python -m studio archive approve ai_statue "..."` og `ai_runner`;
- musikken: `music_hymn_dawn`.

Indtil da renderes piloten som kladde (`--allow-review`), og REVIEW.md lister de tre som åbne.

## 5. De næste piloter

1. **Ernest Shackleton – Leadership When Everything Goes Wrong** er **spærret til juli 2027** (Greatness' afsnit 2. januar
   2027). I stedet foreslås Epiktet eller Seneca; ejeren vælger.
2. **Nikola Tesla – The Price of Thinking Differently** (Short).
   - Fakta adskilt fra mytologien (fx historierne om Edison).
   - Fotos fra før 1931 og patenttegninger (offentligt domæne).
3. **En lang pilot (8–15 min) om Marcus Aurelius** efter guidens opbygning (dilemma, kontekst, beslutninger og
   fortolkninger, moderne liv, afslutning) og en anden selvstændig Short med en ny vinkel ("Control your response").

## 6. Fra pilot til daglig drift

**Ejerens 3-måneders plan (STUDIO.md, gælder til 7. marts 2027):** når ejeren har godkendt piloten, højst **1 Short om
dagen og 1 lang video om ugen**. Guidens 3 Shorts + 1 lang om dagen er først aktuelt efter testperioden og kun med
ejerens ja. Tabellen nedenfor er derfor den langsigtede plan.


| Periode | Output | Beslutning |
|---|---|---|
| Uge 1–2 | 3 lange piloter, 6 Shorts | du godkender identitet, stemme, rettigheder og fakta |
| Uge 3–4 | 2–3 lange om ugen, 2 Shorts om dagen | sammenlign Shorts på 90–120 s, 120–150 s og 150–175 s |
| Måned 2 | behold det, der virker | fastholdelse, gentagne seere, abonnenter |
| Måned 3+ | op til 1 lang + 3 Shorts om dagen | kun hvis kvalitet, rettigheder og omkostninger holder |

**Hvad der begrænser tempoet:**
- **Research:** fakta med kildepassager laves i Claude-sessioner, ikke i Actions (din regel).
- **Licensgennemgang af billeder:** Commons begrænser antallet af opslag; billederne caches.
- **Renderingstid:** målt for piloten i `docs/render-log.md`.

Én lang video og tre Shorts om dagen er et mål, der kræver en robust kø med research flere dage frem.

**YouTube-regler:**
- hver video har én vinkel;
- originalitetsspærren sammenligner med kanalens tidligere videoer;
- ingen citatsamlinger eller genbrugte taler;
- AI-billeder mærkes, og YouTubes markering for syntetisk indhold slås til;
- fortælleren er fortæller og ikke en "coach" med personlige råd.

## 7. Omkostninger pr. måned

- **Stemme, musik, arkiv og software:** 0 kr. (Kokoro, Scott Buckley CC BY, Commons PD/CC0, Remotion gratis for en
  enkeltperson).
- **Claude:** dit Max-abonnement.
- **AI-billeder:** dine egne fra ChatGPT (allerede betalt abonnement), 0 kr. ekstra.
- **Rendering:** GitHub Actions-minutter. Tallet pr. Short står i `docs/render-log.md`, og det lange format måles i den
  lange pilot.

## 8. Mapper

```
greatness-code/
  PLAN.md  CLAUDE.md
  assets/registry.json          licensregister (billeder, AI-illustrationer, musik)
  assets/references/            ejerens 7 AI-referencebilleder
  assets/media/                 hentede filer (ikke i git)
  config/channels/greatness-code.json   kanal, playlister, nøgleord
  episodes/<slug>/              research.json, assets.py, script.json, short1.json ...
  studio/                       Python-pipeline (research, archive, tts, align, greatness, channel, youtube)
  video/src/greatness/          Remotion-komponenter (look, kort, typografi)
  docs/render-log.md            målte render-tider
```

Koden ligger midlertidigt i `market-room`-repoet (`greatness-code/`), fordi der endnu ikke er et repo til kanalen.
**Opret `Ckelds/greatness-code`** (privat), så flytter jeg den derover med historikken.

## 9. Hvad jeg har brug for fra dig

1. ~~Arbejdsdelingen med The History of Greatness~~ (besluttet 7. dec.). Om navnet bliver, og hvem der erstatter
   Shackleton i piloterne.
2. Godkendelse af de to AI-billeder og musikken i piloten (eller udskiftning).
3. Et eget repo `Ckelds/greatness-code`.
4. Senere: YouTube-kanalen og en OAuth-klient (samme fremgangsmåde som de andre kanaler).

## Revision 8. dec. 2026: de tre piloter skrevet om efter anti-slop-reglerne

Ejerens syv studieregler (STUDIO.md, 8. dec.) er bygget ind i koden og alle tre piloter er skrevet om:

- **Marcus Aurelius: "The Emperor Who Didn't Want to Get Up"** (ca. 123 s). Åbner og lukker på titelbladet til
  Gatakers udgave af Meditationerne (1697, Rijksmuseum, CC0). Bog 5.1 (han diskuterer med sig selv om at blive i
  sengen), 8.47 i sin fulde sammenhæng (act than complain handler om ikke at gøre det, man selv mener er rigtigt), og
  idéens oprindelse citeret fra Encheiridion 5. Ingen AI-billeder, ingen råd i 2. person, ingen spørgsmålskort.
- **Nikola Tesla: "No Exception in Twenty Years"** (ca. 131 s). Bygger på hans egen tekst My Inventions (1919): "In
  twenty years there has not been a single exception", sat op mod tårnet, som samme essay nævner som revet ned. Åbner
  på forsiden af Electrical Experimenter, feb. 1919. Færre Wikipedia-fakta; `colorado` skiftet til den urestaurerede
  Wellcome-original (restaureringen havde et CC BY-SA-tag).
- **Epiktet: "The Thief Who Overpaid"** (ca. 120 s). Lampetyveriet i tre trin fra Diskurserne: han indrømmer at tyven
  var mere vågen, regner ud hvad tyven betalte, og hvad der aldrig var hans. `iron_lamp` (review) er ikke brugt.
- **Musik:** egne, sparsomme baggrunde lavet i kode pr. serie (`studio/ambient.py`), ingen Scott Buckley-numre.
