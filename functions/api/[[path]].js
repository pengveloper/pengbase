/* 펭베이스 게시판 API (Cloudflare Pages Functions + D1).
 *
 * 공개
 *   GET    /api/posts                 목록 (?kind=&service=&status=&q=&page=)
 *   GET    /api/posts/:id             글 하나와 댓글
 *   POST   /api/posts                 글쓰기
 *   POST   /api/posts/:id/comments    댓글
 *   POST   /api/posts/:id/delete      글쓴이가 지우기 (삭제 키 또는 비밀번호)
 *   POST   /api/comments/:id/delete   댓글 쓴 사람이 지우기
 *   GET    /api/config                화면이 쓰는 공개 설정 (Turnstile 사이트 키)
 *   GET    /api/roadmap               공개 로드맵과 내가 추천한 항목
 *   POST   /api/roadmap/:id/vote      추천 / 추천 취소 (같은 사람은 하루에 한 번)
 *   POST   /api/posts/:id/vote        게시판 글에 물고기 / 거두기 (같은 셈법)
 *
 * 관리자 (Cloudflare Access 뒤에 있고, 여기서도 Access 토큰을 다시 검증한다)
 *   GET    /api/admin/me
 *   GET    /api/admin/posts           숨긴 글까지
 *   PATCH  /api/admin/posts/:id       제목·본문·분류·상태·고정·숨김
 *   DELETE /api/admin/posts/:id
 *   POST   /api/admin/posts/:id/comments   운영자 댓글
 *   PATCH  /api/admin/comments/:id    본문·숨김
 *   DELETE /api/admin/comments/:id
 *   GET    /api/admin/roadmap         숨긴 항목까지
 *   POST   /api/admin/roadmap         항목 더하기
 *   PATCH  /api/admin/roadmap/:id     고치기·옮기기·숨기기
 *   DELETE /api/admin/roadmap/:id
 *
 * 환경 값 (Pages 프로젝트 설정)
 *   DB                  D1 바인딩
 *   TURNSTILE_SECRET    Turnstile 비밀 키 (비밀 값, 사용자가 넣는다)
 *   TURNSTILE_SITEKEY   Turnstile 사이트 키 (공개)
 *   ACCESS_TEAM_DOMAIN  예: pengbase.cloudflareaccess.com
 *   ACCESS_AUD          Access 앱의 AUD 태그
 *   ADMIN_EMAIL         관리자 메일. 쉼표로 여러 개 (기본 pengbase.team@gmail.com)
 *   DEV_ADMIN           로컬 시험에서만 "1". localhost 가 아니면 무시한다.
 *   DEV_TURNSTILE       로컬 시험에서만 "pass". localhost 가 아니면 무시한다.
 */

const KINDS = ["wish", "idea", "bug", "chat"];
const SERVICES = ["pengbase", "pengssaem", "pengzip", "wavrel", "cuenote", "glim", "glasses", "light", "seoul", "etc"];
const STATUSES = ["", "seen", "doing", "done"];
const LANGS = ["ko", "en"];
const PAGE = 20;
const LIMIT = {
  title: [2, 80], body: [2, 4000], comment: [1, 1000], nickname: [0, 20], password: [4, 64]
};
const THROTTLE = { post: [3, 600], comment: [10, 600], delete: [20, 600], vote: [40, 600] }; // [횟수, 초]
const LANES = ["doing", "next", "idea", "done"];
const DEFAULT_SITEKEY = "0x4AAAAAAGlphPvG7wZAJBpx"; // Turnstile 사이트 키 (공개 값)
const DEFAULT_TEAM = "round-rain-6aef.cloudflareaccess.com"; // Zero Trust 팀 도메인 (공개 값)
const DEFAULT_AUD = "";
const DEFAULT_ADMIN = "pengbase.team@gmail.com";

/* ── 응답 도우미 ───────────────────────────────────────────── */
const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extra
    }
  });
const fail = (status, code, msg) => json({ ok: false, error: code, message: msg }, status);

const now = () => Math.floor(Date.now() / 1000);

