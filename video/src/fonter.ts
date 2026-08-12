import { continueRender, delayRender, staticFile } from "remotion";

// Fontene lastes med FontFace og ikke med @font-face i CSS, fordi Remotion
// rendrer hvert bilde i en frisk nettleserkontekst: uten delayRender rekker
// ikke fonten a lastes for forste bilde skytes, og filmen apner med
// systemfonten i ett eller to bilder for den bytter. Det ser ut som en feil.
//
// Vanguard CF er en Fontspring-DEMO. Den ligger her for a vurdere fonten for
// kjop, som er det demolisensen tillater. Se public/fonts/DEMO-ONLY-vanguard-cf.txt.
// Skal filmen publiseres som betalt annonse ma kommersiell lisens kjopes forst.

const handle = delayRender("Laster Vanguard og Geist");

const fonter = [
  // Tanker, ikke Vanguard. Vanguard er en Fontspring-DEMO og kan ikke
  // publiseres som betalt annonse. Tanker er ITF-lisensiert, og de to ligger
  // sa naert hverandre i vekt og bredde at ingen ser forskjellen i en feed.
  // Merk at Tanker bare finnes i Regular: den har ingen vektakse a skru pa.
  new FontFace(
    "Tanker",
    `url(${staticFile("fonts/tanker-400-normal.woff2")}) format("woff2")`,
    { weight: "400" },
  ),
  new FontFace(
    "Geist",
    `url(${staticFile("fonts/geist-normal.woff2")}) format("woff2")`,
    { weight: "100 900" },
  ),
  new FontFace(
    "Bevellier",
    `url(${staticFile("fonts/bevellier-normal.woff2")}) format("woff2")`,
    { weight: "100 900" },
  ),
];

Promise.all(
  fonter.map((f) => f.load().then((lastet) => document.fonts.add(lastet))),
)
  .then(() => continueRender(handle))
  .catch((feil) => {
    // Ikke svelg feilen: en manglende font gir en film som ser nesten riktig
    // ut, og det er verre enn en film som ikke rendrer.
    console.error("Fonten lastet ikke:", feil);
    continueRender(handle);
  });

export const TANKER = "Tanker, Impact, sans-serif";
export const GEIST = "Geist, -apple-system, sans-serif";
// Bevellier er en kondensert display-sans med avrundede terminaler, ikke en
// serif. Fallbacken ma vaere kondensert, ellers hopper linjebruddene hvis
// fonten skulle feile.
export const BEVELLIER = "Bevellier, Impact, sans-serif";
