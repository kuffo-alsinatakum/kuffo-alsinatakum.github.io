import json, sys, os, importlib
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from playwright.sync_api import sync_playwright

UI = {
 "en": {"lang": "en", "title": "Isnad Tree: Single Route",
        "h1": "Isnad Tree", "h2": "Narrator Analysis • Early Critics, Then Later Scholars • Notes",
        "matn": "Text (Matn)", "conn": "Study of Continuity and Direct Hearing:", "verdict": "Verdict on This Route: ",
        "fixed": "“This verdict, under our methodology, applies to this isnad alone. It is not a verdict on the text, since the report may have other routes.”"},
 "tr": {"lang": "tr", "title": "İsnad Ağacı: Tek Tarik",
        "h1": "İsnad Ağacı", "h2": "Râvi Tahlili • Önce Mütekaddimûn, Sonra Müteahhirûn • Uyarılar",
        "matn": "Metin", "conn": "İttisal ve Semâ İncelemesi:", "verdict": "Bu Tarik Hakkında Hüküm: ",
        "fixed": "«Bu hüküm, metodolojimize göre yalnızca bu isnad içindir; metin hakkında bir hüküm değildir, zira haberin başka tarikleri olabilir.»"},
}

def template(lang):
    t = open(os.path.join(D, "template.html"), encoding="utf-8").read()
    u = UI[lang]
    rep = [
      ('<html lang="ar" dir="rtl">', f'<html lang="{u["lang"]}" dir="ltr">'),
      ('<title>مشجرة إسناد: طريق واحد</title>', f'<title>{u["title"]}</title>'),
      (".page{width:794px;margin:0 auto;", ".page{width:882px;zoom:0.9;margin:0 auto;"),
      (".hdr + .hdr{border-right:1.5px solid var(--gold)}", ".hdr + .hdr{border-left:1.5px solid var(--gold)}"),
      (".col.tree{border-left:1.5px solid var(--gold);", ".col.tree{border-right:1.5px solid var(--gold);"),
      (".sec ul{margin:0;padding:0 18px 0 0;", ".sec ul{margin:0;padding:0 0 0 18px;"),
      ("position:relative;padding-right:12px}", "position:relative;padding-left:12px}"),
      ('.sec li::before{content:"•";position:absolute;right:0}', '.sec li::before{content:"•";position:absolute;left:0}'),
      ("var FIXED = '«هذا الحكم بحسب منهجنا على هذا الإسناد وحده، ولا يعني الحكم على المتن، إذ قد يكون للحديث طرق أخرى».';", "var FIXED = " + json.dumps(u["fixed"], ensure_ascii=False) + ";"),
      ("el('div','hdr','مشجرة الإسناد')", "el('div','hdr'," + json.dumps(u["h1"], ensure_ascii=False) + ")"),
      ("el('div','hdr','تحليل الرواة • أقوال المتقدمين ثم المتأخرين • التنبيهات')", "el('div','hdr'," + json.dumps(u["h2"], ensure_ascii=False) + ")"),
      ("el('div','ct','المتن')", "el('div','ct'," + json.dumps(u["matn"], ensure_ascii=False) + ")"),
      ("el('h3',null,'دراسة الاتصال والسماع:')", "el('h3',null," + json.dumps(u["conn"], ensure_ascii=False) + ")"),
      ("el('b',null,'الحكم على الطريق: ')", "el('b',null," + json.dumps(u["verdict"], ensure_ascii=False) + ")"),
    ]
    for a, b in rep:
        assert a in t, a
        t = t.replace(a, b)
    return t

def main(lang, only):
    mod = importlib.import_module("data_" + lang)
    tpl = template(lang)
    out = os.path.join(D, "out_" + lang); os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = br.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=2)
        pg.route("**/fonts.g*/**", lambda r: r.abort())
        errs = []
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
        for key, letter in mod.ORDER:
            if only and key not in only: continue
            data = mod.ROUTES[key]
            assert len(data["edges"]) == len(data["nodes"]) + 1, key
            assert "—" not in json.dumps(data, ensure_ascii=False), key
            html = tpl.replace("@@JSON@@", json.dumps(data, ensure_ascii=False, indent=2))
            f = os.path.join(out, f"route_{key}_{lang}.html")
            open(f, "w", encoding="utf-8").write(html)
            pg.goto("file://" + f); pg.wait_for_timeout(300)
            h = pg.evaluate("document.getElementById('page').getBoundingClientRect().height")
            pg.screenshot(path=f.replace(".html", ".png"), clip={"x": 0, "y": 0, "width": 794, "height": h}, full_page=True)
            print(lang, key, round(h), "OVER" if h > 1123 else "ok", errs); errs.clear()
        br.close()

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