function clean(v, max) {
  if (typeof v !== "string") return "";
  // 제어 문자 제거 (줄바꿈·탭은 둔다), 앞뒤 공백 정리, 줄바꿈 3개 이상은 2개로
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
}
function within(s, [min, max]) { return s.length >= min && s.length <= max; }

/* ── 해시 ──────────────────────────────────────────────────── */
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

async function sha256(text) {
  return b64u(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}
async function pbkdf2(password, salt, iter = 100000) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256);
  return b64u(bits);
}
function randomToken(bytes = 16) {
  const a = new Uint8Array(bytes); crypto.getRandomValues(a); return b64u(a);
}
// 길이가 달라도 시간이 새지 않게 비교
function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

/* 삭제 키: 무작위 16바이트라 SHA-256 으로 충분하다.
   비밀번호: 사람이 정한 값이라 PBKDF2 로 늘려 저장한다. */
async function makeSecret(mode, password) {
  if (mode === "password") {
    const salt = new Uint8Array(16); crypto.getRandomValues(salt);
    const iter = 100000;
    return { hash: `pbkdf2$${iter}$${b64u(salt)}$${await pbkdf2(password, salt, iter)}`, key: null };
  }
  const key = "pb_" + randomToken(16);
  return { hash: `sha256$${await sha256(key)}`, key };
}
async function checkSecret(stored, given) {
  if (!stored || !given || given.length > 128) return false;
  const p = stored.split("$");
  if (p[0] === "sha256") return same(p[1], await sha256(given));
  if (p[0] === "pbkdf2") return same(p[3], await pbkdf2(given, fromB64u(p[2]), Number(p[1])));
  return false;
}

/* ── 연달아 쓰기 막기 ─────────────────────────────────────── */
async function daySalt(db) {
  const day = new Date().toISOString().slice(0, 10);
  const k = "salt:" + day;
  const row = await db.prepare("SELECT v FROM meta WHERE k = ?").bind(k).first();
  if (row) return row.v;
  const v = randomToken(24);
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)").bind(k, v),
    db.prepare("DELETE FROM meta WHERE k LIKE 'salt:%' AND k < ?").bind("salt:" + new Date(Date.now() - 86400000).toISOString().slice(0, 10))
  ]);
  const again = await db.prepare("SELECT v FROM meta WHERE k = ?").bind(k).first();
  return again ? again.v : v;
}
async function throttled(db, request, action) {
  const [max, win] = THROTTLE[action];
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const key = await sha256((await daySalt(db)) + "|" + ip + "|" + action);
  const t = now();
  const row = await db.prepare("SELECT COUNT(*) AS n FROM throttle WHERE key = ? AND ts > ?").bind(key, t - win).first();
  if (row && row.n >= max) return true;
  await db.batch([
    db.prepare("INSERT INTO throttle (key, ts) VALUES (?, ?)").bind(key, t),
    db.prepare("DELETE FROM throttle WHERE ts < ?").bind(t - 86400)
  ]);
  return false;
}

/* ── 로드맵 ────────────────────────────────────────────────── */
function roadmapItem(r, voted) {
  return {
    id: r.id, lane: r.lane, votes: r.votes, sort: r.sort,
    label: { ko: r.label_ko, en: r.label_en }, title: { ko: r.title_ko, en: r.title_en || r.title_ko },
    ...(voted !== undefined ? { voted } : {}), ...(r._admin ? { hidden: !!r.hidden } : {})
  };
}
async function votedPosts(db, request, ids) {
  const out = new Set();
  if (!ids.length) return out;
  const keys = await voterKeys(db, request, ids, "pvote");
  const list = Object.values(keys);
  const got = await db.prepare(`SELECT post_id FROM post_votes WHERE key IN (${list.map(() => "?").join(",")})`).bind(...list).all();
  (got.results || []).forEach((g) => out.add(g.post_id));
  return out;
}
const LANE_ORDER = "CASE lane WHEN 'doing' THEN 0 WHEN 'next' THEN 1 WHEN 'idea' THEN 2 ELSE 3 END";
async function voterKeys(db, request, ids, scope = "vote") {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const base = await sha256((await daySalt(db)) + "|" + ip + "|" + scope);
  const out = {};
  for (const id of ids) out[id] = await sha256(base + "|" + id);
  return out;
}

