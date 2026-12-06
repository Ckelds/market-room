# Render-tider (målt 6. dec. 2026, cloud-session med 4 kerner)

| Video | Længde | Rendertid | Pr. videosekund |
|---|---|---|---|
| PoC 16:9 (rig, 1920x1080) | 40 s | 258 s | 6,5 s |
| PoC 9:16 (rig, 1080x1920) | 40 s | 154 s | 3,9 s |
| Fototest 16:9 + 9:16 (fotos, ingen rig) | 19 s hver | 85 s i alt | ca. 2,2 s |

Stemmer og ordtider (Kokoro + Whisper) for 40 s: under 1 minut.

## Hvad det betyder for den daglige drift (skøn)

- Afsnit på 10 min (600 s) x 6,5 s = ca. 65 min, 3 Shorts á 50 s x 3,9 s = ca. 10 min: **ca. 75–80 min pr. handelsdag på
  4 kerner**. GitHub Actions' standardmaskiner til private repoer har færre kerner, så regn med op til det dobbelte.
- Ca. 21 handelsdage: **ca. 1.600–3.300 Actions-minutter om måneden**, hvilket kan æde det meste af planens kvote.
- Optimering i fase 5: rendering i bidder parallelt, enklere skygger (blur-filtre er det dyre), genbrug af det statiske
  studie som billede, eller rendering på en billig egen maskine. Målet er under 2 s pr. videosekund.

Erfaring fra Odd Footnotes (via overmappen): et fuldskærms SVG-filter (feTurbulence + feDisplacementMap) stod for ca.
70 % af renderingstiden. Her er de største kandidater blur-filtrene på baggrundslaget og skyggerne i ansigterne; baggrunden
kan renderes én gang som billede, og tekstur/korn skal være færdige billeder, ikke filtre.

Erfaring fra The History of Greatness (via overmappen): CSS/SVG-blur på et stort billede i hvert billede kostede ca.
halvdelen af renderingstiden; en forud-sløret lille kopi (ffmpeg gblur, ca. 480 px) tegnet skaleret op gjorde rendering
ca. 45 % hurtigere. Det gælder vores `BackLayer` (blur2/blur24) direkte: mål det før fase 2. Deres øvrige fund, som
også ses i PoC'ens 9:16-version: tekstkort, der krydstoner, overlapper (dæk først, ton så ind), og citat-/tekstkort skal
stå ca. 1,8 s efter sidste ord.
