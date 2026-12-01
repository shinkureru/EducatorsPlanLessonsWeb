-- Apply once using Wrangler D1 migration history; preserves existing rows.
ALTER TABLE lessons ADD COLUMN category_md TEXT NOT NULL DEFAULT '';
ALTER TABLE lessons ADD COLUMN tags_md TEXT NOT NULL DEFAULT '';
INSERT INTO schema_meta(version) VALUES (2);
