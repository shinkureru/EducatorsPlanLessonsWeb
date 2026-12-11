# 獨立 Staging 架設｜v1.0 交付前置準備（實際狀態待確認）

> 先查 [現行交付清單](V1_RELEASE_CHECKLIST.md)。以下是已存在的程式與 workflow 所需前置設定，不表示資源已建立或已取得部署批准。先確認 main Verify、Pages 與本批交付版本。

## 執行前核對（使用者操作，尚未確認）

| 項目 | 應有設定 | 結果 |
| --- | --- | --- |
| Worker | lesson-studio-staging，與正式站及 Warframe 分開 | 未核對 |
| D1 | lesson-studio-staging-db，UUID 與 Production 不同 | 未核對 |
| R2 | lesson-studio-staging-files，private、無 r2.dev/custom domain | 未核對 |
| Environment | lesson-studio-staging，main-only | 未核對 |
| Secrets | CLOUDFLARE_ACCOUNT_ID、STAGING_CLOUDFLARE_API_TOKEN | 未核對 |
| Variables | CF_WORKERS_SUBDOMAIN、CF_ACCESS_TEAM、STAGING_D1_ID、PRODUCTION_D1_ID | 未核對 |
| 啟用登入前再補 | STAGING_ACCESS_APP_ID、STAGING_ACCESS_AUD、PRODUCTION_ACCESS_AUD；Worker ALLOWED_EMAILS Secret | 未核對 |
| 測試身份 | 兩個允許的測試帳號、未允許帳號；分開瀏覽器 profile | 未核對 |

## Workflow 精確選項（以現有 staging.yml 為準）

| 階段 | operation | mode | pptx_originals | pptx_off_confirmed | access_confirmed |
| --- | --- | --- | --- | --- | --- |
| 1 首次唯讀檢查 | check | bootstrap | off | false | false |
| 2 鎖定部署（另行批准） | deploy | bootstrap | off | true，僅在確定無既有 PPTX 後 | false |
| 3 登入設定核對 | check | staging | off | false | true，已實際核對政策 |
| 4 測試站部署（另行批准） | deploy | staging | off | true，僅在確定無既有 PPTX 後 | true |

check 不建立資源、不寫資料、不執行匿名 smoke；不可證明 token 寫入權限或完整 Access 政策。bootstrap 不接受 read-only/enabled PPTX。若發現既有 PPTX，不勾選 off 確認；停止並另外評估 staging read-only 回退，保留原檔與 v4 下載能力，禁止未授權上傳或渲染。所有真實部署、資源建立及原檔功能開啟均另須使用者批准。不得在 GitHub 留言或文件貼秘密值。

