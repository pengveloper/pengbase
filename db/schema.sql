-- 펭베이스 게시판. 한국어·영문 게시판이 같은 표를 쓴다 (lang 은 글을 쓴 쪽 표시일 뿐).
-- 적용: D1 콘솔이나 `wrangler d1 execute pengbase-board --file db/schema.sql`
-- 여러 번 돌려도 안전하게 IF NOT EXISTS 로만 쓴다.

CREATE TABLE IF NOT EXISTS posts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  lang          TEXT    NOT NULL DEFAULT 'ko',      -- ko | en
  kind          TEXT    NOT NULL DEFAULT 'chat',    -- wish | idea | bug | chat
  service       TEXT    NOT NULL DEFAULT 'etc',     -- pengbase | pengssaem | ... | etc
  status        TEXT    NOT NULL DEFAULT '',        -- '' | seen | doing | done (운영자만 바꾼다)
  title         TEXT    NOT NULL,
  body          TEXT    NOT NULL,
  nickname      TEXT    NOT NULL DEFAULT '',
  secret_mode   TEXT    NOT NULL DEFAULT 'key',     -- key | password
  secret_hash   TEXT    NOT NULL,
  pinned        INTEGER NOT NULL DEFAULT 0,
  hidden        INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,
  votes         INTEGER NOT NULL DEFAULT 0,      -- 물고기 수 (db/migrations/0002 에서 더함)
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS posts_list ON posts (hidden, pinned DESC, created_at DESC);

CREATE TABLE IF NOT EXISTS comments (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id      INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  lang         TEXT    NOT NULL DEFAULT 'ko',
  body         TEXT    NOT NULL,
  nickname     TEXT    NOT NULL DEFAULT '',
  is_admin     INTEGER NOT NULL DEFAULT 0,
  secret_mode  TEXT    NOT NULL DEFAULT 'key',
  secret_hash  TEXT    NOT NULL DEFAULT '',
  hidden       INTEGER NOT NULL DEFAULT 0,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, created_at);

-- 연달아 쓰기 막기. key 는 (그날의 무작위 값 + IP + 동작) 해시라 IP 를 되돌릴 수 없고, 하루 지나면 지운다.
CREATE TABLE IF NOT EXISTS throttle (
  key TEXT    NOT NULL,
  ts  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS throttle_key ON throttle (key, ts);

-- 그날의 무작위 값 같은 작은 설정
CREATE TABLE IF NOT EXISTS meta (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);

-- 공개 로드맵. 첫 화면 '지금 어디까지'의 항목. 운영자가 관리 화면에서 고친다.
CREATE TABLE IF NOT EXISTS roadmap (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  lane       TEXT    NOT NULL DEFAULT 'next',   -- doing | next | idea | done
  label_ko   TEXT    NOT NULL DEFAULT '',       -- 굵게 보이는 앞말 (없어도 됨). 예: PENGBASE
  label_en   TEXT    NOT NULL DEFAULT '',
  title_ko   TEXT    NOT NULL,
  title_en   TEXT    NOT NULL DEFAULT '',
  sort       INTEGER NOT NULL DEFAULT 0,
  votes      INTEGER NOT NULL DEFAULT 0,
  hidden     INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 추천 중복 막기. key 는 (그날의 무작위 값 + IP + 항목) 해시라 IP 를 되돌릴 수 없다.
-- 추천 수 자체는 roadmap.votes 에 쌓이고, 이 표는 이틀이 지나면 지운다.
CREATE TABLE IF NOT EXISTS roadmap_votes (
  item_id INTEGER NOT NULL,
  key     TEXT    NOT NULL,
  ts      INTEGER NOT NULL,
  PRIMARY KEY (item_id, key)
);

-- 게시판 글 물고기. 로드맵 추천과 같은 셈법 (그날의 무작위 값 + IP + 글 해시, 이틀 뒤 지움).
CREATE TABLE IF NOT EXISTS post_votes (
  post_id INTEGER NOT NULL,
  key     TEXT    NOT NULL,
  ts      INTEGER NOT NULL,
  PRIMARY KEY (post_id, key)
);
