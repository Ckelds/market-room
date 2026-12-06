# The Market Room – kanalplan

> **Paused by the owner, 6 Dec 2026** ("Market Room venter vi med"). Byg ikke videre, start ikke fase 2 og ingen
> workflows. Åbne spørgsmål til ejeren (Live2D eller vej A, navnet på den daglige Short) er sat i bero.
>
> **Hvor fase 1 står:** proof of concept færdig (40 s, 16:9 + 9:16, demo-data; `studio/poc.py`, rig i `video/src/rig/`,
> adfærdsmotor `video/src/show/behavior.ts`, mundformer fra Kokoros fonemer). Render-tider i `docs/render-tider.md`,
> arkitektur i `docs/arkitektur.md`, NYSE-kalender 2026–2027 i `config/nyse_calendar.json`, YouTube-tokenscript klar.
> Ikke lavet: data, kildepakke og faktaspærre (fase 3), daglig drift, uploads.
>
> **Før en genstart:** YouTubes opdatering om uautentisk indhold (juli 2026) siger, at AI-personaer, der diskuterer
> følsomme emner som finans, ikke skal have annonceindtægter. To AI-værter, der dagligt diskuterer markeder, er den
> mest risikable del af konceptet for YouTube Partner Program og skal vurderes igen, før kanalen genoptages.


*Two voices. One market. Every trading day.*

Engelsksproget daglig markedspodcast på YouTube med to faste, fiktive AI-værter, egne grafer og dokumenterede kilder.
Ejerens brief (6. dec. 2026) er produktkravene; denne plan siger, hvordan den bygges i studiet, og hvad der er besluttet.

## Besluttet af ejeren (6. december 2026)

- **Udgivelse B:** episoden om gårsdagens lukning renderes om natten, ejeren godkender om morgenen (dansk tid), og den
  udkommer ca. 06:30 ET (12:30 dansk tid, 11:30 når USA har sommertid og Danmark ikke). Uploads er private, til ejeren
  har godkendt.
- **Markedsnyhederne flytter hertil:** Market Rewinds daglige `market-wrap` og `market-news` flytter til The Market Room,
  når The Market Rooms pilot er godkendt. Indtil da kører de videre i Market Rewind. Market Rewind beholder de
  historiske og datatunge formater (Time Machine, Head to Head, Monthly Plan, Crash Files, kapløbene, World Race).
- **EODHD er permanent godkendt** af ejeren til offentlig visning af kurser og indeks i videoerne (på plads i mange
  måneder). Spørg ikke ind til det igen.
- **Værterne er ejerens fotorealistiske billeder fra ChatGPT** (6. dec. 2026, `assets/hosts/`, register i
  `assets/hosts/register.json`): identitetsportrætter af Nolan og Maya, et fælles studiebillede og fire vinkler af hver.
  De erstatter de tegnede værter. Fiktive personer; YouTubes markering for syntetisk indhold slås til.

## Ændret i forhold til briefen

- **Værternes ansigter er nye og helt fiktive.** Billederne i briefen er kun stemning (tøj, studie, layout). Et af dem
  viser en rigtig person i et rigtigt studie med firmalogo og bruges ikke. Ingen ansigter kopieres.
- **"Alex Morgan" er navnet på en kendt amerikansk fodboldspiller** og skiftes ud. Forslag: **Nolan Reed** (anker) og
  **Maya Chen** (analytiker), godkendt af ejeren.
- **Studiets teknik i stedet for en ny platform.** Python, Remotion, GitHub Actions, Kokoro, Whisper og REVIEW.md, som i
  de andre kanaler, plus Greatness' spærre (intet renderes, hvis en påstand mangler kilde eller licens). Next.js,
  Supabase og jobkø kommer kun, hvis piloten viser, at der er brug for dem. Godkendelsessiden kan blive en side i
  Claude-appen.
- **Research:** workflowet henter kun data og officielle kilder (EODHD, SEC EDGAR, BLS, BEA, Fed, Treasury, FRED-serier
  med fri licens) og søger ikke på nettet. Claude skriver kun ud fra den hentede kildepakke (ejerens regel om websøgning).

## Formater

| Format | Længde | Hvornår | Fase |
|---|---|---|---|
| Market Close (gårsdagens lukning) | 7–12 min, 16:9 | hver amerikansk handelsdag | pilot |
| The 60-Second Market (navn skal måske ændres, se nedenfor) | 60–90 s, 9:16 | dagligt, egen komposition | pilot |
| One Stock in Focus | 60–90 s, 9:16 | dagligt, et regnskab eller en selskabsbegivenhed | pilot |
| Weekly Review | 10–15 min | lørdag | fase 4 |
| Market Open, Weekend Explained | | | senere |

**Shorts (ejerens regel for alle kanaler, 6. dec. 2026, se STUDIO.md):** hver Short løser det, den stiller op (svaret
siges og vises), sigter mod 60–90 s (op til 3 min, hvis historien kræver det) og looper sømløst. Sådan bygges begge
formater:
- Spørgsmålet eller tallet kommer i de første 2–3 sekunder; svaret i sidste tredjedel; ingen "følg med i morgen" i stedet
  for svaret.
- Sidste replik leder direkte ind i første (fx slutter Maya "… and that is why the index closed where it did:", og
  Shorten starter igen på Nolans "The Demo Index rose 1.2 percent").
