/* 펭베이스 게시판 관리. Cloudflare Access 로 들어온 관리자만 API 가 답한다.
   글·댓글 수정, 숨기기, 고정, 처리 상태, 운영자 댓글, 지우기. */
(function () {
  "use strict";
  var root = document.querySelector("[data-admin]");
  if (!root) return;

  var KINDS = { wish: "아쉬운 점", idea: "아이디어", bug: "버그 제보", chat: "그냥 한마디" };
  var SERVICES = { pengbase: "펭베이스", pengssaem: "펭쌤", pengzip: "펭집", wavrel: "Wavrel", cuenote: "큐노트",
    glim: "Glim", glasses: "렌즈 너머", light: "천장 무드등", seoul: "Seoul Survivor", etc: "기타" };
  var STATUS = { "": "상태 없음", seen: "확인함", doing: "만드는 중", done: "해결됨" };

  var $ = function (s, el) { return (el || document).querySelector(s); };
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function api(method, path, body) {
    return fetch(path, { method: method, headers: body ? { "content-type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" })
      .then(function (r) { return r.json().catch(function () { return { ok: false, message: "응답을 읽지 못했습니다 (" + r.status + ")" }; }); },
        function () { return { ok: false, message: "연결이 끊겼습니다." }; });
  }
  function toast(msg) { var t = $("[data-toast]"); t.textContent = msg; t.classList.add("is-on"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("is-on"); }, 2400); }
  function when(sec) { return new Date(sec * 1000).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" }); }
  function select(map, value) {
    var s = h("select", "inp inp--sm");
    Object.keys(map).forEach(function (k) { var o = h("option", "", map[k]); o.value = k; if (k === value) o.selected = true; s.appendChild(o); });
    return s;
  }
  function btn(text, cls) { var b = h("button", "btn-s" + (cls ? " " + cls : ""), text); b.type = "button"; return b; }

  var list = $("[data-list]"), more = $("[data-more]"), page = 1;
  var f = { vis: "", status: "", q: "" };

  function load(reset) {
    if (reset) { page = 1; list.innerHTML = ""; }
    var q = new URLSearchParams({ page: page });
    if (f.status) q.set("status", f.status);
    if (f.q) q.set("q", f.q);
    api("GET", "/api/admin/posts?" + q).then(function (r) {
      if (!r.ok) { list.appendChild(h("p", "note note--err", r.message || "불러오지 못했습니다.")); return; }
      var rows = r.posts.filter(function (p) { return f.vis === "hidden" ? p.hidden : f.vis === "shown" ? !p.hidden : true; });
      if (!rows.length && page === 1) list.appendChild(h("p", "note note--empty", "글이 없습니다."));
      rows.forEach(function (p) { list.appendChild(row(p)); });
      more.hidden = !r.more;
    });
  }

  function row(p) {
    var box = h("article", "arow" + (p.hidden ? " is-hidden" : "") + (p.pinned ? " is-pinned" : ""));
    var head = h("div", "arow__head");
    var title = h("button", "arow__t", "#" + p.id + "  " + p.title); title.type = "button";
    head.appendChild(title);
    var meta = h("p", "post__meta");
    meta.appendChild(h("span", "chip chip--lang", p.lang.toUpperCase()));
    meta.appendChild(h("span", "chip chip--" + p.kind, KINDS[p.kind]));
    meta.appendChild(h("span", "chip chip--svc", SERVICES[p.service]));
    if (p.hidden) meta.appendChild(h("span", "chip chip--bug", "숨김"));
    if (p.pinned) meta.appendChild(h("span", "chip chip--pin", "고정"));
    meta.appendChild(h("span", "", (p.nickname || "익명") + " · " + when(p.created) + " · 댓글 " + p.comments));
    head.appendChild(meta);
    box.appendChild(head);

    /* 빠른 조작 */
    var bar = h("div", "arow__bar");
    var st = select(STATUS, p.status); st.setAttribute("aria-label", "처리 상태");
    st.addEventListener("change", function () { patch(p.id, { status: st.value }, "상태를 바꿨습니다."); });
    var pin = btn(p.pinned ? "고정 풀기" : "고정");
    pin.addEventListener("click", function () { patch(p.id, { pinned: !p.pinned }, p.pinned ? "고정을 풀었습니다." : "고정했습니다.", true); });
    var hide = btn(p.hidden ? "다시 보이기" : "숨기기");
    hide.addEventListener("click", function () { patch(p.id, { hidden: !p.hidden }, p.hidden ? "다시 보이게 했습니다." : "숨겼습니다.", true); });
    var del = btn("지우기", "btn-s--danger");
    del.addEventListener("click", function () {
      if (del.dataset.arm !== "1") { del.dataset.arm = "1"; del.textContent = "한 번 더 누르면 지웁니다"; setTimeout(function () { del.dataset.arm = ""; del.textContent = "지우기"; }, 4000); return; }
      api("DELETE", "/api/admin/posts/" + p.id).then(function (r) { if (r.ok) { toast("지웠습니다."); box.remove(); } else toast(r.message); });
    });
    bar.append(st, pin, hide, del);
    box.appendChild(bar);

    var detail = h("div", "arow__detail"); detail.hidden = true;
    box.appendChild(detail);
    title.addEventListener("click", function () {
      detail.hidden = !detail.hidden;
      if (!detail.hidden) openDetail(p.id, detail);
    });
    return box;
  }

  function patch(id, body, msg, reload) {
    api("PATCH", "/api/admin/posts/" + id, body).then(function (r) {
      if (r.ok) { toast(msg); if (reload) load(true); } else toast(r.message || "바꾸지 못했습니다.");
    });
  }

  function openDetail(id, el) {
    el.innerHTML = "";
    el.appendChild(h("p", "note", "불러오는 중…"));
    api("GET", "/api/admin/posts/" + id).then(function (r) {
      el.innerHTML = "";
      if (!r.ok) { el.appendChild(h("p", "note note--err", r.message)); return; }
      var p = r.post;
      var form = h("form", "form");
      var t = h("input", "inp"); t.value = p.title; t.maxLength = 80; t.setAttribute("aria-label", "제목");
      var b = h("textarea", "inp"); b.value = p.body; b.rows = 6; b.maxLength = 4000; b.setAttribute("aria-label", "본문");
      var k = select(KINDS, p.kind); k.setAttribute("aria-label", "글 종류");
      var s = select(SERVICES, p.service); s.setAttribute("aria-label", "서비스");
      var rowEl = h("div", "form__row"); rowEl.append(k, s);
      var save = h("button", "btn-s btn-s--ink", "글 고치기 저장"); save.type = "submit";
      var go = h("div", "form__go"); go.appendChild(save);
      form.append(t, rowEl, b, go);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        api("PATCH", "/api/admin/posts/" + id, { title: t.value, body: b.value, kind: k.value, service: s.value })
          .then(function (res) { toast(res.ok ? "고쳤습니다." : (res.message || "고치지 못했습니다.")); if (res.ok) load(true); });
      });
      el.appendChild(form);

      var cs = h("div", "cmts");
      cs.appendChild(h("h3", "cmts__h", "댓글 " + r.comments.length));
      r.comments.forEach(function (c) {
        var it = h("div", "cmt" + (c.admin ? " cmt--admin" : "") + (c.hidden ? " is-hidden" : ""));
        it.appendChild(h("p", "cmt__meta", (c.admin ? "운영자" : (c.nickname || "익명")) + " · " + c.lang.toUpperCase() + " · " + when(c.created) + (c.hidden ? " · 숨김" : "")));
        var body = h("textarea", "inp"); body.value = c.body; body.rows = 2; body.maxLength = 1000; body.setAttribute("aria-label", "댓글 본문");
        it.appendChild(body);
        var bar = h("div", "arow__bar");
        var sv = btn("저장"); sv.addEventListener("click", function () { cpatch(c.id, { body: body.value }, "댓글을 고쳤습니다.", id, el); });
        var hd = btn(c.hidden ? "다시 보이기" : "숨기기"); hd.addEventListener("click", function () { cpatch(c.id, { hidden: !c.hidden }, "바꿨습니다.", id, el); });
        var dl = btn("지우기", "btn-s--danger");
        dl.addEventListener("click", function () {
          if (dl.dataset.arm !== "1") { dl.dataset.arm = "1"; dl.textContent = "한 번 더"; setTimeout(function () { dl.dataset.arm = ""; dl.textContent = "지우기"; }, 4000); return; }
          api("DELETE", "/api/admin/comments/" + c.id).then(function (res) { toast(res.ok ? "지웠습니다." : res.message); openDetail(id, el); });
        });
        bar.append(sv, hd, dl); it.appendChild(bar);
        cs.appendChild(it);
      });
      var rf = h("form", "form form--cmt");
      var rb = h("textarea", "inp"); rb.rows = 3; rb.maxLength = 1000; rb.placeholder = "운영자로 댓글 달기"; rb.setAttribute("aria-label", "운영자 댓글");
      var rl = select({ ko: "한국어로", en: "영어로" }, p.lang); rl.setAttribute("aria-label", "댓글 언어");
      var rs = h("button", "btn-s btn-s--ink", "운영자 댓글 올리기"); rs.type = "submit";
      var rg = h("div", "form__go"); rg.append(rl, rs);
      rf.append(rb, rg);
      rf.addEventListener("submit", function (e) {
        e.preventDefault();
        api("POST", "/api/admin/posts/" + id + "/comments", { body: rb.value, lang: rl.value })
          .then(function (res) { toast(res.ok ? "올렸습니다." : (res.message || "올리지 못했습니다.")); if (res.ok) openDetail(id, el); });
      });
      cs.appendChild(rf);
      el.appendChild(cs);
    });
  }
  function cpatch(cid, body, msg, pid, el) {
    api("PATCH", "/api/admin/comments/" + cid, body).then(function (r) { toast(r.ok ? msg : (r.message || "바꾸지 못했습니다.")); openDetail(pid, el); });
  }

  /* 시작: 관리자 확인 */
  api("GET", "/api/admin/me").then(function (r) {
    var state = $("[data-state]");
    if (!r.ok) { state.textContent = "관리자만 들어올 수 있습니다. (" + (r.message || "확인 실패") + ")"; return; }
    $("[data-who]").textContent = r.email;
    state.textContent = "글 제목을 누르면 본문과 댓글을 고칠 수 있습니다.";
    $("[data-tools]").hidden = false;
    load(true);
  });
  $("[data-a-vis]").addEventListener("change", function (e) { f.vis = e.target.value; load(true); });
  $("[data-a-status]").addEventListener("change", function (e) { f.status = e.target.value; load(true); });
  $("[data-a-search]").addEventListener("submit", function (e) { e.preventDefault(); f.q = $("#aq").value.trim(); load(true); });
  more.addEventListener("click", function () { page++; load(false); });
})();
