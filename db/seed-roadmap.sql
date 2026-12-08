-- 로드맵 첫 항목들. 번호를 정해 두어 몇 번을 돌려도 한 번만 들어간다.
INSERT OR IGNORE INTO roadmap (id, lane, label_ko, label_en, title_ko, title_en, sort, created_at, updated_at) VALUES
  (1, 'doing', 'PENGBASE', 'PENGBASE', '로드맵 추천과 바뀐 것 모아 보기를 붙이는 중', 'adding roadmap votes and a changelog', 1, strftime('%s','now'), strftime('%s','now')),
  (2, 'doing', 'Glim', 'Glim', '로키드 글래스에서 보고 묻는 앱', 'look-and-ask apps for Rokid Glasses', 2, strftime('%s','now'), strftime('%s','now')),
  (3, 'doing', '펭쌤', 'Pengssaem', '주제를 더 넣고 영어판을 다듬는 중', 'adding topics and polishing the English edition', 3, strftime('%s','now'), strftime('%s','now')),
  (4, 'next', '', '', '바뀐 것을 모아 보는 자리와 RSS', 'A page that collects what changed, with RSS', 1, strftime('%s','now'), strftime('%s','now')),
  (5, 'next', '', '', '게시판 글에도 추천 누르기', 'Upvotes on board posts too', 2, strftime('%s','now'), strftime('%s','now')),
  (6, 'next', '', '', 'Glim 을 펭베이스 주소로 옮기기', 'Move Glim under the PENGBASE address', 3, strftime('%s','now'), strftime('%s','now')),
  (7, 'idea', '', '', '만든 것들을 한 계정으로 묶기', 'One account across everything I build', 1, strftime('%s','now'), strftime('%s','now')),
  (8, 'idea', '', '', '주마다 한 통씩 보내는 작업 소식', 'A weekly work update by email', 2, strftime('%s','now'), strftime('%s','now')),
  (9, 'idea', '', '', '기지에 사는 펭귄 식구 늘리기', 'More penguins living at the base', 3, strftime('%s','now'), strftime('%s','now'));
