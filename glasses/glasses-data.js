/* 스마트 안경 공개 스펙 — 2026-12-06 기준. null = 제조사가 공개하지 않았거나 확인되지 않은 값 */
window.GL_DATA = {
  asOf: "2026년 12월 6일",
  cats: {
    hud: "하루용 HUD",
    color: "컬러 화면 AI 안경",
    spatial: "공간 컴퓨팅 AR",
    media: "영상·게임 안경",
    camera: "카메라 AI 안경",
    audio: "오디오 안경"
  },
  catNote: {
    hud: "초록 단색 글자 화면. 가볍고 오래 가서 매일 쓰기 좋아요",
    color: "작은 컬러 화면으로 사진·지도·메시지까지 보여 줘요",
    spatial: "앱 창을 공간에 붙여 두는 AR",
    media: "선으로 연결해 영화·게임·노트북 화면을 크게 띄워요",
    camera: "화면 없이 카메라·소리·AI로 도와요",
    audio: "카메라도 화면도 없이 소리만 내요"
  },
  models: [
    {
      id: "rokid-glasses-2", brand: "Rokid", name: "Rokid Glasses 2", short: "Rokid 2", cat: "hud",
      year: "2026.11", region: "중국 출시", price: { usd: 555, text: "¥3,699 (약 $555)" },
      disp: { type: "MicroLED", color: "green", optics: "회절 도파관", ocular: "bi", res: [480, 380], fov: 25, nits: 1500, hz: null, pos: [0, 0] },
      chips: [{ k: "ar1p", r: "메인 (Android)" }, { k: "bes", r: "저전력 보조 (RTOS)" }],
      ram: "2GB", storage: "32GB",
      cam: "12MP · 4K 30fps · 2K 60fps", camPhoto: true,
      audio: "돌비 오디오 스피커 · 마이크 4개 + 골전도 마이크",
      battery: "263mAh", runtime: null, weight: null, ip: "IPX4",
      link: "휴대폰 연동 · Wi-Fi 7 · BT 5.3", input: "템플 터치 · 음성", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "prompter", "ai", "camera"],
      good: "카메라·AI·단색 HUD를 고루 갖춘 모델이에요. 1세대보다 배터리가 25% 커졌고, 칩도 AR1+로 올라갔어요.",
      trade: "초록 단색이라 사진이나 지도는 선과 글자로만 보여요. 무게는 아직 공개되지 않았어요.",
      src: [
        { t: "Notebookcheck — Rokid Glasses 2 출시", u: "https://notebookcheck.net/Rokid-Glasses-2-launch-with-upgraded-design-bigger-battery-and-Dolby-Audio-support.1435436.0.html" },
        { t: "The Gadgeteer — Rokid Glasses 2·Color", u: "https://the-gadgeteer.com/?p=535914" },
        { t: "爱范儿 — Rokid Glasses 2 首发体验", u: "https://www.ifanr.com/1686154" }
      ]
    },
    {
      id: "rokid-glasses", brand: "Rokid", name: "Rokid Glasses (1세대)", short: "Rokid 1", cat: "hud",
      year: "2025", region: "글로벌", price: { usd: 599, text: "$599" },
      disp: { type: "MicroLED", color: "green", optics: "회절 도파관", ocular: "bi", res: [480, 398], fov: 23, nits: 1500, hz: null, pos: [0, 0], note: "일부 판매처는 30°로 표기" },
      chips: [{ k: "ar1", r: "메인" }, { k: "rt600", r: "음성·저전력 보조" }],
      ram: "2GB", storage: "32GB",
      cam: "12MP Sony IMX681 · f/2.25", camPhoto: true,
      audio: "지향성 스피커 · 마이크 4개",
      battery: "210mAh", runtime: null, weight: 49, ip: "IPX4",
      link: "휴대폰 연동 · Wi-Fi 6 · BT 5.3", input: "템플 터치 · 음성", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "prompter", "ai", "camera"],
      good: "49g 안에 카메라와 양쪽 눈 HUD를 넣었어요. 1,500nit라 낮에도 글자가 잘 보이는 편이에요.",
      trade: "해상도와 시야각이 작아 한 번에 보이는 글자 수가 적어요.",
      src: [
        { t: "Notebookcheck — Rokid Glasses 스펙", u: "https://www.notebookcheck.net/Rokid-Glasses-are-lightweight-AR-smart-glasses-with-Micro-LED-displays-and-a-499-price-tag.1098756.0.html" },
        { t: "B&H — Rokid RV101", u: "https://www.bhphotovideo.com/c/product/1993961-REG/rokid_rv101_ai_glasses_with_display.html" },
        { t: "Tom's Guide — Rokid Glasses 리뷰", u: "https://www.tomsguide.com/computing/smart-glasses/rokid-glasses-review" }
      ]
    },
    {
      id: "rokid-color", brand: "Rokid", name: "Rokid Color", short: "Rokid Color", cat: "color",
      year: "2026.10 발표", region: "중국", price: { usd: null, text: "미공개" },
      disp: { type: "MicroLED (풀컬러)", color: "full", optics: "도파관", ocular: "bi", res: [500, 380], fov: 25, nits: 1000, hz: null, pos: [0, 0], note: "해상도·시야각·밝기는 출시 보도 기준" },
      chips: [{ k: "ar1p", r: "메인" }, { k: "bes", r: "저전력 보조" }],
      ram: null, storage: "64GB 옵션",
      cam: "12MP", camPhoto: true,
      audio: "스피커 · 마이크",
      battery: "263mAh", runtime: null, weight: 55, ip: null,
      link: "휴대폰 연동", input: "템플 터치 · 음성 · 시선 추적 · 스마트워치", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "ai", "camera"],
      good: "로키드의 첫 풀컬러 모델이에요. 사진 미리보기나 지도처럼 색이 필요한 화면도 보여 줘요.",
      trade: "밝기가 1,000nit로 단색 모델(1,500nit)보다 낮아서, 한낮 야외에선 덜 또렷할 수 있어요.",
      src: [
        { t: "The Gadgeteer — Rokid Color", u: "https://the-gadgeteer.com/?p=535914" },
        { t: "Android Headlines — Rokid Glasses 2·Color", u: "https://www.androidheadlines.com/2026/10/rokid-glasses-2-rokid-color-smart-glasses.html" }
      ]
    },
    {
      id: "even-g2", brand: "Even Realities", name: "Even G2", short: "Even G2", cat: "hud",
      year: "2025.11", region: "글로벌", price: { usd: 599, text: "$599" },
      disp: { type: "MicroLED", color: "green", optics: "회절 도파관 (HAO 2.0)", ocular: "bi", res: [640, 350], fov: 27.5, nits: 1200, hz: 60, pos: [0, 2], transmit: 0.98 },
      chips: [],
      ram: null, storage: null,
      cam: null, camPhoto: false,
      audio: "스피커 없음 · 마이크 4개",
      battery: "192mAh (케이스 2,000mAh)", runtime: "약 2일 · 케이스로 7회 충전", weight: 36, ip: "IP65",
      link: "휴대폰 연동 · BLE 5.4", input: "템플 터치 · R1 링(별매)", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "prompter", "ai"],
      good: "36g에 투과율 98%라 이 목록에서 가장 보통 안경 같아요. 배터리도 이틀 가요.",
      trade: "카메라와 스피커가 없어요. 보고 묻기나 촬영은 못 하고, 소리는 휴대폰으로 들어야 해요.",
      src: [
        { t: "Even Realities 고객지원 — G2 스펙", u: "https://support.evenrealities.com/hc/en-us/articles/13499229138959-Specs" },
        { t: "Even Realities — Even G2 (36g)", u: "https://www.evenrealities.com/en-EE/smart-glasses" },
        { t: "heise — Even G2와 R1 링", u: "https://heise.de/-11076939" }
      ]
    },
    {
      id: "meta-rayban-display", brand: "Meta", name: "Meta Ray-Ban Display", short: "Meta Display", cat: "color",
      year: "2025.09", region: "미국 등", price: { usd: 799, text: "$799" },
      disp: { type: "LCoS (OmniVision)", color: "full", optics: "반사 도파관 (Lumus)", ocular: "mono", res: [600, 600], fov: 20, nits: 5000, nitsMin: 30, hz: 90, pos: [4, -3], note: "오른쪽 눈 전용, 시야 중앙에서 약간 오른쪽 아래" },
      chips: [{ k: "ar1", r: "메인" }],
      ram: "2GB", storage: "32GB",
      cam: "12MP · 3배 줌 · 1440×1920 30fps", camPhoto: true,
      audio: "오픈형 스피커 · 마이크 6개",
      battery: null, runtime: "최대 6시간 · 케이스 포함 최대 24시간", weight: 69, ip: "IPX4",
      link: "휴대폰 연동 · Wi-Fi 6 · BT 5.3", input: "Meta Neural Band (손목 근전도) · 음성 · 터치", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "ai", "camera"],
      good: "최대 5,000nit 풀컬러 화면이 약 42 PPD로 선명해요. 손목 밴드를 차고 손가락만 까딱해 조작해요.",
      trade: "한쪽 눈에만 보이고 시야각이 20°로 작아요. 69g이라 하루 종일 쓰기엔 무거운 편이에요.",
      src: [
        { t: "Ray-Ban — Meta Ray-Ban Display 스펙", u: "https://www.ray-ban.com/uk/l/discover-meta-ray-ban-display" },
        { t: "UploadVR — 발표 기사 (42 PPD)", u: "https://uploadvr.com/meta-ray-ban-display-glasses-officially-announced" },
        { t: "TechInsights — 분해 분석", u: "https://www.techinsights.com/blog/meta-ray-ban-display-teardown-reveals-more-meets-eye" }
      ]
    },
    {
      id: "rayneo-x3-pro", brand: "RayNeo", name: "RayNeo X3 Pro", short: "X3 Pro", cat: "color",
      year: "2025.12", region: "글로벌", price: { usd: 1299, text: "$1,299" },
      disp: { type: "MicroLED (풀컬러)", color: "full", optics: "회절 도파관", ocular: "bi", res: [640, 480], fov: 30, nits: 3500, nitsPeak: 6000, hz: null, pos: [0, 0], note: "평균 3,500nit · 최대 6,000nit" },
      chips: [{ k: "ar1", r: "메인" }],
      ram: "4GB", storage: "32GB",
      cam: "12MP Sony IMX681 + 공간 인식 카메라", camPhoto: true,
      audio: "스피커 4개 · 마이크 3개",
      battery: "245mAh", runtime: "약 5시간 (제조사)", weight: 76, ip: null,
      link: "단독 사용 · Wi-Fi 6 · BT 5.3", input: "템플 터치 · 음성 · Apple Watch", dof: "6DoF",
      standalone: true, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "prompter", "ai", "camera"],
      good: "양쪽 눈 풀컬러 MicroLED에 평균 3,500nit예요. 공간 카메라로 6DoF까지 되는, 도파관 안경 중 가장 다재다능한 모델이에요.",
      trade: "76g으로 무거운 편이고, 리뷰마다 배터리가 짧다는 평이 많아요. 가격도 높은 편이에요.",
      src: [
        { t: "RayNeo — 제품 비교 (공식)", u: "https://www.rayneo.com/en-ca/blogs/news/rayneo-smart-glasses-comparison" },
        { t: "Notebookcheck — X3 Pro 리뷰", u: "https://www.notebookcheck.net/Rayneo-X3-Pro-review-Promising-AR-smart-glasses-with-one-big-limitation.1190970.0.html" },
        { t: "Tom's Hardware — X3 Pro 리뷰", u: "https://www.tomshardware.com/peripherals/wearable-tech/rayneo-x3-pro-ar-glasses-review" }
      ]
    },
    {
      id: "rayneo-io", brand: "RayNeo", name: "RayNeo iO", short: "RayNeo iO", cat: "hud",
      year: "2026.09", region: "글로벌", price: { usd: 499, text: "$499" },
      disp: { type: "MicroLED", color: "green", optics: "회절 도파관", ocular: "bi", res: null, aspect: [640, 400], fov: 23.5, nits: 1300, hz: null, pos: [0, 0], transmit: 0.97, note: "해상도 비공개 — 화면 비율은 가정" },
      chips: [],
      ram: null, storage: null,
      cam: null, camPhoto: false,
      audio: "스피커 없음 · 마이크 4개 + 골전도 센서",
      battery: "240mAh", runtime: "약 2일 (일반 사용)", weight: 33, ip: null,
      link: "휴대폰 연동 · BT 5.4", input: "템플 터치 · 음성", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "prompter", "ai"],
      good: "33g으로 이 목록에서 가장 가벼워요. 번역·회의 요약·대본처럼 듣고 글로 보여 주는 일에 집중했어요.",
      trade: "카메라도 스피커도 없어요. 해상도가 공개되지 않아 선명도는 비교할 수 없어요.",
      src: [
        { t: "RayNeo — 제품 비교 (공식)", u: "https://www.rayneo.com/en-ca/blogs/news/rayneo-smart-glasses-comparison" },
        { t: "TweakTown — iO·GT 발표", u: "https://www.tweaktown.com/news/113184/rayneo-announces-new-io-smart-glasses-and-gt-series-with-cinema-grade-display/index.html" },
        { t: "Engadget — iO·GT 시리즈", u: "https://engadget.com/2241335/rayneo-ar-smart-glasses-io-gt-series" }
      ]
    },
    {
      id: "inmo-air3", brand: "INMO", name: "INMO Air3", short: "INMO Air3", cat: "color",
      year: "2025.09 발표", region: "글로벌 (킥스타터)", price: { usd: 799, text: "$799 (예약가)" },
      disp: { type: "Micro-OLED (Sony)", color: "full", optics: "어레이 도파관 (반사형)", ocular: "bi", res: [1920, 1080], fov: 36, nits: 600, hz: 120, pos: [0, 0] },
      chips: [{ k: "sd8", r: "메인 (Android 14)" }],
      ram: "8GB", storage: "128GB",
      cam: "16MP · 120° 초광각", camPhoto: true,
      audio: "스피커 2개 · 마이크 4개",
      battery: "660mAh", runtime: "고부하 약 2시간 (제조사)", weight: null, ip: null,
      link: "단독 사용 (Android 14 · 플레이 스토어)", input: "템플 터치 · 스마트 링", dof: null,
      standalone: true, tethered: false, dev: true,
      scen: ["notify", "nav", "caption", "ai", "camera", "movie", "desktop"],
      good: "도파관 안경인데도 1080p 풀컬러라 글자가 아주 선명해요. 안드로이드 앱을 안경에서 바로 돌릴 수 있어요.",
      trade: "600nit라 야외에선 흐려지고, 무거운 작업을 하면 배터리가 약 2시간이에요. 무게는 공식 표기가 없어요.",
      src: [
        { t: "INMO — Air3 공식 스펙", u: "https://www.inmoxr.com/pages/inmo-air3-specs" },
        { t: "heise — INMO Air3", u: "https://heise.de/-11079986" },
        { t: "Android Faithful — Air3 리뷰", u: "https://www.androidfaithful.com/inmo-air3-review-android-apps-on-your-face-but-the-battery-cant-keep-up/" }
      ]
    },
    {
      id: "halo", brand: "Brilliant Labs", name: "Brilliant Labs Halo", short: "Halo", cat: "color",
      year: "2025", region: "글로벌", price: { usd: 299, text: "$299 (출시가)" },
      disp: { type: "Micro-OLED (0.2인치)", color: "full", optics: "비공개 (시력 조절 +2~−6D)", ocular: "mono", res: null, aspect: [4, 3], fov: null, fovGuess: 14, nits: null, hz: null, pos: [0, 5], note: "해상도·시야각 비공개 — 크기는 임의" },
      chips: [{ k: "alif", r: "메인 (초저전력 AI)" }],
      ram: null, storage: null,
      cam: "AI용 광학 센서 640×480 (일반 촬영용 아님)", camPhoto: false,
      audio: "골전도 스피커 2개 · 마이크 2개",
      battery: null, runtime: "최대 14시간", weight: 40, ip: null,
      link: "휴대폰 연동 · BT 5.3", input: "음성 · 터치", dof: null,
      standalone: false, tethered: false, dev: true,
      scen: ["notify", "caption", "ai"],
      good: "설계 파일과 코드를 모두 깃허브에 공개한 오픈소스 안경이에요. 40g에 최대 14시간 가요.",
      trade: "화면 해상도와 시야각을 공개하지 않았어요. 칩이 아주 작아 무거운 작업은 휴대폰·클라우드가 맡아요.",
      src: [
        { t: "Brilliant Labs — Halo", u: "https://www.brilliant.xyz/products/halo" },
        { t: "Road to VR — Halo 스펙", u: "https://roadtovr.com/brilliant-labs-halo-smart-glasses-price-release-date/" },
        { t: "Notebookcheck — Halo", u: "https://www.notebookcheck.net/Brilliant-Labs-unveils-new-Halo-AI-smart-glasses-with-built-in-display-lightweight-design-and-14-hours-of-runtime.1073945.0.html" }
      ]
    },
    {
      id: "snap-specs", brand: "Snap", name: "Snap Specs (2026)", short: "Snap Specs", cat: "spatial",
      year: "2026 가을", region: "미국·영국·프랑스", price: { usd: 2195, text: "$2,195" },
      disp: { type: "LCoS", color: "full", optics: "스테레오 도파관 · 자동 변색 렌즈", ocular: "bi", res: null, aspect: [4, 3], fov: 51, nits: null, hz: null, pos: [0, 0], note: "해상도 비공개 — 화면 비율은 가정" },
      chips: [{ k: "sdx2", r: "스냅드래곤 2개 (모델명 비공개)" }],
      ram: null, storage: null,
      cam: "있음 (사양 비공개)", camPhoto: true,
      audio: "스피커 · 마이크",
      battery: null, runtime: "4시간 · 케이스 포함 20시간 추가", weight: 132, ip: null,
      link: "완전 단독 (선·퍽 없음)", input: "손 추적 · 음성", dof: "6DoF",
      standalone: true, tethered: false, dev: true,
      scen: ["spatial", "nav", "ai", "movie"],
      good: "선도 퍽도 없이 혼자 도는 51° 풀컬러 AR 안경이에요. 앱 창을 공간에 붙여 둘 수 있어요.",
      trade: "132g으로 보통 안경보다 훨씬 무겁고 가격도 $2,195예요. 해상도는 공개되지 않았어요.",
      src: [
        { t: "Road to VR — Specs 가격·출시", u: "https://roadtovr.com/snap-specs-2026-ar-glasses-release-date-price" },
        { t: "MacRumors — Specs (LCoS)", u: "https://www.macrumors.com/2026/06/16/snap-specs-ar-glasses/" },
        { t: "UploadVR — Specs 무게·시야각", u: "https://uploadvr.com/snap-specs-design-revealed-preorders-open-price/" }
      ]
    },
    {
      id: "xreal-aura", brand: "XREAL", name: "XREAL Aura", short: "Aura", cat: "spatial",
      year: "2026.11", region: "글로벌", price: { usd: 1279, text: "$1,279 (출시 할인 $1,099)" },
      disp: { type: "Micro-OLED (Sony)", color: "full", optics: "X 프리즘", ocular: "bi", res: [1920, 1200], fov: 70, nits: null, hz: 120, pos: [0, 0], world: 0.35 },
      chips: [{ k: "x1s", r: "안경 속 공간 처리" }, { k: "elite", r: "퍽 속 메인 (Android XR)" }],
      ram: "12GB / 16GB (퍽)", storage: "256GB / 512GB (퍽)",
      cam: "공간 인식 카메라 (손 추적)", camPhoto: false,
      audio: "Bose 튜닝 스피커",
      battery: "퍽에 내장", runtime: null, weight: 95, ip: null,
      link: "유선 · 전용 퍽 (Android XR)", input: "손 추적 · 음성 · 키보드 · 게임패드", dof: "6DoF",
      standalone: false, tethered: true, dev: true,
      scen: ["spatial", "movie", "desktop", "ai"],
      good: "70°로 이 목록에서 화면이 가장 넓어요. 구글 플레이 앱과 제미나이를 퍽에서 돌리는 Android XR 안경이에요.",
      trade: "퍽을 선으로 연결해야 하고, 프리즘 방식이라 바깥이 어둡게 보여요. 밝기는 공개되지 않았어요.",
      src: [
        { t: "XREAL — Aura 공식 스토어", u: "https://us.shop.xreal.com/products/xreal-aura" },
        { t: "9to5Google — Aura 출시·스펙", u: "https://9to5google.com/2026/10/27/xreal-aura-is-coming-in-november-with-a-special-200-off-launch-discount/" },
        { t: "GSMArena — Aura 발표", u: "https://m.gsmarena.com/xreal_aura_glasses_unveiled_with_android_xr_and_the_new_snapdragon_reality_elite-news-73315.php" }
      ]
    },
    {
      id: "xreal-one-pro", brand: "XREAL", name: "XREAL One Pro", short: "One Pro", cat: "media",
      year: "2024.12", region: "글로벌", price: { usd: 599, text: "$599" },
      disp: { type: "Micro-OLED (Sony 0.55인치)", color: "full", optics: "X 프리즘 (평면 프리즘)", ocular: "bi", res: [1920, 1080], fov: 57, nits: 700, hz: 120, pos: [0, 0], world: 0.35, note: "눈에 들어오는 밝기 700nit (패널 최대 5,000nit)" },
      chips: [{ k: "x1", r: "공간 디스플레이 칩" }],
      ram: null, storage: null,
      cam: null, camPhoto: false,
      audio: "Bose 튜닝 스피커",
      battery: "없음 (기기 전원 사용)", runtime: null, weight: 87, ip: null,
      link: "유선 USB-C", input: "기기 조작 · 안경 버튼", dof: "3DoF",
      standalone: false, tethered: true, dev: false,
      scen: ["movie", "desktop"],
      good: "57° 1080p 화면이 고개를 돌려도 제자리에 떠 있어요(3DoF). 노트북이나 스팀덱에 꽂아 큰 화면으로 쓰기 좋아요.",
      trade: "선을 꽂아야 하고, 밝기가 700nit라 비슷한 모델보다 어두운 편이에요.",
      src: [
        { t: "XREAL — One 시리즈 스펙", u: "https://tutorials.xreal.com/docs/glasses/one-series/spec" },
        { t: "Tom's Hardware — One Pro 리뷰", u: "https://www.tomshardware.com/peripherals/wearable-tech/xreal-one-pro-review" },
        { t: "Notebookcheck — 패널 최대 5,000nit", u: "https://www.notebookcheck.net/Xreal-One-Pro-AR-glasses-launch-with-virtual-171-inch-display-Bose-audio-and-optional-12-MP-camera.928200.0.html" }
      ]
    },
    {
      id: "viture-beast", brand: "VITURE", name: "VITURE Beast", short: "Beast", cat: "media",
      year: "2026.04", region: "글로벌", price: { usd: 549, text: "$549" },
      disp: { type: "Micro-OLED (Sony)", color: "full", optics: "버드배스", ocular: "bi", res: [1920, 1200], fov: 58, nits: 1250, hz: 120, pos: [0, 0], world: 0.35 },
      chips: [],
      ram: null, storage: null,
      cam: "RGB 카메라", camPhoto: false,
      audio: "Harman 튜닝 스피커",
      battery: "없음 (기기 전원 사용)", runtime: null, weight: 88, ip: null,
      link: "유선 USB-C", input: "기기 조작 · 안경 버튼", dof: "3DoF",
      standalone: false, tethered: true, dev: false,
      scen: ["movie", "desktop"],
      good: "58°, 1200p, 1,250nit로 영상 안경 중 밝고 넓은 편이에요. 바깥은 9단계로 어둡게 할 수 있어요.",
      trade: "버드배스 방식이라 렌즈가 두껍고, 화면 가장자리에 색 번짐이 조금 있다는 리뷰가 있어요.",
      src: [
        { t: "VITURE — Beast 공식", u: "https://www.viture.com/product/viture-beast-xr-glasses" },
        { t: "Road to VR — Beast 출시·비교표", u: "https://roadtovr.com/vitures-widest-field-of-view-ar-glasses-are-now-available-at-amazon-best-buy/" },
        { t: "Tom's Guide — Beast 리뷰", u: "https://www.tomsguide.com/computing/smart-glasses/viture-beast-review" }
      ]
    },
    {
      id: "rayneo-gt-max", brand: "RayNeo", name: "RayNeo GT Max", short: "GT Max", cat: "media",
      year: "2026.09", region: "글로벌", price: { usd: 429, text: "$429" },
      disp: { type: "Micro-OLED (SeeYa 0.6인치)", color: "full", optics: "버드배스 계열", ocular: "bi", res: [1920, 1080], fov: 59, nits: 1200, hz: 120, pos: [0, 0], world: 0.35, note: "따라오기 모드 체감 1,200nit · 고정 모드 336nit" },
      chips: [],
      ram: null, storage: null,
      cam: null, camPhoto: false,
      audio: "B&O 튜닝 오픈형 스피커",
      battery: "없음 (기기 전원 사용)", runtime: null, weight: 78, ip: null,
      link: "유선 USB-C (DP Alt)", input: "기기 조작 · 안경 버튼", dof: "3DoF",
      standalone: false, tethered: true, dev: false,
      scen: ["movie", "desktop"],
      good: "59°로 영상 안경 중 가장 넓고 가격은 낮은 편. 전용 스트리밍 기기(Pocket TV Pro)와 함께 쓰면 돌비 비전 영상도 재생해요.",
      trade: "넓게 펼친 만큼 PPD가 약 38로 낮아져, 글자는 One Pro나 Beast보다 덜 선명해요.",
      src: [
        { t: "RayNeo — 제품 비교 (공식)", u: "https://www.rayneo.com/en-ca/blogs/news/rayneo-smart-glasses-comparison" },
        { t: "Engadget — iO·GT 시리즈", u: "https://engadget.com/2241335/rayneo-ar-smart-glasses-io-gt-series" }
      ]
    },
    {
      id: "rayban-meta-gen3", brand: "Meta", name: "Ray-Ban Meta (Gen 3)", short: "RB Meta 3", cat: "camera",
      year: "2026.09", region: "미국 등", price: { usd: 449, text: "$449" },
      disp: null,
      chips: [],
      ram: null, storage: "32GB",
      cam: "12MP · 3K 영상 · 촬영 표시 LED", camPhoto: true,
      audio: "오픈형 스피커 · 마이크 6개",
      battery: null, runtime: "최대 9시간 · 케이스로 50시간 추가", weight: 51.5, ip: "IPX4",
      link: "휴대폰 연동 · Wi-Fi 6 · BT 5.3", input: "터치 · 음성 · 액션 버튼", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "ai", "camera"],
      good: "화면 없이 카메라·소리·AI에 집중한 레이밴 메타의 3세대예요. 배터리는 9시간, 마이크는 6개로 늘었어요.",
      trade: "화면이 없어서 길 안내·번역은 모두 귀로 들어야 해요. 무게는 웨이페어러 기준 약 51.5g이에요.",
      src: [
        { t: "Meta — Ray-Ban Meta Audio·Gen 3", u: "https://www.meta.com/blog/ray-ban-meta-audio-and-deepest-ai-glasses-lineup/" },
        { t: "Ray-Ban — AI 안경 스펙", u: "https://www.ray-ban.com/switzerland/en/discover-ray-ban-meta-ai-glasses/clp" },
        { t: "Digital Trends — Gen 3 vs Gen 2", u: "https://www.digitaltrends.com/cool-tech/ray-ban-meta-gen-3-vs-gen-2-its-better-but-i-wouldnt-rush-to-upgrade/" }
      ]
    },
    {
      id: "samsung-eyewear", brand: "Samsung", name: "Samsung Intelligent Eyewear", short: "삼성 아이웨어", cat: "camera",
      year: "2026.12.10", region: "미국·한국", price: { usd: 395, text: "$395~$489" },
      disp: null,
      chips: [{ k: "ar1", r: "메인 (Android XR)" }],
      ram: "2GB", storage: "64GB",
      cam: "12MP · 3K 30fps", camPhoto: true,
      audio: "스테레오 스피커 · 마이크",
      battery: null, runtime: "최대 9시간 · 케이스 포함 72시간", weight: 41, ip: null,
      link: "휴대폰 연동 (안드로이드·아이폰) · Wi-Fi 7 · BT 5.4", input: "터치 · 음성 · 갤럭시 워치", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "ai", "camera"],
      good: "젠틀몬스터·와비파커 테에 제미나이를 넣은 첫 Android XR 안경이에요. 41g에 9시간 가요. 한국에서도 젠틀몬스터 모델이 나와요.",
      trade: "화면이 없어요. 일부 기능은 최신 갤럭시 폰·워치가 있어야 한다고 알려졌어요.",
      src: [
        { t: "Samsung Newsroom — 출시·가격", u: "https://news.samsung.com/global/samsung-announces-december-release-for-intelligent-eyewear-bringing-a-smarter-way-to-see-the-world" },
        { t: "Samsung — Intelligent Eyewear 스펙", u: "https://www.samsung.com/us/intelligent-eyewear/specs/" },
        { t: "SamMobile — 가격", u: "https://www.sammobile.com/news/samsung-intelligent-eyewear-official-price-and-availability-details/" }
      ]
    },
    {
      id: "rayban-meta-audio", brand: "Meta", name: "Ray-Ban Meta Audio", short: "RB Audio", cat: "audio",
      year: "2026.10", region: "미국 등", price: { usd: 349, text: "$349" },
      disp: null,
      chips: [],
      ram: null, storage: null,
      cam: null, camPhoto: false,
      audio: "오픈형 스피커 · 마이크",
      battery: null, runtime: "최대 12시간 · 케이스로 48시간 추가", weight: 43, ip: null,
      link: "휴대폰 연동", input: "터치 · 음성", dof: null,
      standalone: false, tethered: false, dev: false,
      scen: ["notify", "nav", "caption", "ai"],
      good: "카메라를 빼서 43g, 12시간이 됐어요. 촬영 걱정 없이 음악·통화·AI 비서만 쓰고 싶을 때 맞아요.",
      trade: "보고 묻기도, 사진도, 화면도 없어요.",
      src: [
        { t: "Meta — Ray-Ban Meta Audio 발표", u: "https://www.meta.com/blog/ray-ban-meta-audio-and-deepest-ai-glasses-lineup/" },
        { t: "Cult of Mac — 43g·12시간", u: "https://www.cultofmac.com/?p=939820" }
      ]
    }
  ],

  chips: {
    ar1: {
      n: "Snapdragon AR1 Gen 1", who: "퀄컴 · 2023",
      role: "스마트 안경 전용 칩. 카메라 사진·영상 처리, 와이파이·블루투스, 호출어·소음 제거 같은 가벼운 AI를 안경 안에서 해요.",
      plus: "작고 열이 적어 안경 다리에 들어가요. 양안 디스플레이도 구동해요.",
      minus: "긴 AI 답변이나 큰 모델은 휴대폰·클라우드로 넘겨야 해요."
    },
    ar1p: {
      n: "Snapdragon AR1+ Gen 1", who: "퀄컴 · 2025",
      role: "AR1의 후속. 크기가 26% 작아지고 전력 관리와 사진 품질이 좋아졌어요. 3세대 NPU로 10억 파라미터급 소형 언어 모델을 안경에서 직접 돌릴 수 있어요.",
      plus: "휴대폰 없이도 간단한 비서·번역이 가능해지고, 다리를 더 얇게 만들 수 있어요.",
      minus: "그래도 휴대폰 칩보다 훨씬 약해요. 실제로 무엇을 안경에서 돌릴지는 제조사 소프트웨어에 달렸어요."
    },
    bes: {
      n: "BES2800 계열 (보조 칩)", who: "Bestechnic",
      role: "블루투스 오디오·통화·호출어 대기처럼 늘 켜져 있어야 하는 가벼운 일을 맡아요.",
      plus: "큰 칩을 재워 둘 수 있어서 배터리가 오래 가요. 메인 칩과 나눠 쓰는 '듀얼 칩'이 요즘 표준이에요.",
      minus: "혼자서는 카메라 처리나 화면 앱을 돌리지 못해요."
    },
    rt600: {
      n: "NXP i.MX RT600 (보조 칩)", who: "NXP",
      role: "음성 인식과 저전력 작업을 맡는 마이크로컨트롤러예요.",
      plus: "BES2800처럼 메인 칩의 부담과 전력을 줄여 줘요.",
      minus: "무거운 연산은 하지 않아요."
    },
    x1: {
      n: "XREAL X1", who: "XREAL 자체 칩",
      role: "계산용이 아니라 '공간 디스플레이' 칩. 머리를 돌려도 화면이 제자리에 있게(3DoF) 하고, 움직임이 화면에 반영되는 지연을 3ms로 줄여요.",
      plus: "앱 설치 없이 어떤 USB-C 기기에 꽂아도 화면 고정이 돼요.",
      minus: "앱을 돌리는 칩은 아니라서 휴대폰·노트북이 꼭 필요해요."
    },
    x1s: {
      n: "XREAL X1S", who: "XREAL 자체 칩",
      role: "X1의 개량판. Aura 안경 안에서 센서와 공간 처리를 맡고, 앱은 퍽의 스냅드래곤이 돌려요.",
      plus: "무거운 칩을 퍽으로 빼서 안경을 95g으로 유지해요.",
      minus: "퍽과 선이 함께 다녀야 해요."
    },
    elite: {
      n: "Snapdragon Reality Elite", who: "퀄컴 · 2026",
      role: "헤드셋급 칩(XR2+ Gen 2의 후속). 눈마다 최대 4.4K 90fps, NPU 48 TOPS예요.",
      plus: "GPU 최대 60%, NPU 최대 160% 향상(전작 대비). 안드로이드 앱과 3D를 넉넉히 돌려요.",
      minus: "열과 전력 때문에 안경 테에는 못 넣고 주머니 퍽에 들어가요."
    },
    sd8: {
      n: "Snapdragon 8코어 (XR 계열)", who: "퀄컴",
      role: "휴대폰급 칩으로 안드로이드 14를 안경에서 통째로 돌려요.",
      plus: "플레이 스토어 앱, 화면 3개 띄우기처럼 휴대폰 같은 일을 해요.",
      minus: "배터리와 발열 부담이 커요. INMO는 고부하 약 2시간을 밝혔어요."
    },
    alif: {
      n: "Alif B1", who: "Alif Semiconductor",
      role: "Cortex-M55와 NPU를 담은 초저전력 AI 마이크로컨트롤러예요.",
      plus: "아주 적은 전력으로 센서와 간단한 AI를 돌려 14시간을 버텨요.",
      minus: "앱이나 큰 AI는 못 돌려서 휴대폰·클라우드와 함께 써요."
    },
    sdx2: {
      n: "Snapdragon 2개 (모델명 비공개)", who: "퀄컴",
      role: "Snap Specs는 칩 두 개로 일을 나눠 선 없는 단독 AR을 구현해요.",
      plus: "퍽이나 휴대폰 없이 손 추적·공간 앱까지 안경 혼자 해요.",
      minus: "그만큼 무게(132g)와 배터리(4시간)에 부담이 와요."
    }
  },

  general: [
    { t: "Qualcomm — Snapdragon AR1+ Gen 1", u: "https://www.qualcomm.com/products/mobile/snapdragon/xr-vr-ar/snapdragon-ar1-plus-gen-1-platform" },
    { t: "Engadget — AR1+ Gen 1, 10억 파라미터 SLM", u: "https://www.engadget.com/wearables/qualcomm-says-its-new-ar1-gen-1-chip-can-handle-ai-directly-on-smart-glasses-163002410.html" },
    { t: "9to5Google — Snapdragon Reality Elite", u: "https://9to5google.com/2026/06/16/snapdragon-reality-elite/" },
    { t: "Engadget — Lumus 70° 도파관 (CES 2026)", u: "https://www.engadget.com/wearables/lumus-brought-a-massively-wider-fov-to-smartglasses-at-ces-2026-233245949.html" },
    { t: "TechCrunch — Even G2 (G1 20Hz → G2 60Hz)", u: "https://techcrunch.com/2026/07/11/smart-glasses-without-a-camera-even-realities-bets-productivity-beats-recording-everyone/" },
    { t: "UploadVR — 디스플레이 안경의 원리", u: "https://www.uploadvr.com/viture-luma-viture-the-beast-display-glasses-announce-preorders/" }
  ]
};