全部在瀏覽器與 GitHub Actions 操作。不需要本機命令。不要修改 Production / Warframe。
## 1. 建立三項獨立資源
Cloudflare Dashboard > Workers & Pages：先建立名為 lesson-studio-staging 的空白 Worker，不開放真實資料；D1 建立 lesson-studio-staging-db（可選 APAC），記錄 UUID；R2 建立 lesson-studio-staging-files（private、r2.dev disabled、無 custom domains）。不要複製正式教材。現有正式 D1 ID、AUD 僅作非秘密比對值。
## 2. 新增專用 token
建立 Account API token，Individual Workers Editor 限定 lesson-studio-staging；同帳號 D1 Write（遷移）、Account Settings Read、Workers R2 Storage Read（公開設定檢查）、Access Apps Read 或 Access Apps and Policies Read（讀取 Staging Access app），依實際 Cloudflare UI 名稱為準。D1/R2/Access account scope 仍可能涵蓋其他資源，不能稱 token 完全資源隔離；程式固定目的地與 preflight，勿授予廣泛 Workers Editor 或寫入 Access。期限與帳單提醒由使用者設定。不可提供 token 至對話或 repo。
## 3. GitHub Settings > Environments
新增 lesson-studio-staging，限定 main。Secrets: CLOUDFLARE_ACCOUNT_ID、STAGING_CLOUDFLARE_API_TOKEN（新 token，不可用正式 token）。Variables:
- CF_WORKERS_SUBDOMAIN = 現有 Workers 子網域；CF_ACCESS_TEAM = 現有 Zero Trust team slug。
- STAGING_D1_ID = 新 D1 UUID；PRODUCTION_D1_ID = 現有正式 D1 UUID。
- STAGING_ACCESS_APP_ID、STAGING_ACCESS_AUD、PRODUCTION_ACCESS_AUD：bootstrap 可暫缺，啟用 staging 前必填；正式 AUD 只作比對，不使用於 staging 驗證。
## 4. 先檢查，再首次鎖定部署
PR 合併後 GitHub Actions > Deploy Lesson Studio Staging > Run workflow > main，選 operation=check（預設）、mode=bootstrap（access_confirmed 不勾）。執行依賴、測試、建置、audit 與資源 GET；不遷移、不部署、不做匿名 smoke，不會建立缺少的資源。綠燈只代表檢查通過，非部署成功。若出現 D1、R2、Access application 或 Worker secret metadata 錯誤，依階段修正設定；401/403 查 token scope、404 查資源與 ID，無需提供 token。確認 check 成功並取得部署批准後，才另一次手動執行 operation=deploy、mode=bootstrap（pptx_originals=off；確認零既有 PPTX 後勾 pptx_off_confirmed；access_confirmed 不勾）。確認 preflight、migration、部署、anonymous smoke 成功；未設有效 AUD 故 Worker 拒絕匿名請求。切勿執行原 Deploy Lesson Studio to Cloudflare。
## 5. 啟用獨立 Access
Zero Trust Workers Access 對 lesson-studio-staging 單一 Worker、All traffic、Google-only、獨立測試 email allowlist，無 bypass/public override。不要選全部 Workers。取得應用 UUID 和 AUD，填上三個 Access variables。Worker Settings > Variables and Secrets 新增 ALLOWED_EMAILS Secret，僅測試帳號。確認 R2 private，先執行 Deploy Lesson Studio Staging operation=check、mode=staging 並勾 access_confirmed（代表已人工核對政策，不是自動證明）。綠燈及另行批准後才執行 operation=deploy、mode=staging，pptx_originals=off，確認零既有 PPTX 才勾 pptx_off_confirmed，並勾 access_confirmed。preflight 讀取 Access app destinations（只接受指定 Worker 或完整 hostname，不接受 wildcard 其他 Worker、path override；若實際 API 回傳格式不同需確認而非降低驗證），確認 AUD 與 secret metadata，不能驗證 secret 值或完整 policy，因此手動確認及登入 E2E 必須執行。匿名 smoke 通過不等於授權政策完整。
## 6. 真實驗收
登入預計網址 https://lesson-studio-staging.shinkureru.workers.dev（尚未確認存在）。確認 Staging banner，再用設定頁「雲端效能量測」執行 30 次讀取；5 項各 3 組首次/立即重複讀取，計時包含網路、auth、Worker、JSON 解析；無寫入、無自動 retry、繞過清單 cache。匯出 JSON 僅數字、版本和時間；記錄裝置/網路（手動）。首次不是保證 cold start，需不同新分頁/清快取和重複訪問另外量測。健康檢查不是 R2 上下載吞吐測試。使用虛構資料完成 CRUD、兩個測試帳號隔離、附件傳檔及 ZIP 往返、遷移前後核對；正式資料不動。若有錯誤停止，不擴權或停用驗證。
官方 API： https://developers.cloudflare.com/api/resources/r2/subresources/buckets/subresources/domains/ 、 https://developers.cloudflare.com/api/resources/zero_trust/subresources/access/subresources/applications/methods/get/ 、 https://developers.cloudflare.com/fundamentals/api/reference/permissions/ 。Cloudflare 帳戶層額度與費用需另確認。

## 7. 逐項驗收記錄
使用 [STAGING_ACCEPTANCE.md](STAGING_ACCEPTANCE.md) 的虛構測試案例與紀錄表。check-only 只驗證選定資源 metadata 和本地建置，不驗證寫入權限、Access 政策完整內容、密鑰值、部署結果或真實登入。若 GitHub Environment 尚不存在，先按步驟 3 建立並確認 main-only；不要借用 production token 或放寬權限來通過檢查。

## 8. 部署後實際資產匿名探測（v0.7.9）
僅 operation=deploy 觸發：從當次 dist/index.html 與 dist/assets 選取實際入口 JS、另一個 JS（若有）、入口 CSS、抽樣 WOFF2，連同首頁及既有 API 以匿名 GET 檢查拒絕；缺少必要打包檔直接失敗，不用虛構 URL。仍只檢查抽樣路徑，不能證明所有資產、Access policy 或實際登入均安全。check-only 不執行匿名探測。正式 workflow 不改。效能報告及 session 版本取 package.json，請核對驗收版本，舊分頁須重新開啟後量測。


## 9. G2 核准及前置驗收紀錄（尚未核對）
本表僅記錄非秘密狀態，不貼 ID、token、email 或政策截圖中的個資。先由使用者確認是否允許建立獨立資源；再確認是否允許唯讀 check。部署另行批准。

| 核對項 | 可提交證據 | 狀態 |
| --- | --- | --- |
| 建立資源的批准 | 使用者確認日期與範圍 | 未批准 |
| Worker/D1/R2 名稱、D1 不同於正式、R2 private | 人工核對通過/失敗；不公開實際 ID | 未核對 |
| 專用 token、GitHub Environment、secret/variable 名稱 | 僅記錄存在及 main-only；不讀取秘密值 | 未核對 |
| G2 check-only 批准 | 使用者確認日期與範圍 | 未批准 |
| 首次 workflow | main；check/bootstrap/off/false/false；run URL | 未執行 |
| 停止條件 | 任何資源、權限或環境不符即停止；不借用正式 token | 待核對 |

check 成功仍不能授權 deploy。G3–G7 不勾選，直到對應人工/真實驗收完成。