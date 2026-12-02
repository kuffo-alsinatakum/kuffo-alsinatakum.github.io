import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from data import ROUTES, ORDER
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, "out"); os.makedirs(OUT, exist_ok=True)
tpl = open(os.path.join(D, "template.html"), encoding="utf-8").read()

only = sys.argv[1:]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = br.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=2)
    pg.route("**/fonts.g*/**", lambda r: r.abort())
    for key, letter in ORDER:
        if only and key not in only: continue
        data = ROUTES[key]
        n = len(data["nodes"]) + 2
        assert len(data["edges"]) == n - 1, (key, len(data["edges"]), n)
        html = tpl.replace("@@JSON@@", json.dumps(data, ensure_ascii=False, indent=2))
        f = os.path.join(OUT, f"route_{key}.html")
        open(f, "w", encoding="utf-8").write(html)
        errs = []
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.goto("file://" + f); pg.wait_for_timeout(300)
        h = pg.evaluate("document.getElementById('page').getBoundingClientRect().height")
        pg.screenshot(path=os.path.join(OUT, f"route_{key}.png"), clip={"x": 0, "y": 0, "width": 794, "height": h}, full_page=True)
        print(key, letter, round(h), "OVER" if h > 1123 else "ok", errs)
    br.close()
