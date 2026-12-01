# Cloudflare 架設指南 · v0.6.0
Cloudflare 帳號已註冊；其他設定、正式部署尚待確認。請先完成 PR 合併。使用 Workers Free，R2 Standard 需開通計費，超額可能收費。不要將憑證、Google OAuth secret、允許名單或 wrangler.jsonc 上傳公開 GitHub。
## 1 帳號與 CLI
1. https://dash.cloudflare.com/ 登入既有帳號、確認 Email 驗證、開啟 2FA；Workers & Pages 設定 workers.dev 子網域。Zero Trust / Cloudflare One 建立 Free 組織、記下 team name。
2. Windows PowerShell：安裝 Node.js 22 LTS、Git，clone repo，進入資料夾，npm ci。
3. npx wrangler login；瀏覽器授權自己的帳號。不要提供 token 給他人。
## 2 儲存
Dashboard > R2 Object Storage 開通，選 Standard，不啟用公開 URL 或自訂公開網域。
```sh
npx wrangler d1 create lesson-studio-db
npx wrangler r2 bucket create lesson-studio-files
```
記下 D1 database_id；確認 R2 Bucket Public access disabled。若已存在，使用既有資源而非重複建立。
PowerShell: Copy-Item wrangler.example.jsonc wrangler.jsonc
將 APP_ORIGIN 設為實際 https://lesson-studio.<你的workers子網域>.workers.dev（不帶尾端斜線），ACCESS_ISSUER 設為 https://<team>.cloudflareaccess.com，database_id 填 UUID。保留 ACCESS_AUD placeholder 暫時拒絕所有存取。不要變更 run_worker_first 或開啟 preview URL。確認 git status 不含 wrangler.jsonc。
```sh
npx wrangler d1 migrations apply lesson-studio-db --remote --config wrangler.jsonc
npm run cf:deploy
```
第一次部署預期 503：缺少有效 Access 設定，Worker 不會提供任何靜態頁或資料。不是上線完成。
## 3 Google 登入
官方 https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/
Google Cloud Console 建立專案；Google Auth Platform 設定 Branding、Audience（External）、Clients（Web application）。Authorized redirect URI 使用 https://<team>.cloudflareaccess.com/cdn-cgi/access/callback；測試模式加入自己的及妹妹的 Google 帳號。依 Google 指引決定是否發布 OAuth app。將 Client ID 和 Client Secret 只填入 Cloudflare One 的 Settings / Authentication（新版介面可能在 Integrations > Identity providers），新增 Google，測試連線。不要貼到聊天、repo 或前端。
## 4 全站保護與第二次部署
Workers & Pages > lesson-studio > Access > Protect this Worker behind Access > All traffic。建立後前往 Zero Trust 的 Access applications 編輯政策：只 Allow 指定的個人 Google email（不要選 Everyone、整個 gmail.com 或 Bypass），Identity providers 僅 Google。取得該 Access application 的 AUD tag，填入本機 wrangler.jsonc 的 ACCESS_AUD。
```sh
npx wrangler secret put ALLOWED_EMAILS --config wrangler.jsonc
```
在 CLI 提示輸入允許的完整 email（多個用半形逗號分隔），與 Access policy 完全一致。再執行 npm run cf:deploy。使用瀏覽器開 APP_ORIGIN，應先到 Google/Access 登入。Worker 同時驗證 RS256 JWT、issuer、audience、exp、sub、type、email allowlist 及固定 origin。若改用自訂網域，需要同步更新 APP_ORIGIN 且重新驗證 Access 全站保護。
## 5 驗收
- 無痕視窗未登入：首頁、/api/session、/api/health、任意靜態資源均不可直接讀取（Access 登入或 401/403）；未設定時 503。
- 正確帳號：首頁右上顯示已驗證登入；/api/session 回 JSON authenticated:true；/api/health 回 database:ready/storage:ready；不顯示 email、ID 或 token。
- 另一個未允許帳號必須被拒絕。確認 preview URLs disabled、R2 public access disabled；不要配置未受保護的其他路由。
- 登入後 POST /api/session 等非 GET API 必須拒絕。教案 CRUD 位於 /api/lessons；附件端點 /api/files/ID 需驗證 owner。
- 本機 Vite npm run dev 是純 UI 預覽，不授權正式資料，也不使用本機 fake token bypass。
- 健康檢查確認 D1 migration 5 及 R2 head，不代表上傳/還原已通過驗收。
## 6 資安及成本
R2 計費與免費額度 https://developers.cloudflare.com/r2/pricing/ ；Workers https://developers.cloudflare.com/workers/platform/pricing/ 。設定帳單提醒（不是費用硬上限）。保護 Cloudflare 與 Google 管理帳戶、定期檢查存取政策。未完成上述驗收前不要存放正式教材。
官方： https://developers.cloudflare.com/workers/configuration/cloudflare-access/ 、https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/ 、https://developers.cloudflare.com/workers/static-assets/binding/ 。

## v0.3.0 更新
若已部署上一版，先備份 D1，執行 `npx wrangler d1 migrations apply lesson-studio-db --remote --config wrangler.jsonc`，再 `npm run cf:deploy`。GitHub Pages 不需要啟用；請勿將私人資料服務當作公開靜態站。登入後新增測試教案、重新整理確認、修改、搜尋、另存副本、刪除；以另一個允許帳號確認無法讀寫第一個帳號的教案。未完成真實環境測試前不要放正式資料。

## v0.4.0 更新
先備份 D1/R2，依 Wrangler migration history 套用 0003，再部署。/api/health 需 schema 3；使用兩個測試帳號驗證教材及附件隔離、上傳 JPEG/PNG/WebP/PDF、下載後檔案一致、超限拒絕、移除附件及教材。確認 bucket 私有，禁止公開網域。上傳逾時先重新讀取教材，pending 一小時後可清理；不要存學生個資。尚無完整防毒或自動孤兒清理。

## v0.5.0 更新
先備份，再依 Wrangler migration history 套用 0004，部署後 /api/health 須確認 schema 4。以測試教案驗證月/週課程、日期與時間、範本建立獨立教案、學習單、提示詞、反思 CRUD、不同帳號資料隔離、版本衝突。日期為本地民用日期（不轉換 UTC 時刻）；不包含學生名冊及個別成績。正式 Cloudflare 驗收仍待帳號設定完成。

## v0.6.0 正式驗收
先備份（如已有資料），依 Wrangler migration history 套用 0005，再部署。/api/health 需 schema 5。先以虛構教材測試筆記跨裝置與版本衝突、附件下載、完整 ZIP 匯出、還原至新副本、列印及 MD 匯出、手機/桌機主題與欄寬。驗證不同帳號與未登入無法取用私人檔案，確認 R2 public access disabled、preview_urls=false、Access All traffic。備份需保存在私人裝置，非加密，勿上傳公開 GitHub。備份不包含未儲存草稿；還原不覆蓋現有內容，非原子操作，若中斷須先核對 log。正式環境測試未完成前不得存正式資料。
