#!/usr/bin/env python3
"""자산 주소에 내용 해시를 붙인다.

Cloudflare 영역의 Browser Cache TTL(4시간)이 _headers 의 짧은 값을 덮어쓰기
때문에, 주소가 그대로면 배포해도 돌아온 방문자는 최대 4시간 옛 파일을 쓴다.
새 HTML 에 옛 CSS 가 붙으면 화면이 깨진다.

그래서 파일 내용이 바뀌면 주소도 바뀌게 한다. 자산을 고친 뒤 이걸 돌리고
커밋하면 된다. 바뀐 게 없으면 아무것도 쓰지 않는다.

매체(이미지·영상)도 같이 찍는다. _headers 에서 /assets/media/* 는 1년
immutable 이라, 같은 이름으로 덮어쓰면 가장자리 캐시와 돌아온 방문자에게
옛 파일이 1년 남는다. 실제로 2026-12-07 에 포스터 여섯 장과 mymonitor.mp4
가 그렇게 묵었다. 주소에 해시가 붙으면 덮어써도 새 주소가 되므로 안전하다.

/light/app/ 은 건드리지 않는다. 서비스 워커가 자기 파일 목록을 들고 있다.
"""
import hashlib, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import analytics  # noqa: E402  방문 통계 태그 (tools/analytics.py)

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = [
    "assets/styles.css", "assets/app.js", "assets/board.js", "assets/admin.js",
    "assets/shared/legacy.css", "assets/shared/legacy.js",
    "light/light.css",
    "cuenote/cuenote.css", "cuenote/cuenote.js",
    "cuenote/stage.css", "cuenote/stage.js", "cuenote/config.js",
    "glasses/glasses-data.js",
    "assets/fonts/bagel-sub.woff2",
]
# CSS 안에서 부르는 파일. CSS 의 해시를 재기 전에 먼저 찍어야 CSS 주소도 따라 바뀐다.
CSS_REFS = {
    "assets/styles.css": ["assets/fonts/bagel-sub.woff2"],
}
# 이 폴더 안의 파일은 전부 찍는다. 새 이미지를 넣어도 목록을 고칠 일이 없다.
MEDIA_DIRS = ["assets/art", "assets/shots", "light/media"]

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()[:8]

def main():
    htmls = [p for p in ROOT.rglob("*.html")
             if "light/app/" not in p.relative_to(ROOT).as_posix()]
    targets = list(ASSETS)
    for d in MEDIA_DIRS:
        folder = ROOT / d
        if folder.is_dir():
            targets += sorted(f.relative_to(ROOT).as_posix()
                              for f in folder.iterdir() if f.is_file())

    for css, refs in CSS_REFS.items():
        cf = ROOT / css
        if not cf.is_file():
            continue
        src = cf.read_text(encoding="utf-8"); out = src
        for ref in refs:
            rf = ROOT / ref
            if not rf.is_file():
                print(f"건너뜀 (없음): {ref}"); continue
            name = ref.rsplit("/", 1)[-1]
            h = digest(rf)
            pat = re.compile(r'((?:[\w./-]*)' + re.escape(name) + r')(\?v=[0-9a-f]{8})?(["\')])')
            out = pat.sub(lambda m: m.group(1) + "?v=" + h + m.group(3), out)
        if out != src:
            cf.write_text(out, encoding="utf-8")
            print(f"CSS 안 주소를 고침: {css}")

    stamps = {}
    for rel in targets:
        f = ROOT / rel
        if not f.is_file():
            print(f"건너뜀 (없음): {rel}"); continue
        stamps[rel] = digest(f)

    # 주소는 파일 이름으로 찾는다. 이름이 겹치면 엉뚱한 해시가 붙으므로 막는다.
    names = {}
    for rel in stamps:
        names.setdefault(rel.rsplit("/", 1)[-1], []).append(rel)
    dup = {n: v for n, v in names.items() if len(v) > 1}
    if dup:
        for n, v in dup.items():
            print(f"이름이 겹칩니다: {n} → {', '.join(v)}")
        print("한쪽 이름을 바꾼 뒤 다시 돌리세요."); return 1

    changed = []
    for html in htmls:
        src = html.read_text(encoding="utf-8")
        # 방문 통계 태그도 여기서 함께 맞춘다 (tools/analytics.py)
        out = analytics.ensure(src, html.relative_to(ROOT).as_posix())
        for rel, h in stamps.items():
            name = rel.rsplit("/", 1)[-1]
            # ../assets/app.js, assets/app.js, light.css 등 어떤 형태로 적혀 있든
            # 파일 이름으로 찾아 ?v= 를 새로 붙인다.
            pat = re.compile(r'((?:[\w./-]*)' + re.escape(name) + r')(\?v=[0-9a-f]{8})?(["\'])')
            out = pat.sub(lambda m: m.group(1) + "?v=" + h + m.group(3), out)
        if out != src:
            html.write_text(out, encoding="utf-8")
            changed.append(html.relative_to(ROOT).as_posix())

    # 무드등 앱은 자기 캐시를 쓰므로 해시는 붙이지 않고 통계 태그만 맞춘다
    for html in ROOT.glob("light/app/*.html"):
        src = html.read_text(encoding="utf-8")
        out = analytics.ensure(src, html.relative_to(ROOT).as_posix())
        if out != src:
            html.write_text(out, encoding="utf-8")
            changed.append(html.relative_to(ROOT).as_posix())

    for rel, h in sorted(stamps.items()):
        print(f"  {h}  {rel}")
    print(("고친 파일: " + ", ".join(changed)) if changed else "바뀐 것 없음")
    return 0

if __name__ == "__main__":
    sys.exit(main())
