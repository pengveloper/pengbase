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
    var pOpen = map.querySelector("[data-panel-open]");
    var pShot = map.querySelector("[data-panel-shot]");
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
      var open = s.getAttribute("data-open");
      if (pOpen && open) {
        pOpen.href = open;
        if (/^https?:/.test(open)) { pOpen.target = "_blank"; pOpen.rel = "noopener"; } else { pOpen.removeAttribute("target"); pOpen.removeAttribute("rel"); }
      }
      if (pShot) {
        var slug = s.getAttribute("data-slug");
        pShot.parentNode.classList.remove("is-in");
        pShot.onload = function () { pShot.parentNode.classList.add("is-in"); };
        pShot.src = "/assets/shots/" + slug + "-thumb.webp";
      }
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
  /* 로드맵: 서버에 적힌 항목으로 바꾸고, 다음 차례·생각만 해둔 것에 물고기(추천)를 단다.
     서버에 닿지 못하면 HTML 에 적힌 목록이 그대로 남는다. */
  (function roadmap() {
    var box = document.querySelector("[data-roadmap]");
    if (!box || !window.fetch) return;
    var en = document.documentElement.lang === "en";
    var T = en
      ? { give: "Give a fish", take: "Take back the fish", n: function (v) { return v + (v === 1 ? " fish" : " fish"); }, slow: "Too many taps. Try again in a bit.", fail: "Couldn't send that. Try again." }
      : { give: "물고기 주기", take: "물고기 거두기", n: function (v) { return "물고기 " + v; }, slow: "너무 자주 눌렀어요. 조금 뒤에 다시 눌러 주세요.", fail: "보내지 못했어요. 다시 눌러 주세요." };
    var lanes = {};
    box.querySelectorAll("[data-lane]").forEach(function (ul) { lanes[ul.getAttribute("data-lane")] = ul; });
    var live = document.createElement("p");
    live.className = "sr-only"; live.setAttribute("aria-live", "polite");
    box.appendChild(live);

    var fish = '<svg viewBox="0 0 24 14" width="22" height="13" aria-hidden="true" focusable="false"><path d="M2 7c3.5-5 9.5-6.5 14-3l5-3-1.6 6L21 13l-5-3C11.5 13.5 5.5 12 2 7z" fill="currentColor"/><circle cx="7" cy="6" r="1.1" fill="#0b1d33"/></svg>';

    var paint = function (btn, it) {
      btn.setAttribute("aria-pressed", it.voted ? "true" : "false");
      btn.setAttribute("aria-label", (it.voted ? T.take : T.give) + " · " + T.n(it.votes));
      btn.querySelector(".vote__n").textContent = it.votes;
    };

    var row = function (it) {
      var li = document.createElement("li");
      li.className = "rm";
      var txt = document.createElement("span");
      txt.className = "rm__t";
      var label = (en ? it.label.en : it.label.ko) || "";
      if (label) { var b = document.createElement("b"); b.textContent = label; txt.appendChild(b); txt.appendChild(document.createTextNode(" ")); }
      txt.appendChild(document.createTextNode(en ? it.title.en : it.title.ko));
      li.appendChild(txt);
      if (it.lane === "next" || it.lane === "idea") {
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "vote";
        btn.innerHTML = fish + '<span class="vote__n"></span>';
        paint(btn, it);
        btn.addEventListener("click", function () {
          if (btn.disabled) return;
          btn.disabled = true;
          // 먼저 화면을 바꾸고, 서버 답으로 맞춘다
          var was = { voted: it.voted, votes: it.votes };
          it.voted = !it.voted; it.votes += it.voted ? 1 : -1;
          paint(btn, it);
          if (it.voted) { btn.classList.remove("is-pop"); void btn.offsetWidth; btn.classList.add("is-pop"); }
          fetch("/api/roadmap/" + it.id + "/vote", { method: "POST", credentials: "same-origin" })
            .then(function (r) { return r.json().then(function (d) { return { r: r, d: d }; }); })
            .then(function (x) {
              if (!x.r.ok || !x.d.ok) throw x.r.status === 429 ? "slow" : "fail";
              it.voted = x.d.voted; it.votes = x.d.votes; paint(btn, it);
              live.textContent = T.n(it.votes);
            })
            .catch(function (e) { it.voted = was.voted; it.votes = was.votes; paint(btn, it); live.textContent = e === "slow" ? T.slow : T.fail; })
            .then(function () { btn.disabled = false; });
        });
        li.appendChild(btn);
      }
      return li;
    };

    fetch("/api/roadmap", { credentials: "same-origin" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok || !d.items || !d.items.length) return;
        var by = { doing: [], next: [], idea: [] };
        d.items.forEach(function (it) { if (by[it.lane]) by[it.lane].push(it); });
        Object.keys(by).forEach(function (k) {
          var ul = lanes[k];
          if (!ul || !by[k].length) return;
          ul.textContent = "";
          by[k].forEach(function (it) { ul.appendChild(row(it)); });
        });
        box.classList.add("is-live");
        var hint = document.querySelector("[data-roadmap-hint]");
        if (hint) hint.hidden = false;
      })
      .catch(function () {});
  })();

  /* 소개 페이지: 화면 띠 넘기기와 크게 보기. 스크립트가 없으면 띠는 손으로 넘기고, 사진은 새 주소로 열린다. */
  (function rail() {
    var r = document.querySelector("[data-rail]");
    if (!r) return;
    var ctl = document.querySelector("[data-rail-ctl]");
    var prev = document.querySelector("[data-rail-prev]"), next = document.querySelector("[data-rail-next]");
    var step = function (dir) {
      var items = Array.prototype.slice.call(r.children);
      // 첫 화면이 놓인 자리를 0 으로 보고, 각 화면이 그 자리에 오도록 넘긴다
      var x = r.scrollLeft, base = items[0].offsetLeft;
      var target = null;
      if (dir > 0) { for (var i = 0; i < items.length; i++) { if (items[i].offsetLeft - base > x + 4) { target = items[i]; break; } } }
      else { for (var j = items.length - 1; j >= 0; j--) { if (items[j].offsetLeft - base < x - 4) { target = items[j]; break; } } }
      if (target) r.scrollTo({ left: target.offsetLeft - base, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    var sync = function () {
      var max = r.scrollWidth - r.clientWidth;
      if (ctl) ctl.hidden = max < 8;
      if (prev) prev.disabled = r.scrollLeft < 4;
      if (next) next.disabled = r.scrollLeft > max - 4;
    };
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
    r.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    var t; r.addEventListener("scroll", function () { cancelAnimationFrame(t); t = requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener("resize", sync);
    sync();

    var dlg = document.querySelector("[data-zoom-dlg]");
    if (!dlg || typeof dlg.showModal !== "function") return;
    var img = dlg.querySelector("[data-zoom-img]"), opener = null;
    r.addEventListener("click", function (e) {
      var a = e.target.closest("[data-zoom]");
      if (!a) return;
      e.preventDefault();
      var src = a.querySelector("img");
      img.src = a.getAttribute("href"); img.alt = src ? src.alt : "";
      opener = a; dlg.showModal();
    });
    var close = function () { dlg.close(); };
    dlg.querySelector("[data-zoom-x]").addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener("close", function () { img.removeAttribute("src"); if (opener) opener.focus({ preventScroll: true }); });
  })();

  (function peek() {
    var ul = document.querySelector("[data-peek]");
    if (!ul || !window.fetch) return;
    var base = ul.getAttribute("data-base") || "/board/";
    var svc = ul.getAttribute("data-service");
    var wrap = ul.closest("[data-talk]");
    var en = document.documentElement.lang === "en";
    var kinds = en ? { wish: "Wish", idea: "Idea", bug: "Bug", chat: "Hi" }
                   : { wish: "아쉬운 점", idea: "아이디어", bug: "버그", chat: "한마디" };
    var gone = function () { (wrap || ul).remove(); };
    fetch("/api/posts" + (svc ? "?service=" + encodeURIComponent(svc) : ""), { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.posts || !d.posts.length) { gone(); return; }
      if (wrap) wrap.hidden = false;
      d.posts.slice(0, 3).forEach(function (p) {
        var li = document.createElement("li"), a = document.createElement("a"), c = document.createElement("span"), t = document.createElement("span");
        a.href = base + (svc ? "?service=" + encodeURIComponent(svc) : "") + "#p" + p.id;
        c.className = "chip chip--" + p.kind; c.textContent = kinds[p.kind] || p.kind;
        t.className = "peek__t"; t.textContent = p.title;
        a.appendChild(c); a.appendChild(t);
        if (p.votes) { var f = document.createElement("span"); f.className = "peek__f"; f.textContent = (en ? "fish " : "물고기 ") + p.votes; a.appendChild(f); }
        li.appendChild(a); ul.appendChild(li);
      });
    }).catch(gone);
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
