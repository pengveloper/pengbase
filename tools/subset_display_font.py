#!/usr/bin/env python3
"""제목 글꼴(Bagel Fat One)을 이 사이트에서 실제로 쓰는 글자만 남겨 줄인다.

원본은 한글 2천여 자가 들어 있어 1.5MB 가 넘는다. 제목에 쓰는 글자는
수백 자뿐이라, 쓰는 글자만 골라 woff2 로 굽는다.

고르는 범위
- class 에 f-display 가 붙은 요소, 그리고 h1·h2 의 글자
- 영문 대소문자·숫자·기본 문장부호 (나중에 제목을 조금 고쳐도 깨지지 않게)

제목 글을 고친 뒤에는 이걸 돌리고, 이어서 stamp_assets.py 를 돌린다.
필요한 것: pip install fonttools brotli
"""
import pathlib, sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools/fonts/BagelFatOne-Regular.ttf"
OUT = ROOT / "assets/fonts/bagel-sub.woff2"
SKIP = ("light/app/",)
BASE = "".join(chr(c) for c in range(0x20, 0x7F)) + "·…‘’“”—–"


class Grab(HTMLParser):
    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
            "meta", "source", "track", "wbr"}

    def __init__(self):
        super().__init__()
        self.stack, self.chars = [], set()

    def handle_starttag(self, tag, attrs):
        if tag in self.VOID:
            return
        cls = dict(attrs).get("class") or ""
        on = tag in ("h1", "h2") or "f-display" in cls.split()
        self.stack.append(on or (self.stack[-1] if self.stack else False))

    def handle_endtag(self, tag):
        if tag in self.VOID:
            return
        if self.stack:
            self.stack.pop()

    def handle_data(self, data):
        if self.stack and self.stack[-1]:
            self.chars.update(data)


def main():
    try:
        from fontTools import subset
        from fontTools.ttLib import TTFont
    except ImportError:
        print("fonttools 가 필요합니다: pip install fonttools brotli")
        return 1

    g = Grab()
    for html in sorted(ROOT.rglob("*.html")):
        rel = html.relative_to(ROOT).as_posix()
        if rel.startswith(".git") or any(rel.startswith(s) for s in SKIP):
            continue
        g.feed(html.read_text(encoding="utf-8"))
    want = set(BASE) | {c for c in g.chars if not c.isspace()}

    cmap = TTFont(SRC).getBestCmap()
    missing = sorted(c for c in want if ord(c) not in cmap and not c.isspace())
    if missing:
        print("이 글꼴에 없는 글자 (기본 글꼴로 보입니다):", "".join(missing))

    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(str(SRC), opts)
    sub = subset.Subsetter(opts)
    sub.populate(text="".join(want))
    sub.subset(font)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    subset.save_font(font, str(OUT), opts)
    print(f"{len(want)}자 → {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024}KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
