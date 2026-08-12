import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BEVELLIER, GEIST, TANKER } from "./fonter";

// Leverandorene en norsk kreativ frilanser faktisk betaler for hver maned.
// Rekkefolgen er ikke tilfeldig: de tre forste skal leses i ro, sa de ma vaere
// de mest gjenkjennelige. Resten er fyll, og skal ikke leses.
const NAVN = [
  "Adobe", "Figma", "Canva",
  "Notion", "ChatGPT", "Framer", "Webflow", "Dropbox", "Slack", "Miro",
  "Vimeo", "Midjourney", "Loom", "Squarespace", "Mailchimp", "Frame.io",
  "Epidemic Sound", "Descript", "Typeform", "Linear", "Calendly", "Zoom",
  "Spotify", "Google One", "Cloudflare", "Vercel", "Stripe", "Hetzner",
  "Artlist", "Envato", "Pitch", "Raycast", "Arc", "Sketch", "Procreate",
  "Grammarly", "Airtable", "Craft", "Superhuman", "Runway", "ElevenLabs",
  "CapCut", "Riverside", "Rive", "Maze", "Hotjar", "Plausible", "Buffer",
  "Beehiiv", "Substack", "Ghost", "Gumroad", "Paddle", "Fiken", "Tripletex",
  "Conta",
];

// Fargene ligger samlet her, ikke spredt i markupen, fordi de to temaene skal
// kunne stilles mot hverandre i samme annonsesett uten at noe annet varierer.
//
// I det lyse temaet star svaret i nesten-svart mens sporsmalet er blatt. Det
// er samme grep som fontskiftet: det hoye, urolige sporsmalet og det rolige,
// saklige svaret skal ikke se ut som samme stemme. I det morke temaet er alt
// hvitt, og da ma fonten baere hele den forskjellen alene.
const TEMA = {
  // Svart pa hvitt, med blatt spart til svaret. Problemet star i svart hele
  // veien: veggen av leverandorer og sporsmalet er samme stemme. Blafargen
  // kommer forst i det Orden loser det, sa merkefargen betyr noe i stedet for
  // bare a vaere der.
  lys: {
    flate: "#fafafb",
    forlop:
      "radial-gradient(120% 92% at 50% 22%, #ffffff 0%, #fafafb 46%, #edf1f6 100%)",
    navn: "#0a0a0a",
    sporsmal: "#0a0a0a",
    svar: "#0071e3",
    merke: "#0a0a0a",
    punktum: "#0071e3",
  },
  mork: {
    flate: "#0071e3",
    forlop:
      "radial-gradient(120% 92% at 50% 22%, #2181f0 0%, #0071e3 44%, #005cc0 100%)",
    navn: "#ffffff",
    sporsmal: "#ffffff",
    svar: "#ffffff",
    merke: "#ffffff",
    punktum: "rgba(255,255,255,.5)",
  },
} as const;

// Alt under er i bilder ved 30 bps.
//
// Ingen dodpunkt og ingen hardt kutt. Tre grep sorger for det:
//
//  1. Navnene slutter aldri a komme. Opptrappingen loper helt fram til
//     opplosningen begynner, sa det finnes ikke ett eneste bilde der ingenting
//     skjer.
//  2. Blokka har en egen, langsom zoom som oker gjennom hele kaoset. Selv nar
//     et navn ikke akkurat da kommer inn, er bildet i bevegelse.
//  3. Opplosningen er forskjovet per navn. Veggen smuldrer ujevnt over rundt
//     et halvt sekund i stedet for a forsvinne i ett jafs, og teksten under
//     kommer opp mens den siste tredjedelen fortsatt loser seg opp.
const OPPTRAPP_START = 30;
const OPPLOSNING = 70;   // her begynner veggen a smuldre
const SMULDRE_LENGDE = 9; // hvert enkelt navn bruker sa mange bilder pa a ga
const SMULDRE_SPRIK = 12; // maks forsinkelse mellom to navn. Skaper boelgen.
const MAKS_NAVN = 56;

