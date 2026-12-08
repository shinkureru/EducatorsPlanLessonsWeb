# PPTX 附件資料契約（C1c.1）
狀態：程式碼預備，PPTX 尚未開放上傳、下載或渲染。Schema v7 不需新增 migration：attachments.media_type 與 filename 原本是 TEXT，原本 0003 已具 resource_id FK、state。保留現有 id / owner_id / object_key 唯一 / size_bytes / created_at / state；不得把 owner 或 R2 key 交給前端。測試只插入離線合成資料列，沒有寫入正式 D1/R2。
- 原檔：application/vnd.openxmlformats-officedocument.presentationml.presentation，副檔名 pptx；不是 application/zip、舊版 ppt 或 pptm。共用 attachmentPolicy.mjs 把候選 MIME 與現行 active MIME 分離。
- 現行 JPEG/PNG/WebP/PDF API、ZIP v1/v2/v3 保持不變；PPTX POST/GET 仍 415（先 owner/state），刪除仍受 owner scope 保護。待完整入口開放才改 active 集合。
- 10 MiB/檔、250 MiB/owner、500 檔/owner（pending/failed/deleting 仍計額度）。沿用 R2 不可覆寫、pending→ready、失敗/刪除清理流程。不得用副檔名作為內容驗證。
- 下一批：分開下載原檔與預覽，候選資料契約不得視為內容安全。C1c.2 需同時完成 server preflight（現仍 eligibleForStorage:false）、前端錯誤/型別與備份相容；設計 ZIP v4 以免舊版 v3 客戶端接受無法還原的附件。v4 未實作，v1-v3 必須保持舊 MIME 集合，還原檢查須在任何寫入前完成。
- 正式允許前須完成圖片尺寸/內容及未解析印表機設定政策、最大檔案 Workers 資源驗證、測試 owner scope/quota/失敗恢復/備份回復。真機與 PowerPoint 保真、隔離 origin 另列 C2；手機無 PPT 編輯。正式部署仍人工批准。

## C1c.2a：ZIP v4 候選驗證與入口保護
v4 沿用 v3 manifest 欄位（history/categories 必要），新增明確 PPTX MIME + .pptx 檔名；外層仍 ZIP32 STORE，files/id 及原檔逐位元保留。只有獨立 validateBackupV4Candidate / worker/pptx-backup-candidate.mjs 離線呼叫完整候選 OPC 預檢，回報 restoreAllowed:false；正式 validateBackup 仍僅 v1-v3，export 仍 v3，restoreBackup 寫入前檢查版本與 active MIME。新增合成雙比例 ZIP v4 原檔 round-trip 與三種異常 PPTX 預檢；沒有 API 寫入測試或正式 v4 還原。前端與 Demo 上傳函式統一 active MIME 防護，伺服器檔名正規化後再檢查 200 bytes。新 CI 待確認。下一階段需完成內嵌圖片/印表機政策與壓力測試，再以受限環境驗證真正 D1/R2/API 上傳、下載、清理與備份還原；不直接放行 production。

## C1c.2b.1：媒體預檢與原檔生命週期
C1c.2a 兩 CI 48059508549/48059508562 成功。伺服器 CRC 後捕捉 PNG/JPEG（單張 2 MiB、4096 edge、8MP、合計32MP、64張），PNG 限定 chunk/CRC/IEND/不許尾隨資料，JPEG 僅尺寸與 SOI/EOI，不是完整解碼；printer 仍 opaque。新增三種媒體負向。共用附件 handler 由獨立合成測試工廠注入 verifier，僅兩個 CI 合成檔 SHA-256 白名單，正式 handleFiles 永遠 null，沒有環境變數/請求開關。SQLite v7 + memory R2 驗證正常原檔上下載、跨 owner、正式入口仍 415、刪除及 put failure 清理。不是實際 D1/R2 雲端或本地 bindings 驗收，不代表 storage 已批准；待 CI。下一批本地 D1/R2 binding、quota/壓力與 printer/JPEG 政策，仍須正式安全審查及批准。

## C1c.2b.2：本地 D1/R2 與接近上限合成檔
B.1 專用 CI 48060733220 初查 media/生命週期/v4/local runtime 步驟均成功，瀏覽器仍執行；workspace 48060733035 單元與 build 已成功。新增獨立 local-only Wrangler config（fake D1 ID、獨立 R2、remote:false、127.0.0.1、暫存 persist），使用原 schema v7 migrations、生成三個合成檔 SHA 白名單；實際本地 bindings 驗證原檔上/下載、owner isolation、正式入口 415、>10 MiB 拒絕、byte quota、499+2 並發 count quota 僅一個成功、注入 put/delete failure 後重試。新增 5 張 800x800 deterministic 隨機 PNG 的 9–10 MiB 合成壓力檔，不渲染；記錄本地端到端時間，不是正式 CPU 或記憶體證明。合成 quota 索引不寫大 R2 物件；無正式資料與 deploy。CI 待確認；JPEG/PNG 完整解碼、printer opaque、安全批准及實際備份還原仍未完成。不得部署 local-attachment-worker 或將 SHA fixture handler 接到正式路由。

## C1c.2b.3：本地 ZIP v4 原檔還原切片與合併界線
B.2 專項 48061172454 成功：37,830 bytes 45ms、9,663,411 bytes 398ms（本地 upload latency），容量競態、owner、失敗重試成功。新增同一 local-only D1/R2 runtime 的真實下載→ZIP→候選驗證→另一合成 owner 新教材與兩附件→原檔比對→清理；異常內容/關聯先拒絕，不呼叫正式 restoreBackup。只驗收教材原檔還原切片，不宣稱完整 v4 workspace restore 或交易原子性。PR #67 收斂為 foundation-only 合併：正式 API/備份 v3 不改、無 migration、無正式渲染/上傳或測試路由；下一 PR 才完成正式安全開放、v4 UI/還原與 renderer origin。仍需最終 CI、人工 review/merge；禁止 deploy QA worker。