/* ── Turnstile ─────────────────────────────────────────────── */
async function human(env, request, token) {
  // 로컬 시험에서만: localhost 가 아니면 이 값은 아무 효과가 없다
  if (env.DEV_TURNSTILE === "pass" && isLocal(request)) return true;
  if (!env.TURNSTILE_SECRET) return false;
  if (!token || typeof token !== "string" || token.length > 4096) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", token);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) form.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const d = await r.json();
    return !!d.success;
  } catch (e) {
    return false;
  }
}

/* ── 관리자 확인: Cloudflare Access 토큰 검증 ─────────────── */
let certCache = { at: 0, keys: null, team: "" };
function isLocal(request) {
  const h = new URL(request.url).hostname;
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
}
async function adminEmail(env, request) {
  if (env.DEV_ADMIN === "1" && isLocal(request)) return "dev@localhost";
  const team = env.ACCESS_TEAM_DOMAIN || DEFAULT_TEAM;
  const aud = env.ACCESS_AUD || DEFAULT_AUD;
  const want = (env.ADMIN_EMAIL || DEFAULT_ADMIN).toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);
  if (!team || !aud) return null;
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(fromB64u(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(fromB64u(parts[1])));
  } catch (e) { return null; }
  if (header.alg !== "RS256") return null;

  if (!certCache.keys || certCache.team !== team || Date.now() - certCache.at > 3600_000) {
    const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
    if (!r.ok) return null;
    certCache = { at: Date.now(), keys: (await r.json()).keys || [], team };
  }
  const jwk = certCache.keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, fromB64u(parts[2]), enc.encode(parts[0] + "." + parts[1]));
  if (!ok) return null;
  const t = now();
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.includes(aud)) return null;
  if (typeof payload.exp !== "number" || payload.exp < t) return null;
  if (payload.iss !== `https://${team}`) return null;
  const email = String(payload.email || "").toLowerCase();
  return email && want.includes(email) ? email : null;
}

/* ── 모양 갖추기 ───────────────────────────────────────────── */
function publicPost(r) {
  return {
    id: r.id, lang: r.lang, kind: r.kind, service: r.service, status: r.status,
    title: r.title, body: r.body, nickname: r.nickname, pinned: !!r.pinned,
    comments: r.comment_count, votes: r.votes || 0, created: r.created_at, updated: r.updated_at,
    ...(r.hidden !== undefined && r._admin ? { hidden: !!r.hidden } : {})
  };
}
function publicComment(r, admin) {
  return {
    id: r.id, lang: r.lang, body: r.body, nickname: r.nickname, admin: !!r.is_admin,
    created: r.created_at, ...(admin ? { hidden: !!r.hidden } : {})
  };
}
async function readJson(request, max = 16384) {
  const ct = request.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  const text = await request.text();
  if (text.length > max) return null;
  try { return JSON.parse(text); } catch (e) { return null; }
}
async function recount(db, postId) {
  await db.prepare("UPDATE posts SET comment_count = (SELECT COUNT(*) FROM comments WHERE post_id = ? AND hidden = 0) WHERE id = ?")
    .bind(postId, postId).run();
}

