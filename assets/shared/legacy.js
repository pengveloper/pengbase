/* 오드유닛 — 진입 연출, 헤더, 히어로 필드, 스크롤 모션, 문의 메일 조립 */
(function () {
  "use strict";

  var doc = document.documentElement;
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = mqReduce.matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  if (reduce) doc.classList.add("no-motion");

  /* ── 스크롤 작업을 한 프레임에 모아서 처리 ───────────────── */
  var jobs = [], ticking = false;
  function onFrame() {
    ticking = false;
    for (var i = 0; i < jobs.length; i++) jobs[i]();
  }
  function schedule() {
    if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
  }
  function onScroll(fn) { jobs.push(fn); }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  /* ── 첫 진입 연출 ─────────────────────────────────────── */
  (function intro() {
    var el = document.getElementById("intro");
    if (!el) return;
    var seen = false;
    try { seen = sessionStorage.getItem("ou-intro") === "1"; } catch (e) {}
    if (reduce || seen) { el.classList.add("is-gone"); return; }
    try { sessionStorage.setItem("ou-intro", "1"); } catch (e) {}

    document.body.classList.add("is-locked");
    var num = document.getElementById("intro-num");
    var t0 = performance.now(), dur = 1100;
    (function step(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (num) num.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (p < 1) { requestAnimationFrame(step); return; }
      el.classList.add("is-out");
      document.body.classList.remove("is-locked");
      setTimeout(function () { el.classList.add("is-gone"); }, 900);
    })(t0);
  })();

  /* ── 헤더: 밝은 구간/어두운 구간에 맞춰 바뀜 ──────────────── */
  (function header() {
    var hdr = document.getElementById("hdr");
    var prog = document.getElementById("prog");
    if (!hdr) return;
    /* [data-dark] 는 제품 페이지가 자기 구간을 어두운 구간으로 표시하는 데 쓴다 */
    var darks = [].slice.call(document.querySelectorAll(".hero, .sec--dark, .band, .ftr, [data-dark]"));

    function update() {
      var y = window.scrollY || 0;
      var probe = hdr.offsetHeight * 0.55;
      var overDark = darks.some(function (el) {
        var r = el.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      });
      hdr.classList.toggle("is-stuck", !overDark && y > 8);
      hdr.classList.toggle("is-ondark", overDark && y > 8);
      if (prog) {
        var max = doc.scrollHeight - window.innerHeight;
        prog.style.width = (max > 0 ? (y / max) * 100 : 0).toFixed(2) + "%";
      }
    }
    onScroll(update);
    update();

    /* 메뉴 항목에 hover용 복제 글자를 달아 둠 */
    [].forEach.call(document.querySelectorAll(".nav a span"), function (s) {
      s.parentNode.setAttribute("data-t", s.textContent);
    });

    /* 모바일 서랍 */
    var burger = document.getElementById("burger");
    var drawer = document.getElementById("drawer");
    if (!burger || !drawer) return;
    function setOpen(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.classList.toggle("is-open", open);
      burger.querySelector(".sr").textContent = open ? "메뉴 닫기" : "메뉴 열기";
      document.body.classList.toggle("is-locked", open);
      if (open) { hdr.classList.add("is-stuck"); hdr.classList.remove("is-ondark"); }
      else update();
    }
    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setOpen(false); burger.focus();
      }
    });
  })();

  /* ── 글자를 단어 단위로 쪼개 올라오게 ─────────────────────── */
  (function split() {
    if (reduce) return;
    [].forEach.call(document.querySelectorAll("[data-split]"), function (host) {
      var n = 0;
      (function walk(parent) {
        [].slice.call(parent.childNodes).forEach(function (node) {
          if (node.nodeType === 3) {
            var parts = node.textContent.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            parts.forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              var w = document.createElement("span");
              w.className = "w";
              var i = document.createElement("i");
              i.textContent = part;
              i.style.setProperty("--wd", (n++ * 26) + "ms");
              w.appendChild(i);
              frag.appendChild(w);
            });
            parent.replaceChild(frag, node);
          } else if (node.nodeType === 1 && node.tagName !== "BR") {
            walk(node);
          }
        });
      })(host);
    });
  })();

  /* ── 등장 ─────────────────────────────────────────────── */
  (function reveal() {
    var items = document.querySelectorAll(".reveal, [data-split], .wordmark");
    if (reduce || !("IntersectionObserver" in window)) {
      [].forEach.call(items, function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    [].forEach.call(items, function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      [].forEach.call(items, function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add("is-in");
      });
    });
  })();

  /* ── 숫자 세어 올리기 ───────────────────────────────────── */
  (function counters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;
    function paint(el, v, dec) {
      el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("ko-KR");
    }
    if (reduce || !("IntersectionObserver" in window)) {
      [].forEach.call(nums, function (el) {
        paint(el, parseFloat(el.getAttribute("data-count")), +(el.getAttribute("data-dec") || 0));
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        io.unobserve(el);
        var target = parseFloat(el.getAttribute("data-count"));
        var dec = +(el.getAttribute("data-dec") || 0);
        var t0 = performance.now(), dur = 1300;
        (function step(now) {
          var p = clamp((now - t0) / dur, 0, 1);
          paint(el, target * (1 - Math.pow(1 - p, 4)), dec);
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    [].forEach.call(nums, function (el) { io.observe(el); });
  })();

  /* ── 흐르는 띠 — 스크롤 속도만큼 더 빨라짐 ────────────────── */
  (function marquee() {
    var track = document.getElementById("marquee");
    if (!track || reduce) return;
    var x = 0, half = 0, last = window.scrollY, vel = 0, raf = 0, visible = true;
    function measure() { half = track.scrollWidth / 2; }
    measure();
    window.addEventListener("resize", measure, { passive: true });
    onScroll(function () {
      var y = window.scrollY;
      vel = clamp((y - last) * 0.35, -26, 26);
      last = y;
    });
    (function tick() {
      raf = requestAnimationFrame(tick);
      if (!visible || !half) return;
      vel = lerp(vel, 0, 0.06);
      x -= 0.45 + Math.abs(vel) * 0.5;
      if (x <= -half) x += half;
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
    })();
    var mio = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; });
    mio.observe(track.parentNode);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(function loop() { raf = requestAnimationFrame(loop); });
    });
  })();

  /* ── 사업 영역: 지금 읽는 항목을 왼쪽 목록에 표시 ──────────── */
  (function rail() {
    var areas = document.querySelectorAll("[data-area]");
    var idx = document.querySelectorAll(".rail__idx li");
    if (!areas.length || !idx.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = +e.target.getAttribute("data-area");
        if (e.isIntersecting) {
          [].forEach.call(idx, function (li, n) { li.classList.toggle("is-on", n === i); });
          [].forEach.call(areas, function (a, n) { a.classList.toggle("is-on", n === i); });
        }
      });
    }, { rootMargin: "-40% 0px -45% 0px" });
    [].forEach.call(areas, function (a) { io.observe(a); });
  })();

  /* ── 연혁 세로선이 스크롤 따라 채워짐 ─────────────────────── */
  (function steps() {
    var list = document.getElementById("steps");
    var fill = document.getElementById("steps-fill");
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll(".step"));
    var wide = window.matchMedia("(min-width:900px)");
    onScroll(function () {
      var r = list.getBoundingClientRect();
      var p = clamp((window.innerHeight * 0.68 - r.top) / r.height, 0, 1);
      if (fill && !reduce) {
        fill.style.transform = wide.matches
          ? "scaleX(" + p.toFixed(3) + ")"
          : "scaleY(" + p.toFixed(3) + ")";
      }
      var reached = Math.round(p * items.length);
      items.forEach(function (el, i) { el.classList.toggle("is-on", i < reached); });
    });
  })();

  (function timeline() {
    var tl = document.getElementById("tl");
    var fill = document.getElementById("tl-fill");
    if (!tl || !fill || reduce) return;
    onScroll(function () {
      var r = tl.getBoundingClientRect();
      var p = clamp((window.innerHeight * 0.72 - r.top) / r.height, 0, 1);
      fill.style.transform = "scaleY(" + p.toFixed(3) + ")";
    });
  })();

  /* ── 카드 화면에 깊이감 주기 ────────────────────────────── */
  (function parallax() {
    var figs = document.querySelectorAll("[data-par]");
    var nums = document.querySelectorAll(".prod__num");
    var band = document.querySelector(".band");
    var bandBg = band && band.querySelector(".band__bg");
    if ((!figs.length && !bandBg && !nums.length) || reduce) return;
    onScroll(function () {
      var vh = window.innerHeight;
      [].forEach.call(figs, function (fig) {
        var r = fig.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var mid = (r.top + r.height / 2 - vh / 2) / vh;
        var m = fig.firstElementChild;
        if (m) m.style.setProperty("--py", (mid * -16).toFixed(1) + "px");
      });
      /* 카드 뒤에 깔린 큰 번호는 반대로 흘려 층이 나뉘어 보이게 한다 */
      [].forEach.call(nums, function (nm) {
        var nr = nm.getBoundingClientRect();
        if (nr.bottom < -200 || nr.top > vh + 200) return;
        var nmid = (nr.top + nr.height / 2 - vh / 2) / vh;
        nm.style.transform = "translate3d(0," + (nmid * 34).toFixed(1) + "px,0)";
      });

      /* 밴드 배경은 조금 더 크게 움직여 깊이를 준다 */
      if (bandBg) {
        var br = band.getBoundingClientRect();
        if (br.bottom < -200 || br.top > vh + 200) return;
        var bm = (br.top + br.height / 2 - vh / 2) / vh;
        bandBg.style.transform = "scale(1.12) translate3d(0," + (bm * -40).toFixed(1) + "px,0)";
      }
    });
  })();

  /* ── 카드가 커서 쪽으로 살짝 기울어짐 (정밀 포인터에서만) ─── */
  (function lume() {
    if (!fine || reduce) return;
    var cards = document.querySelectorAll(".proj");
    if (!cards.length) return;
    [].forEach.call(cards, function (el) {
      /* 클래스를 여기서 붙인다. 포인터가 없는 기기에는 규칙 자체가 안 걸린다. */
      el.classList.add("lume");
      var raf = 0, nx = 50, ny = 50;
      function write() {
        raf = 0;
        /* transform 만 바뀌므로 다시 칠하지 않는다. 3도까지만. */
        el.style.setProperty("--ry", (nx * 3).toFixed(2) + "deg");
        el.style.setProperty("--rx", (ny * -3).toFixed(2) + "deg");
      }
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        nx = ((e.clientX - r.left) / r.width - 0.5) * 2;   /* -1 … 1 */
        ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (!raf) raf = requestAnimationFrame(write);
      });
      el.addEventListener("pointerleave", function () {
        nx = 0; ny = 0;
        if (!raf) raf = requestAnimationFrame(write);
      });
    });
  })();

  /* ── 버튼이 커서를 살짝 따라옴 (정밀 포인터에서만) ─────────── */
  (function magnet() {
    if (!fine || reduce) return;
    [].forEach.call(document.querySelectorAll(".btn--magnet"), function (btn) {
      var raf = 0, tx = 0, ty = 0, cx = 0, cy = 0;
      function loop() {
        cx = lerp(cx, tx, 0.18); cy = lerp(cy, ty, 0.18);
        btn.style.transform = "translate(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px)";
        if (Math.abs(cx - tx) > 0.1 || Math.abs(cy - ty) > 0.1) raf = requestAnimationFrame(loop);
        else raf = 0;
      }
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * 0.26;
        ty = (e.clientY - (r.top + r.height / 2)) * 0.34;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      btn.addEventListener("pointerleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
    });
  })();

  /* ── 히어로: 유닛 격자 필드 ─────────────────────────────── */
  (function field() {
    var cv = document.getElementById("field");
    var hero = document.getElementById("hero");
    if (!cv || !hero || !cv.getContext) return;
    var ctx = cv.getContext("2d", { alpha: true });
    if (!ctx) return;

    var live = fine && !reduce && window.innerWidth >= 880;
    /* 이 캔버스는 1px 선과 단색 사각형뿐이라 2배 해상도가 필요 없다.
       dpr 2 로 그리면 1440×900 화면에서 매 프레임 520만 픽셀을 지우고 다시 칠하는데,
       그것만으로 느린 기기에서 프레임을 다 써 버린다. 1 로 두면 눈에 띄는 차이 없이
       픽셀이 1/4 이 된다. (측정: CPU 4배 감속에서 72ms → 17ms) */
    var dpr = 1;
    var W = 0, H = 0, pitch = 0, size = 0, cols = 0, rows = 0, ox = 0, oy = 0;
    var px = -9999, py = -9999, mx = -9999, my = -9999;
    var oddC = 0, oddR = 0, raf = 0, inView = true, t0 = performance.now();


    function layout() {
      var r = hero.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pitch = W < 600 ? 44 : W < 1100 ? 54 : 62;
      size = pitch - 12;
      cols = Math.ceil(W / pitch) + 1;
      rows = Math.ceil(H / pitch) + 1;
      ox = (W - (cols - 1) * pitch) / 2;
      oy = (H - (rows - 1) * pitch) / 2;
      /* 비켜 선 칸은 글자를 피해 빈자리에 둡니다 */
      if (W >= 880) { oddC = Math.round(cols * 0.80); oddR = Math.round(rows * 0.68); }
      else { oddC = Math.round(cols * 0.72); oddR = Math.round(rows * 0.44); }
    }

    function draw(now) {
      var t = (now - t0) * 0.001;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      mx = lerp(mx < -9000 ? px : mx, px, 0.12);
      my = lerp(my < -9000 ? py : my, py, 0.12);
      var reach = Math.min(W, H) * 0.42;
      var sweep = ((t * 0.055) % 1.5) - 0.25;   /* 0 → 1 을 지나며 격자를 쓸고 지나간다 */
      var pulse = 0.5 + 0.5 * Math.sin(t * 1.05);

      for (var c = 0; c < cols; c++) {
        for (var r = 0; r < rows; r++) {
          var x = ox + c * pitch - size / 2;
          var y = oy + r * pitch - size / 2;
          var cxp = x + size / 2, cyp = y + size / 2;
          var wave = Math.sin(c * 0.42 + r * 0.33 - t * 0.55) * 0.5 + 0.5;
          var a = 0.055 + wave * 0.05;
          /* 대각선으로 천천히 지나가는 빛. 포인터가 없어도 격자가 살아 있게 한다.
             타일마다 곱셈 몇 번이라 루프를 더 돌지 않는다. */
          var dn = (c / cols + r / rows) * 0.5;
          var sp = Math.abs(dn - sweep);
          var sw = sp < 0.16 ? (1 - sp / 0.16) : 0;
          a += sw * sw * 0.1;
          var g = 0;
          if (mx > -9000) {
            var dx = cxp - mx, dy = cyp - my;
            var d = Math.sqrt(dx * dx + dy * dy);
            if (d < reach) { g = Math.pow(1 - d / reach, 2.4); a += g * 0.5; }
          }
          if (c === oddC && r === oddR) continue;
          var fa = g * 0.1 + sw * sw * 0.035;
          if (fa > 0.004) {
            ctx.fillStyle = "rgba(120,150,255," + fa.toFixed(3) + ")";
            ctx.fillRect(x, y, size, size);
          }
          ctx.strokeStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
          ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
        }
      }

      /* 비켜 선 한 칸 */
      var dxo = Math.sin(t * 0.52) * 7, dyo = Math.cos(t * 0.41) * 6;
      var oxp = ox + oddC * pitch - size / 2 + dxo;
      var oyp = oy + oddR * pitch - size / 2 + dyo;
      /* 이 한 칸이 이름이자 로고다. 어두운 남색으로는 눈에 들어오지 않아
         숨쉬는 빛을 주고 색을 밝은 쪽으로 올렸다. */
      var rad = size * (2.4 + pulse * 0.9);
      var grd = ctx.createRadialGradient(oxp + size / 2, oyp + size / 2, 0,
                                         oxp + size / 2, oyp + size / 2, rad);
      grd.addColorStop(0, "rgba(91,130,255," + (0.42 + pulse * 0.22).toFixed(3) + ")");
      grd.addColorStop(0.55, "rgba(91,130,255,.1)");
      grd.addColorStop(1, "rgba(91,130,255,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(oxp + size / 2 - rad, oyp + size / 2 - rad, rad * 2, rad * 2);
      ctx.fillStyle = "#5b82ff";
      ctx.fillRect(oxp, oyp, size, size);
      ctx.fillStyle = "rgba(255,255,255," + (0.1 + pulse * 0.16).toFixed(3) + ")";
      ctx.fillRect(oxp, oyp, size, Math.max(2, size * 0.18));
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!inView || document.hidden) return;
      draw(now);
    }

    layout();
    draw(performance.now());
    if (live) raf = requestAnimationFrame(loop);

    window.addEventListener("resize", function () {
      layout();
      if (!live) draw(performance.now());
    }, { passive: true });

    if (live) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        px = e.clientX - r.left; py = e.clientY - r.top;
      });
      hero.addEventListener("pointerleave", function () { px = -9999; py = -9999; mx = -9999; });
      var hio = new IntersectionObserver(function (e) { inView = e[0].isIntersecting; });
      hio.observe(hero);
    }
  })();

  /* ── 카드 영상 — 보고 있을 때만 재생 ─────────────────────────
     영상 일곱 편이 한 페이지에 있다. 스크롤 중에 디코딩이 겹치면
     프레임이 밀리므로, 손가락이 움직이는 동안에는 전부 멈춰 두고
     멈춘 뒤에 가장 많이 보이는 한 편만 돌린다. 받는 것도 그때부터다. */
  (function videos() {
    var vids = [].slice.call(document.querySelectorAll(".proj__media video, .prod__media video"));
    if (!vids.length || reduce || !("IntersectionObserver" in window)) return;
    /* 데이터 절약 모드와 느린 망에서는 포스터만 남긴다 */
    var conn = navigator.connection;
    if (conn && (conn.saveData || /^(slow-)?2g$/.test(conn.effectiveType || ""))) return;

    var seen = new Map(), moving = 0, timer = 0;

    function stopAll() {
      vids.forEach(function (v) { if (!v.paused) v.pause(); });
    }
    function playBest() {
      var best = null, top = 0;
      seen.forEach(function (ratio, v) { if (ratio > top) { top = ratio; best = v; } });
      vids.forEach(function (v) { if (v !== best && !v.paused) v.pause(); });
      if (!best || top < 0.35) return;
      if (best.preload === "none") best.preload = "auto";   /* 여기서 처음 받는다 */
      var pr = best.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    function settle() {
      clearTimeout(timer);
      timer = setTimeout(function () { moving = 0; playBest(); }, 180);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) seen.set(e.target, e.intersectionRatio);
        else seen.delete(e.target);
      });
      if (!moving) playBest();
    }, { threshold: [0, 0.35, 0.6, 0.9] });
    vids.forEach(function (v) { io.observe(v); });

    addEventListener("scroll", function () {
      if (!moving) { moving = 1; stopAll(); }
      settle();
    }, { passive: true });
  })();

  /* ── 문의 폼 — 백엔드 없이 메일 앱으로 넘김 ───────────────── */
  (function contact() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    var msg = document.getElementById("form-msg");
    var btn = document.getElementById("form-submit");
    var hint = document.getElementById("form-hint");
    var email = (form.getAttribute("data-email") || "").trim();
    var ready = email.indexOf("●") === -1 && email.indexOf("@") > 0;

    if (!ready) {
      btn.textContent = "문의 내용 복사하기";
      if (hint) hint.innerHTML =
        "메일 주소를 공개하기 전이라, 누르면 문의 내용이 복사됩니다.<br>" +
        "입력한 내용은 이 사이트에 저장되지 않습니다.";
    }
    function show(text) { msg.textContent = text; msg.classList.add("is-on"); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.classList.remove("is-on");
      var get = function (n) { return (form.elements[n].value || "").trim(); };
      var name = get("name"), reply = get("reply"), kind = get("kind"), body = get("body");
      var missing = !name ? "name" : !reply ? "reply" : !body ? "body" : null;
      if (missing) {
        form.elements[missing].focus();
        show("이름, 회신받을 연락처, 내용을 모두 적어 주세요.");
        return;
      }
      var subject = "[오드유닛 문의] " + kind + " — " + name;
      var text = [
        "문의 유형: " + kind,
        "이름 / 회사명: " + name,
        "회신받을 연락처: " + reply,
        "", body, "",
        "— pengbase.com 문의 폼에서 보냄"
      ].join("\n");

      if (ready) {
        window.location.href = "mailto:" + email +
          "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
        show("메일 앱이 열립니다. 열리지 않으면 " + email + " 으로 바로 보내 주세요.");
        return;
      }
      var full = subject + "\n\n" + text;
      var done = function () {
        show("문의 내용을 복사했습니다. 메일 주소 공개 준비 중이라, 복사한 내용을 메일로 보내 주세요.");
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(full).then(done, function () {
          show("복사에 실패했습니다. 내용을 직접 선택해 복사해 주세요.");
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = full; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); }
        catch (err) { show("복사에 실패했습니다. 내용을 직접 선택해 복사해 주세요."); }
        document.body.removeChild(ta);
      }
    });
  })();
  /* 펭집 — 쪽지가 열리는 날까지 남은 날을 센다.
     기준 시각에 +09:00 이 붙어 있어 보는 사람의 시간대와 상관없이 같은 날을 가리킨다.
     날이 지나면 문장을 바꾸고 숫자는 감춘다. */
  (function () {
    var el = document.querySelector(".dday");
    if (!el || !el.dataset.open) return;
    var open = new Date(el.dataset.open);
    if (isNaN(open)) return;
    var num = el.querySelector(".dday__n"), msg = el.querySelector(".dday__m");
    if (!num || !msg) return;
    var left = open - Date.now();
    /* 여는 시각이 곧 자정이라 'D-DAY' 라는 상태는 없다. 자정을 넘기면 바로 열린 것이다. */
    if (left <= 0) {
      num.hidden = true;
      msg.textContent = "친구가 남긴 한마디가 녹았습니다";
    } else {
      num.textContent = "D-" + Math.ceil(left / 86400000); num.hidden = false;
      msg.textContent = "12월 25일 0시, 친구가 남긴 한마디가 녹습니다";
    }
  })();
  /* 숫자가 올라가며 세어진다. 글자로 된 값(파워·오픈소스 등)은 건드리지 않고,
     스크립트가 없거나 동작 줄이기를 켜면 HTML 에 적힌 숫자가 그대로 보인다. */
  (function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var nums = [].slice.call(document.querySelectorAll(".facts b, .num-up"))
      .filter(function (el) { return /^[\d,]+$/.test(el.textContent.trim()); });
    if (!nums.length || !("IntersectionObserver" in window)) return;

    function run(el) {
      var raw = el.textContent.trim(), target = parseInt(raw.replace(/,/g, ""), 10);
      if (!isFinite(target)) return;
      var grouped = raw.indexOf(",") > -1, t0 = 0, dur = 1100;
      el.style.fontVariantNumeric = "tabular-nums";   /* 세는 동안 폭이 흔들리지 않게 */
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        var v = Math.round(target * e);
        el.textContent = grouped ? v.toLocaleString("ko-KR") : String(v);
        if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
      }
      requestAnimationFrame(step);
    }

    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target); run(e.target);
      });
    }, { rootMargin: "0px 0px -15% 0px" });
    nums.forEach(function (el) { io.observe(el); });
  })();

  /* 레일에서 지금 켜진 항목이 그 영역의 색을 쓰도록 --p 를 옮긴다 */
  (function () {
    var idx = document.querySelector(".rail__idx");
    if (!idx) return;
    var items = idx.querySelectorAll("li"),
        areas = document.querySelectorAll(".areaz .area");
    if (items.length !== areas.length) return;
    for (var i = 0; i < items.length; i++) {
      var c = areas[i].style.getPropertyValue("--p");
      if (c) items[i].style.setProperty("--p", c);
    }
  })();
})();
