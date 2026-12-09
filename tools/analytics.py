#!/usr/bin/env python3
"""방문 통계(Google 애널리틱스 4) 태그를 한곳에서 관리한다.

stamp_assets.py 가 모든 HTML 에 ensure() 를 적용하므로, 페이지를 새로 굽거나
손으로 고친 뒤 stamp_assets.py 만 돌리면 태그가 빠짐없이 들어간다.
관리 화면(admin/)에는 넣지 않는다.

정해 둔 것
- 광고용 저장(ad_storage 등)은 모든 곳에서 끈다. 광고를 붙이게 되면 그때 다시 정한다.
- 유럽경제지역·영국·스위스에서는 통계용 쿠키도 끄고 시작한다(동의 창을 두지 않으므로).
  이때 Google 은 쿠키 없이 보낸 신호로 대략의 수만 셈한다.
- Google 신호(교차 기기 추적)와 광고 개인화는 쓰지 않는다.

측정 ID(G-…)는 페이지에 그대로 드러나는 공개 값이라 비밀이 아니다.
"""
import re

MEASUREMENT_ID = "G-JE64W3EYNF"

# 애드센스 게시자 ID. 지금은 소유 확인 표식(meta)과 /ads.txt 에만 쓴다.
# 광고 스크립트는 사이트 심사가 끝난 뒤에 넣는다. 펭집(pengzip.com)과 같은 계정이다.
ADSENSE_PUB = "pub-1338373584238738"

# 동의 기본값을 꺼 둘 지역 (ISO 3166-1)
STRICT_REGIONS = [
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT",
    "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH",
]

START = "<!-- analytics:start (tools/analytics.py 가 넣는다) -->"
END = "<!-- analytics:end -->"

SNIPPET = f"""{START}
<meta name="google-adsense-account" content="ca-{ADSENSE_PUB}">
<script async src="https://www.googletagmanager.com/gtag/js?id={MEASUREMENT_ID}"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){{dataLayer.push(arguments);}}
gtag("consent", "default", {{ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted"}});
gtag("consent", "default", {{analytics_storage: "denied", region: {STRICT_REGIONS!r}}});
gtag("js", new Date());
gtag("config", "{MEASUREMENT_ID}", {{allow_google_signals: false, allow_ad_personalization_signals: false}});
</script>
{END}""".replace("'", '"')

SKIP = ("admin/",)


def wanted(rel_path):
    return not any(rel_path.startswith(s) for s in SKIP)


def ensure(html, rel_path):
    """태그가 없으면 </head> 바로 앞에 넣고, 있으면 지금 내용으로 바꾼다."""
    has = START.split(" (")[0] in html
    if not wanted(rel_path):
        if has:
            html = re.sub(r"\n?<!-- analytics:start.*?<!-- analytics:end -->", "", html, flags=re.S)
        return html
    if has:
        return re.sub(r"<!-- analytics:start.*?<!-- analytics:end -->", lambda m: SNIPPET, html, count=1, flags=re.S)
    return html.replace("</head>", SNIPPET + "\n</head>", 1)
