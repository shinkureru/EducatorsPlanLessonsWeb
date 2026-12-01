-- Initial schema. No student data, email or profile fields.
CREATE TABLE IF NOT EXISTS schema_meta (
 version INTEGER PRIMARY KEY CHECK(version > 0)
);
INSERT OR IGNORE INTO schema_meta(version) VALUES (1);
CREATE TABLE IF NOT EXISTS lessons (
 id TEXT PRIMARY KEY,
 owner_id TEXT NOT NULL,
 title_md TEXT NOT NULL DEFAULT '',
 body_md TEXT NOT NULL DEFAULT '',
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_lessons_owner_updated ON lessons(owner_id, updated_at DESC);
CREATE TABLE IF NOT EXISTS attachments (
 id TEXT PRIMARY KEY,
 owner_id TEXT NOT NULL,
 object_key TEXT NOT NULL UNIQUE,
 filename TEXT NOT NULL,
 media_type TEXT NOT NULL,
 size_bytes INTEGER NOT NULL CHECK(size_bytes >= 0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_attachments_owner ON attachments(owner_id, created_at DESC);
