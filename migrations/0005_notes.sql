CREATE TABLE workspace_notes (
 owner_id TEXT NOT NULL, slot TEXT NOT NULL CHECK(slot IN ('home','focus')),
 body_md TEXT NOT NULL DEFAULT '', revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 PRIMARY KEY(owner_id,slot)
);
INSERT INTO schema_meta(version) VALUES (5);
