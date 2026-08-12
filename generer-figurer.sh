#!/usr/bin/env bash
# Genererer figursettet til Orden-annonsene.
#
#   ./annonser/generer-figurer.sh [utmappe]
#
# Krever GEMINI_API_KEY.
#
# Stilen er arvet ORDRETT fra Omsorg-appen (app/static/art/PROMPTER.md), fordi
# den stilen allerede er gjennom flere runder og godkjent. Ikke rediger
# stil-prefikset for ett enkelt motiv: endre det for alle og regenerer settet.
#
# Valg som ikke er apenbare:
#  - pro-modellen, ikke flash. Flash gir merkbart renere strek, og hele poenget
#    her er den ru tusjstreken. Se advarselen i Omsorg-PROMPTER.md.
#  - figuren er beskrevet eksplisitt (har, kroppstype) i hvert motiv. Sier man
#    bare "a person" driver figurtypen mellom bildene og settet henger ikke sammen.
#  - "completely blank" star pa hvert eneste papir og hver eneste skjerm.
#    Modellen skriver engelsk tekst pa kvitteringer om den far sjansen, og
#    engelsk tekst i en norsk annonse er verdilos.
#  - --cutout gir ekte alpha, sa samme fil kan ligge bade rett pa den bla
#    flaten og oppa et hvitt kort.

set -euo pipefail

OUT="${1:-$(dirname "$0")/figurer}"
MODEL="gemini-3-pro-image"

STYLE='Hand-drawn illustration with a ROUGH TEXTURED BLACK INK STROKE: the outline must look like a thick felt-tip marker on slightly rough paper, with visible grain, uneven pressure and wobbly imperfect lines, NOT a clean smooth even vector line. Bold confident strokes of varying thickness. Stylized exaggerated character proportions with long simplified limbs and very minimal facial features. Large flat areas of solid warm mustard yellow (#EFB230) fill parts of the clothing as an integral part of the character, with subtle visible texture inside the yellow. Everything else is black line on white. Drawn on a completely plain uniform pure white (#FFFFFF) background containing absolutely nothing: no checkerboard or transparency-grid pattern, no gradient, no texture, no border, no frame. No text, no letters, no words, no numbers, no logos. A single isolated vignette floating in white space with clear empty margin on all four sides. Simple uncluttered composition that stays readable when shown very small.'

PERSON='a young adult with short dark tousled hair and a tall lanky build with long simplified limbs'

mkdir -p "$OUT"

python3 ~/.claude/skills/image-gen/scripts/gemini_image.py \
  --model "$MODEL" --out "$OUT" --aspect 1:1 --cutout --variants 2 \
  --style "$STYLE" \
  --jobs "[
    {\"id\":\"skoeske\",\"prompt\":\"One stylized standing figure of $PERSON wearing a solid mustard yellow sweater, holding a tilted cardboard box with both arms. Many long narrow paper strips spill chaotically out over the sides of the box and drift down around their feet. Exaggerated overwhelmed posture, leaning back under the weight, head tilted away. CRITICAL: every single paper strip must be COMPLETELY BLANK with absolutely no writing, no lines, no marks and no symbols on it.\"},
    {\"id\":\"innlogginger\",\"prompt\":\"One stylized figure of $PERSON wearing a solid mustard yellow sweater, seen from behind, slumped in a simple chair, facing a large wall covered with about twelve separate small blank rectangles arranged in a loose uneven grid, each rectangle drawn as an empty outlined screen. Exaggerated defeated posture with shoulders dropped and one arm hanging limp. CRITICAL: every rectangle must be COMPLETELY BLANK and empty inside, with absolutely no writing, no icons, no lines and no symbols.\"},
    {\"id\":\"rolig\",\"prompt\":\"One stylized figure of $PERSON wearing a solid mustard yellow sweater, leaning far back in an office chair with both feet crossed up on a simple desk, holding a phone in one hand and looking at it calmly. One very long narrow paper strip curls in a neat tidy spiral down from the edge of the desk beside them. Exaggerated relaxed confident posture. CRITICAL: the paper strip and the phone screen must be COMPLETELY BLANK with absolutely no writing, no numbers, no lines and no symbols.\"},
    {\"id\":\"arkivar\",\"prompt\":\"One stylized standing figure of $PERSON wearing a solid mustard yellow sweater, standing with arms folded beside a tall narrow filing cabinet with one drawer pulled open and a few blank sheets of paper sticking up out of it. Exaggerated unimpressed posture with weight on one hip and head tilted. CRITICAL: every sheet of paper must be COMPLETELY BLANK with absolutely no writing, no lines and no symbols, and the cabinet must have no labels of any kind.\"}
  ]"

echo
echo "Ferdig. Vurder settet for du velger:"
echo "  python3 ~/.claude/skills/image-gen/scripts/contact_sheet.py $OUT/*.png -o $OUT/ark.png --bg '#0071e3'"
