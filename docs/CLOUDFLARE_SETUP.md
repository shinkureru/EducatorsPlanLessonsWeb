# Cloudflare 全雲端架設指南（歷史 v0.6.1，交付入口已更新）

**目前不要直接執行正式部署。** 依 [v1.0 交付清單](V1_RELEASE_CHECKLIST.md) 先完成 [獨立 Staging](STAGING_SETUP.md) 與真實驗收。以下保留原架設背景與正式流程；既有資源現況、帳號、成本及權限均需由使用者核對。

本版採 GitHub Actions 手動部署，不須本機 Node、Git、VS Code、Wrangler login 或 GitHub Pages。使用者已建立 Cloudflare 帳號、Workers 子網域 shinkureru、Zero Trust Free（patient-dream-b19d）、D1 lesson-studio-db、私人 R2 lesson-studio-files。不要重複建立或修改原有 Warframe Worker。Email 驗證與 2FA 尚待使用者確認。R2 Standard 超額可能收費；設定帳單提醒而非假設硬上限。

## 1. 準備部署 API Token
先合併 v0.6.1 PR，確認 CI 通過。Cloudflare Dashboard > Manage Account > Account API Tokens > Create Token（若介面不同依官方連結）。建立名為 lesson-studio-deploy 的自訂 token，起始最小權限：
- Account > Workers Scripts > Edit（新版可能稱 Workers Editor / Write；首次建立 Worker 需 Workers 產品層級）。
- Account > D1 > Edit（或 Write；remote migration）。
- Account > Account Settings > Read。
限定為本專案所在 Cloudflare account，不授予所有帳號、所有區域或 DNS / Access / Billing / R2 寫入等無需權限。現有 R2 透過 Worker binding 使用；如果實際 Wrangler 明確要求額外讀取權限，先核對官方說明再補，不盲目擴權。初始 Worker 產品層級 token 可影響該帳號其他 Workers（包括 Warframe），後續可在 Cloudflare 支援時縮至既有 lesson-studio Worker 的編輯權；D1 migration 仍需對應 D1 權限。建議設期限，定期輪換；GitHub Actions runner IP 動態，勿隨意填不適用的 IP 限制。不要使用 Global API Key。建立後僅複製到 GitHub Environment Secret，不要貼聊天、提交、截圖或輸出到 log。

## 2. GitHub Environment
Repository > Settings > Environments > New environment，名稱精確填 lesson-studio-production。Deployment branches and tags > Selected branches and tags，新增 Branch main；若方案及團隊條件允許，亦可加入適當的審核人。只有 owner 可以設定。不要將秘密放一般 repository variables 或公開檔案。
在該 Environment 的 Environment secrets 新增：
| Name | Value |
| --- | --- |
| CLOUDFLARE_API_TOKEN | 上一步部署 token |
| CLOUDFLARE_ACCOUNT_ID | Cloudflare Workers & Pages 或 R2 Overview 的 Account ID（32位十六進位） |
在 Environment variables 新增：
| Name | Value |
| --- | --- |
| CF_WORKERS_SUBDOMAIN | shinkureru |
| CF_ACCESS_TEAM | patient-dream-b19d |
| CF_D1_DATABASE_ID | D1 lesson-studio-db Overview/Settings 中 Database ID（UUID，不是 Account ID） |
| CF_ACCESS_AUD | 暫時不建立；正式 Access app 取得後再新增 |
Environment variables 非秘密；不要在這裡放 token 或 email 名單。GitHub secrets 無須向聊天提供。

## 3. 初始鎖定部署
Repository > Actions > Deploy Lesson Studio to Cloudflare > Run workflow。Branch main、mode bootstrap、access_confirmed 保持未勾，手動執行。
流程：npm ci / tests / build / audit -> 生成忽略於 git 的 Wrangler JSON -> 確認 main SHA / Cloudflare D1 ID 與名稱 -> 執行 Wrangler migrations apply DB --remote（依 migration history，初次套用 0001～0007）-> deploy -> 匿名 smoke。
bootstrap 強制不合法 ACCESS_AUD，即使存在 email Secret 也拒絕所有應用請求。預期首頁與 API 返回 503 configuration_required（若已有 Access，可能先被登入攔截）；此時不能正式使用。不要把 bootstrap 用於正常更新，會讓既有網站鎖定。部署 workflow 不因 PR 或 merge 自動執行。
確認 Cloudflare Workers & Pages 出現 lesson-studio、D1 資料表出現、R2 公開 URL 仍 disabled。首次真實部署的 API token/網路/服務行為以 Actions 日誌為準；若失敗先檢查哪一步，migration/部署可能已部分完成，不要刪除資料庫。勿貼含憑證的 log。

