/* 펭베이스 게시판 화면. 한국어(/board/)와 영문(/en/board/)이 같이 쓴다.
   데이터는 하나라서 어느 쪽에서든 모든 글이 보인다. 글자는 전부 textContent 로 넣는다. */
(function () {
  "use strict";

  var root = document.querySelector("[data-board]");
  if (!root) return;
  var L = document.documentElement.lang === "en" ? "en" : "ko";

  var T = {
    ko: {
      kinds: { wish: "아쉬운 점", idea: "아이디어", bug: "버그 제보", chat: "그냥 한마디" },
      services: { pengbase: "펭베이스", pengssaem: "펭쌤", pengzip: "펭집", wavrel: "Wavrel", cuenote: "큐노트",
        glim: "Glim", glasses: "렌즈 너머", light: "천장 무드등", seoul: "게임", etc: "기타" },
      status: { seen: "확인함", doing: "만드는 중", done: "해결됨" },
      anon: "익명 펭귄", admin: "운영자", pinned: "고정", comments: "댓글",
      empty: "아직 글이 없습니다. 첫 글을 남겨 주세요.", emptyFilter: "조건에 맞는 글이 없습니다.",
      more: "더 보기", back: "목록으로", loading: "불러오는 중…", del: "지우기", delAsk: "삭제 키나 비밀번호",
      delOk: "지웠습니다.", confirmDel: "확인", cancel: "그만두기", noComments: "아직 댓글이 없습니다.",
      commentPh: "댓글을 적어 주세요", send: "올리기", sending: "올리는 중…", posted: "올렸습니다.",
      keyTitle: "삭제 키를 받아 두세요", keyText: "이 글을 지울 때 필요합니다. 다시 보여 드리지 않으니 어딘가에 적어 두세요.",
      copy: "복사", copied: "복사했습니다", close: "닫기", edited: "수정됨",
      fishGive: "물고기 주기", fishGiven: "물고기 줬어요", fishTake: "물고기 거두기", fishN: function (n) { return "물고기 " + n; },
      fishHint: "공감하거나 나도 원하면 물고기를 주세요. 많이 받은 글부터 살펴봅니다.",
      err: { title: "제목은 2자에서 80자 사이로 적어 주세요.", body: "본문 길이를 확인해 주세요.", nickname: "이름은 20자까지입니다.",
        password: "비밀번호는 4자 이상으로 정해 주세요.", turnstile: "사람인지 확인하지 못했습니다. 확인 칸을 다시 눌러 주세요.",
        slow_down: "조금 뒤에 다시 써 주세요.", wrong_secret: "삭제 키나 비밀번호가 맞지 않습니다.",
        not_found: "글이 없거나 지워졌습니다.", no_db: "게시판을 준비하는 중입니다. 잠시 뒤에 다시 와 주세요.",
        network: "연결이 잠깐 끊겼습니다. 다시 시도해 주세요.", server: "잠깐 문제가 생겼습니다. 조금 뒤에 다시 시도해 주세요." },
      ago: "ko"
    },
    en: {
      kinds: { wish: "Wish", idea: "Idea", bug: "Bug report", chat: "Just saying" },
      services: { pengbase: "PENGBASE", pengssaem: "Pengssaem", pengzip: "Pengzip", wavrel: "Wavrel", cuenote: "CueNote",
        glim: "Glim", glasses: "Beyond the Lens", light: "Ceiling Light", seoul: "Games", etc: "Other" },
      status: { seen: "Seen", doing: "In progress", done: "Done" },
      anon: "Anonymous penguin", admin: "Maintainer", pinned: "Pinned", comments: "comments",
      empty: "No posts yet. Be the first to leave one.", emptyFilter: "No posts match these filters.",
      more: "Load more", back: "Back to list", loading: "Loading…", del: "Delete", delAsk: "Delete key or password",
      delOk: "Deleted.", confirmDel: "Confirm", cancel: "Cancel", noComments: "No comments yet.",
      commentPh: "Write a comment", send: "Post", sending: "Posting…", posted: "Posted.",
      keyTitle: "Keep your delete key", keyText: "You need it to delete this post. We won't show it again, so save it somewhere.",
      copy: "Copy", copied: "Copied", close: "Close", edited: "edited",
      fishGive: "Give a fish", fishGiven: "Fish given", fishTake: "Take back the fish", fishN: function (n) { return n + " fish"; },
      fishHint: "Agree or want this too? Give it a fish. Posts with the most fish get looked at first.",
      err: { title: "Titles need 2 to 80 characters.", body: "Please check the length of your text.", nickname: "Names can be up to 20 characters.",
        password: "Passwords need at least 4 characters.", turnstile: "We couldn't confirm you're human. Please tick the check again.",
        slow_down: "You're posting quickly. Please try again in a bit.", wrong_secret: "That delete key or password doesn't match.",
        not_found: "This post doesn't exist or was deleted.", no_db: "The board is getting ready. Please come back shortly.",
        network: "Connection dropped. Please try again.", server: "Something went wrong. Please try again in a bit." },
      ago: "en"
    }
  }[L];

  /* ── 작은 도우미 ───────────────────────────────────────────── */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var rtf = window.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat(T.ago, { numeric: "auto" }) : null;
  function ago(sec) {
    var d = sec - Date.now() / 1000, a = Math.abs(d);
    if (!rtf) return new Date(sec * 1000).toLocaleDateString(T.ago);
    if (a < 60) return rtf.format(Math.round(d), "second");
    if (a < 3600) return rtf.format(Math.round(d / 60), "minute");
    if (a < 86400) return rtf.format(Math.round(d / 3600), "hour");
    if (a < 86400 * 30) return rtf.format(Math.round(d / 86400), "day");
    return new Date(sec * 1000).toLocaleDateString(T.ago, { year: "numeric", month: "short", day: "numeric" });
  }
  function errText(r) { return (r && T.err[r.error]) || (r && r.message) || T.err.server; }
  function api(method, path, body) {
    return fetch(path, {
      method: method,
      headers: body ? { "content-type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin"
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: "server" }; })
        .then(function (d) { d.status = r.status; return d; });
    }, function () { return { ok: false, error: "network" }; });
  }
  function toast(msg) {
    var t = $("[data-toast]");
    if (!t) return;
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  }
  function badge(cls, text) { return h("span", "chip " + cls, text); }

  /* ── Turnstile: 폼을 열 때만 불러온다 ───────────────────────── */
  var siteKey = null, tsLoading = null;
  var cfg = api("GET", "/api/config").then(function (d) { siteKey = d.turnstile || ""; });
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (tsLoading) return tsLoading;
    tsLoading = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true; s.onload = function () { ok(window.turnstile); }; s.onerror = no;
      document.head.appendChild(s);
    });
    return tsLoading;
  }
  function mountTurnstile(box) {
    box.dataset.token = "";
    return cfg.then(function () {
      if (!siteKey) return;
      return loadTurnstile().then(function (ts) {
        box.innerHTML = "";
        box._id = ts.render(box, {
          sitekey: siteKey, language: L, theme: "light", size: "flexible",
          callback: function (tok) { box.dataset.token = tok; },
          "expired-callback": function () { box.dataset.token = ""; }
        });
      }, function () { if (local) box.dataset.token = "local"; });
    });
  }
  function resetTurnstile(box) {
    box.dataset.token = "";
    if (window.turnstile && box._id != null) try { window.turnstile.reset(box._id); } catch (e) {}
  }
  function tokenOf(box) { return box.dataset.token || (local ? "local" : ""); }

  /* ── 삭제 키 상자 ──────────────────────────────────────────── */
  var keybox = $("[data-keybox]");
  function showKey(key) {
    if (!keybox || !key) return;
    $("[data-key]", keybox).value = key;
    if (keybox.showModal) keybox.showModal(); else keybox.setAttribute("open", "");
  }
  if (keybox) {
    $("[data-copy]", keybox).addEventListener("click", function () {
      var v = $("[data-key]", keybox).value;
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () {
        toast(T.copied);
      }, function () { $("[data-key]", keybox).select(); });
    });
    $("[data-keyclose]", keybox).addEventListener("click", function () { keybox.close ? keybox.close() : keybox.removeAttribute("open"); });
  }

  /* ── 지우기 (글·댓글 공통) ─────────────────────────────────── */
  function deleteControl(kind, id, onDone) {
    var wrap = h("div", "del");
    var btn = h("button", "linkish", T.del); btn.type = "button";
    wrap.appendChild(btn);
    btn.addEventListener("click", function () {
      if (wrap.querySelector("form")) return;
      var f = h("form", "del__form");
      var inp = h("input", "inp inp--sm"); inp.type = "password"; inp.placeholder = T.delAsk;
      inp.setAttribute("aria-label", T.delAsk); inp.autocomplete = "off"; inp.required = true;
      var ok = h("button", "btn-s btn-s--ink", T.confirmDel); ok.type = "submit";
      var no = h("button", "btn-s", T.cancel); no.type = "button";
      var msg = h("p", "del__msg"); msg.setAttribute("role", "status");
      f.append(inp, ok, no, msg); wrap.appendChild(f); inp.focus();
      no.addEventListener("click", function () { f.remove(); });
      f.addEventListener("submit", function (e) {
        e.preventDefault(); ok.disabled = true;
        api("POST", "/api/" + kind + "/" + id + "/delete", { secret: inp.value }).then(function (r) {
          ok.disabled = false;
          if (r.ok) { toast(T.delOk); onDone(); } else msg.textContent = errText(r);
        });
      });
    });
    return wrap;
  }

  /* ── 공통: 이름·지우는 방법 고르기 칸 ───────────────────────── */
  function wireSecret(form) {
    var radios = form.querySelectorAll('input[name="secretMode"]');
    var pw = form.querySelector('[data-pw]');
    var sync = function () {
      var m = form.querySelector('input[name="secretMode"]:checked');
      var on = m && m.value === "password";
      pw.hidden = !on;
      pw.querySelector("input").required = on;
    };
    [].forEach.call(radios, function (r) { r.addEventListener("change", sync); });
    sync();
  }

  /* ── 목록 ──────────────────────────────────────────────────── */
  var view = $("[data-view]");
  var filters = { kind: "", service: "", status: "", q: "", sort: "" };
  var page = 1;

  var FISH = '<svg viewBox="0 0 24 14" width="20" height="12" aria-hidden="true" focusable="false"><path d="M2 7c3.5-5 9.5-6.5 14-3l5-3-1.6 6L21 13l-5-3C11.5 13.5 5.5 12 2 7z" fill="currentColor"/><circle cx="7" cy="6" r="1.1" fill="#fff"/></svg>';
  function postCard(p) {
    var a = h("a", "post" + (p.pinned ? " is-pinned" : ""));
    a.href = "#p" + p.id;
    var top = h("div", "post__chips");
    if (p.pinned) top.appendChild(badge("chip--pin", T.pinned));
    top.appendChild(badge("chip--" + p.kind, T.kinds[p.kind] || p.kind));
    top.appendChild(badge("chip--svc", T.services[p.service] || p.service));
    if (p.status) top.appendChild(badge("chip--st chip--" + p.status, T.status[p.status]));
    a.appendChild(top);
    a.appendChild(h("h3", "post__h", p.title));
    if (p.excerpt) a.appendChild(h("p", "post__p", p.excerpt));
    var meta = h("p", "post__meta");
    meta.appendChild(badge("chip--lang", p.lang.toUpperCase()));
    meta.appendChild(h("span", "", p.nickname || T.anon));
    meta.appendChild(h("span", "", ago(p.created)));
    if (p.comments) meta.appendChild(h("span", "post__cc", (L === "ko" ? T.comments + " " + p.comments : p.comments + " " + T.comments)));
    if (p.votes) { var fs = h("span", "post__fish" + (p.voted ? " is-mine" : "")); fs.innerHTML = FISH; fs.appendChild(h("span", "", String(p.votes))); fs.setAttribute("aria-label", T.fishN(p.votes)); meta.appendChild(fs); }
    a.appendChild(meta);
    return a;
  }

  function query() {
    var q = new URLSearchParams();
    Object.keys(filters).forEach(function (k) { if (filters[k]) q.set(k, filters[k]); });
    q.set("page", page);
    return q.toString();
  }

  function renderList(reset) {
    if (reset) { page = 1; view.innerHTML = ""; }
    root.classList.remove("is-reading");
    var list = view.querySelector(".posts");
    if (!list) { list = h("div", "posts"); view.appendChild(list); }
    var more = view.querySelector("[data-more]");
    if (more) more.remove();
    var wait = h("p", "note", T.loading); view.appendChild(wait);
    api("GET", "/api/posts?" + query()).then(function (r) {
      wait.remove();
      if (!r.ok) { view.appendChild(h("p", "note note--err", errText(r))); return; }
      if (!r.posts.length && page === 1) {
        var any = Object.keys(filters).some(function (k) { return filters[k]; });
        view.appendChild(h("p", "note note--empty", any ? T.emptyFilter : T.empty));
        return;
      }
      r.posts.forEach(function (p) { list.appendChild(postCard(p)); });
      if (r.more) {
        var b = h("button", "btn-s btn-s--wide", T.more); b.type = "button"; b.setAttribute("data-more", "");
        b.addEventListener("click", function () { page++; renderList(false); });
        view.appendChild(b);
      }
    });
  }


  function fishButton(p) {
    var box = h("div", "rfish");
    var b = h("button", "rfish__b"); b.type = "button";
    b.innerHTML = FISH.replace('width="20" height="12"', 'width="30" height="18"');
    var lab = h("span", "rfish__l"), n = h("span", "rfish__n");
    b.appendChild(lab); b.appendChild(n);
    var live = h("span", "sr"); live.setAttribute("aria-live", "polite");
    var paint = function () {
      b.setAttribute("aria-pressed", p.voted ? "true" : "false");
      lab.textContent = p.voted ? T.fishGiven : T.fishGive;
      n.textContent = p.votes || 0;
      b.setAttribute("aria-label", (p.voted ? T.fishTake : T.fishGive) + " · " + T.fishN(p.votes || 0));
    };
    paint();
    b.addEventListener("click", function () {
      if (b.disabled) return;
      b.disabled = true;
      var was = { voted: p.voted, votes: p.votes || 0 };
      p.voted = !p.voted; p.votes = was.votes + (p.voted ? 1 : -1); paint();
      if (p.voted) { b.classList.remove("is-pop"); void b.offsetWidth; b.classList.add("is-pop"); }
      api("POST", "/api/posts/" + p.id + "/vote").then(function (r) {
        if (!r.ok) { p.voted = was.voted; p.votes = was.votes; paint(); live.textContent = errText(r); }
        else { p.voted = r.voted; p.votes = r.votes; paint(); live.textContent = T.fishN(r.votes); }
        b.disabled = false;
      });
    });
    box.appendChild(b); box.appendChild(h("p", "rfish__p", T.fishHint)); box.appendChild(live);
    return box;
  }

  /* ── 글 하나 ───────────────────────────────────────────────── */
  function renderPost(id) {
    root.classList.add("is-reading");
    view.innerHTML = "";
    var back = h("a", "back", T.back); back.href = "#";
    view.appendChild(back);
    var wait = h("p", "note", T.loading); view.appendChild(wait);
    api("GET", "/api/posts/" + id).then(function (r) {
      wait.remove();
      if (!r.ok) { view.appendChild(h("p", "note note--err", errText(r))); return; }
      var p = r.post;
      var art = h("article", "read");
      var chips = h("div", "post__chips");
      if (p.pinned) chips.appendChild(badge("chip--pin", T.pinned));
      chips.appendChild(badge("chip--" + p.kind, T.kinds[p.kind]));
      chips.appendChild(badge("chip--svc", T.services[p.service]));
      if (p.status) chips.appendChild(badge("chip--st chip--" + p.status, T.status[p.status]));
      art.appendChild(chips);
      var title = h("h2", "read__h", p.title); title.tabIndex = -1;
      art.appendChild(title);
      var meta = h("p", "post__meta");
      meta.appendChild(badge("chip--lang", p.lang.toUpperCase()));
      meta.appendChild(h("span", "", p.nickname || T.anon));
      meta.appendChild(h("span", "", ago(p.created)));
      if (p.updated > p.created + 60) meta.appendChild(h("span", "", T.edited));
      art.appendChild(meta);
      art.appendChild(h("div", "read__body", p.body));
      art.appendChild(fishButton(p));
      art.appendChild(deleteControl("posts", p.id, function () { location.hash = ""; }));
      view.appendChild(art);
      document.title = p.title + " — PENGBASE";

      /* 댓글 */
      var sec = h("section", "cmts");
      sec.appendChild(h("h3", "cmts__h", (L === "ko" ? T.comments + " " : "Comments ") + r.comments.length));
      if (!r.comments.length) sec.appendChild(h("p", "note", T.noComments));
      r.comments.forEach(function (c) {
        var it = h("div", "cmt" + (c.admin ? " cmt--admin" : ""));
        var m = h("p", "cmt__meta");
        if (c.admin) { var ic = h("img", "cmt__ico"); ic.src = "/assets/art/head-180.webp"; ic.alt = ""; ic.width = 22; ic.height = 22; m.appendChild(ic); }
        m.appendChild(h("b", "", c.admin ? T.admin : (c.nickname || T.anon)));
        if (c.lang) m.appendChild(badge("chip--lang", c.lang.toUpperCase()));
        m.appendChild(h("span", "", ago(c.created)));
        it.appendChild(m);
        it.appendChild(h("div", "cmt__body", c.body));
        if (!c.admin) it.appendChild(deleteControl("comments", c.id, function () { renderPost(id); }));
        sec.appendChild(it);
      });

      var form = $("[data-tpl-comment]").content.firstElementChild.cloneNode(true);
      sec.appendChild(form);
      view.appendChild(sec);
      wireSecret(form);
      var ts = form.querySelector("[data-ts]");
      mountTurnstile(ts);
      var msg = form.querySelector("[data-msg]");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var fd = new FormData(form), btn = form.querySelector("[type=submit]");
        btn.disabled = true; btn.textContent = T.sending; msg.textContent = "";
        api("POST", "/api/posts/" + id + "/comments", {
          body: fd.get("body"), nickname: fd.get("nickname"), lang: L,
          secretMode: fd.get("secretMode"), password: fd.get("password"), turnstile: tokenOf(ts)
        }).then(function (res) {
          btn.disabled = false; btn.textContent = T.send;
          if (!res.ok) { msg.textContent = errText(res); resetTurnstile(ts); return; }
          toast(T.posted);
          renderPost(id);
          if (res.deleteKey) showKey(res.deleteKey);
        });
      });
      title.focus({ preventScroll: true });
      window.scrollTo({ top: root.offsetTop - 70, behavior: "auto" });
    });
  }

  /* ── 글쓰기 ────────────────────────────────────────────────── */
  var composer = $("[data-composer]");
  var cform = composer && composer.querySelector("form");
  function openComposer() {
    if (!composer) return;
    if (composer.showModal) composer.showModal(); else composer.setAttribute("open", "");
    mountTurnstile(cform.querySelector("[data-ts]"));
    setTimeout(function () { cform.querySelector('[name="title"]').focus(); }, 30);
  }
  function closeComposer() { composer.close ? composer.close() : composer.removeAttribute("open"); }
  (function () {
    var fab = document.querySelector("[data-fab]"), band = document.querySelector(".band");
    if (!fab || !band || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) { fab.hidden = es[0].isIntersecting; }).observe(band);
  })();
  [].forEach.call(document.querySelectorAll("[data-write]"), function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); openComposer(); });
  });
  if (cform) {
    wireSecret(cform);
    $("[data-close]", composer).addEventListener("click", closeComposer);
    composer.addEventListener("click", function (e) { if (e.target === composer) closeComposer(); });
    var counter = cform.querySelector("[data-count]"), ta = cform.querySelector('[name="body"]');
    ta.addEventListener("input", function () { counter.textContent = ta.value.length + " / 4000"; });
    cform.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(cform), btn = cform.querySelector("[type=submit]"), msg = cform.querySelector("[data-msg]");
      var ts = cform.querySelector("[data-ts]");
      btn.disabled = true; btn.textContent = T.sending; msg.textContent = "";
      api("POST", "/api/posts", {
        title: fd.get("title"), body: fd.get("body"), nickname: fd.get("nickname"),
        kind: fd.get("kind"), service: fd.get("service"), lang: L,
        secretMode: fd.get("secretMode"), password: fd.get("password"), turnstile: tokenOf(ts)
      }).then(function (r) {
        btn.disabled = false; btn.textContent = T.send;
        if (!r.ok) { msg.textContent = errText(r); resetTurnstile(ts); return; }
        cform.reset(); counter.textContent = "0 / 4000"; wireSecret(cform);
        closeComposer();
        toast(T.posted);
        location.hash = "#p" + r.id;
        if (r.deleteKey) showKey(r.deleteKey);
      });
    });
  }

  /* ── 거르기 ────────────────────────────────────────────────── */
  [].forEach.call(document.querySelectorAll("[data-kind]"), function (b) {
    b.addEventListener("click", function () {
      filters.kind = b.getAttribute("data-kind");
      [].forEach.call(document.querySelectorAll("[data-kind]"), function (x) { x.setAttribute("aria-pressed", x === b); });
      if (location.hash) location.hash = ""; else renderList(true);
    });
  });
  [["[data-f-service]", "service"], ["[data-f-status]", "status"], ["[data-f-sort]", "sort"]].forEach(function (pair) {
    var el = $(pair[0]);
    if (el) el.addEventListener("change", function () { filters[pair[1]] = el.value; if (location.hash) location.hash = ""; else renderList(true); });
  });
  var sf = $("[data-search]");
  if (sf) sf.addEventListener("submit", function (e) {
    e.preventDefault(); filters.q = sf.querySelector("input").value.trim();
    if (location.hash) location.hash = ""; else renderList(true);
  });

  /* ── 주소 ──────────────────────────────────────────────────── */
  var baseTitle = document.title;
  // 소개 페이지에서 ?service=펭쌤 처럼 들어오면 그 서비스 글만 보이고, 새 글도 그 서비스로 시작한다
  (function () {
    var svc = new URLSearchParams(location.search).get("service");
    if (!svc || !T.services[svc]) return;
    filters.service = svc;
    var fs = $("[data-f-service]"); if (fs) fs.value = svc;
    var cs = document.querySelector('[data-composer] [name="service"]'); if (cs) cs.value = svc;
  })();
  function route() {
    var m = location.hash.match(/^#p(\d+)$/);
    if (m) renderPost(+m[1]);
    else { document.title = baseTitle; renderList(true); }
  }
  window.addEventListener("hashchange", route);
  if (location.hash === "#write") { history.replaceState(null, "", location.pathname); route(); openComposer(); }
  else route();
})();
