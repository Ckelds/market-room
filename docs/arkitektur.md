# Animationssystemet – anbefaling (svar på briefens punkt 11)

Kort version til ejeren. Briefen står ordret i `docs/animation-brief.md`.

## Anbefaling i én sætning

En **2,5D-rig skrevet i kode** (lagdelt SVG i Remotion, TypeScript), hvor jeg tegner værterne ud fra dine fotos,
mundformer styres af Kokoros egne fonemer + Whispers målte ordtider, og en "adfærdsplanlægger" omsætter manusets
mærker (forklarer, spørger, lytter, enig, skeptisk …) til blik, nik, bryn, gestik og kameraklip. Alt kører headless i
GitHub Actions uden betalte tjenester. Live2D er det oplagte opgraderingstrin, hvis du senere vil have et mere
"maleriagtigt" udtryk og vil betale en rigger én gang.

## 2D, 2,5D eller 3D

| | Kvalitet | Automatisering | Pris pr. video | Ulempe |
|---|---|---|---|---|
| **2D-tegning i kode (SVG/Canvas)** | moden, redaktionel illustration – ikke fotorealistisk | fuld, headless | ~0 kr. | loftet er "flot illustration"; hver ny vinkel skal tegnes |
| **2,5D-rig i kode (valgt)** | som ovenfor + lag med parallakse, hoved der drejer ±30°, kamera med dybde | fuld, headless | ~0 kr. | samme loft; stort kodearbejde én gang |
| **Live2D Cubism** | bedst 2,5D (maleriagtig, bløde deformationer) | afspilning kan automatiseres (Web SDK i browseren) | 0 kr. pr. video | riggen laves i Cubism Editor (GUI) af et menneske, ca. 1–3 uger pr. figur hos en freelancer; SDK-licensen kræver aftale over en omsætningsgrænse (skal tjekkes) |
| **Rive** | god vektor-animation med state machines | runtime er MIT, kan køre headless | 0 kr. | figurer og rig laves i Rives editor (GUI, betalt abonnement til teams) |
| **3D (Blender/Unreal)** | kan blive meget realistisk | Blender kan køre headless | høj (GPU-tid) | realistiske 3D-ansigter falder let i "uncanny valley"; rig og ansigtsanimation er måneders arbejde; tung rendering |
| **Fotoavatar (HeyGen o.l.)** | fotorealistisk læbesynk | API | betales pr. minut | løbende pris pr. minut; præcis det briefen vil undgå |

Fotos med udskiftede munde ser typisk uhyggelige ud og er fravalgt.

## Arkitektur

```
manus (JSON: replik, vært, følelse/handling pr. sætning)
  → Kokoro: én lydfil pr. vært og replik            (Apache 2.0, lokalt)
  → Whisper: målte ordtider                           (MIT, lokalt)
  → Kokoros fonemer → mundformer (visemer) pr. ord    (Rhubarb kan tilføjes, se nedenfor)
  → adfærdsplanlægger: blink, blik, nik, bryn, gestik, lyttereaktioner, kamera (fast seed = samme video hver gang)
  → Remotion: studie + to rigs + grafer + undertekster → 16:9 og egne 9:16-kompositioner
  → FFmpeg: lydnormalisering, QC-billeder → privat upload → din godkendelse om morgenen
```

Riggen: hver vært er et træ af lag (bagerste hår, ører, ansigt, øjne med låg og iris, bryn, næse, 9 mundformer,
forreste hår, briller/øreringe, hals, torso, skuldre, over- og underarme, hænder i 4–6 stillinger). Hovedet drejes
ved at flytte ansigtstræk på en kugleform (2,5D), kun så langt tegningen tåler (±30°); bredere vinkler tegnes som
egne visninger.

**Rhubarb Lip Sync** (MIT) er et godt værktøj, men det er et færdigbygget program fra GitHub, og sikkerhedsreglen i
dette miljø tillader ikke, at jeg kører det. Kokoro kender allerede de fonemer, den udtaler, så mundformerne kommer
derfra, lagt ind i Whispers målte ordtider. Vil du have Rhubarb med, kan det bygges fra kildekoden i Actions senere.

## Licenser

- Kokoro (Apache 2.0), Whisper/faster-whisper (MIT), FFmpeg (LGPL), React/TypeScript (MIT): fri kommerciel brug.
- **Remotion**: gratis for privatpersoner og firmaer med op til 3 ansatte; ellers kræves firmalicens (tjek
  remotion.dev/license, når kanalen vokser).
- Værternes tegninger laver jeg i kode; dine fotos er kun reference. Rettighederne til fotoene er dine
  (`assets/hosts/register.json`).
- Markedsdata: EODHD (godkendt af dig). Musik: kun egen kode-musik eller licenseret musik med kreditering.
- Live2D (hvis valgt senere): Cubism SDK har særlige licensvilkår for kommerciel brug over en omsætningsgrænse; skal
  læses igennem før køb.
- YouTube: markering for syntetisk indhold slås til; værterne præsenteres som fiktive AI-værter, aldrig som
  rådgivere.

## Kompleksitet

| Del | Omfang |
|---|---|
| Rig + studie (fase 2) | stort, mest tegnearbejde i kode: 2–4 arbejdssessioner |
| Adfærd + kamera | mellem: regler + tilfældig variation med seed |
| Data, grafer, faktaspærre (fase 3) | mellem; genbruger Market Rewinds EODHD-kode |
| Daglig drift (fase 4) | lille–mellem; samme mønster som de andre kanaler |

## Driftsomkostninger pr. måned

- Software og stemmer: 0 kr. Claude: dit Max-abonnement (ingen API-regning).
- Den reelle udgift er **GitHub Actions-minutter** (privat repo). Rendering måles i PoC'en; tallet står i
  `docs/render-tider.md`: PoC'en tog 6,5 s pr. videosekund i 16:9 (4 kerner) – ca. 1.600–3.300 Actions-minutter om måneden før optimering.
- Ingen betalt avatar-tjeneste. HeyGen o.l. koster pr. genereret minut; et dagligt afsnit på 10 minutter + Shorts ville
  gøre det til en fast månedlig udgift. Det vælges kun, hvis du siger ja og sætter et budget.

## Mapper

```
docs/            brief, arkitektur, render-tider
assets/hosts/    dine referencefotos + register
studio/          Python: stemmer, ordtider, fonemer→visemer, adfærdsplan, render, (senere) data og spærre
video/src/rig/   værternes rigs (lag, visemer, poser)
video/src/set/   studiet (lag med dybde)
video/src/show/  kompositioner: Podcast16x9, Short9x16, kamera, grafer, undertekster
episodes/        manus pr. dag (senere)
```

## Faser

1. **PoC (nu):** 30–60 sekunders samtale på demo-data: læbesynk, blik og blink, lyttereaktioner, gestik, kameraklip,
   to stemmer, studie. 16:9 og 9:16.
2. **Animationsmotor:** flere poser og gestik, flere vinkler, finpudsning efter din feedback.
3. **Finansdata:** EODHD, grafer, kildepakke og faktaspærre.
4. **Automatisk produktion:** afsnit + Shorts fra dagens kildepakke, privat upload, morgengodkendelse.
5. **Optimering:** hastighed, variation, kvalitet.

Volumen holdes som besluttet: ét langt afsnit pr. handelsdag + Shorts, hver video godkendt af dig. YouTubes regler
om masseproduceret og gentaget indhold vejer tungere end antallet af videoer.
