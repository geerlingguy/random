#!/usr/bin/env python3
"""Generate pages/index.html listing every app in pages/."""
import html
import re
import sys
from pathlib import Path

pages = Path(sys.argv[1] if len(sys.argv) > 1 else "pages")


def meta(text, pattern):
    m = re.search(pattern, text, re.I | re.S)
    return html.unescape(m.group(1).strip()) if m else ""


items = []
for f in sorted(pages.glob("*.html")):
    if f.name == "index.html":
        continue
    text = f.read_text(encoding="utf-8")
    title = meta(text, r"<title>(.*?)</title>") or f.stem
    desc = meta(text, r'<meta\s+name="description"\s+content="(.*?)"')
    items.append(f'<li><a href="{html.escape(f.name)}">{html.escape(title)}</a>'
                 + (f"<p>{html.escape(desc)}</p>" if desc else "") + "</li>")

(pages / "index.html").write_text(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Random</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{{color-scheme:light dark}}
body{{font:17px/1.5 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:40px 20px}}
h1{{margin:0 0 4px}}ul{{list-style:none;padding:0}}li{{padding:14px 0;border-top:1px solid #8884}}
a{{font-weight:600}}footer{{border-top:1px solid #8884;padding-top:14px;font-size:15px}}p{{margin:4px 0 0;opacity:.75}}
</style></head><body>
<h1>Random</h1>
<p>Random stuff I'm testing or working on.</p>
<ul>
{chr(10).join(items)}
</ul>
<footer><a href="https://github.com/geerlingguy/random">GitHub Source</a> · <a href="https://www.jeffgeerling.com/">Jeff Geerling</a></footer>
</body></html>
""", encoding="utf-8")
print(f"Indexed {len(items)} page(s).")
