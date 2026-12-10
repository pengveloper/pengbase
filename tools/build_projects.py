#!/usr/bin/env python3
"""만든 것들의 소개 페이지를 굽는다.

tools/content/projects.json 을 읽어 /p/<slug>/index.html (한국어) 와
/en/p/<slug>/index.html (영어) 를 쓴다. 화면 사진은 assets/shots/<slug>-<n>.webp,
지도 패널 미리보기는 assets/shots/<slug>-thumb.webp 를 쓴다.

내용을 고쳤으면 이걸 돌리고, 그다음 subset_display_font.py 와 stamp_assets.py 를
돌린다. 저장소 기준 상대경로만 쓴다.
"""
import html, json, pathlib, struct, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "tools" / "content" / "projects.json"
SITE = "https://pengbase.com"

T = {
    "ko": {
        "home": "/", "board": "/board/", "privacy": "/privacy/", "other": "en", "other_label": "English",
        "map": "만들어 둔 것들", "skip": "본문으로 건너뛰기", "nav": "바로 가기", "home_label": "PENGBASE 홈",
        "back": "기지 지도", "say": "한마디 남기기",
        "shots": "화면", "shots_p": "실제 화면을 찍은 것입니다. 누르면 크게 봅니다.",
        "rail": "화면 모음", "prev_s": "앞 화면", "next_s": "다음 화면", "zoom_close": "닫기",
        "what": "이런 걸 해요", "how": "이렇게 써요", "notes": "알아 둘 점",
        "notes_p": "숨기지 않고 적습니다.",
        "talk": "게시판에 남은 이야기", "talk_all": "게시판에서 전부 보기",
        "prev": "앞 기지", "next": "다음 기지", "all": "지도에서 전부 보기",
        "foot": "펭베이스. 혼자 만드는 것들을 열어 두는 기지입니다.", "mail": "메일", "priv": "개인정보처리방침",
        "title": "{name} — PENGBASE", "ext": "새 창에서 열립니다", "locale": "ko_KR",
    },
    "en": {
        "home": "/en/", "board": "/en/board/", "privacy": "/en/privacy/", "other": "ko", "other_label": "한국어",
        "map": "Things I've built", "skip": "Skip to content", "nav": "Shortcuts", "home_label": "PENGBASE home",
        "back": "Base map", "say": "Leave a note",
        "shots": "Screens", "shots_p": "Real screenshots. Tap one to see it larger.",
        "rail": "Screens", "prev_s": "Previous screen", "next_s": "Next screen", "zoom_close": "Close",
        "what": "What it does", "how": "How to use it", "notes": "Good to know",
        "notes_p": "Nothing hidden.",
        "talk": "From the board", "talk_all": "See all on the board",
        "prev": "Previous", "next": "Next", "all": "See them all on the map",
        "foot": "A base where I keep what I build, open to everyone.", "mail": "Email", "priv": "Privacy",
        "title": "{name} — PENGBASE", "ext": "opens in a new tab", "locale": "en_US",
    },
}

e = lambda s: html.escape(s, quote=True)


def webp_size(path):
    b = path.read_bytes()[:40]
    kind = b[12:16]
    if kind == b"VP8 ":
        w, h = struct.unpack("<HH", b[26:30]); return w & 0x3FFF, h & 0x3FFF
    if kind == b"VP8L":
        bits = int.from_bytes(b[21:25], "little"); return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if kind == b"VP8X":
        return int.from_bytes(b[24:27], "little") + 1, int.from_bytes(b[27:30], "little") + 1
    raise ValueError(f"webp 크기를 못 읽음: {path}")


def shots_of(slug):
    out, n = [], 1
    while (ROOT / f"assets/shots/{slug}-{n}.webp").is_file():
        f = ROOT / f"assets/shots/{slug}-{n}.webp"
        w, h = webp_size(f)
        out.append({"src": f"/assets/shots/{slug}-{n}.webp", "w": w, "h": h, "phone": w < h})
        n += 1
    return out


def is_ext(u):
    return u.startswith("http")