/* ── 목록 ──────────────────────────────────────────────────── */
async function listPosts(db, url, admin, request) {
  const where = admin ? ["1 = 1"] : ["hidden = 0"];
  const args = [];
  const kind = url.searchParams.get("kind");
  const service = url.searchParams.get("service");
  const status = url.searchParams.get("status");
  const q = clean(url.searchParams.get("q") || "", 40);
  if (KINDS.includes(kind)) { where.push("kind = ?"); args.push(kind); }
  if (SERVICES.includes(service)) { where.push("service = ?"); args.push(service); }
  if (status && STATUSES.includes(status)) { where.push("status = ?"); args.push(status); }
  if (q) { where.push("(title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\')"); const like = "%" + q.replace(/[\\%_]/g, (m) => "\\" + m) + "%"; args.push(like, like); }
  const page = Math.max(1, Math.min(500, parseInt(url.searchParams.get("page") || "1", 10) || 1));
  const order = url.searchParams.get("sort") === "fish" ? "pinned DESC, votes DESC, created_at DESC" : "pinned DESC, created_at DESC";
  const sql = `SELECT * FROM posts WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ? OFFSET ?`;
  const rows = await db.prepare(sql).bind(...args, PAGE + 1, (page - 1) * PAGE).all();
  const list = rows.results || [];
  const more = list.length > PAGE;
  const shown = list.slice(0, PAGE);
  const mine = request ? await votedPosts(db, request, shown.map((r) => r.id)) : new Set();
  return {
    ok: true, page, more,
    posts: shown.map((r) => {
      const p = publicPost({ ...r, _admin: admin });
      if (request) p.voted = mine.has(r.id);
      // 목록에서는 본문을 줄여 보낸다
      p.excerpt = r.body.length > 160 ? r.body.slice(0, 160) + "…" : r.body;
      delete p.body;
      return p;
    })
  };
}

