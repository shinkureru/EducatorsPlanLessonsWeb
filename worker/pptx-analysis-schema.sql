-- A3 離線候選；不在 migrations/，不得部署或寫入正式 D1。
-- 衍生資料可重建，不改原附件及教師正文；附件刪除時級聯移除。
CREATE TABLE pptx_analysis_candidate (
 attachment_id TEXT PRIMARY KEY REFERENCES attachments(id) ON DELETE CASCADE,
 owner_id TEXT NOT NULL,
 resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
 source_sha256 TEXT NOT NULL CHECK(length(source_sha256)=64 AND source_sha256 NOT GLOB '*[^0-9a-f]*'),
 profile TEXT NOT NULL CHECK(profile='pptx-text-v1'),
 slides_json TEXT NOT NULL CHECK(json_valid(slides_json) AND json_type(slides_json)='array' AND json_array_length(slides_json) BETWEEN 1 AND 200)
);
CREATE INDEX idx_pptx_analysis_candidate_owner ON pptx_analysis_candidate(owner_id,resource_id,attachment_id);

-- 僅本地候選的處理狀態；不接受前端指定的狀態或原文。
CREATE TABLE pptx_analysis_jobs_candidate (
 attachment_id TEXT PRIMARY KEY REFERENCES attachments(id) ON DELETE CASCADE,
 owner_id TEXT NOT NULL,
 resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
 state TEXT NOT NULL CHECK(state IN ('running','failed','ready')),
 attempts INTEGER NOT NULL CHECK(attempts BETWEEN 1 AND 3),
 token TEXT NOT NULL,
 lease_until INTEGER NOT NULL DEFAULT 0 CHECK(lease_until>=0),
 error_code TEXT CHECK(error_code IS NULL OR error_code IN ('source_unavailable','analysis_rejected','persistence_failed','lease_expired'))
);
CREATE INDEX idx_pptx_analysis_jobs_owner ON pptx_analysis_jobs_candidate(owner_id,attachment_id);
