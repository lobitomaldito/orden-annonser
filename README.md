# Orden, annonsemateriell

Kreativene til Meta-kampanjen, og verktøyene som bygger dem.

## Kreativene som kjører

| Fil | Format | Type |
|---|---|---|
| [`stillbilder/b-frilanser.png`](stillbilder/b-frilanser.png) | 1080x1350 | Bevellier-overskrift + figur |
| [`stillbilder/e-verktoykassa.png`](stillbilder/e-verktoykassa.png) | 1080x1350 | Switzer-heltord + figur |
| [`video/ut/orden-stack.mp4`](video/ut/orden-stack.mp4) | 1080x1350, 6,1 s | 56 leverandører som løser seg opp |

Repoet er offentlig fordi Meta henter kreativene over HTTP uten innlogging. Det
er ingenting her som ikke uansett blir synlig når annonsene kjører.

## Bygge på nytt

```bash
# Stillbildene
python3 bygg-stillbilder.py

# Figurene (krever GEMINI_API_KEY)
./generer-figurer.sh

# Videoen
cd video && npm install && npx remotion render src/index.ts Stack ut/orden-stack.mp4

# Eller juster den live
cd video && npm run studio
```

## Fonter

Selvhostet, aldri fra Google Fonts. `geist` og `switzer` er SIL OFL 1.1,
`bevellier` og `tanker` er ITF Free Font License. Lisenstekstene ligger i
`site/assets/fonts/lisenser/`.

**Fire familier er bevisst utelatt fra repoet:** `tempting`, `vanguard-cf`,
`gc-epic-pro` og `balboa`. De er demo- og prøvelisenser, og å legge dem i et
offentlig repo er nettopp den distribusjonen lisensen forbyr. De ble brukt i
tidlige utkast, og er byttet ut i alt som publiseres:

- Vanguard CF i videoen er byttet mot **Tanker**. Merk at Tanker setter smalere
  per piksel, så størrelsene måtte kalibreres om, ikke bare navnet byttes.
- Tempting på «endelig» er byttet mot **Bevellier kursiv**. Biblioteket har
  ingen lisensiert skriftfont, så uttrykket er nærmere en kursiv enn en
  håndskrift.

Kjører du `bygg-stillbilder.py` etter en frisk klone, må de fire installeres
lokalt igjen for at sammenligningsarkene i `site/annonser/` skal rendre. Selve
kreativene bygger uten dem.

## Figurstilen

Ru tusjstrek med sennepsgule flater, arvet ordrett fra Omsorg-appens
`PROMPTER.md`. Stil-prefikset i `generer-figurer.sh` må stå likt foran hvert
motiv, ellers driver settet fra hverandre. Bruk pro-modellen, ikke flash:
flash gir merkbart renere strek og bryter med resten.