/* ── 라우터 ────────────────────────────────────────────────── */
export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const m = request.method;
  const db = env.DB;

  if (m === "OPTIONS") return new Response(null, { status: 204 });
  // 다른 사이트에서 대신 보내는 요청을 막는다
  if (m !== "GET" && m !== "HEAD") {
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return fail(403, "origin", "허용되지 않은 출처입니다.");
  }

  if (path === "/api/config" && m === "GET") {
    return json({ ok: true, turnstile: isLocal(request) ? "1x00000000000000000000AA" : (env.TURNSTILE_SITEKEY || DEFAULT_SITEKEY) });
  }
  if (!db) return fail(503, "no_db", "게시판을 준비하는 중입니다.");

  try {
    /* ── 관리자 ── */
    if (path.startsWith("/api/admin")) {
      const who = await adminEmail(env, request);
      if (!who) return fail(401, "not_admin", "관리자만 쓸 수 있습니다.");
      return await admin(db, request, url, path, m, who);
    }

    /* ── 공개: 로드맵 ── */
    if (path === "/api/roadmap" && m === "GET") {
      const rows = (await db.prepare(
        `SELECT * FROM roadmap WHERE hidden = 0 AND lane != 'done' ORDER BY ${LANE_ORDER}, CASE WHEN lane = 'doing' THEN 0 ELSE -votes END, sort, id`
      ).all()).results || [];
      const keys = await voterKeys(db, request, rows.map((r) => r.id));
      const list = Object.values(keys);
      const mine = new Set();
      if (list.length) {
        const got = await db.prepare(`SELECT item_id FROM roadmap_votes WHERE key IN (${list.map(() => "?").join(",")})`).bind(...list).all();
        (got.results || []).forEach((g) => mine.add(g.item_id));
      }
      return json({ ok: true, items: rows.map((r) => roadmapItem(r, mine.has(r.id))) });
    }
    let rv = path.match(/^\/api\/roadmap\/(\d+)\/vote$/);
    if (rv && m === "POST") {
      const item = await db.prepare("SELECT * FROM roadmap WHERE id = ? AND hidden = 0 AND lane IN ('next', 'idea')").bind(+rv[1]).first();
      if (!item) return fail(404, "not_found", "없는 항목입니다.");
      if (await throttled(db, request, "vote")) return fail(429, "slow_down", "조금 뒤에 다시 눌러 주세요.");
      const key = (await voterKeys(db, request, [item.id]))[item.id];
      const t = now();
      const had = await db.prepare("SELECT 1 FROM roadmap_votes WHERE item_id = ? AND key = ?").bind(item.id, key).first();
      if (had) {
        await db.batch([
          db.prepare("DELETE FROM roadmap_votes WHERE item_id = ? AND key = ?").bind(item.id, key),
          db.prepare("UPDATE roadmap SET votes = MAX(0, votes - 1) WHERE id = ?").bind(item.id)
        ]);
      } else {
        await db.batch([
          db.prepare("INSERT OR IGNORE INTO roadmap_votes (item_id, key, ts) VALUES (?, ?, ?)").bind(item.id, key, t),
          db.prepare("UPDATE roadmap SET votes = votes + 1 WHERE id = ?").bind(item.id),
          db.prepare("DELETE FROM roadmap_votes WHERE ts < ?").bind(t - 2 * 86400)
        ]);
      }
      const after = await db.prepare("SELECT votes FROM roadmap WHERE id = ?").bind(item.id).first();
      return json({ ok: true, voted: !had, votes: after.votes });
    }

    /* ── 공개 ── */
    if (path === "/api/posts" && m === "GET") {
      return json(await listPosts(db, url, false, request), 200, { "cache-control": "no-store" });
    }

    let mm = path.match(/^\/api\/posts\/(\d+)$/);
    if (mm && m === "GET") {
      const post = await db.prepare("SELECT * FROM posts WHERE id = ? AND hidden = 0").bind(+mm[1]).first();
      if (!post) return fail(404, "not_found", "글이 없거나 지워졌습니다.");
      const cs = await db.prepare("SELECT * FROM comments WHERE post_id = ? AND hidden = 0 ORDER BY created_at ASC").bind(post.id).all();
      const pv = publicPost(post); pv.voted = (await votedPosts(db, request, [post.id])).has(post.id);
      return json({ ok: true, post: pv, comments: (cs.results || []).map((c) => publicComment(c, false)) });
    }

    let pvm = path.match(/^\/api\/posts\/(\d+)\/vote$/);
    if (pvm && m === "POST") {
      const post = await db.prepare("SELECT id FROM posts WHERE id = ? AND hidden = 0").bind(+pvm[1]).first();
      if (!post) return fail(404, "not_found", "글이 없거나 지워졌습니다.");
      if (await throttled(db, request, "vote")) return fail(429, "slow_down", "조금 뒤에 다시 눌러 주세요.");
      const key = (await voterKeys(db, request, [post.id], "pvote"))[post.id];
      const t = now();
      const had = await db.prepare("SELECT 1 FROM post_votes WHERE post_id = ? AND key = ?").bind(post.id, key).first();
      if (had) {
        await db.batch([
          db.prepare("DELETE FROM post_votes WHERE post_id = ? AND key = ?").bind(post.id, key),
          db.prepare("UPDATE posts SET votes = MAX(0, votes - 1) WHERE id = ?").bind(post.id)
        ]);
      } else {
        await db.batch([
          db.prepare("INSERT OR IGNORE INTO post_votes (post_id, key, ts) VALUES (?, ?, ?)").bind(post.id, key, t),
          db.prepare("UPDATE posts SET votes = votes + 1 WHERE id = ?").bind(post.id),
          db.prepare("DELETE FROM post_votes WHERE ts < ?").bind(t - 2 * 86400)
        ]);
      }
      const after = await db.prepare("SELECT votes FROM posts WHERE id = ?").bind(post.id).first();
      return json({ ok: true, voted: !had, votes: after.votes });
    }

    if (path === "/api/posts" && m === "POST") {
      const b = await readJson(request);
      if (!b) return fail(400, "bad_request", "보낸 내용을 읽지 못했습니다.");
      const title = clean(b.title, LIMIT.title[1] + 1);
      const body = clean(b.body, LIMIT.body[1] + 1);
      const nickname = clean(b.nickname, LIMIT.nickname[1] + 1);
      const lang = LANGS.includes(b.lang) ? b.lang : "ko";
      const kind = KINDS.includes(b.kind) ? b.kind : "chat";
      const service = SERVICES.includes(b.service) ? b.service : "etc";
      const mode = b.secretMode === "password" ? "password" : "key";
      if (!within(title, LIMIT.title)) return fail(400, "title", "제목은 2자에서 80자 사이로 적어 주세요.");
      if (!within(body, LIMIT.body)) return fail(400, "body", "본문은 2자에서 4000자 사이로 적어 주세요.");
      if (!within(nickname, LIMIT.nickname)) return fail(400, "nickname", "이름은 20자까지입니다.");
      if (mode === "password" && !within(typeof b.password === "string" ? b.password : "", LIMIT.password))
        return fail(400, "password", "비밀번호는 4자 이상으로 정해 주세요.");
      if (!(await human(env, request, b.turnstile))) return fail(400, "turnstile", "사람인지 확인하지 못했습니다. 다시 시도해 주세요.");
      if (await throttled(db, request, "post")) return fail(429, "slow_down", "조금 뒤에 다시 써 주세요.");

      const secret = await makeSecret(mode, b.password);
      const t = now();
      const r = await db.prepare(
        "INSERT INTO posts (lang, kind, service, title, body, nickname, secret_mode, secret_hash, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) RETURNING id"
      ).bind(lang, kind, service, title, body, nickname, mode, secret.hash, t, t).first();
      return json({ ok: true, id: r.id, deleteKey: secret.key }, 201);
    }

    mm = path.match(/^\/api\/posts\/(\d+)\/comments$/);
    if (mm && m === "POST") {
      const post = await db.prepare("SELECT id FROM posts WHERE id = ? AND hidden = 0").bind(+mm[1]).first();
      if (!post) return fail(404, "not_found", "글이 없거나 지워졌습니다.");
      const b = await readJson(request);
      if (!b) return fail(400, "bad_request", "보낸 내용을 읽지 못했습니다.");
      const body = clean(b.body, LIMIT.comment[1] + 1);
      const nickname = clean(b.nickname, LIMIT.nickname[1] + 1);
      const lang = LANGS.includes(b.lang) ? b.lang : "ko";
      const mode = b.secretMode === "password" ? "password" : "key";
      if (!within(body, LIMIT.comment)) return fail(400, "body", "댓글은 1000자까지입니다.");
      if (!within(nickname, LIMIT.nickname)) return fail(400, "nickname", "이름은 20자까지입니다.");
      if (mode === "password" && !within(typeof b.password === "string" ? b.password : "", LIMIT.password))
        return fail(400, "password", "비밀번호는 4자 이상으로 정해 주세요.");
      if (!(await human(env, request, b.turnstile))) return fail(400, "turnstile", "사람인지 확인하지 못했습니다. 다시 시도해 주세요.");
      if (await throttled(db, request, "comment")) return fail(429, "slow_down", "조금 뒤에 다시 써 주세요.");
      const secret = await makeSecret(mode, b.password);
      const t = now();
      const r = await db.prepare(
        "INSERT INTO comments (post_id, lang, body, nickname, secret_mode, secret_hash, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?) RETURNING id"
      ).bind(post.id, lang, body, nickname, mode, secret.hash, t, t).first();
      await recount(db, post.id);
      return json({ ok: true, id: r.id, deleteKey: secret.key }, 201);
    }

    mm = path.match(/^\/api\/(posts|comments)\/(\d+)\/delete$/);
    if (mm && m === "POST") {
      const b = await readJson(request);
      if (!b || typeof b.secret !== "string") return fail(400, "bad_request", "삭제 키나 비밀번호를 넣어 주세요.");
      if (await throttled(db, request, "delete")) return fail(429, "slow_down", "조금 뒤에 다시 시도해 주세요.");
      const table = mm[1];
      const row = await db.prepare(`SELECT * FROM ${table} WHERE id = ? AND hidden = 0`).bind(+mm[2]).first();
      if (!row || row.is_admin) return fail(404, "not_found", "없거나 지울 수 없는 글입니다.");
      if (!(await checkSecret(row.secret_hash, b.secret.trim()))) return fail(403, "wrong_secret", "삭제 키나 비밀번호가 맞지 않습니다.");
      if (table === "posts") {
        await db.batch([
          db.prepare("DELETE FROM comments WHERE post_id = ?").bind(row.id),
          db.prepare("DELETE FROM post_votes WHERE post_id = ?").bind(row.id),
          db.prepare("DELETE FROM posts WHERE id = ?").bind(row.id)
        ]);
      } else {
        await db.prepare("DELETE FROM comments WHERE id = ?").bind(row.id).run();
        await recount(db, row.post_id);
      }
      return json({ ok: true });
    }

    return fail(404, "not_found", "없는 주소입니다.");
  } catch (e) {
    return fail(500, "server", "잠깐 문제가 생겼습니다. 조금 뒤에 다시 시도해 주세요.");
  }
}

