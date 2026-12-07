# The Market Room – ny retning (udkast til ejeren, 7. dec. 2026)

> **Ikke valgt.** Ejeren havde sin egen plan: kanalen "The Greatness Code" (produktionsguide delt i denne session 7. dec.
> 2026), bygget i `greatness-code/` (se `greatness-code/PLAN.md`). Koncept A–C nedenfor er ikke valgt; status over
> genbrug gælder stadig.

Ejeren har besluttet, at kanalens emne og idé skal skiftes helt ud: AI-værter, der diskuterer markederne, fortsætter ikke.
Her er (1) hvad der kan genbruges, og hvad der skal væk, og (2) tre koncepter at vælge imellem. Der bygges intet, før
ejeren har valgt.

Fælles for alle tre: en fortæller, der tydeligt er fortæller (ingen ekspert-persona, ingen råd), én konkret vinkel pr.
video, officielle data med kilde, ingen rystelser, dollar-ækvivalent ved fremmed valuta, Greatness-standarden for
historiefortælling, Shorts der løser det, de stiller op, og looper (STUDIO.md, `docs/ypp-plan.md`,
`docs/quality-rules-2026-12-07.md`, `docs/voice-delivery.md`).

## 1. Status: hvad kan genbruges

| Del | Genbrug? | Kommentar |
|---|---|---|
| Kokoro-stemme, `speakable()`, `SAY_AS`, Whisper-ordtider (`studio/tts.py`, `align.py`) | ja | grundlaget for alle tre; skal have årstals- og Voice & Delivery-reglerne |
| Render-pipeline (Remotion, loudnorm, QC, render-tider) | ja | |
| Grafik-komponenter (graf-panel, søjler, undertekster, `brand.tsx`) | ja, delvist | paletten kan blive; logoet afhænger af navnet |
| Studiet (`video/src/set/`) og kamera med dybde (`show/Scene.tsx`) | måske | kun hvis et koncept har en fast scene |
| Rig-teknikken (lag, mundformer fra fonemer, blik, blink, gestik) | måske | kun som *historiefigurer* (ikke værter/eksperter); se koncept 2 |
| YouTube-tokenscript (`scripts/youtube_auth.py`) | ja | |
| Repo-struktur, setup-script, CLAUDE.md | ja | omskrives til det nye koncept |
| EODHD-klient (`studio/eodhd.py`) | nej (sandsynligvis) | ingen af de tre bygger på aktiekurser |

**Skal væk ved genstart:** det daglige markedspodcast-koncept i `PLAN.md`, Nolan Reed og Maya Chen som værter
(og briefen i `docs/animation-brief.md` som gældende krav), adfærdsmærkerne for podcast-samtaler, NYSE-kalenderen og
reglen om en udgivelse pr. handelsdag, fototesten (`studio/hosttest.py`). Ejerens fotos i `assets/hosts/` bliver i
registret, men bruges ikke. Koden flyttes til en `archive/`-mappe i stedet for at blive slettet, så intet går tabt.

## 2. Tre koncepter

Ingen af dem overlapper med Market Rewind (aktie- og indeksdata), Deep Dive (finanshistorie om selskaber og kriser),
Odd Footnotes (skæve historiske fortællinger), Money Twins (to tvillingers investeringsveje) eller Greatness
(biografier om folk, der byggede noget).

### A. The Price of Things – historien bag én pris

- **Formål og publikum:** Hvorfor koster æg, husleje, en kop kaffe eller et bildæk det, de gør? Én hverdagsvare pr.
  afsnit, fortalt som en historie med kurver: hvad skete der med prisen, hvornår, og hvad drev den. Publikum: nysgerrige
  voksne, der mærker priserne, men aldrig har set dem forklaret.
