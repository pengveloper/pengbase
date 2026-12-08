-- 이미 있는 D1 에 게시판 글 물고기를 더한다. 한 번만 돌린다.
-- (새로 만드는 D1 은 schema.sql 에 이미 들어 있으니 돌리지 않는다.)
ALTER TABLE posts ADD COLUMN votes INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS post_votes (
  post_id INTEGER NOT NULL,
  key     TEXT    NOT NULL,
  ts      INTEGER NOT NULL,
  PRIMARY KEY (post_id, key)
);