/* ── 관리자 동작 ───────────────────────────────────────────── */
async function admin(db, request, url, path, m, who) {
  if (path === "/api/admin/me") return json({ ok: true, email: who });

  if (path === "/api/admin/posts" && m === "GET") return json(await listPosts(db, url, true));

  /* 로드맵 */
  if (path === "/api/admin/roadmap" && m === "GET") {
    const rows = (await db.prepare(`SELECT * FROM roadmap ORDER BY ${LANE_ORDER}, sort, id`).all()).results || [];
    return json({ ok: true, items: rows.map((r) => roadmapItem({ ...r, _admin: true })) });
  }
  const roadmapFields = (b, sets, args) => {
    if (b.lane !== undefined) { if (!LANES.includes(b.lane)) return "lane"; sets.push("lane = ?"); args.push(b.lane); }
    for (const k of ["label_ko", "label_en"]) if (b[k] !== undefined) { sets.push(`${k} = ?`); args.push(clean(b[k], 30)); }
    if (b.title_ko !== undefined) { const v = clean(b.title_ko, 120); if (!v) return "title"; sets.push("title_ko = ?"); args.push(v); }
    if (b.title_en !== undefined) { sets.push("title_en = ?"); args.push(clean(b.title_en, 160)); }
    if (b.sort !== undefined) { sets.push("sort = ?"); args.push(Math.max(-999, Math.min(999, parseInt(b.sort, 10) || 0))); }
    if (b.hidden !== undefined) { sets.push("hidden = ?"); args.push(b.hidden ? 1 : 0); }
    if (b.votes !== undefined) { sets.push("votes = ?"); args.push(Math.max(0, parseInt(b.votes, 10) || 0)); }
    return null;
  };
  if (path === "/api/admin/roadmap" && m === "POST") {
    const b = await readJson(request);
    if (!b || !clean(b.title_ko, 120)) return fail(400, "title", "한국어 제목을 적어 주세요.");
    const t = now();
    const r = await db.prepare(
      "INSERT INTO roadmap (lane, label_ko, label_en, title_ko, title_en, sort, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?) RETURNING id"
    ).bind(LANES.includes(b.lane) ? b.lane : "next", clean(b.label_ko, 30), clean(b.label_en, 30), clean(b.title_ko, 120),
      clean(b.title_en, 160), parseInt(b.sort, 10) || 0, t, t).first();
    return json({ ok: true, id: r.id }, 201);
  }
  let rm = path.match(/^\/api\/admin\/roadmap\/(\d+)$/);
  if (rm && m === "PATCH") {
    const b = await readJson(request);
    if (!b) return fail(400, "bad_request", "보낸 내용을 읽지 못했습니다.");
    const sets = [], args = [];
    const bad = roadmapFields(b, sets, args);
    if (bad) return fail(400, bad, "값을 확인해 주세요.");
    if (!sets.length) return fail(400, "nothing", "바꿀 것이 없습니다.");
    sets.push("updated_at = ?"); args.push(now());
    await db.prepare(`UPDATE roadmap SET ${sets.join(", ")} WHERE id = ?`).bind(...args, +rm[1]).run();
    return json({ ok: true });
  }
  if (rm && m === "DELETE") {
    await db.batch([
      db.prepare("DELETE FROM roadmap_votes WHERE item_id = ?").bind(+rm[1]),
      db.prepare("DELETE FROM roadmap WHERE id = ?").bind(+rm[1])
    ]);
    return json({ ok: true });
  }

  let mm = path.match(/^\/api\/admin\/posts\/(\d+)$/);
  if (mm && m === "GET") {
    const post = await db.prepare("SELECT * FROM posts WHERE id = ?").bind(+mm[1]).first();
    if (!post) return fail(404, "not_found", "글이 없습니다.");
    const cs = await db.prepare("SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC").bind(post.id).all();
    return json({ ok: true, post: publicPost({ ...post, _admin: true }), comments: (cs.results || []).map((c) => publicComment(c, true)) });
  }
  if (mm && m === "PATCH") {
    const b = await readJson(request);
    if (!b) return fail(400, "bad_request", "보낸 내용을 읽지 못했습니다.");
    const sets = [], args = [];
    if (b.title !== undefined) { const v = clean(b.title, 81); if (!within(v, LIMIT.title)) return fail(400, "title", "제목 길이"); sets.push("title = ?"); args.push(v); }
    if (b.body !== undefined) { const v = clean(b.body, 4001); if (!within(v, LIMIT.body)) return fail(400, "body", "본문 길이"); sets.push("body = ?"); args.push(v); }
    if (b.kind !== undefined && KINDS.includes(b.kind)) { sets.push("kind = ?"); args.push(b.kind); }
    if (b.service !== undefined && SERVICES.includes(b.service)) { sets.push("service = ?"); args.push(b.service); }
    if (b.status !== undefined && STATUSES.includes(b.status)) { sets.push("status = ?"); args.push(b.status); }
    if (b.pinned !== undefined) { sets.push("pinned = ?"); args.push(b.pinned ? 1 : 0); }
    if (b.hidden !== undefined) { sets.push("hidden = ?"); args.push(b.hidden ? 1 : 0); }
    if (!sets.length) return fail(400, "nothing", "바꿀 것이 없습니다.");
    sets.push("updated_at = ?"); args.push(now());
    await db.prepare(`UPDATE posts SET ${sets.join(", ")} WHERE id = ?`).bind(...args, +mm[1]).run();
    return json({ ok: true });
  }
  if (mm && m === "DELETE") {
    await db.batch([
      db.prepare("DELETE FROM comments WHERE post_id = ?").bind(+mm[1]),
      db.prepare("DELETE FROM post_votes WHERE post_id = ?").bind(+mm[1]),
      db.prepare("DELETE FROM posts WHERE id = ?").bind(+mm[1])
    ]);
    return json({ ok: true });
  }

  mm = path.match(/^\/api\/admin\/posts\/(\d+)\/comments$/);
  if (mm && m === "POST") {
    const b = await readJson(request);
    const body = clean(b && b.body, 1001);
    if (!within(body, LIMIT.comment)) return fail(400, "body", "댓글 길이");
    const lang = b && LANGS.includes(b.lang) ? b.lang : "ko";
    const t = now();
    const r = await db.prepare(
      "INSERT INTO comments (post_id, lang, body, nickname, is_admin, secret_mode, secret_hash, created_at, updated_at) VALUES (?,?,?,?,1,'admin','',?,?) RETURNING id"
    ).bind(+mm[1], lang, body, "", t, t).first();
    await recount(db, +mm[1]);
    return json({ ok: true, id: r.id }, 201);
  }

  mm = path.match(/^\/api\/admin\/comments\/(\d+)$/);
  if (mm && (m === "PATCH" || m === "DELETE")) {
    const c = await db.prepare("SELECT post_id FROM comments WHERE id = ?").bind(+mm[1]).first();
    if (!c) return fail(404, "not_found", "댓글이 없습니다.");
    if (m === "DELETE") {
      await db.prepare("DELETE FROM comments WHERE id = ?").bind(+mm[1]).run();
    } else {
      const b = await readJson(request);
      if (!b) return fail(400, "bad_request", "보낸 내용을 읽지 못했습니다.");
      const sets = [], args = [];
      if (b.body !== undefined) { const v = clean(b.body, 1001); if (!within(v, LIMIT.comment)) return fail(400, "body", "댓글 길이"); sets.push("body = ?"); args.push(v); }
      if (b.hidden !== undefined) { sets.push("hidden = ?"); args.push(b.hidden ? 1 : 0); }
      if (!sets.length) return fail(400, "nothing", "바꿀 것이 없습니다.");
      sets.push("updated_at = ?"); args.push(now());
      await db.prepare(`UPDATE comments SET ${sets.join(", ")} WHERE id = ?`).bind(...args, +mm[1]).run();
    }
    await recount(db, c.post_id);
    return json({ ok: true });
  }

  return fail(404, "not_found", "없는 주소입니다.");
}