export const Stack: React.FC<{ langVariant?: boolean; lys?: boolean }> = ({
  langVariant = false,
  lys = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t3ma = lys ? TEMA.lys : TEMA.mork;

  // Den lange varianten strekker bare opptrappingen. Alt annet er likt, sa de
  // to kan konkurrere i samme annonsesett uten at noe annet varierer.
  const strekk = langVariant ? 1.6 : 1;
  const opplosning = Math.round(OPPLOSNING * strekk);

  // Antall synlige navn. Kurven er t^3, altsa treg start og bratt slutt: det
  // er den som gir folelsen av at det gar fortere og fortere. En linear kurve
  // leser som en jevn liste og ikke som noe som loper lopsk. Merk at den loper
  // helt fram til opplosningen: navn nummer 56 lander i samme oyeblikk som de
  // forste begynner a smuldre.
  const t = interpolate(frame, [OPPTRAPP_START, opplosning], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const antall = Math.max(3, Math.floor(interpolate(t * t * t, [0, 1], [3, MAKS_NAVN])));

  // Sluttstorrelsen er satt slik at 56 navn fyller rammen helt ut til kantene.
  const skrift = interpolate(antall, [3, MAKS_NAVN], [130, 96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 300 i starten er ikke tilfeldig: «ADOBE» i Tanker er bare rundt 230 px pa
  // 130, sa alt over dette slipper to navn opp pa samme linje og
  // «ADOBE FIGMA» leses som en frase i stedet for som en liste.
  const bredde = interpolate(antall, [3, MAKS_NAVN], [300, 1080], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Nar hvert navn skal fodes, regnet baklengs ut av den samme t^3-kurven.
  const fodtFor = (i: number) => {
    if (i < 3) return i * 12;
    const andel = (i - 3) / (MAKS_NAVN - 3);
    return OPPTRAPP_START + Math.cbrt(andel) * (opplosning - OPPTRAPP_START);
  };

  // Den langsomme zoomen. Den skal knapt merkes bevisst, men den er grunnen
  // til at bildet aldri fryser.
  const kaosZoom = interpolate(frame, [OPPTRAPP_START, opplosning], [1, 1.09], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sluppZoom = interpolate(
    frame,
    [opplosning, opplosning + SMULDRE_LENGDE + SMULDRE_SPRIK],
    [1, 1.14],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ---- Roen etter ----
  // To slag, ikke ett. Sporsmalet kommer forst og navngir det du akkurat
  // kjente mens veggen sto der, og far hvile alene i 24 bilder for svaret
  // kommer. Uten den hvilen er det ingen som rekker a kjenne seg igjen, og
  // svaret svarer pa noe ingen har rukket a sporre om.
  const etter = frame - opplosning;
  const sporsmalInn = interpolate(etter, [10, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sporsmalUt = interpolate(etter, [50, 62], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tekstInn = interpolate(etter, [54, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const figurInn = interpolate(etter, [64, 84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const merkeInn = interpolate(etter, [82, 96], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: t3ma.flate,
        backgroundImage: t3ma.forlop,
        overflow: "hidden",
      }}
    >
      {/* Veggen av leverandorer. Tanker: samme uttrykk som Vanguard, men lisensiert. */}
      <AbsoluteFill
        style={{
          // AbsoluteFill er flexDirection: column som standard. Uten denne
          // linja wrapper navnene i spalter i stedet for i rader, og blokka
          // blir to smale striper midt i bildet med tomme marger pa sidene.
          flexDirection: "row",
          flexWrap: "wrap",
          alignContent: "center",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${kaosZoom * sluppZoom})`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignContent: "center",
            justifyContent: "center",
            alignItems: "center",
            width: bredde,
            gap: `${skrift * 0.1}px ${skrift * 0.26}px`,
          }}
        >
          {NAVN.slice(0, antall).map((navn, i) => {
            // Hvert navn kommer inn over fire bilder. Uten den lille
            // innkomsten popper de brutalt og blokka flimrer.
            const inn = interpolate(frame - fodtFor(i), [0, 4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            // random() fra Remotion er deterministisk gitt en nokkel, sa bade
            // rotasjonen og forsinkelsen er lik i hvert eneste render.
            // Math.random() ville gitt en ny film hver gang og gjort A/B-testen
            // verdilos.
            const vri = (random(`vri-${i}`) - 0.5) * (antall > 12 ? 7 : 0);
            const nol = random(`smuldre-${i}`) * SMULDRE_SPRIK;
            const ut = interpolate(
              frame,
              [opplosning + nol, opplosning + nol + SMULDRE_LENGDE],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );

            if (ut === 0) return null;

            return (
              <span
                key={`${navn}-${i}`}
                style={{
                  fontFamily: TANKER,
                  fontWeight: 400,
                  fontSize: skrift,
                  lineHeight: 0.94,
                  letterSpacing: "-0.01em",
                  color: t3ma.navn,
                  textTransform: "uppercase",
                  opacity: inn * ut,
                  // Navnet drar seg litt fra hverandre i det det gar, sa
                  // opplosningen leser som trykk som slipper og ikke som en
                  // bryter noen slo av.
                  transform: `scale(${(0.86 + inn * 0.14) * (1 + (1 - ut) * 0.16)}) rotate(${vri}deg)`,
                  filter: ut < 1 ? `blur(${(1 - ut) * 7}px)` : undefined,
                  WebkitFontSmoothing: "antialiased",
                }}
              >
                {navn}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Forste slag: sporsmalet, midt i bildet mens det er alene der. */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 84px",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: BEVELLIER,
            fontWeight: 700,
            fontSize: 116,
            lineHeight: 1.02,
            letterSpacing: "-0.026em",
            color: t3ma.sporsmal,
            maxWidth: width * 0.84,
            opacity: sporsmalInn * sporsmalUt,
            // Det driver oppover mens det gar, sa det leser som at sporsmalet
            // slipper taket og ikke som at noen skrudde det av.
            transform: `translateY(${(1 - sporsmalInn) * 24 - (1 - sporsmalUt) * 34}px)`,
            WebkitFontSmoothing: "antialiased",
          }}
        >
          Stress med kvitteringer?
        </div>
      </AbsoluteFill>

      {/* Andre slag: svaret, figuren og merket. Geist, rolig. */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: `${height * 0.11}px 84px 70px`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: GEIST,
            fontWeight: 600,
            fontSize: 64,
            lineHeight: 1.2,
            letterSpacing: "-0.028em",
            color: t3ma.svar,
            maxWidth: width * 0.8,
            opacity: tekstInn,
            transform: `translateY(${(1 - tekstInn) * 22}px)`,
            WebkitFontSmoothing: "antialiased",
          }}
        >
          Vi henter alle bilag automatisk for deg.
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 0,
            marginTop: 18,
            opacity: figurInn,
            transform: `translateY(${(1 - figurInn) * 26}px)`,
          }}
        >
          <Img
            src={staticFile("figurer/rolig-1.png")}
            style={{ maxHeight: "100%", maxWidth: "76%", objectFit: "contain" }}
          />
        </div>

        <div
          style={{
            fontFamily: GEIST,
            fontWeight: 700,
            fontSize: 52,
            letterSpacing: "-0.036em",
            color: t3ma.merke,
            opacity: merkeInn,
            WebkitFontSmoothing: "antialiased",
          }}
        >
          Orden<span style={{ color: t3ma.punktum }}>.</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