def page(p, lang, prev, nxt):
    t, c = T[lang], p[lang]
    slug = p["slug"]
    path = ("/en" if lang == "en" else "") + f"/p/{slug}/"
    other_path = ("" if lang == "en" else "/en") + f"/p/{slug}/"
    url = p["url"][lang]
    ext = is_ext(url)
    rel = ' rel="noopener" target="_blank"' if ext else ""
    ext_sr = f'<span class="sr-only"> ({t["ext"]})</span>' if ext else ""
    board = t["board"] + f"?service={p['service']}"
    shots = shots_of(slug)
    caps = c.get("shots", [])
    og = shots[0]["src"] if shots else f"/assets/art/spot-{slug}.webp"

    figs = []
    for i, s in enumerate(shots):
        cap = caps[i] if i < len(caps) else ""
        kind = "phone" if s["phone"] else "wide"
        figs.append(
            f'''        <figure class="shot shot--{kind}" style="--i:{i}">
          <a class="shot__open" href="{s["src"]}" data-zoom>
            <span class="dev dev--{kind}"><img src="{s["src"]}" width="{s["w"]}" height="{s["h"]}" alt="{e(c["name"] + " — " + cap)}" loading="{"eager" if i == 0 else "lazy"}" decoding="async"></span>
          </a>
          <figcaption>{e(cap)}</figcaption>
        </figure>''')

    what = "\n".join(
        f'''        <div class="feat" style="--i:{i}">
          <h3 class="feat__h">{e(h)}</h3>
          <p class="feat__p">{e(d)}</p>
        </div>''' for i, (h, d) in enumerate(c["what"]))
    how = "\n".join(f"          <li>{e(s)}</li>" for s in c["how"])
    notes = "\n".join(f"          <li>{e(s)}</li>" for s in c["notes"])
    facts = "\n".join(f"          <li>{e(f)}</li>" for f in c["facts"])

    def pn(q, cls, label):
        qp = ("/en" if lang == "en" else "") + f"/p/{q['slug']}/"
        return f'''      <a class="pn__a pn__a--{cls}" href="{qp}" style="--c:{q["color"]}">
        <img src="/assets/art/spot-{q["slug"]}.webp" width="{q["art"]["w"]}" height="{q["art"]["h"]}" alt="" loading="lazy" decoding="async">
        <span class="pn__l">{label}</span>
        <span class="pn__n f-display">{e(q[lang]["name"])}</span>
      </a>'''

    ex = p.get("extra", {}).get(lang)
    extra_html = (f'\n        <p class="ph__more"><a href="{e(ex[1])}" rel="noopener" target="_blank">{e(ex[0])}'
                  f'<span class="sr-only"> ({t["ext"]})</span></a></p>') if ex else ""
    title = t["title"].format(name=c["name"])
    abs_url = url if ext else SITE + url
    ld = json.dumps({
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebApplication", "name": c["name"], "description": c["desc"], "url": abs_url,
             "image": SITE + og, "inLanguage": lang, "isAccessibleForFree": True,
             "applicationCategory": p.get("category", "UtilitiesApplication"), "operatingSystem": "Web",
             "author": {"@type": "Person", "name": "PENGBASE"}},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "PENGBASE", "item": SITE + t["home"]},
                {"@type": "ListItem", "position": 2, "name": t["map"], "item": SITE + t["home"] + "#made"},
                {"@type": "ListItem", "position": 3, "name": c["name"], "item": SITE + path}]}
        ]}, ensure_ascii=False).replace("</", "<\\/")
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(c["desc"])}">
<meta name="theme-color" content="#14264a">
<link rel="canonical" href="{SITE}{path}">
<link rel="alternate" hreflang="ko" href="{SITE}/p/{slug}/">
<link rel="alternate" hreflang="en" href="{SITE}/en/p/{slug}/">
<meta property="og:type" content="article">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(c["lead"])}">
<meta property="og:image" content="{SITE}{og}">
<meta property="og:locale" content="{t["locale"]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icons/favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/assets/icons/favicon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/bagel-sub.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css">
<script>document.documentElement.className += " js";</script>
<script type="application/ld+json">{ld}</script>
</head>
<body class="proj" style="--c:{p["color"]}">

<a class="skip" href="#main">{t["skip"]}</a>

<header class="top top--night" data-top>
  <div class="wrap top__in">
    <a class="mark" href="{t["home"]}" aria-label="{t["home_label"]}">
      <img class="mark__ico" src="/assets/art/head-180.webp" width="34" height="34" alt="" aria-hidden="true">
      <span class="mark__w f-display">PENGBASE</span>
    </a>
    <nav class="nav" aria-label="{t["nav"]}">
      <a href="{t["home"]}#made">{t["back"]}</a>
      <a href="{t["board"]}">{"게시판" if lang == "ko" else "Board"}</a>
      <a class="nav__lang" href="{other_path}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a>
    </nav>
  </div>
</header>

