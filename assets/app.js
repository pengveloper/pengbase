/* 펭베이스 — 자바스크립트가 없어도 페이지는 그대로 읽힌다.
   여기서 하는 일은 둘뿐이다: 들어올 때 살짝 떠오르게, 그리고 현재 구역 표시. */
(function () {
  "use strict";

  var reduce = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 구역이 보일 때 한 번 떠오른다 ─────────────────────────── */
  (function reveal() {
    var targets = document.querySelectorAll(
      ".lane, .card, .logz, .way, .hero__h, .hero__p, .hero__cta"
    );
    if (!targets.length) return;

    if (reduce || !("IntersectionObserver" in window)) {
      [].forEach.call(targets, function (el) { el.classList.add("is-in"); });
      return;
    }

    [].forEach.call(targets, function (el, i) {
      el.classList.add("reveal");
      /* 같은 줄에 선 것들이 차례로 올라오도록 아주 짧게 어긋내기 */
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + "ms";
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    [].forEach.call(targets, function (el) { io.observe(el); });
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
    if (!secs.length) return;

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
