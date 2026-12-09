#!/usr/bin/env python3
"""길을 잃었을 때 보이는 페이지(404)를 굽는다.

Cloudflare Pages 는 없는 주소에 가장 가까운 404.html 을 보여 준다.
그래서 /404.html (한국어) 과 /en/404.html (영어) 두 장을 쓴다.
기지 바로 가기 목록은 tools/content/projects.json 에서 가져온다.
build_projects.py 가 끝에 이걸 부른다.
"""
import html, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from build_projects import T, webp_size  # noqa: E402

e = lambda s: html.escape(s, quote=True)

N = {
    "ko": {"title": "길을 잃었어요 — PENGBASE", "h": "길을 잃었어요",
           "p": "찾으시는 페이지가 없거나 다른 곳으로 옮겼습니다. 주소를 다시 확인하시거나, 아래 기지 가운데 하나로 들어가 보세요.",
           "home": "첫 화면으로", "map": "만든 것 보기", "report": "게시판에 알려 주기",
           "list": "기지 바로 가기", "skip": "본문으로 건너뛰기", "home_label": "PENGBASE 홈", "board": "게시판"},
    "en": {"title": "Lost in the snow — PENGBASE", "h": "Lost in the snow",
           "p": "This page doesn't exist or has moved. Check the address, or head into one of the buildings below.",
           "home": "Back to the base", "map": "See the projects", "report": "Tell me on the board",
           "list": "Jump to a building", "skip": "Skip to content", "home_label": "PENGBASE home", "board": "Board"},
}


def page(data, lang, mug):
    t, n = T[lang], N[lang]
    pre = "/en" if lang == "en" else ""
    other = "/" if lang == "en" else "/en/"
    chips = "\n".join(
        f'      <li><a href="{pre}/p/{q["slug"]}/" style="--c:{q["color"]}">'
        f'<img src="/assets/art/spot-{q["slug"]}.webp" width="{q["art"]["w"]}" height="{q["art"]["h"]}" alt="" loading="lazy" decoding="async">'
        f'<span>{e(q[lang]["name"])}</span></a></li>'
        for q in data)
    return "\n".join([
        "<!DOCTYPE html>",
        f'<html lang="{lang}">',
        "<head>",
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        f"<title>{e(n['title'])}</title>",
        '<meta name="robots" content="noindex">',
        '<meta name="theme-color" content="#14264a">',
        '<link rel="icon" href="/favicon.ico" sizes="48x48">',
        '<link rel="icon" href="/assets/icons/favicon-96.png" sizes="96x96" type="image/png">',
        '<link rel="icon" href="/assets/icons/favicon-192.png" sizes="192x192" type="image/png">',
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
        '<link rel="manifest" href="/site.webmanifest">',
        '<link rel="preload" href="/assets/fonts/bagel-sub.woff2" as="font" type="font/woff2" crossorigin>',
        '<link rel="stylesheet" href="/assets/styles.css">',
        '<script>document.documentElement.className += " js";</script>',
        "</head>",
        '<body class="proj lost" style="--c:113,214,247">',
        "",
        f'<a class="skip" href="#main">{n["skip"]}</a>',
        "",
        '<header class="top top--night">',
        '  <div class="wrap top__in">',
        f'    <a class="mark" href="{t["home"]}" aria-label="{n["home_label"]}">',
        '      <img class="mark__ico" src="/assets/art/head-180.webp" width="34" height="34" alt="" aria-hidden="true">',
        '      <span class="mark__w f-display">PENGBASE</span>',
        "    </a>",
        f'    <nav class="nav" aria-label="{t["nav"]}">',
        f'      <a href="{t["board"]}">{n["board"]}</a>',
        f'      <a class="nav__lang" href="{other}" hreflang="{t["other"]}" lang="{t["other"]}">{t["other_label"]}</a>',
        "    </nav>",
        "  </div>",
        "</header>",
        "",
        '<main id="main">',
        '  <section class="ph lost__ph" aria-labelledby="t-lost">',
        '    <div class="ph__sky" aria-hidden="true"><span class="ph__glow"></span><span class="ph__ribbon"></span></div>',
        '    <div class="wrap ph__in">',
        '      <div class="ph__text">',
        '        <p class="lost__code f-display" aria-hidden="true">404</p>',
        f'        <h1 class="ph__h f-display" id="t-lost">{n["h"]}</h1>',
        f'        <p class="ph__lead">{e(n["p"])}</p>',
        '        <div class="ph__go">',
        f'          <a class="btn btn--glow" href="{t["home"]}">{n["home"]}</a>',
        f'          <a class="btn btn--ghost" href="{t["home"]}#made">{n["map"]}</a>',
        f'          <a class="btn btn--ghost" href="{t["board"]}?service=pengbase">{n["report"]}</a>',
        "        </div>",
        "      </div>",
        '      <div class="ph__art">',
        f'        <img class="ph__img lost__peng" src="/assets/art/peng-mug.webp" width="{mug[0]}" height="{mug[1]}" alt="" fetchpriority="high">',
        '        <span class="ph__floe" aria-hidden="true"></span>',
        "      </div>",
        "    </div>",
        "  </section>",
        '  <section class="wrap lost__list" aria-labelledby="t-list">',
        f'    <h2 class="lost__h" id="t-list">{n["list"]}</h2>',
        '    <ul class="lost__l" role="list">',
        chips,
        "    </ul>",
        "  </section>",
        "</main>",
        "",
        '<script src="/assets/app.js" defer></script>',
        "</body>",
        "</html>",
        "",
    ])


def main():
    data = json.loads((ROOT / "tools/content/projects.json").read_text(encoding="utf-8"))["projects"]
    mug = webp_size(ROOT / "assets/art/peng-mug.webp")
    (ROOT / "404.html").write_text(page(data, "ko", mug), encoding="utf-8")
    (ROOT / "en" / "404.html").write_text(page(data, "en", mug), encoding="utf-8")
    print("길 잃음 페이지 2장을 썼습니다.")


if __name__ == "__main__":
    main()
