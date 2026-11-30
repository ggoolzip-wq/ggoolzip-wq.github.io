-- 보스 캐릭터 관리 동기화 서버 D1 스키마
-- 원본 넥슨 API 키는 어디에도 저장하지 않음. 계정 식별 = sha256(ID_PEPPER + ':' + 넥슨 account_id)
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,          -- 무작위 uuid
  created_at  INTEGER NOT NULL,
  last_login  INTEGER NOT NULL,
  sync_click  INTEGER,                   -- b225: 🔄 버튼을 마지막으로 직접 누른 시각 (Worker 가 ALTER 로도 추가)
  key_gone_at INTEGER,                   -- b234: 키 삭제 시각 (b235 부터 안 씀)
  last_sync_at INTEGER                   -- b235: 🔄 캐릭터 동기화 버튼을 마지막으로 누른 시각 (30일 지나면 cron 이 사용자 데이터 삭제, 관리자 제외; Worker 가 ALTER 로도 추가)
);
-- 한 사용자(데이터 묶음)에 넥슨 계정 여러 개(본계정·부계정 키) 연결 가능
CREATE TABLE IF NOT EXISTS accounts (
  acct_hash   TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS accounts_user ON accounts(user_id);
-- 로그인 세션: 브라우저는 원본 토큰, 서버는 sha256(토큰)만 보관
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  last_used   INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL,
  label       TEXT
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
-- 사용자별 앱 데이터 (JSON 1개, API 키 제거된 상태). rev = 저장할 때마다 +1 (동시 저장 충돌 감지)
CREATE TABLE IF NOT EXISTS state (
  user_id     TEXT PRIMARY KEY,
  rev         INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,          -- 앱의 S.updatedAt (내용이 실제로 바뀐 시각)
  saved_at    INTEGER NOT NULL,
  size        INTEGER NOT NULL,
  data        TEXT NOT NULL
);
-- 복구용: 최근 10개 저장본
CREATE TABLE IF NOT EXISTS state_history (
  user_id     TEXT NOT NULL,
  rev         INTEGER NOT NULL,
  saved_at    INTEGER NOT NULL,
  data        TEXT NOT NULL,
  PRIMARY KEY (user_id, rev)
);
-- 로그인 시도 제한 (IP 해시별)
CREATE TABLE IF NOT EXISTS rate (
  k           TEXT PRIMARY KEY,
  n           INTEGER NOT NULL,
  reset_at    INTEGER NOT NULL
);
-- 초대 비밀번호를 통과한 기기 표 (원본 표는 브라우저, 서버는 해시만). pass_ver = SITE_PASS_HASH 앞 12자 → 비밀번호를 바꾸면 무효
CREATE TABLE IF NOT EXISTS devices (
  ticket_hash TEXT PRIMARY KEY,
  created_at  INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL,
  pass_ver    TEXT NOT NULL
);

-- 부계정 넥슨 키: 대표 키에서 HKDF 로 만든 AES-GCM 키로 암호화한 것만 보관 (worker.js 참고)
CREATE TABLE IF NOT EXISTS keyvault (
  user_id    TEXT PRIMARY KEY,
  iv         TEXT NOT NULL,
  ct         TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- (사용 안 함, 2026-10-10 최고 전투력 기능 삭제 — 원격 D1 에 남아 있는 빈 표)
CREATE TABLE IF NOT EXISTS cp (
  user_id  TEXT NOT NULL,
  ocid     TEXT NOT NULL,
  name     TEXT,
  value    INTEGER NOT NULL,          -- 최고 전투력 (추정)
  combo    TEXT,                      -- {"equip":2,"hyper":3,"ability":1,"link":1}
  api_cp   INTEGER,                   -- 계산 시점 넥슨 API 전투력 (현재 프리셋)
  k        REAL,                      -- 보정 계수
  at       INTEGER NOT NULL,
  day      TEXT NOT NULL,             -- KST 날짜 (하루 1번 제한)
  PRIMARY KEY (user_id, ocid)
);

-- b62 (2026-10-12): Worker 가 첫 요청 때 자동으로 만듦 (worker.js ensureSchema) — 여기엔 기록용
CREATE TABLE IF NOT EXISTS keyvault2 (user_id TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, iv TEXT NOT NULL, ct TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS keyreg (key_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS keyreg_user ON keyreg(user_id);
CREATE TABLE IF NOT EXISTS acct_role (acct_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, role TEXT NOT NULL, created_at INTEGER); -- b91: created_at (Worker 가 없으면 ALTER 로 추가)
CREATE INDEX IF NOT EXISTS acct_role_user ON acct_role(user_id);
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS seen (user_id TEXT PRIMARY KEY, ids TEXT NOT NULL, updated_at INTEGER NOT NULL);

-- b354: 에픽빔 클립 메타 (영상 묶음은 R2 버킷 bossmaple-epic, 바인딩 EPIC). 자동 삭제 없음 — USER_TABLES 에 넣지 않음.
CREATE TABLE IF NOT EXISTS epic_clips (id TEXT NOT NULL, user_id TEXT NOT NULL, acct_hash TEXT NOT NULL, t0 INTEGER NOT NULL, boss TEXT, diff TEXT, item TEXT, cid TEXT, cname TEXT, meta TEXT NOT NULL, r2key TEXT NOT NULL, size INTEGER NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (acct_hash, id));
CREATE INDEX IF NOT EXISTS epic_acct ON epic_clips(acct_hash, t0);
CREATE INDEX IF NOT EXISTS epic_user ON epic_clips(user_id, t0);

-- b393 weekly retention
CREATE INDEX IF NOT EXISTS epic_week ON epic_clips(t0);
CREATE INDEX IF NOT EXISTS epic_r2key ON epic_clips(r2key);


-- b461: 소유자(관리자) 전용 챌섭 시세. k='current' 한 줄. 원본 키·계정 해시 없음.
-- 봇 조회: cd server && WRANGLER_CACHE_DIR=/tmp/wrcache npx wrangler d1 execute ggoolzip-sync --remote --json --command "SELECT updated_kst, data FROM chal_sise WHERE k='current'"
CREATE TABLE IF NOT EXISTS chal_sise (
  k           TEXT PRIMARY KEY,
  updated_at  INTEGER NOT NULL,
  updated_kst TEXT NOT NULL,
  data        TEXT NOT NULL
);
