CREATE TABLE note_history (
 owner_id TEXT NOT NULL, id TEXT NOT NULL, slot TEXT NOT NULL CHECK(slot IN ('home','focus')),
 body_md TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at TEXT, updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(owner_id,id)
);
CREATE INDEX note_history_order ON note_history(owner_id,updated_at DESC,id);
-- Old slots have no timestamp. Keep them intact and mark their creation date unknown.
INSERT INTO note_history(owner_id,id,slot,body_md,created_at)
 SELECT owner_id,lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-8'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))),slot,body_md,NULL FROM workspace_notes WHERE length(trim(body_md))>0;
-- Older tabs may still save via the legacy API. Preserve each such save in history.
CREATE TRIGGER note_history_legacy_insert AFTER INSERT ON workspace_notes WHEN length(trim(NEW.body_md))>0
BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM note_history WHERE owner_id=NEW.owner_id)>=500 THEN RAISE(ABORT,'note quota') END;
 INSERT INTO note_history(owner_id,id,slot,body_md,created_at) VALUES(NEW.owner_id,lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-8'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))),NEW.slot,NEW.body_md,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
CREATE TRIGGER note_history_legacy_update AFTER UPDATE ON workspace_notes WHEN length(trim(NEW.body_md))>0 AND NEW.body_md<>OLD.body_md
BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM note_history WHERE owner_id=NEW.owner_id)>=500 THEN RAISE(ABORT,'note quota') END;
 INSERT INTO note_history(owner_id,id,slot,body_md,created_at) VALUES(NEW.owner_id,lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-8'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))),NEW.slot,NEW.body_md,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
INSERT INTO schema_meta(version) VALUES (6);
