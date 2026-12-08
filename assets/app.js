/* 펭베이스 — 자바스크립트가 없어도 페이지는 그대로 읽힌다.
   여기서 하는 일: 첫 화면(글자·눈·시차), 기지 지도, 머리말 상태, 현재 구역 표시.
   움직임을 줄인 사람에게는 눈과 시차를 아예 켜지 않는다. */
(function () {
  "use strict";

  var reduce = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── 첫 화면 글자: 한 글자씩 떨어져 앉도록 나눈다 ─────────── */
  var sky = document.querySelector("[data-sky]");
  var wm = document.querySelector("[data-wm]");
  if (wm && !reduce) {
    var text = wm.textContent;
    wm.setAttribute("aria-label", text);
    wm.textContent = "";
    text.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.className = "ch";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", i);
      s.textContent = ch;
      wm.appendChild(s);
    });
  }
  if (sky) requestAnimationFrame(function () { sky.classList.add("is-awake"); });

  /* ── 머리말: 첫 화면 위에서는 투명하게 ─────────────────────── */
  var top = document.querySelector("[data-top]");
  if (top && sky && "IntersectionObserver" in window) {
    var sentinel = new IntersectionObserver(function (es) {
      es.forEach(function (e) { top.classList.toggle("is-sky", e.intersectionRatio > 0.12); });
    }, { threshold: [0, 0.12, 0.5] });
    sentinel.observe(sky);
  }

  /* ── 시차: 포인터와 스크롤을 따라 층마다 다르게 움직인다 ───── */
  var skyVisible = true;
  if (sky && !reduce) {
    var tx = 0, ty = 0, cx = 0, cy = 0, sy = 0, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      sky.style.setProperty("--px", cx.toFixed(3));
      sky.style.setProperty("--py", cy.toFixed(3));
      sky.style.setProperty("--sy", sy.toFixed(1) + "px");
      raf = (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) ? requestAnimationFrame(tick) : 0;
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    if (fine) {
      sky.addEventListener("pointermove", function (e) {
        var r = sky.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 2 - 1;
        ty = (e.clientY - r.top) / r.height * 2 - 1;
        kick();
      });
      sky.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
    }
    window.addEventListener("scroll", function () {
      if (!skyVisible) return;
      sy = Math.min(window.scrollY, 900) * 0.18;
      kick();
    }, { passive: true });
  }

  /* ── 눈: 첫 화면이 보일 때만 내린다 ────────────────────────── */
  var cv = document.querySelector("[data-snow]");
  if (cv && sky && !reduce && cv.getContext) {
    var ctx = cv.getContext("2d");
    var flakes = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), running = false, last = 0;
    var size = function () {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(160, W * H / 9000));
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(make(true));
    };
    var make = function (anywhere) {
      var z = Math.random();               // 0 = 멀리, 1 = 가까이
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
        r: 0.8 + z * 2.6, v: 18 + z * 46, w: Math.random() * Math.PI * 2,
        a: 0.35 + z * 0.55
      };
    };
    var draw = function (t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.w += dt * 0.9;
        f.y += f.v * dt;
        f.x += Math.sin(f.w) * 12 * dt;
        if (f.y > H + 10) flakes[i] = make(false);
        if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    var start = function () { if (!running) { running = true; last = 0; requestAnimationFrame(draw); } };
    var stop = function () { running = false; };
    size();
    var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(size, 150); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { skyVisible = e.isIntersecting; e.isIntersecting ? start() : stop(); });
      }).observe(sky);
    } else start();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (skyVisible) start();
    });
  }

  /* ── 기지 지도 ─────────────────────────────────────────────── */
  var map = document.querySelector("[data-map]");
  if (map) {
    var spots = [].slice.call(map.querySelectorAll("[data-spot]"));
    var panel = map.querySelector("[data-panel]");
    var pName = map.querySelector("[data-panel-name]");
    var pDesc = map.querySelector("[data-panel-desc]");
    var pGo = map.querySelector("[data-panel-go]");
    var wide = window.matchMedia("(min-width: 900px)");

    spots.forEach(function (s, i) { s.style.setProperty("--n", i); });

    var current = null;
    var pick = function (s) {
      if (!s || s === current) return;
      if (current) current.classList.remove("is-on");
      current = s;
      s.classList.add("is-on");
      if (!panel) return;
      var a = s.querySelector(".spot__pin");
      pName.textContent = s.querySelector(".spot__name").textContent;
      pDesc.textContent = s.querySelector(".spot__desc").textContent;
      pGo.href = a.getAttribute("href");
      if (a.getAttribute("rel")) pGo.setAttribute("rel", a.getAttribute("rel")); else pGo.removeAttribute("rel");
      pGo.textContent = pName.textContent + " 들어가 보기";
      var c = getComputedStyle(s).getPropertyValue("--c").trim();
      if (c) panel.style.setProperty("--pc", c);
      panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap");
    };

    var setup = function () {
      if (wide.matches) {
        panel.hidden = false;
        pick(current || spots[0]);
      } else {
        panel.hidden = true;
        if (current) { current.classList.remove("is-on"); current = null; }
      }
    };
    spots.forEach(function (s) {
      var a = s.querySelector(".spot__pin");
      a.addEventListener("pointerenter", function () { if (wide.matches) pick(s); });
      a.addEventListener("focus", function () { if (wide.matches) pick(s); });
    });
    if (wide.addEventListener) wide.addEventListener("change", setup); else wide.addListener(setup);
    setup();

    if (reduce || !("IntersectionObserver" in window)) map.classList.add("is-in");
    else {
      var mio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { map.classList.add("is-in"); mio.disconnect(); } });
      }, { threshold: 0.2 });
      mio.observe(map);
    }
  }

  /* ── 한마디 칸: 게시판 최근 글 세 개 ──────────────────────── */
  (function peek() {
    var ul = document.querySelector("[data-peek]");
    if (!ul || !window.fetch) return;
    var base = ul.getAttribute("data-base") || "/board/";
    var en = document.documentElement.lang === "en";
    var kinds = en ? { wish: "Wish", idea: "Idea", bug: "Bug", chat: "Hi" }
                   : { wish: "아쉬운 점", idea: "아이디어", bug: "버그", chat: "한마디" };
    fetch("/api/posts", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.posts || !d.posts.length) { ul.remove(); return; }
      d.posts.slice(0, 3).forEach(function (p) {
        var li = document.createElement("li"), a = document.createElement("a"), c = document.createElement("span"), t = document.createElement("span");
        a.href = base + "#p" + p.id;
        c.className = "chip chip--" + p.kind; c.textContent = kinds[p.kind] || p.kind;
        t.className = "peek__t"; t.textContent = p.title;
        a.appendChild(c); a.appendChild(t); li.appendChild(a); ul.appendChild(li);
      });
    }).catch(function () { ul.remove(); });
  })();

  /* ── 지금 보고 있는 구역을 머리말에 표시 ───────────────────── */
  (function current() {
    var links = [].slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    var secs = links.map(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el) map[el.id] = a;
      return el;
    }).filter(Boolean);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (!a) return;
        if (e.isIntersecting) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (el) { io.observe(el); });
  })();
})();
