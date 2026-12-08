# PPTX 附件資料契約（C1c.1）
狀態：程式碼預備，PPTX 尚未開放上傳、下載或渲染。Schema v7 不需新增 migration：attachments.media_type 與 filename 原本是 TEXT，原本 0003 已具 resource_id FK、state。保留現有 id / owner_id / object_key 唯一 / size_bytes / created_at / state；不得把 owner 或 R2 key 交給前端。測試只插入離線合成資料列，沒有寫入正式 D1/R2。
- 原檔：application/vnd.openxmlformats-officedocument.presentationml.presentation，副檔名 pptx；不是 application/zip、舊版 ppt 或 pptm。共用 attachmentPolicy.mjs 把候選 MIME 與現行 active MIME 分離。
- 現行 JPEG/PNG/WebP/PDF API、ZIP v1/v2/v3 保持不變；PPTX POST/GET 仍 415（先 owner/state），刪除仍受 owner scope 保護。待完整入口開放才改 active 集合。
- 10 MiB/檔、250 MiB/owner、500 檔/owner（pending/failed/deleting 仍計額度）。沿用 R2 不可覆寫、pending→ready、失敗/刪除清理流程。不得用副檔名作為內容驗證。
- 下一批：分開下載原檔與預覽，候選資料契約不得視為內容安全。C1c.2 需同時完成 server preflight（現仍 eligibleForStorage:false）、前端錯誤/型別與備份相容；設計 ZIP v4 以免舊版 v3 客戶端接受無法還原的附件。v4 未實作，v1-v3 必須保持舊 MIME 集合，還原檢查須在任何寫入前完成。
- 正式允許前須完成圖片尺寸/內容及未解析印表機設定政策、最大檔案 Workers 資源驗證、測試 owner scope/quota/失敗恢復/備份回復。真機與 PowerPoint 保真、隔離 origin 另列 C2；手機無 PPT 編輯。正式部署仍人工批准。

## C1c.2a：ZIP v4 候選驗證與入口保護
v4 沿用 v3 manifest 欄位（history/categories 必要），新增明確 PPTX MIME + .pptx 檔名；外層仍 ZIP32 STORE，files/id 及原檔逐位元保留。只有獨立 validateBackupV4Candidate / worker/pptx-backup-candidate.mjs 離線呼叫完整候選 OPC 預檢，回報 restoreAllowed:false；正式 validateBackup 仍僅 v1-v3，export 仍 v3，restoreBackup 寫入前檢查版本與 active MIME。新增合成雙比例 ZIP v4 原檔 round-trip 與三種異常 PPTX 預檢；沒有 API 寫入測試或正式 v4 還原。前端與 Demo 上傳函式統一 active MIME 防護，伺服器檔名正規化後再檢查 200 bytes。新 CI 待確認。下一階段需完成內嵌圖片/印表機政策與壓力測試，再以受限環境驗證真正 D1/R2/API 上傳、下載、清理與備份還原；不直接放行 production。
