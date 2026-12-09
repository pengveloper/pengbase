#!/usr/bin/env python3
"""작업 일지를 굽는다.

tools/content/changes.json (위가 최신) 을 읽어 다음을 쓴다.
  /changes/index.html, /en/changes/index.html   전체 일지
  /feed.xml, /en/feed.xml                       RSS
  index.html, en/index.html                     첫 화면의 최근 일지 (<!-- log:start --> 와 <!-- log:end --> 사이)

일지를 더할 땐 changes.json 맨 위에 넣고 이걸 돌린 뒤, subset_display_font.py 와
stamp_assets.py 를 돌린다.
"""
import html, json, pathlib, re
from datetime import datetime, timezone, timedelta
from email.utils import format_datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "tools" / "content" / "changes.json"
SITE = "https://pengbase.com"
RECENT = 4
KST = timezone(timedelta(hours=9))
EN_MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
EN_MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

e = lambda s: html.escape(s, quote=True)

T = {
    "ko": {
        "home": "/", "board": "/board/", "privacy": "/privacy/", "page": "/changes/", "feed": "/feed.xml",
        "other": "en", "other_label": "English", "other_page": "/en/changes/",
        "title": "작업 일지 — PENGBASE", "h1": "작업 일지",
        "lead": "무엇을 고쳤고 무엇이 안 됐는지 적습니다. 잘된 것만 적으면 일지가 아닙니다.",
        "desc": "펭베이스에서 만들고 고친 것, 잘못 잡았다가 바로잡은 것을 날짜순으로 적은 일지입니다.",
        "rss": "RSS로 받기", "skip": "본문으로 건너뛰기", "nav": "바로 가기", "home_label": "PENGBASE 홈",
        "made": "만든 것", "board_l": "게시판", "mail": "메일", "priv": "개인정보처리방침",
        "foot": "펭베이스. 혼자 만드는 것들을 열어 두는 기지입니다.",
        "all": "전체 일지 보기", "count": "{n}개", "feed_title": "PENGBASE 작업 일지",
        "feed_desc": "펭귄 좋아하는 개발자의 기지에서 바뀐 것들", "lang": "ko",
    },
    "en": {
        "home": "/en/", "board": "/en/board/", "privacy": "/en/privacy/", "page": "/en/changes/", "feed": "/en/feed.xml",
        "other": "ko", "other_label": "한국어", "other_page": "/changes/",
        "title": "Work log — PENGBASE", "h1": "Work log",
        "lead": "What I fixed and what didn't work. A log with only the good parts isn't a log.",
        "desc": "Everything built and fixed at PENGBASE, including the things I got wrong and then put right, by date.",
        "rss": "Get it by RSS", "skip": "Skip to content", "nav": "Shortcuts", "home_label": "PENGBASE home",
        "made": "Projects", "board_l": "Board", "mail": "Email", "priv": "Privacy",
        "foot": "A base where I keep what I build, open to everyone.",
        "all": "See the full log", "count": "{n} entries", "feed_title": "PENGBASE work log",
        "feed_desc": "What changed at a penguin-loving developer's base", "lang": "en",
    },
}


def dshort(d, lang):
    y, m, dd = map(int, d.split("-"))
    return f"{m}월 {dd}일" if lang == "ko" else f"{EN_MON[m - 1]} {dd}"


def month_label(d, lang):
    y, m, _ = map(int, d.split("-"))
    return f"{y}년 {m}월" if lang == "ko" else f"{EN_MONTH[m - 1]} {y}"


def step(it, lang, ind="        ", anchor=False):
    c = it[lang]
    ida = f' id="{it["id"]}"' if anchor else ""
    return (f'{ind}<li class="step"{ida}>\n'
            f'{ind}  <time class="step__d" datetime="{it["date"]}">{dshort(it["date"], lang)}</time>\n'
            f'{ind}  <h3 class="step__h">{e(c["title"])}</h3>\n'
            f'{ind}  <p>{e(c["body"])}</p>\n'
            f'{ind}</li>')


def page(items, lang):
    t = T[lang]
    groups, cur = [], None
    for it in items:
        ml = month_label(it["date"], lang)
        if ml != cur:
            groups.append((ml, [])); cur = ml
        groups[-1][1].append(it)
    body = []
    for ml, its in groups:
        body.append(f'''      <section class="month" aria-label="{e(ml)}">
        <h2 class="month__h">{e(ml)}</h2>
        <ol class="steps">
{chr(10).join(step(i, lang, "          ", True) for i in its)}
        </ol>
      </section>''')
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(t["title"])}</title>
<meta name="description" content="{e(t["desc"])}">
<meta name="theme-color" content="#14264a">
<link rel="canonical" href="{SITE}{t["page"]}">
<link rel="alternate" hreflang="ko" href="{SITE}/changes/">
<link rel="alternate" hreflang="en" href="{SITE}/en/changes/">
<link rel="alternate" type="application/rss+xml" title="{e(t["feed_title"])}" href="{t["feed"]}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}{t["page"]}">
<meta property="og:title" content="{e(t["title"])}">
<meta property="og:description" content="{e(t["desc"])}">
<meta property="og:image" content="{SITE}/assets/art/sky-base.webp">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icons/favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/assets/icons/favicon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/bagel-sub.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css">
<script>document.documentElement.className += " js";</script>
</head>
<body class="sub">

<a class="skip" href="#main">{t["skip"]}</a>

