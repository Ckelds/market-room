# The Market Room – kanalplan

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
| The 60-Second Market | 35–60 s, 9:16 | dagligt, egen komposition | pilot |
| One Stock in Focus | 40–70 s, 9:16 | dagligt, et regnskab eller en selskabsbegivenhed | pilot |
| Weekly Review | 10–15 min | lørdag | fase 4 |
| Market Open, Weekend Explained | | | senere |

Weekend og amerikanske helligdage: ingen "dagens tal"; ugeoversigt eller en forklaringsvideo, med sidste handelsdag vist.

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
