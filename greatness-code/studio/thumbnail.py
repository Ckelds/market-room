"""Thumbnail (1280x720 PNG) from the script's `thumbnail` block: {"text": "12 SECONDS", "sub": "NOBODY BELIEVED",
"asset": "first_flight"}. A real archive photo in the channel's warm black-and-white, the number in gold Cinzel.
Rendered with Playwright's Chromium. Writes out/<slug>-script/thumbnail.png (upload picks it up)."""
from __future__ import annotations

import base64
import html
import json
import subprocess
from pathlib import Path

from . import archive, greatness
from .config import OUT_DIR, ROOT

FONTS = ROOT / "video" / "public" / "fonts"


def _b64(p: Path) -> str:
    return base64.b64encode(p.read_bytes()).decode()


def make(slug: str) -> Path:
    script, _ = greatness.load(slug)
    t = script["thumbnail"]
    a = archive.registry()["assets"][t["asset"]]
    photo = archive.local_path(t["asset"], a)
    if not photo.exists():
        raise SystemExit(f"{photo} missing: run `python -m studio fetch {slug}`")
    out = OUT_DIR / f"{slug}-script" / "thumbnail.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    page = f"""<html><head><style>
@font-face {{ font-family: Cinzel; font-weight: 800; src: url(data:font/woff2;base64,{_b64(FONTS / 'cinzel-latin-800-normal.woff2')}); }}
@font-face {{ font-family: Inter; font-weight: 700; src: url(data:font/woff2;base64,{_b64(FONTS / 'inter-latin-700-normal.woff2')}); }}
body {{ margin: 0; width: 1280px; height: 720px; background: #0d0c0a; overflow: hidden; position: relative; }}
.photo {{ position: absolute; inset: 0; background: url(data:image/jpeg;base64,{_b64(photo)}) center/cover;
          filter: grayscale(1) sepia(.28) contrast(1.15) brightness(.95); }}
.shade {{ position: absolute; inset: 0; background: linear-gradient(90deg, rgba(10,9,7,.92) 0%, rgba(10,9,7,.7) 42%,
          rgba(10,9,7,0) 75%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55)); }}
.text {{ position: absolute; left: 64px; top: 50%; transform: translateY(-50%); width: 760px; }}
.big {{ font: 800 132px/1 Cinzel; color: #d9b45a; text-shadow: 0 4px 24px rgba(0,0,0,.8); }}
.rule {{ width: 120px; height: 4px; background: #d9b45a; margin: 28px 0 24px; }}
.sub {{ font: 700 48px/1.1 Inter; color: #f2eadb; letter-spacing: 1px; text-shadow: 0 3px 16px rgba(0,0,0,.9); }}
</style></head><body><div class="photo"></div><div class="shade"></div>
<div class="text"><div class="big">{html.escape(t['text'])}</div><div class="rule"></div>
<div class="sub">{html.escape(t.get('sub', ''))}</div></div></body></html>"""
    tmp = out.with_suffix(".html")
    tmp.write_text(page, encoding="utf-8")
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();"
          "const p=await b.newPage({viewport:{width:1280,height:720}});"
          f"await p.goto('file://'+{json.dumps(str(tmp))});await p.evaluate(()=>document.fonts.ready);"
          f"await p.screenshot({{path:{json.dumps(str(out))}}});await b.close();}})();")
    subprocess.run(["node", "-e", js], check=True, cwd=ROOT / "video")
    tmp.unlink()
    return out