<header class="top">
  <div class="wrap top__in">
    <a class="mark" href="{t["home"]}" aria-label="{t["home_label"]}">
      <img class="mark__ico" src="/assets/art/head-180.webp" width="34" height="34" alt="" aria-hidden="true">
      <span class="mark__w f-display">PENGBASE</span>
    </a>
    <nav class="nav" aria-label="{t["nav"]}">
      <a href="{t["home"]}#made">{t["made"]}</a>
      <a href="{t["board"]}">{t["board_l"]}</a>
      <a class="nav__lang" href="{t["other_page"]}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a>
    </nav>
  </div>
</header>

<main id="main">
  <section class="band" aria-labelledby="t-log">
    <div class="band__sky" aria-hidden="true"><span class="ribbon ribbon--a"></span><span class="ribbon ribbon--b"></span></div>
    <div class="wrap band__in">
      <div>
        <h1 class="band__h f-display" id="t-log">{t["h1"]}</h1>
        <p class="band__p">{e(t["lead"])}</p>
      </div>
      <a class="btn btn--glow" href="{t["feed"]}" type="application/rss+xml">{t["rss"]}</a>
      <img class="band__peng" src="/assets/art/peng-log.webp" width="440" height="660" alt="" aria-hidden="true">
    </div>
  </section>

  <div class="wrap changes">
{chr(10).join(body)}
  </div>
</main>

<footer class="foot">
  <div class="wrap foot__in">
    <img class="foot__ico" src="/assets/art/head-180.webp" width="44" height="44" loading="lazy" alt="" aria-hidden="true">
    <div>
      <p class="foot__p"><b class="f-display">PENGBASE</b> {t["foot"]}</p>
      <p class="foot__meta">
        <a href="mailto:jason.jang.ko@gmail.com">{t["mail"]}</a>
        <a href="{t["privacy"]}">{t["priv"]}</a>
        <a href="{t["feed"]}">RSS</a>
        <a href="https://games.pengbase.com/">{"게임" if lang == "ko" else "Games"}</a>
        <a href="{t["other_page"]}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a>
      </p>
    </div>
  </div>
</footer>

<script src="/assets/app.js" defer></script>
</body>
</html>
'''


def feed(items, lang):
    t = T[lang]
    def pub(it, i):
        y, m, d = map(int, it["date"].split("-"))
        # 같은 날 일지는 위가 최신이 되게 몇 분씩 앞당긴다
        return format_datetime(datetime(y, m, d, 21, 0, tzinfo=KST) - timedelta(minutes=i))
    rows = []
    for i, it in enumerate(items[:30]):
        c = it[lang]
        link = f"{SITE}{t['page']}#{it['id']}"
        rows.append(f'''  <item>
    <title>{e(c["title"])}</title>
    <link>{link}</link>
    <guid isPermaLink="false">pengbase-{lang}-{it["id"]}</guid>
    <pubDate>{pub(it, i)}</pubDate>
    <description>{e(c["body"])}</description>
  </item>''')
    last = pub(items[0], 0) if items else format_datetime(datetime.now(KST))
    return f'''<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>{e(t["feed_title"])}</title>
  <link>{SITE}{t["page"]}</link>
  <atom:link href="{SITE}{t["feed"]}" rel="self" type="application/rss+xml"/>
  <description>{e(t["feed_desc"])}</description>
  <language>{t["lang"]}</language>
  <lastBuildDate>{last}</lastBuildDate>
{chr(10).join(rows)}
</channel>
</rss>
'''


def home(items, lang):
    t = T[lang]
    f = ROOT / ("en/index.html" if lang == "en" else "index.html")
    s = f.read_text(encoding="utf-8")
    block = (f'<!-- log:start: tools/build_changes.py 가 채운다 -->\n'
             f'      <div class="log__list">\n'
             f'        <ol class="steps">\n'
             f'{chr(10).join(step(i, lang, "          ") for i in items[:RECENT])}\n'
             f'        </ol>\n'
             f'        <p class="log__all"><a class="btn btn--ink" href="{t["page"]}">{t["all"]} <span class="log__n">{t["count"].format(n=len(items))}</span></a>'
             f' <a class="log__rss" href="{t["feed"]}">RSS</a></p>\n'
             f'      </div>\n'
             f'      <!-- log:end -->')
    if "<!-- log:start" in s:
        s = re.sub(r"<!-- log:start.*?<!-- log:end -->", lambda m: block, s, count=1, flags=re.S)
    else:
        s, n = re.subn(r'<ol class="steps">.*?</ol>', lambda m: block, s, count=1, flags=re.S)
        assert n == 1, f"첫 화면에서 일지 목록을 못 찾음: {f}"
    feed_link = f'<link rel="alternate" type="application/rss+xml" title="{e(t["feed_title"])}" href="{t["feed"]}">'
    if 'type="application/rss+xml"' not in s:
        s = s.replace('<meta property="og:type"', feed_link + '\n<meta property="og:type"', 1)
    f.write_text(s, encoding="utf-8")


def main():
    items = json.loads(DATA.read_text(encoding="utf-8"))["items"]
    ids = [i["id"] for i in items]
    assert len(ids) == len(set(ids)), "일지 id 가 겹칩니다"
    for lang in ("ko", "en"):
        pre = "en/" if lang == "en" else ""
        out = ROOT / f"{pre}changes/index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(items, lang), encoding="utf-8")
        (ROOT / f"{pre}feed.xml").write_text(feed(items, lang), encoding="utf-8")
        home(items, lang)
    print(f"일지 {len(items)}개로 전체 페이지·RSS·첫 화면을 썼습니다.")


if __name__ == "__main__":
    main()