- Første og sidste billede har samme kamera og samme grafik-tilstand; ingen fade til sort, ingen døde billeder, intet
  langt slutkort. Logo og AI-mærkning står fast i hjørnet hele vejen, ikke som slutkort.
- En kode-kontrol afviser en Short, der er under 60 s, slutter på en fade eller hvis sidste og første billede er for
  forskellige.
- "The 60-Second Market" passer ikke til 60–90 s. Forslag: "Today in the Market" eller "The Market Room Daily".
  Ejeren vælger.

Weekend og amerikanske helligdage: ingen "dagens tal"; ugeoversigt eller en forklaringsvideo, med sidste handelsdag vist.

**NYSE-kalender:** `config/nyse_calendar.json` (fra nyse.com, tjekket 6. dec. 2026; 2026 og 2027) og `studio/calendar.py`.
December 2026: tidlig lukning kl. 13:00 ET torsdag 24. dec. (priserne vises "As of 13:00 ET"), lukket fredag 25. dec.
Market Close udkommer morgenen efter hver handelsdag (normalt tirsdag–lørdag); 25. dec. dækker altså 24. dec., og
mandag 28. dec. får en forklaringsvideo, fordi der ikke har været handel siden.

**Forklaringsvideoer til dage uden ny handel** (tidløse, ingen dagsaktuelle tal; eksempler med demo-tal eller officielle
data med kilde):
1. *Percent vs. percentage points:* hvorfor en rente fra 4,25 % til 4,50 % er 25 basispunkter og ikke "6 % højere".
2. *What an index really measures:* S&P 500, Nasdaq Composite, Nasdaq-100 og Dow (prisvægtet) – samme dag, forskellige tal.
3. *The closing bell:* regular session vs. pre- og after-market, og hvorfor "as of 4:00 pm ET" står ved hver kurs.
4. *Reading an inflation report:* CPI måned-over-måned vs. år-over-år, kerne vs. samlet, ud fra BLS' egen udgivelse.

## Værter

| | Nolan Reed | Maya Chen |
|---|---|---|
| Rolle | anker: tal, spørgsmål, overblik | analytiker: mekanismer, usikkerhed, alternativ forklaring |
| Stil | mørk marineblå jakke, rolig | grå/beige business casual, skarp |
| Stemme | Kokoro, amerikansk mand (testes) | Kokoro, kvinde (testes) |

Begge er mærket som AI-genererede virtuelle værter, uden påståede uddannelser, licenser eller erfaring. Et
modelark pr. vært (frontal, 3/4, medium, siddende, udtryk og mundformer) tegnet af Claude; ejeren godkender det, og
derefter bruges kun den godkendte tegning.

**Værtstest (fase 0):** samme manus på 20 sekunder med de tegnede værter: mund der følger stemmen (fra Whisper-
ordtider), blink, små hovedbevægelser, lydbølge og "on air"-lys; stemmer fra Kokoro. En betalt avatar med læbesynk
(fx HeyGen) er kun en mulighed senere, hvis ejeren ønsker det og sætter et budget.
Værterne er højst synlige 20–35 % af tiden; resten er egne grafer.

## Udseende

Mørk marineblå `#0C1422`, teal `#28C2B4`, varm hvid `#F1F5F9`, amber `#E7AE55`. Rød/grøn kun sammen med tegn og tekst
(+ / −, pile). Eget studie; ingen kopi af CNBC, Bloomberg eller andres grafik, logoer eller lyd. Shorts er egne
kompositioner i 9:16 med captions uden for YouTubes knapper.

## Faktaregler (blokerer udgivelse)

Hvert tal kommer fra struktureret data med kilde-id og tidsstempel, aldrig fra modellens hukommelse. Procent vs.
procentpoint, Nasdaq Composite vs. Nasdaq-100, Dow er et indeks, regular session adskilt fra pre/after-market,
"As of 16:00 ET" på alle kurser, CPI m/m vs. å/å, rente i procent og ændring i basispunkter. Ingen "steg fordi ..."
uden dokumenteret årsag ("faldt samtidig med ...", "selskabet oplyste ..."). Ingen råd, kursmål eller købs-/salgs-
anbefalinger. Mangler hovedtallet, udkommer episoden ikke.

## Faser

| Fase | Indhold | Hvem |
|---|---|---|
| 0. Værter og studie | modelark for begge værter, studiet, 20 sekunders test med demo-data tydeligt mærket som fiktive | kanalens session + ejeren |
| 1. Kilder og spærre | NYSE-kalender (helligdage, tidlig lukning, sommertid), kildepakke pr. handelsdag, påstande med kilde-id, licensspærre, pilot på en afsluttet handelsdag | kanalens session |
| 2. Video | studie, dialog med to stemmer, egne grafer, Shorts; 3 prøveafsnit + 6 Shorts til godkendelse | kanalens session |
| 3. Daglig drift | workflow pr. handelsdag med budgetloft, privat upload, morgengodkendelse, planlagt udgivelse | kanalens session |
| 4. Efter 2–4 uger | analytics, flytning af Market Rewinds markedsnyheder, Weekly Review | kanalens session |

## Ejerens to-do

1. ~~Opret repoet~~ (gjort), ~~værtsnavne~~ (godkendt: Nolan Reed og Maya Chen).
2. Godkend værternes modelark, når kanalens session viser dem.
3. Før kanalen bliver offentlig: tjek din arbejdsgivers regler for bijob og offentlig omtale af aktier.
