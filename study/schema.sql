-- D1 schema for the study's responses. Apply once:
--   npx wrangler d1 execute airp-study --remote --file=study/schema.sql
CREATE TABLE IF NOT EXISTS responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  prolific_pid TEXT,
  study_id TEXT,
  session_id TEXT,
  version TEXT NOT NULL,
  payload TEXT NOT NULL,
  UNIQUE (prolific_pid, study_id)
);