- **Format:** lang video 8–12 min (16:9) + 2 egne Shorts (60–90 s, looper), der hver løser ét spørgsmål ("Why did eggs
  double in 2023 – and fall again?").
- **Det originale:** egne grafer ud fra officielle prisserier for netop den vare, sat sammen med varens egen kæde (råvare,
  transport, løn, afgifter). Ingen nyheder læst op; vores egen fortælling om varen.
- **Kilder:** BLS (CPI for enkeltvarer og gennemsnitspriser, public domain), USDA-data om fødevarer, FRED-serier med fri
  licens, EIA for energi.
- **Visuel stil:** kanalens palette; varen som tegnet illustration i kode, der går gennem sin kæde; store, rolige
  datagrafer; ingen værter.
- **Kadence:** 1 lang om ugen + Shorts; ugentlige varer giver ingen pres på at "lave dagens video".
- **YPP-risiko: lav.** Ingen rådgivning, en fortæller, unikke emner. Pas på, at afsnittene ikke får samme opbygning
  hver gang (originalitetsspærren og varierede strukturer).

### B. How Markets Work – mekanismerne bag prisen, vist med simulationer

- **Formål og publikum:** Hvordan finder en auktion en pris? Hvorfor eksploderer koncertbilletter? Hvad er en
  "bank run" mekanisk, eller hvorfor står der kø ved én bager og ikke ved en anden? Hvert afsnit forklarer én
  mekanisme med en simulation, vi selv kører i koden. Publikum: studerende og nysgerrige, der kan lide at se et system
  arbejde.
- **Format:** lang video 8–12 min + 2 Shorts (60–90 s), hvor én simulation spiller til svaret og looper.
- **Det originale:** egne simulationer (fx 500 købere og sælgere i en lille by), der kører på skærmen; resultatet er
  vores eget og forskelligt fra afsnit til afsnit.
- **Kilder:** offentligt tilgængelig økonomisk forskning og lærebøger til mekanismerne (researchet i Claude-sessioner
  med kildehenvisning), officielle data til at vise, at mekanismen findes i virkeligheden.
- **Visuel stil:** en tegnet by eller markedsplads i lag (studiet og rig-teknikken kan genbruges som små
  *historiefigurer*: en sælger, en køber, en auktionarius, som aldrig taler til seeren som eksperter).
- **Kadence:** 1 lang hver 1–2 uger (simulationerne tager tid at bygge) + Shorts.
- **YPP-risiko: lav–mellem.** Ingen rådgivning; figurer med deres egen fortælling er tilladt. Risiko: samme figurer i samme
  situation med samme udfald, så hvert afsnit skal have sin egen mekanisme og sit eget udfald. Hold afstand til politik
  (fx huslejeregulering): vis mekanismen, tag ikke stilling.

### C. Where Things Come From – handelsruter for én vare

- **Formål og publikum:** Hvorfor kommer USA's hvidløg fra Kina, bananerne fra Guatemala og chipsene fra Taiwan? Én vare pr.
  afsnit: hvor den laves, hvordan den rejser, hvem der køber den, og hvordan ruten har ændret sig over tid. Publikum:
  nysgerrige seere, der kan lide kort, skibe og "det vidste jeg ikke".
- **Format:** lang video 8–12 min + 2 Shorts (60–90 s), fx "The 12,000-mile trip of one avocado", der slutter, hvor den
  begyndte (loop).
- **Det originale:** animerede kort med egne handelsstrømme beregnet ud fra officielle tal; ruten fortalt som en rejse.
- **Kilder:** US Census Bureau (udenrigshandel, public domain), USDA, U.S. International Trade Commission (DataWeb); evt. FN's
  Comtrade, hvis licensen tillader visning (skal tjekkes før brug).
- **Visuel stil:** kort i kanalens palette (d3-geo som i Greatness, men eget look), containerskibe og ruter tegnet i kode,
  dataoverlejringer.
- **Kadence:** 1 lang om ugen + Shorts.
- **YPP-risiko: lav.** Uddannende, ingen rådgivning, unikke emner. Pas på politisk vinkling (told, handelskrig): vis tal og
  rute, ingen stillingtagen.

## 3. Navn

"The Market Room" passer bedst til B (markeder som mekanisme) og kan bruges til A og C ("markedet for æg", "markedet for
avocado"). Ved A eller C kan et nyt navn være klarere ("The Price of Things", "Where Things Come From"). Ejeren vælger.

## 4. Min anbefaling

**A, The Price of Things.** Den har det klareste formål, de mest frit tilgængelige data (BLS/USDA/FRED, public domain), den
laveste YPP-risiko og genbruger mest af det, der findes: stemmer, graf-komponenter, render-pipeline og paletten. B er den
mest originale, men den dyreste at bygge (en ny simulation pr. afsnit). C er stærk visuelt, men kort og handelsdata kræver
mere licens- og datatjek.

Næste skridt, når ejeren har valgt: ny `PLAN.md`, gammel kode flyttes til `archive/`, et pilotafsnit på et afsluttet emne
til godkendelse. Ingen uploads, workflows eller udgifter før ejerens ja.
