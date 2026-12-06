-- Account-scoped catalogue. Existing documents keep their category_md values.
CREATE TABLE workspace_categories (
 owner_id TEXT PRIMARY KEY NOT NULL,
 names_json TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
);
INSERT INTO schema_meta(version) VALUES (7);
