#!/usr/bin/env python3
"""Bygger Orden-annonsene som 1080x1350 PNG, klare for Meta.

    python3 annonser/bygg-stillbilder.py

Hver annonse far sin egen HTML-fil og sitt eget Chrome-skudd. Det er tregere
enn a rendre alle i ett ark og klippe etterpa, men det gir eksakt 1080x1350
uten avrunding, og Meta avviser filer som bommer med en piksel pa forholdet.

Fargelogikken er den samme som i filmen: problemet star i svart, og blafargen
kommer forst i linja som sier hva Orden gjor. Da betyr merkefargen noe i
stedet for bare a vaere der.
"""

import subprocess
from pathlib import Path

ROT = Path(__file__).resolve().parent
UT = ROT / "stillbilder"
SIDER = ROT / "site" / "annonser" / "bygg"

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# ---------------------------------------------------------------- annonsene

ANNONSER = [
    {
        "id": "b-frilanser",
        "sett": "B",
        "figur": "skoeske-1.png",
        "merkelapp": "For kreative frilansere",
        "overskrift": "Du ble ikke frilanser for å jakte på kvitteringer.",
        "lofte": "Orden gjør bilagsjobben i bakgrunnen.",
    },
    {
        "id": "e-verktoykassa",
        "sett": "E",
        "figur": "rolig-1.png",
        "skript": "endelig",
        "heltord": "Orden i bilagene",
        "lofte": "Kvitteringene hentet fra hver enkelt leverandør, helt av seg selv.",
    },
]

# ---------------------------------------------------------------- mal

STIL = """
@font-face{font-family:'Geist';src:url('../../assets/fonts/geist-normal.woff2') format('woff2');font-weight:100 900;font-display:block}
@font-face{font-family:'Switzer';src:url('../../assets/fonts/switzer-normal.woff2') format('woff2');font-weight:100 900;font-display:block}
@font-face{font-family:'Bevellier';src:url('../../assets/fonts/bevellier-normal.woff2') format('woff2');font-weight:100 900;font-display:block}
@font-face{font-family:'BevellierIt';src:url('../../assets/fonts/bevellier-italic.woff2') format('woff2');font-weight:100 900;font-style:italic;font-display:block}

*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
.ad{width:1080px;height:1350px;display:flex;flex-direction:column;align-items:center;
    padding:96px 76px 70px;text-align:center;background:#fafafb;
    background-image:radial-gradient(120% 92% at 50% 22%,#ffffff 0%,#fafafb 46%,#edf1f6 100%)}

/* Merkelappen er bevisst nokternt satt. Den skal plassere leseren, ikke
   konkurrere med overskriften om oppmerksomheten. */
.merkelapp{display:inline-flex;align-items:center;gap:11px;background:#eceef2;
  border:1px solid #dfe3ea;font-family:'Geist',sans-serif;font-weight:600;
  font-size:29px;letter-spacing:-.012em;padding:15px 30px;border-radius:999px;color:#41474f}
.merkelapp::before{content:"";width:11px;height:11px;border-radius:50%;background:#0071e3}

.skript{font-family:'BevellierIt',serif;font-style:italic;font-weight:600;font-size:62px;color:#0071e3;line-height:1;margin-bottom:10px;letter-spacing:-.01em}

h1{color:#0a0a0a;margin-top:52px;max-width:930px;font-weight:700;-webkit-font-smoothing:antialiased}
.sett-B h1{font-family:'Bevellier',sans-serif;font-size:112px;line-height:1.01;letter-spacing:-.021em}
.sett-E h1{font-family:'Switzer',sans-serif;font-size:118px;line-height:1.04;letter-spacing:-.043em;
           text-transform:uppercase;font-weight:900;margin-top:16px}

/* Loftet er den eneste bla linja i annonsen. */
.lofte{color:#0071e3;font-family:'Geist',sans-serif;font-weight:500;font-size:41px;
  line-height:1.32;letter-spacing:-.019em;margin-top:30px;max-width:800px;
  -webkit-font-smoothing:antialiased}

.fig{flex:1;width:100%;margin-top:16px;display:flex;align-items:center;justify-content:center;min-height:0}
.fig img{max-height:100%;max-width:80%;object-fit:contain}

.merke{font-family:'Geist',sans-serif;font-weight:700;font-size:50px;color:#0a0a0a;
  letter-spacing:-.036em;-webkit-font-smoothing:antialiased}
.merke i{font-style:normal;color:#0071e3}
"""


def html_for(a: dict) -> str:
    topp = (
        f'<div class="skript">{a["skript"]}</div>'
        if a.get("skript")
        else f'<div class="merkelapp">{a["merkelapp"]}</div>'
    )
    tittel = a.get("heltord") or a["overskrift"]
    return f"""<!doctype html>
<meta charset="utf-8"><title>{a["id"]}</title>
<style>{STIL}</style>
<div class="ad sett-{a["sett"]}">
  {topp}
  <h1>{tittel}</h1>
  <div class="lofte">{a["lofte"]}</div>
  <div class="fig"><img src="../../../figurer/{a["figur"]}" alt=""></div>
  <div class="merke">Orden<i>.</i></div>
</div>
"""


def main() -> None:
    UT.mkdir(exist_ok=True)
    SIDER.mkdir(parents=True, exist_ok=True)

    for a in ANNONSER:
        side = SIDER / f"{a['id']}.html"
        side.write_text(html_for(a), encoding="utf-8")
        ut = UT / f"{a['id']}.png"
        subprocess.run(
            [
                CHROME, "--headless", "--disable-gpu", "--hide-scrollbars",
                "--force-device-scale-factor=1",
                "--window-size=1080,1350",
                # Fontene lastes fra disk. Uten et romslig budsjett her skyter
                # Chrome bildet for woff2-filene er inne, og annonsen kommer ut
                # i systemfonten uten at noe feiler synlig.
                "--virtual-time-budget=8000",
                f"--screenshot={ut}", f"file://{side}",
            ],
            capture_output=True,
        )
        print(f"{ut.name}  {'OK' if ut.exists() else 'FEILET'}")


if __name__ == "__main__":
    main()