## C1c.3a：正式附件開放前 PNG 像素資料驗證
PR #67 已合併 main 108a5f2，最終 CI 48061658951/48061657774 通過。新分支 feat/pptx-private-attachments 新增 bounded native zlib 串流 PNG row 驗證：8-bit/non-interlaced、color profile、PLTE/連續 IDAT、每 row filter 0–4、精確解壓長度，錯誤即取消；不配置完整像素陣列、不做重建或完整 decoder、不宣稱防毒。新增 split IDAT 單元與四異常合成檔（filter/short/long/interlace）、Node/本地 Worker/近上限 regression，待新 CI。此 profile 會拒絕合法的低 bit depth/16-bit/交錯 PNG。JPEG 完整結構與 printer policy 下一步，正式 API 仍拒絕、v3、schema 7；需正式資源驗收與 v4/API 同步才開放。

## C1c.3b/c 初始正式原檔 API 契約（仍未啟用）
C1c.3a 專用 48063658398 / workspace 48063658393 成功。新增 baseline JPEG marker/segment/entropy framing（不做完整 Huffman/pixel 解碼，拒絕 progressive/未知 APP/COM），printer 只允許最多一份已經過 OPC 限制的 opaque metadata，僅原檔下載，不渲染。新增 worker/pptx-admission.mjs、server-only PPTX_ORIGINALS enabled/read-only/off（預設 off；尚未接任何部署設定）、authenticated capability/preflight endpoints、正式 handleFiles 依可信 server policy，原檔驗證、原副檔名及無預覽。前端/ZIP v4 尚未同步，**不得設定 enabled 或部署啟用**。測試與 CI 待確認；不等於防毒/完整解碼或正式 CPU 驗收。

## C1c.3d/e：前端與 v4 同步接線（預設關閉）
JPEG 正常 python-pptx thumbnail 含 EXIF/ICC（本地查驗），修正 marker allowlist，限精確前綴及合計64 KiB、opaque，不解析；未知 APP3 仍拒絕。新增 attachment-capabilities、client 上傳/準備依 server capability、Demo 永遠 false，PPTX 原檔不轉圖、不預覽，錯誤提示 PDF fallback。備份遇 PPTX 才匯出 v4，v1-v3 保持原 MIME，v4 inspect/restore 前完整 server preflight、restore 再驗證於任何寫入前，read-only 允許匯出但拒絕還原，分類與 v3 一致。尚未開啟部署 env，待 CI 與正式路由、本地端到端及安全審查；不宣稱完整 JPEG 解碼或防毒。

## C1c.3f：真實路由、本地資料與 staging 開關
C1c.3b/c 第一版專用 48064753911 因 template JPEG EXIF/ICC 未允許失敗；3d/e 修正後 48065065821 初查 archive/worker 項通過，workspace 48065065859 單元通過但 tsc TS2345（null 回呼推斷）；本批 JSDoc 明確 callback 型別，不放寬容量。新增 local QA wrapper 使用真實 worker/index router（僅替換 auth，無遠端）與 D1/R2 驗證 off/read-only/enabled、未認證、owner、CSRF、錯誤 MIME/檔名、preflight、近上限、下載 headers/bytes、v4 驗證。staging workflow 可人工選擇原檔模式，預設 off；bootstrap 禁用，正式 deploy config 不開放。回退使用 read-only 保留原檔下載/匯出，禁止設 off 若已有 PPTX。新 CI 待確認；正式啟用前需實際 staging、CPU/記憶體、真實文件相容與安全審查。v4 完整瀏覽器 restore、真 JWT staging 仍待，renderer 另 PR。

## 合併 checkpoint：staging 原檔管理
增加獨立 Chromium mock API 驗證 off/enable picker、空 MIME 原檔上傳正規化、read-only reader 不渲染、不自動下載、read-only v4 匯出與拒絕還原、enabled 客製確認後建立副本與逐檔預檢；真實伺服器驗證由 local D1/R2 production router 測試補足。增加 staging mode config/workflow 測試。PR #68 預定以 staging-ready 原檔管理為界線，正式 production config 仍 off；合併後需使用者確認獨立 staging 環境與人工 deploy（先 check，再 deploy；mode staging、pptx_originals enabled），使用合成/自製教材驗收，記錄實際 CPU/記憶體與相容性後另 PR 決定 production 啟用。若已有附件回退 read-only；不得 off 或降級舊 Worker。JPEG/EXIF/ICC/printer 非完整解碼/防毒，僅原檔下載。最終 CI 待確認。

## C1c.4a：真實 staging 驗收準備
PR #68 main ed1b4a5、48065882799/48065882811 雙綠。新增 staging-only 手動預檢量測（只傳到 authenticated preflight，不寫 D1/R2，無檔名/內容/帳號報告），匿名 smoke 擴充兩 endpoint、合成五檔 SHA256 artifact 與驗收/回退手冊 docs/PPTX_STAGING_ACCEPTANCE.md。新 CI 待確認；無實際 staging 登入、資源量測或部署，production 仍 off。若 staging 有 PPTX 只能 read-only 回退。實際部署需管理者核准。

C1c.4b 前置驗收：新增 staging mock Chromium 預檢/取消/報告/四尺寸、匿名 POST denial、部署 off 人工零 PPTX 確認（非自動 DB 檢查），待 CI。PR #69 合併後再人工 staging check/deploy/登入驗收；正式不啟用。