## 4. Google OAuth
開啟 https://console.cloud.google.com/ ，建立 Lesson Studio 專案。Google Auth Platform > Branding / Audience / Clients，External；測試階段依 Google 指引添加自己及妹妹的測試帳號，正式使用評估發布。
建立 Web application OAuth client：
- Authorized JavaScript origins: https://patient-dream-b19d.cloudflareaccess.com
- Authorized redirect URIs: https://patient-dream-b19d.cloudflareaccess.com/cdn-cgi/access/callback
Cloudflare One > Integrations > Identity providers > Add new identity provider > Google。將 Google Client ID 和 Client Secret 只填 Cloudflare Google IdP 設定，測試連線，可啟用 PKCE。不要把 Google client secret 放 GitHub 或前端。

## 5. 單一 Worker Access 與執行期 Secret
Workers & Pages > lesson-studio > Access > Protect this Worker behind Access > All traffic > Apply Access。只保護 lesson-studio，禁止點 Protect all Workers（會影響 Warframe）。
初始政策可先限制 Cloudflare 帳號成員；隨後在 Zero Trust > Access > Applications 編輯該 app 政策，改為 Allow 個別 Emails（自己的及妹妹的完整 Google email），移除其他寬鬆政策，Identity providers 僅 Google。不要 Everyone / Bypass / 整個 gmail.com。確認 Access 應用完整保護 production 與 preview，無其他衝突 hostname/path Access。
在 Access application 的設定取得 Application Audience (AUD) tag（64位 hex），加入 GitHub 上述 Environment variable CF_ACCESS_AUD。
Cloudflare Workers & Pages > lesson-studio > Settings > Variables and Secrets > Add。Type 選 Secret，Name ALLOWED_EMAILS，Value 為與 Access 政策完全相同的完整 email（多個以半形逗號分隔）。不要用 Text 或 VITE_；不要貼聊天或放 GitHub。部署會保留既有 Worker secrets；CI 僅確認 Secret 名稱與類型，不能讀取其值或自動確認 Access policy。
再次確認 R2 bucket 私有、preview URLs disabled。

## 6. 正式部署
同一 Actions workflow > Run workflow > main > production，確認 Access 已設定、Google 僅指定帳號、Worker Secret 與 R2 私有後勾選 access_confirmed。production 需要合法 AUD、指定 DB、存在 ALLOWED_EMAILS secret；不做登入 bypass。未登入 smoke 只允許指向設定 team 的登入 redirect 或 401/403；不代表已登入功能可用。CI 不會自動驗證 Access 政策內容，不需要給 token Access 管理權限。完成後預定 https://lesson-studio.shinkureru.workers.dev 。

## 7. 真實環境驗收（正式教材之前）
- 無痕瀏覽器未登入測首頁、/api/session、/api/health、/api/inventory、靜態資源與附件；不得返回私人資料。確認未授權 Google 帳號無法登入。
- 允許帳號登入後 /api/session 應返回 authenticated:true，version 與部署的 package.json 相同（不記錄 accountKey）；/api/health 應返回 database:ready,storage:ready（現行 schema 7）。
- 用兩個允許帳號驗證資料互相隔離；新增虛構教案、更新、跨裝置衝突、附件上傳/下載/刪除、課程/範本、筆記、ZIP 備份/副本還原（見 [備份與復原](BACKUP_RECOVERY.md)）、列印、手機/桌機。健康檢查不等於完整驗收。
- 正常版本更新：review PR / CI / Merge -> 手動 production workflow；資料庫變更前備份。若 deploy 後 smoke 失敗，檢查遠端實際部署與 Access，不假定自動 rollback。未完成驗收不得放正式教材。
- 憑證疑似外洩：撤銷 token，重新產生並更新 Environment Secret。GitHub 環境限制不是防範惡意 main 程式碼的萬靈丹，必須審查每個 PR，尤其 workflow/scripts/package lock。

## 參考官方文件
- https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/
- https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
- https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/
- https://developers.cloudflare.com/workers/configuration/secrets/
- https://developers.cloudflare.com/d1/wrangler-commands/
- https://developers.cloudflare.com/r2/pricing/
