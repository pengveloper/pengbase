/* 큐노트 랜딩 — 체험 데모와 'Chrome에 추가' 버튼 표시.
   공용 모션·헤더는 ../assets/shared/legacy.js 가 담당하고, 이 파일은 이 페이지 전용입니다.
   데모에 쓰는 강의와 자막은 설명을 위해 지어낸 것입니다. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 'Chrome에 추가' — config.js 에 주소가 들어오면 켜진다 ── */
  (function store() {
    var cfg = window.CUENOTE_CONFIG || {};
    var url = typeof cfg.CHROME_STORE_URL === "string" ? cfg.CHROME_STORE_URL.trim() : "";
    var live = url.indexOf("https://") === 0;
    [].forEach.call(document.querySelectorAll('[data-cn="store"]'), function (a) {
      if (!live) return;
      a.setAttribute("href", url);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
      a.removeAttribute("hidden");
    });
    if (!live) return;
    [].forEach.call(document.querySelectorAll('[data-cn="storenote"]'), function (el) {
      el.setAttribute("hidden", "");
    });
    [].forEach.call(document.querySelectorAll('[data-cn="storelive"]'), function (el) {
      el.removeAttribute("hidden");
    });
  })();

  /* ── 체험 데모 ──────────────────────────────────────────── */
  (function demo() {
    var root = document.getElementById("demo");
    if (!root) return;

    var TOTAL = 850;                                   /* 예시 강의 길이 14:10 */
    var TITLE = "예시 강의 · 커피 추출을 바꾸는 세 가지";
    var scenes = [].slice.call(root.querySelectorAll(".cn-scene"));
    var groups = [].slice.call(root.querySelectorAll(".cn-group"));
    var sums = [].slice.call(root.querySelectorAll(".cn-sum__item"));
    var lines = [].slice.call(root.querySelectorAll(".cn-line"));
    var clock = root.querySelector('[data-cn="clock"]');
    var head = root.querySelector('[data-cn="head"]');
    var srcch = root.querySelector('[data-cn="srcch"]');
    var body = root.querySelector('[data-cn="notebody"]');
    var count = root.querySelector('[data-cn="count"]');
    var mdBtn = root.querySelector('[data-cn="md"]');
    var mdOut = root.querySelector('[data-cn="mdout"]');
    var clearBtn = root.querySelector('[data-cn="clear"]');
    var copyBtn = root.querySelector('[data-cn="copy"]');
    var hint = root.querySelector('[data-cn="hint"]');
    var srcPane = root.querySelector(".cn-src");
    if (!scenes.length || scenes.length !== groups.length) return;

    var at = 0;            /* 지금 보고 있는 장 */
    var quotes = [];       /* [{ t:"01:05", text:"…" }] */

    function mmss(sec) {
      var m = Math.floor(sec / 60), s = Math.round(sec % 60);
      return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }

    /* 재생 위치 — 숫자와 막대만 움직인다(실제 재생은 아니다) */
    function setTime(sec) {
      if (clock) clock.textContent = mmss(sec) + " / " + mmss(TOTAL);
      if (head) head.style.setProperty("--p", ((sec / TOTAL) * 100).toFixed(2) + "%");
      highlight(sec);
    }

    /* 지금 위치에 해당하는 원문 한 줄만 강조한다 */
    function highlight(sec) {
      var pick = null;
      [].forEach.call(groups[at].querySelectorAll(".cn-line"), function (li) {
        var t = +li.querySelector(".cn-line__t").getAttribute("data-at");
        if (t <= sec + 0.5) pick = li;
      });
      if (!pick) pick = groups[at].querySelector(".cn-line");
      lines.forEach(function (li) { li.classList.toggle("is-key", li === pick); });
    }

    function setChapter(i) {
      at = i;
      scenes.forEach(function (el, n) {
        if (n === i) el.removeAttribute("hidden"); else el.setAttribute("hidden", "");
      });
      groups.forEach(function (el, n) {
        if (n === i) { el.removeAttribute("hidden"); el.classList.add("is-on"); }
        else { el.setAttribute("hidden", ""); el.classList.remove("is-on"); }
      });
      sums.forEach(function (b, n) {
        b.classList.toggle("is-on", n === i);
        b.setAttribute("aria-pressed", n === i ? "true" : "false");
      });
      var ch = scenes[i].querySelector(".cn-scene__ch");
      if (srcch && ch) srcch.textContent = ch.textContent;
    }

    /* 요점을 누르면: 그 장으로 + 그 시간으로 + 원문이 그 대목으로 */
    sums.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        setChapter(i);
        setTime(+btn.getAttribute("data-at"));
        if (srcPane && window.innerWidth < 1040) {
          srcPane.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
        }
      });
    });

    /* 원문의 시간을 눌러도 같은 방식으로 움직인다 */
    lines.forEach(function (li) {
      var t = li.querySelector(".cn-line__t");
      var q = li.querySelector(".cn-line__q");
      if (t) t.addEventListener("click", function () { setTime(+t.getAttribute("data-at")); });
      if (q) q.addEventListener("click", function () { quote(li, q); });
    });

    /* ── 메모에 인용 ───────────────────────────── */
    function quote(li, btn) {
      var t = li.querySelector(".cn-line__t").textContent.trim();
      var text = li.querySelector("p").textContent.trim();
      if (quotes.some(function (x) { return x.t === t; })) return;
      quotes.push({ t: t, text: text });
      btn.textContent = "메모에 있음";
      btn.classList.add("is-done");
      btn.disabled = true;
      render();
    }

    function render() {
      if (!body) return;
      body.textContent = "";
      if (count) count.textContent = String(quotes.length);

      if (!quotes.length) {
        var e = document.createElement("p");
        e.className = "cn-note__empty";
        e.appendChild(document.createTextNode("요점을 누른 뒤, 원문에서 "));
        var b = document.createElement("b");
        b.textContent = "메모에 인용";
        e.appendChild(b);
        e.appendChild(document.createTextNode("을 눌러 보세요."));
        e.appendChild(document.createElement("br"));
        e.appendChild(document.createTextNode("시간과 출처가 함께 들어옵니다."));
        body.appendChild(e);
      } else {
        var wrap = document.createElement("div");
        wrap.className = "cn-quotes";
        quotes.forEach(function (x) {
          var box = document.createElement("div");
          box.className = "cn-quote";
          var p = document.createElement("p");
          p.textContent = "“" + x.text + "”";
          var src = document.createElement("span");
          src.className = "cn-quote__src";
          src.textContent = TITLE + " — " + x.t;
          box.appendChild(p);
          box.appendChild(src);
          wrap.appendChild(box);
        });
        body.appendChild(wrap);
      }
      if (mdOut && !mdOut.hidden) mdOut.textContent = markdown();
    }

    function markdown() {
      if (!quotes.length) return "# 커피 추출을 바꾸는 세 가지\n\n(아직 인용한 줄이 없습니다)";
      var out = ["# 커피 추출을 바꾸는 세 가지", "출처: " + TITLE, ""];
      quotes.forEach(function (x) {
        out.push("> " + x.text, "> — " + x.t, "");
      });
      return out.join("\n").replace(/\n+$/, "\n");
    }

    if (mdBtn && mdOut) {
      mdBtn.addEventListener("click", function () {
        var open = mdOut.hidden;
        if (open) { mdOut.textContent = markdown(); mdOut.removeAttribute("hidden"); }
        else { mdOut.setAttribute("hidden", ""); }
        mdBtn.setAttribute("aria-pressed", open ? "true" : "false");
        mdBtn.textContent = open ? "Markdown 닫기" : "Markdown으로 보기";
      });
    }

    /* 메모를 Markdown 그대로 클립보드에 — 세 번째 쓰임을 직접 해 보게 한다 */
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        function done(msg) {
          if (!hint) return;
          hint.textContent = msg;
          clearTimeout(copyBtn._t);
          copyBtn._t = setTimeout(function () { hint.textContent = ""; }, 4000);
        }
        if (!quotes.length) { done("인용한 줄이 아직 없습니다. 원문에서 한 줄 골라 보세요."); return; }
        var text = markdown();
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
          document.body.appendChild(ta);
          ta.select();
          var okCopy = false;
          try { okCopy = document.execCommand("copy"); } catch (e) { okCopy = false; }
          document.body.removeChild(ta);
          done(okCopy ? "복사했습니다. 쓰시는 AI에 붙여 보세요."
                      : "복사하지 못했습니다. ‘Markdown으로 보기’에서 직접 긁어 주세요.");
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            done("복사했습니다. 쓰시는 AI에 붙여 보세요.");
          })["catch"](fallback);
        } else { fallback(); }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        quotes = [];
        if (hint) hint.textContent = "";
        lines.forEach(function (li) {
          var q = li.querySelector(".cn-line__q");
          if (!q) return;
          q.textContent = "메모에 인용";
          q.classList.remove("is-done");
          q.disabled = false;
        });
        render();
      });
    }

    /* 첫 상태 — 1장, 첫 요점의 시간 */
    setChapter(0);
    setTime(+sums[0].getAttribute("data-at"));
  })();

  /* ── 보관함 '원문 속 문장' 검색 데모 (1.7.0) ──
     자료와 자막은 설명을 위해 지어낸 것입니다. */
  (function findDemo() {
    var root = document.getElementById("find");
    if (!root) return;

    var qEl     = root.querySelector('[data-fd="q"]');
    var clearEl = root.querySelector('[data-fd="clear"]');
    var resEl   = root.querySelector('[data-fd="results"]');
    var statEl  = root.querySelector('[data-fd="stat"]');
    var linesEl = root.querySelector('[data-fd="lines"]');
    var srcTEl  = root.querySelector('[data-fd="srctitle"]');
    var footEl  = root.querySelector('[data-fd="foot"]');
    var chips   = [].slice.call(root.querySelectorAll('[data-fd="chip"]'));
    var scopes  = [].slice.call(root.querySelectorAll('[data-fd="scope"]'));
    if (!qEl || !resEl || !linesEl) return;

    var DOCS = [
      {
        title: "작은 방에 책상 놓기", kind: "자막", len: "14:10",
        points: [
          "벽 길이와 전원 위치를 먼저 적는다",
          "가구는 문이 열리는 길을 피해 놓는다",
          "모니터 상단을 눈높이에 맞춘다"
        ],
        lines: [
          { t: "0:00", x: "방을 바꾸기 전에 벽 길이와 콘센트 위치를 종이에 적습니다." },
          { t: "0:28", x: "서랍과 문을 끝까지 열어 보고, 열리는 만큼 바닥에 선을 그립니다." },
          { t: "1:05", x: "바닥에 책상 자리를 표시하고 걸어 다니는 동선을 확인합니다." },
          { t: "2:12", x: "창이 있는 벽은 비워 두는 편이 낫습니다. 낮에는 화면이 반사됩니다." },
          { t: "3:47", x: "콘센트가 먼 자리라면 멀티탭 길이를 먼저 재 두세요." }
        ]
      },
      {
        title: "작은 집 수납 다시 짜기", kind: "유튜브", len: "22:40",
        points: [
          "한 해 동안 안 꺼낸 물건은 상자로",
          "높은 칸에는 가벼운 것만"
        ],
        lines: [
          { t: "3:40",  x: "한 해 동안 한 번도 꺼내지 않은 물건은 상자에 담고 날짜를 적습니다." },
          { t: "7:15",  x: "서랍 안은 칸을 나눠야 합니다. 칸이 없으면 결국 한 칸에 다 쌓입니다." },
          { t: "11:02", x: "높은 칸에는 가벼운 것만 올립니다. 꺼내다 떨어뜨리면 다칩니다." },
          { t: "15:30", x: "문이 달린 수납은 자주 쓰는 물건에는 맞지 않습니다." }
        ]
      },
      {
        title: "책상 높이와 앉는 자세", kind: "PDF", len: "18쪽",
        points: [
          "팔꿈치가 90도 되는 높이가 기준",
          "모니터 상단이 눈높이"
        ],
        lines: [
          { t: "4쪽",  x: "팔꿈치가 90도가 되는 높이가 기준입니다. 책상보다 의자를 먼저 맞춥니다." },
          { t: "9쪽",  x: "모니터 상단이 눈높이와 같거나 조금 아래에 오게 둡니다." },
          { t: "14쪽", x: "발이 바닥에 닿지 않으면 발받침을 씁니다." }
        ]
      }
    ];

    var scope = "meta";
    var query = "";
    var pick  = null;

    function esc(t) {
      return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function hl(text, q) {
      var safe = esc(text);
      if (!q) return safe;
      var pat = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return safe.replace(new RegExp(pat, "g"), function (m) { return "<mark>" + m + "</mark>"; });
    }

    /* 검색 — [{ d:자료index, rows:[{ i, t, x }] }] */
    function search(q) {
      var out = [];
      if (!q) return out;
      DOCS.forEach(function (doc, di) {
        var rows = [];
        if (scope === "src") {
          doc.lines.forEach(function (ln, i) {
            if (ln.x.indexOf(q) !== -1) rows.push({ i: i, t: ln.t, x: ln.x });
          });
        } else {
          if (doc.title.indexOf(q) !== -1) rows.push({ i: -1, t: "제목", x: doc.title });
          doc.points.forEach(function (p) {
            if (p.indexOf(q) !== -1) rows.push({ i: -1, t: "요점", x: p });
          });
        }
        if (rows.length) out.push({ d: di, rows: rows });
      });
      return out;
    }

    function openDoc(di, li) {
      pick = { d: di, i: li };
      var doc = DOCS[di];
      srcTEl.textContent = doc.title + " · " + doc.kind;
      linesEl.innerHTML = doc.lines.map(function (ln, i) {
        return '<li class="' + (i === li ? "is-hit" : "") + '">' +
               '<span class="fnd__ln mono">' + esc(ln.t) + "</span>" +
               "<p>" + hl(ln.x, query) + "</p></li>";
      }).join("");
      footEl.textContent = li >= 0
        ? "실제 작업실에서는 이 줄을 누르면 " + doc.lines[li].t + " 장면으로 넘어가고, 그대로 메모에 인용할 수 있습니다."
        : "요점에서 찾은 자료입니다. 원문 전체를 펼쳐 두었습니다.";
      [].forEach.call(resEl.querySelectorAll(".fnd__hit"), function (b) {
        var on = +b.getAttribute("data-d") === di && +b.getAttribute("data-i") === li;
        b.classList.toggle("is-on", on);
        if (on) { b.setAttribute("aria-current", "true"); } else { b.removeAttribute("aria-current"); }
      });
    }

    function resetSrc(msg) {
      pick = null;
      srcTEl.textContent = "왼쪽에서 결과를 고르면 열립니다";
      linesEl.innerHTML =
        '<li class="fnd__idle"><p>' + esc(msg || "아직 고른 줄이 없습니다.") + "</p>" +
        "<p>‘서랍’을 눌러 보시면, 제목·메모·요점에서는 안 나오고 <b>원문 속 문장</b>에서만 나옵니다.</p></li>";
      footEl.textContent = "실제 작업실에서는 결과를 누르면 그 자료가 열리고, 해당 줄이 표시된 채로 멈춥니다.";
    }

    function render() {
      var hits = search(query);
      clearEl.hidden = !query;
      chips.forEach(function (c) { c.classList.toggle("is-on", c.getAttribute("data-q") === query); });

      if (!query) {
        resEl.innerHTML = "";
        statEl.textContent = "검색어를 넣어 보세요";
        resetSrc();
        return;
      }

      var n = hits.reduce(function (a, g) { return a + g.rows.length; }, 0);
      if (!n) {
        statEl.textContent = "결과 0개";
        var other = scope === "meta" ? "원문 속 문장" : "제목·메모·요점";
        var elsewhere = (function () {
          var keep = scope; scope = (scope === "meta" ? "src" : "meta");
          var c = search(query).reduce(function (a, g) { return a + g.rows.length; }, 0);
          scope = keep; return c;
        })();
        resEl.innerHTML =
          '<li class="fnd__none">‘' + esc(query) + "’은(는) <b>" +
          (scope === "meta" ? "제목·메모·요점" : "원문 속 문장") + "</b>에 없습니다." +
          (elsewhere
            ? " 대신 <b>" + other + "</b>에 " + elsewhere + "곳 있습니다." +
              '<br><button type="button" class="fnd__swap" data-fd="swap">' + other + "에서 찾기</button>"
            : " 다른 단어로 해 보세요.") +
          "</li>";
        resetSrc("‘" + query + "’은(는) 여기서 안 나옵니다.");
        return;
      }

      statEl.textContent = "자료 " + hits.length + "개에서 " + n + "곳";
      resEl.innerHTML = hits.map(function (g) {
        var doc = DOCS[g.d];
        return '<li class="fnd__group"><p class="fnd__gtitle">' + esc(doc.title) +
          "<span>" + esc(doc.kind) + " · " + esc(doc.len) + "</span></p><ul>" +
          g.rows.map(function (r) {
            return '<li><button type="button" class="fnd__hit" data-d="' + g.d + '" data-i="' + r.i + '">' +
              '<span class="fnd__t mono">' + esc(r.t) + "</span>" +
              '<span class="fnd__txt">' + hl(r.x, query) + "</span></button></li>";
          }).join("") + "</ul></li>";
      }).join("");

      /* 결과가 하나뿐이면 바로 열어 준다 */
      if (n === 1) {
        var only = resEl.querySelector(".fnd__hit");
        if (only) openDoc(+only.getAttribute("data-d"), +only.getAttribute("data-i"));
      } else {
        resetSrc("결과 중 하나를 누르면 그 줄이 열립니다.");
      }
    }

    function setScope(next) {
      scope = next;
      scopes.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-s") === next ? "true" : "false");
      });
      render();
    }

    function setQuery(v, focus) {
      query = (v || "").trim();
      if (qEl.value !== v) qEl.value = v;
      render();
      if (focus) qEl.focus();
    }

    qEl.addEventListener("input", function () { setQuery(qEl.value, false); });
    clearEl.addEventListener("click", function () { setQuery("", true); });
    chips.forEach(function (c) {
      c.addEventListener("click", function () { setQuery(c.getAttribute("data-q"), false); });
    });
    scopes.forEach(function (b) {
      b.addEventListener("click", function () { setScope(b.getAttribute("data-s")); });
    });

    resEl.addEventListener("click", function (e) {
      var swap = e.target.closest ? e.target.closest('[data-fd="swap"]') : null;
      if (swap) { setScope(scope === "meta" ? "src" : "meta"); return; }
      var hit = e.target.closest ? e.target.closest(".fnd__hit") : null;
      if (hit) openDoc(+hit.getAttribute("data-d"), +hit.getAttribute("data-i"));
    });

    /* 위아래 화살표로 결과 사이를 옮긴다 */
    resEl.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var all = [].slice.call(resEl.querySelectorAll(".fnd__hit"));
      var at = all.indexOf(document.activeElement);
      if (at === -1) return;
      var to = all[at + (e.key === "ArrowDown" ? 1 : -1)];
      if (!to) return;
      e.preventDefault();
      to.focus();
    });

    render();
  })();
})();
