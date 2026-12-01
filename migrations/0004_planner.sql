-- Personal teaching documents; no pupil records.
CREATE TABLE planner_entries (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('calendar','template','worksheet','idea','reflection')),
 title_md TEXT NOT NULL, body_md TEXT NOT NULL DEFAULT '',
 category_md TEXT NOT NULL DEFAULT '', tags_md TEXT NOT NULL DEFAULT '',
 scheduled_date TEXT, start_time TEXT, end_time TEXT,
 status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','done')),
 lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CHECK((kind='calendar' AND scheduled_date IS NOT NULL) OR (kind!='calendar' AND scheduled_date IS NULL AND start_time IS NULL AND end_time IS NULL))
);
CREATE INDEX idx_planner_owner_kind ON planner_entries(owner_id,kind,updated_at DESC);
CREATE INDEX idx_planner_owner_date ON planner_entries(owner_id,kind,scheduled_date,start_time);
INSERT INTO schema_meta(version) VALUES (4);