<main id="main">
  <section class="ph" aria-labelledby="t-name">
    <div class="ph__sky" aria-hidden="true"><span class="ph__glow"></span><span class="ph__ribbon"></span></div>
    <div class="wrap ph__in">
      <div class="ph__text">
        <p class="ph__crumb"><a href="{t["home"]}#made">{t["map"]}</a><span aria-hidden="true">/</span><span>{e(c["name"])}</span></p>
        <h1 class="ph__h f-display" id="t-name">{e(c["name"])}</h1>
        <p class="ph__lead">{e(c["lead"])}</p>
        <p class="ph__desc">{e(c["desc"])}</p>
        <ul class="ph__facts" role="list">
{facts}
        </ul>
        <div class="ph__go">
          <a class="btn btn--glow" href="{e(url)}"{rel}>{e(c["go"])}{ext_sr}</a>
          <a class="btn btn--ghost" href="{board}">{t["say"]}</a>
        </div>{extra_html}
      </div>
      <div class="ph__art">
        <img class="ph__img" src="/assets/art/spot-{slug}.webp" width="{p["art"]["w"]}" height="{p["art"]["h"]}" alt="" style="view-transition-name:spot-{slug}" fetchpriority="high">
        <span class="ph__floe" aria-hidden="true"></span>
      </div>
    </div>
  </section>

  <section class="shots" aria-labelledby="t-shots">
    <div class="wrap">
      <div class="head head--row">
        <div>
          <h2 class="head__h f-display" id="t-shots">{t["shots"]}</h2>
          <p class="head__p">{t["shots_p"]}</p>
        </div>
        <div class="shots__ctl" data-rail-ctl hidden>
          <button class="rbtn" type="button" data-rail-prev aria-label="{t["prev_s"]}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button class="rbtn" type="button" data-rail-next aria-label="{t["next_s"]}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
      </div>
    </div>
    <div class="shots__rail" data-rail tabindex="0" role="region" aria-label="{t["rail"]}">
{chr(10).join(figs)}
    </div>
  </section>

  <section class="sec what" aria-labelledby="t-what">
    <div class="wrap">
      <h2 class="head__h f-display" id="t-what">{t["what"]}</h2>
      <div class="feats">
{what}
      </div>
    </div>
  </section>

  <section class="sec how" aria-labelledby="t-how">
    <div class="wrap how__in">
      <div>
        <h2 class="head__h f-display" id="t-how">{t["how"]}</h2>
        <ol class="steps2">
{how}
        </ol>
      </div>
      <aside class="notes" aria-labelledby="t-notes">
        <h2 class="notes__h" id="t-notes">{t["notes"]}</h2>
        <p class="notes__p">{t["notes_p"]}</p>
        <ul class="notes__l">
{notes}
        </ul>
        <div class="talk" data-talk hidden>
          <h3 class="notes__h">{t["talk"]}</h3>
          <ul class="peek peek--in" data-peek data-base="{t["board"]}" data-service="{p["service"]}"></ul>
          <a class="talk__all" href="{board}">{t["talk_all"]}</a>
        </div>
      </aside>
    </div>
  </section>

  <nav class="pn" aria-label="{t["map"]}">
    <div class="wrap pn__in">
{pn(prev, "prev", t["prev"])}
{pn(nxt, "next", t["next"])}
    </div>
    <p class="wrap pn__all"><a href="{t["home"]}#made">{t["all"]}</a></p>
  </nav>
</main>

<footer class="foot">
  <div class="wrap foot__in">
    <img class="foot__ico" src="/assets/art/head-180.webp" width="44" height="44" loading="lazy" alt="" aria-hidden="true">
    <div>
      <p class="foot__p"><b class="f-display">PENGBASE</b> {t["foot"]}</p>
      <p class="foot__meta">
        <a href="mailto:pengbase.team@gmail.com">{t["mail"]}</a>
        <a href="{t["privacy"]}">{t["priv"]}</a>
        <a href="https://games.pengbase.com/">{"게임" if lang == "ko" else "Games"}</a>
        <a href="{other_path}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a>
      </p>
    </div>
  </div>
</footer>

<dialog class="zoom" data-zoom-dlg aria-label="{t["shots"]}">
  <button class="zoom__x" type="button" data-zoom-x>{t["zoom_close"]}</button>
  <img alt="" data-zoom-img>
</dialog>

<script src="/assets/app.js" defer></script>
</body>
</html>
'''


def main():
    data = json.loads(DATA.read_text(encoding="utf-8"))["projects"]
    n = len(data)
    for i, p in enumerate(data):
        prev, nxt = data[(i - 1) % n], data[(i + 1) % n]
        for lang in ("ko", "en"):
            out = ROOT / (("en/" if lang == "en" else "") + f"p/{p['slug']}/index.html")
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(page(p, lang, prev, nxt), encoding="utf-8")
    print(f"소개 페이지 {n * 2}장을 썼습니다.")
    import build_notfound
    build_notfound.main()


if __name__ == "__main__":
    main()
