CREATE TABLE resources (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('material','film')),
 title_md TEXT NOT NULL, body_md TEXT NOT NULL DEFAULT '',
 category_md TEXT NOT NULL DEFAULT '', tags_md TEXT NOT NULL DEFAULT '',
 url TEXT NOT NULL DEFAULT '', favorite INTEGER NOT NULL DEFAULT 0 CHECK(favorite IN (0,1)),
 lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
 revision INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_resources_owner_kind ON resources(owner_id,kind,updated_at DESC);
ALTER TABLE attachments ADD COLUMN resource_id TEXT REFERENCES resources(id) ON DELETE RESTRICT;
ALTER TABLE attachments ADD COLUMN state TEXT NOT NULL DEFAULT 'ready' CHECK(state IN ('pending','ready','deleting','failed'));
CREATE INDEX idx_attachments_resource ON attachments(owner_id,resource_id);
INSERT INTO schema_meta(version) VALUES (3);
