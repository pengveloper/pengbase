/* 큐노트 랜딩 — 스포트라이트, 타임코드 레일, 네 겹, 키네틱 제목.
   공용 모션·헤더는 ../assets/shared/legacy.js 가, 체험 데모는 ../cuenote.js 가 맡습니다. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* 스크롤 작업을 한 프레임에 모은다 */
  var jobs = [], ticking = false;
  function onFrame() { ticking = false; for (var i = 0; i < jobs.length; i++) jobs[i](); }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }
  function onScroll(fn) { jobs.push(fn); fn(); }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  /* ── 히어로: 노이즈 속의 한 줄 ─────────────────────────── */
  (function stage() {
    var host = document.querySelector(".stage");
    var wall = document.querySelector('[data-stage="wall"]');
    var beam = document.querySelector('[data-stage="beam"]');
    var hint = document.querySelector('[data-stage="hint"]');
    if (!host || !wall || !beam || !wall.getContext) return;

    /* 예시 강의 자막 — 체험 구간과 같은 가상 강의입니다 */
    var LINES = [
      "자, 같은 원두에 같은 물을 썼는데 어제와 맛이 다르다면, 먼저 볼 것은 분쇄도입니다.",
      "굵게 갈면 물이 가루 사이를 빨리 지나갑니다. 덜 뽑혀서 신맛이 앞에 남습니다.",
      "반대로 곱게 갈면 물이 오래 붙잡혀 있습니다. 많이 뽑혀서 쓴맛과 떫은맛이 올라옵니다.",
      "그래서 분쇄도는 맛의 방향을 정하는 손잡이라고 생각하시면 됩니다.",
      "두 번째는 물 온도입니다. 보통 88도에서 94도 사이를 씁니다.",
      "온도가 높으면 같은 시간에 더 많이 뽑힙니다. 쓴맛이 먼저 올라옵니다.",
      "낮으면 덜 뽑혀서 밍밍해집니다. 단맛이 덜 느껴진다는 말도 여기서 나옵니다.",
      "끓인 물을 바로 붓지 말고 30초쯤 두시면 대개 그 범위로 떨어집니다.",
      "세 번째는 시간, 정확히는 물과 가루가 붙어 있는 시간입니다.",
      "분쇄도와 온도가 같아도 시간이 길어지면 결과는 더 쓴 쪽으로 갑니다.",
      "핸드드립이라면 붓는 속도가, 프렌치프레스라면 기다리는 시간이 이 변수입니다.",
      "시간은 가장 재기 쉬운 변수입니다. 그래서 가장 먼저 적어 두시는 편이 좋습니다.",
      "마지막으로, 세 가지를 한 번에 바꾸지 마세요.",
      "한 번에 하나만 바꾸고 나머지는 그대로 두어야, 맛이 변한 이유를 알 수 있습니다.",
      "저는 분쇄도를 먼저 맞추고, 그다음 온도, 마지막에 시간을 봅니다.",
      "적어 두지 않으면 지난주에 무엇을 바꿨는지 기억나지 않습니다. 꼭 적어 두세요."
    ];

    var wctx = wall.getContext("2d");
    var bctx = beam.getContext("2d");
    var bright = document.createElement("canvas");
    var brctx = bright.getContext("2d");
    if (!wctx || !bctx || !brctx) return;

    var dpr = 1, W = 0, H = 0, fs = 15, lh = 0;
    var px = -9999, py = -9999, mx = 0, my = 0, has = false;
    var radius = 190, baseR = 190, dim = 1;
    var prev = null, raf = 0, inView = true, idleAt = 0;

    function layout() {
      var r = host.getBoundingClientRect();
      var cw = Math.max(1, Math.round(r.width)), ch = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, cw > 900 ? 1.5 : 2);
      W = Math.round(cw * dpr); H = Math.round(ch * dpr);
      [wall, beam, bright].forEach(function (c) { c.width = W; c.height = H; });
      wall.style.width = beam.style.width = cw + "px";
      wall.style.height = beam.style.height = ch + "px";

      fs = (cw < 640 ? 12.5 : cw < 1100 ? 14 : 15.5) * dpr;
      lh = Math.round(fs * 1.9);
      baseR = (cw < 640 ? 140 : cw < 1100 ? 200 : 260) * dpr;
      radius = baseR;

      /* 밝은 판을 한 번만 그린다 */
      brctx.setTransform(1, 0, 0, 1, 0, 0);
      brctx.clearRect(0, 0, W, H);
      brctx.font = "500 " + fs.toFixed(1) + 'px "Pretendard Variable", system-ui, sans-serif';
      brctx.textBaseline = "top";
      brctx.fillStyle = "#eef1f8";
      /* 한 줄이 화면 폭을 넘도록 자막을 이어 붙여, 끊기지 않는 '글의 벽'을 만든다 */
      var y = 14 * dpr, n = 0, k = 0;
      while (y < H) {
        var row = "";
        while (brctx.measureText(row).width < W + 260 * dpr) {
          row += LINES[k++ % LINES.length] + "   ";
        }
        brctx.globalAlpha = 0.74 + ((n * 7) % 5) * 0.052;
        brctx.fillText(row, -((n * 97) % Math.round(260 * dpr)), y);
        y += lh; n++;
      }
      brctx.globalAlpha = 1;

      /* 어두운 벽 */
      wctx.setTransform(1, 0, 0, 1, 0, 0);
      wctx.clearRect(0, 0, W, H);
      wctx.globalAlpha = 0.09;
      wctx.drawImage(bright, 0, 0);
      wctx.globalAlpha = 1;

      if (!has) { mx = W * 0.52; my = H * 0.45; }
      prev = null;
      paint(true);
    }

    function box(x, y, r) {
      var p = r * 1.3;
      return { x: Math.max(0, x - p), y: Math.max(0, y - p),
               w: Math.min(W, x + p) - Math.max(0, x - p),
               h: Math.min(H, y + p) - Math.max(0, y - p) };
    }

    function paint(full) {
      var cur = box(mx, my, radius);
      var a = full || !prev ? { x: 0, y: 0, w: W, h: H } : {
        x: Math.min(prev.x, cur.x), y: Math.min(prev.y, cur.y),
        w: Math.max(prev.x + prev.w, cur.x + cur.w) - Math.min(prev.x, cur.x),
        h: Math.max(prev.y + prev.h, cur.y + cur.h) - Math.min(prev.y, cur.y)
      };
      if (a.w <= 0 || a.h <= 0) return;

      bctx.save();
      bctx.beginPath();
      bctx.rect(a.x, a.y, a.w, a.h);
      bctx.clip();
      bctx.clearRect(a.x, a.y, a.w, a.h);
      bctx.globalCompositeOperation = "source-over";
      bctx.globalAlpha = dim;
      bctx.drawImage(bright, a.x, a.y, a.w, a.h, a.x, a.y, a.w, a.h);
      bctx.globalAlpha = 1;

      /* 빛의 모양대로만 남긴다 */
      var g = bctx.createRadialGradient(mx, my, radius * 0.08, mx, my, radius);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.55, "rgba(255,255,255,.72)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      bctx.globalCompositeOperation = "destination-in";
      bctx.fillStyle = g;
      bctx.fillRect(cur.x, cur.y, cur.w, cur.h);

      /* 빛 자체의 번짐 */
      var g2 = bctx.createRadialGradient(mx, my, 0, mx, my, radius * 1.25);
      g2.addColorStop(0, "rgba(120,150,255,.14)");
      g2.addColorStop(1, "rgba(120,150,255,0)");
      bctx.globalCompositeOperation = "lighter";
      bctx.fillStyle = g2;
      bctx.fillRect(a.x, a.y, a.w, a.h);
      bctx.globalCompositeOperation = "source-over";
      bctx.restore();
      prev = cur;
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!inView || document.hidden) return;
      var tx = px, ty = py;
      if (!has || now - idleAt > 2200) {           /* 가만히 두면 빛이 떠다닌다 */
        var t = now * 0.00018;
        tx = W * (0.5 + 0.3 * Math.sin(t * 1.7));
        ty = H * (0.48 + 0.3 * Math.sin(t * 2.3 + 1.1));
      }
      var nx = lerp(mx, tx, 0.085), ny = lerp(my, ty, 0.085);
      if (Math.abs(nx - mx) < 0.15 && Math.abs(ny - my) < 0.15) return;
      mx = nx; my = ny;
      paint(false);
    }

    /* 스크롤하면 빛이 좁아지고 벽이 가라앉는다 */
    onScroll(function () {
      var r = host.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height), 0, 1);
      radius = baseR * (1 - p * 0.55);
      dim = 1 - p * 0.7;
      wall.style.opacity = (1 - p * 0.85).toFixed(3);
      if (hint) hint.classList.toggle("is-off", p > 0.04);
    });

    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      px = (e.clientX - r.left) * dpr; py = (e.clientY - r.top) * dpr;
      has = true; idleAt = performance.now();
    }, { passive: true });
    host.addEventListener("pointerleave", function () { idleAt = 0; has = false; });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();
    window.addEventListener("resize", layout, { passive: true });

    if (reduce) { mx = W * 0.5; my = H * 0.42; paint(true); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }).observe(host);
    }
    raf = requestAnimationFrame(loop);
  })();

  /* ── 제목: 커서를 따라 글자 굵기가 움직인다 ────────────── */
  (function kinetic() {
    var host = document.querySelector("[data-kinetic]");
    if (!host) return;
    var n = 0;
    (function walk(parent) {
      [].slice.call(parent.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var frag = document.createDocumentFragment();
          node.textContent.split("").forEach(function (ch) {
            if (ch === " ") { frag.appendChild(document.createTextNode(ch)); return; }
            var i = document.createElement("i");
            i.className = "kin";
            i.textContent = ch;
            i.style.setProperty("--i", n++);
            frag.appendChild(i);
          });
          parent.replaceChild(frag, node);
        } else if (node.nodeType === 1 && node.tagName !== "BR") { walk(node); }
      });
    })(host);

    if (reduce || !fine) return;
    var chars = [].slice.call(host.querySelectorAll(".kin"));
    var boxes = [], cx = 0, cy = 0, raf = 0, last = [];
    function measure() {
      boxes = chars.map(function (el) {
        var r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    }
    function tick() {
      raf = 0;
      for (var i = 0; i < chars.length; i++) {
        var b = boxes[i];
        if (!b) continue;
        var dx = (b.x - cx) / 240, dy = (b.y - cy) / 150;
        var f = Math.exp(-(dx * dx + dy * dy));
        var w = Math.round(320 + 580 * f);
        if (last[i] !== w) { chars[i].style.setProperty("--w", w); last[i] = w; }
      }
    }
    window.addEventListener("pointermove", function (e) {
      cx = e.clientX; cy = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  })();

  /* ── 타임코드 레일 ─────────────────────────────────────── */
  (function rail() {
    var clock = document.querySelector('[data-rail="clock"]');
    var fill = document.querySelector('[data-rail="fill"]');
    var marksEl = document.querySelector('[data-rail="marks"]');
    if (!clock || !fill || !marksEl) return;
    var TOTAL = 850;
    var ids = ["rewind", "uses", "find", "demo", "features", "how", "install", "data", "why", "faq"];
    var marks = [];

    function build() {
      marksEl.textContent = "";
      marks = [];
      var doc = document.documentElement.scrollHeight - window.innerHeight;
      if (doc <= 0) return;
      ids.forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var y = clamp(el.getBoundingClientRect().top + window.scrollY, 0, doc) / doc;
        var li = document.createElement("li");
        li.style.setProperty("--y", (y * 100).toFixed(2) + "%");
        marksEl.appendChild(li);
        marks.push({ el: li, y: y });
      });
    }

    function mmss(sec) {
      var t = Math.round(sec), m = Math.floor(t / 60), x = t % 60;
      return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x;
    }

    onScroll(function () {
      var doc = document.documentElement.scrollHeight - window.innerHeight;
      var p = doc > 0 ? clamp(window.scrollY / doc, 0, 1) : 0;
      clock.textContent = mmss(p * TOTAL);
      fill.style.setProperty("--p", (p * 100).toFixed(2) + "%");
      marks.forEach(function (m) { m.el.classList.toggle("is-on", p >= m.y - 0.005); });
    });

    build();
    window.addEventListener("resize", build, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  })();

  /* ── 네 겹: 스크롤에 따라 한 장씩 걷힌다 ───────────────── */
  (function deck() {
    var track = document.querySelector(".deck__track");
    var cards = [].slice.call(document.querySelectorAll(".deck__card"));
    var cap = document.querySelector('[data-deck="caption"]');
    if (!track || !cards.length) return;
    var texts = cards.map(function (c) {
      return c.querySelector("b").textContent + " — " + c.querySelector("em").textContent;
    });
    if (reduce) { if (cap) cap.textContent = texts[0]; return; }

    var dots = [].slice.call(document.querySelectorAll('[data-deck="dots"] li'));
    var shown = -1;
    onScroll(function () {
      var r = track.getBoundingClientRect();
      var span = Math.max(1, r.height - window.innerHeight);
      var p = clamp(-r.top / span, 0, 1);
      var active = p * (cards.length - 1);
      var idx = clamp(Math.round(active), 0, cards.length - 1);
      cards.forEach(function (c, i) {
        var rel = i - active;
        var ty, sc, op, bl;
        /* 지금 보는 겹은 또렷하게 둔다 — 앞뒤로 0.2 만큼은 흐리지 않는다 */
        if (rel >= 0) {            /* 아직 걷히지 않은 겹 — 뒤로 물러나 흐려진다 */
          var d = Math.max(0, rel - 0.2);
          ty = (rel * -18).toFixed(1) + "px";
          sc = 1 - rel * 0.055;
          op = clamp(1 - d * 0.5, 0, 1);
          bl = Math.min(d * 2, 5);
        } else {                   /* 걷히는 겹 — 위로 빠지며 사라진다 */
          var e = Math.max(0, -rel - 0.2);
          ty = (rel * 72).toFixed(1) + "%";
          sc = 1 + rel * 0.03;
          op = clamp(1 - e * 2.2, 0, 1);
          bl = Math.min(e * 4, 6);
        }
        c.style.setProperty("--ty", ty);
        c.style.setProperty("--sc", sc.toFixed(3));
        c.style.setProperty("--op", op.toFixed(3));
        c.style.setProperty("--bl", bl.toFixed(2));
        c.style.zIndex = String(10 - i);
        c.classList.toggle("is-lit", i === idx);
      });
      if (idx !== shown) {
        if (cap) cap.textContent = texts[idx];
        dots.forEach(function (d, n) { d.classList.toggle("is-on", n === idx); });
        shown = idx;
      }
    });
  })();

  /* ── 구간 제목이 들어올 때 굵어진다 ────────────────────── */
  (function headings() {
    var hs = [].slice.call(document.querySelectorAll(".h-sec"));
    if (!hs.length || reduce) return;
    onScroll(function () {
      var vh = window.innerHeight;
      hs.forEach(function (h) {
        var r = h.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        var p = clamp((vh * 0.92 - r.top) / (vh * 0.45), 0, 1);
        h.style.setProperty("--w", Math.round(360 + 440 * p));
      });
    });
  })();
  /* ── 되감기 띠 — 시간이 뒤로 흐른다 ────────────────────── */
  (function rewind() {
    var track = document.querySelector('[data-rew="track"]');
    if (!track) return;
    var times = ["00:42","01:05","01:31","02:10","03:40","04:02","04:35","05:20",
                 "07:15","07:48","08:30","09:12","11:28","11:52","12:30","13:05"];
    function build() {
      track.textContent = "";
      /* 두 벌을 이어 붙여 끊김 없이 돈다 */
      for (var pass = 0; pass < 2; pass++) {
        times.forEach(function (t, i) {
          var el = document.createElement("span");
          el.className = "rew__chip" + (i % 5 === 1 ? " is-on" : "");
          el.textContent = t;
          track.appendChild(el);
        });
      }
    }
    build();
    if (reduce) return;
    var x = 0, half = 0, raf = 0, visible = true;
    function measure() { half = track.scrollWidth / 2; }
    measure();
    window.addEventListener("resize", measure, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; })
        .observe(track.parentNode);
    }
    (function tick() {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || !half) return;
      x += 0.42;                       /* 오른쪽으로 — 시간이 거꾸로 가는 느낌 */
      if (x >= 0) x -= half;
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
    })();
  })();

  /* ── 기능 타일이 커서 쪽으로 살짝 기운다 ───────────────── */
  (function tilt() {
    if (reduce || !fine) return;
    [].forEach.call(document.querySelectorAll("[data-tilt]"), function (el) {
      var raf = 0, rx = 0, ry = 0;
      function apply() {
        raf = 0;
        el.style.setProperty("--rx", rx.toFixed(2) + "deg");
        el.style.setProperty("--ry", ry.toFixed(2) + "deg");
      }
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        ry = ((e.clientX - (r.left + r.width / 2)) / r.width) * 5;
        rx = -((e.clientY - (r.top + r.height / 2)) / r.height) * 5;
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        rx = 0; ry = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    });
  })();
  /* ── 구간 머리글 아래 선이 그어진다 ───────────────────── */
  (function rules() {
    var heads = [].slice.call(document.querySelectorAll(".sec-head"));
    if (!heads.length) return;
    if (reduce) { heads.forEach(function (h) { h.style.setProperty("--rule", 1); }); return; }
    onScroll(function () {
      var vh = window.innerHeight;
      heads.forEach(function (h) {
        var r = h.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        h.style.setProperty("--rule", clamp((vh * 0.88 - r.top) / (vh * 0.3), 0, 1).toFixed(3));
      });
    });
  })();

  /* ── 기능 타일 안에서 커서를 따라 빛이 돈다 ───────────── */
  (function tileLight() {
    if (reduce || !fine) return;
    [].forEach.call(document.querySelectorAll(".bento__item"), function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      }, { passive: true });
    });
  })();

  /* ── 첫 화면은 스크롤을 기다리지 않는다 ─────────────────
     ../assets/shared/legacy.js 의 .reveal 은 화면에 들어올 때 켜진다. 세로가 짧은
     화면에서는 히어로의 버튼과 꼬리표가 접힌 자리에 걸려, 스크롤하기
     전까지 제목만 보이고 '웹 작업실 열기'가 안 보였다. 첫 화면만은
     들어오자마자 켠다. --d 지연은 그대로라 차례로 뜨는 모습은 남는다. */
  (function stageIn() {
    var stage = document.querySelector(".stage");
    if (!stage) return;
    [].forEach.call(stage.querySelectorAll(".reveal"), function (el) {
      el.classList.add("is-in");
    });
  })();
})();
