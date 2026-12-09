# C1c.4 Staging 原檔驗收手冊
PR #68 已合併 main ed1b4a5（48065882799、48065882811 通過）。正式預設 off；不得使用 production 或妹妹/學生的實際教材進行驗收。
## 1. 人工部署前
由管理者在 GitHub Actions → Deploy Lesson Studio Staging 選 operation=check、mode=staging、pptx_originals=enabled；access_confirmed 只有在已核對專用 Access、Google-only、私人 R2、獨立 token 和 secrets 才勾選。check 無遠端寫入。若環境未建立，依既有 bootstrap 文件處理。check 通過後另以 operation=deploy 執行，需管理者授權。勿自行替換 production secrets。部署 smoke 需拒絕匿名頁面、資產、capabilities 和 preflight。
## 2. 合成檔與預檢
從 PPTX engine spike 成功的 Actions artifact pptx-staging-synthetic-fixtures 下載，manifest 含檔名、大小、SHA256、預期結果。只使用正向三檔（16:9、4:3、9–10 MiB）做實際上下載；負向兩檔只預檢，不開啟/渲染。已登入 Staging → 設定 → 雲端效能量測 → PPTX 原檔預檢量測；各樣本至少三次，每次匯出 JSON。報告只含版本、時間、檔案大小、延遲、模式、狀態；不得包含 JWT、帳號、私人檔名、教材內容或 Cloudflare secret。確認預檢本身未建立附件。
## 3. 原檔與備份
建兩份明確命名的合成教材，分別上傳正常檔、近上限檔；下載並與 manifest SHA256 比對，檢查原始檔名及大小、手機 390px 和桌面 1440px 無溢出、只下載不自動渲染。使用獨立已授權測試帳號（如可用）驗證不能讀取另一 owner。完整 ZIP 匯出含 PPTX 應 v4；用同一測試帳號確認匯入副本，分類合併、附件新 ID、下載原檔一致；勿在不隔離的真實帳號執行。刪除測試附件與教材，確認使用量回到原本數量。若失敗，記錄已確認的還原項目，先核對再重試。
## 4. 回退與實際資源
管理者可重新部署 staging read-only，確認既有原檔仍可下載/v4 匯出、新上傳及 v4 匯入被拒絕；若仍有 PPTX 絕不可切 off 或降級舊 Worker。以 Worker Dashboard/observability 在測試時窗核對 invocation outcome、CPU time、wall time、資源超限（若可取得記憶體指標則記錄；沒有就標未取得）；不要將瀏覽器延遲當 CPU/記憶體。若超限或合法樣本不相容，保留 PDF 備援、停止正式啟用，不放寬安全/容量門檻來掩蓋。
## 5. 正式開放條件
此手冊與測試工具不等於已完成真實雲端驗收。必須確認上述結果、管理者核准原檔下載風險（非防毒/完整 JPEG 解碼、printer/EXIF/ICC opaque）、正式環境方案與回退。下一 PR 才能設定 production 啟用。C2 正式播放器與專用隔離 origin 另行實作；手機不編輯。

## C1c.4b 前置驗收與部署保護
C1c.4a 專用 CI 48069318298 通過，五檔 artifact 16170748428 已產生；原站單元、正式 build/smoke、PPTX client smoke 及 Demo build 已通過（完整 CI 初查未完）。新增 Staging Chromium 驗收：off 不傳檔、read-only JSON 欄位白名單、rejected、取消、重試、四尺寸、僅 preflight POST 無儲存寫入；mock API，不是真 JWT/雲端。匿名 smoke 增實際 POST（無憑證、4 bytes、不持久化）；GET/POST 皆須拒絕。Staging workflow deploy + off（包括 bootstrap）新增預設 false 的 pptx_off_confirmed，管理者確認無既有 PPTX 才允許；不是自動資料庫清查。已有檔案只能用 read-only 回退。實際 check 不需該確認。新 CI 待確認；正式仍 off。PR #69 合併目標為可執行的 staging 驗收工具，不宣稱雲端實測完成。

C1c.4b.1：C1c.4a Verify 48069318372 在既有 Demo linked-create 第二次開啟逾時（先前同一位置曾出現）；已確認 Planner 保留 loading 中清單時仍顯示 disabled 的 course-create，而舊測試只檢查 visible 並呼叫 click。修正驗收等待 calendar active、非 inert、enabled，再確認目標路由與自動開啟；取消後再次驗證 linked lesson，未修改產品或放寬逾時。Demo 確認無 staging 工具。專用 workflow path 擴充 staging/browser 相關變更以維持雙 CI 同 SHA；新 CI 待確認。此為測試時序修正假設，並非已證明唯一根因。

C1c.4b.2：5613da7 專項 48070599139 成功，Verify 48070599142 在 Demo 第一次 shortcut 時 ReferenceError（clickCourseCreate 未定義），前次補丁字串縮排未匹配，只有兩個呼叫點被替換。本次依原始檔實際行定位插入同 scope helper、檢查定義和兩處呼叫均存在；維持 enabled/active/non-inert、route、dialog、linked lesson 驗收，不放寬門檻。前版 3f16624 Verify 48070199558 完整通過（146/146、STAGING_PPTX_PROBE 通過）。最新雙 CI 仍待確認。

## C1c.5 離線驗收紀錄核對（PR #72 後）
從已通過的專項 Actions 下載並解壓 **pptx-staging-synthetic-fixtures**（確認來源 run/commit；manifest 不是簽章）。在 repo 外的私人資料夾保存驗收資料，不將 PPTX、報告、JWT、帳號或實際教材 commit/upload 到 GitHub。對五個固定合成檔，在已授權 enabled Staging 各預檢三次，從 UI 匯出原始 JSON，依實際檔案分別存成 evidence/<stem>/enabled-1.json、enabled-2.json、enabled-3.json。三個正向檔另存原始下載 downloaded.pptx、ZIP v4 還原副本下載 restored.pptx、read-only 回退下載 read-only.pptx，並匯出一次 read-only 預檢 read-only.json。兩個負向檔只預檢，勿上傳／開啟／渲染。共18份報告、9份正向下載副本。報告的時間需各自不同，不得複製代替實測。

例如（路徑及版本依實際部署調整）：
```sh
node scripts/pptx-staging-evidence.mjs /private/fixture-pack /private/evidence 0.10.21
````
工具只在本機驗證固定合成檔 manifest、SHA-256、大小、報告精確欄位、版本、時間、模式、200/415 結果、三次中位數及正向原始／還原／回退下載一致性。拒絕不完整、異常及重複報告；不連網、不寫檔、不更改服務。命令成功只代表資料結構與位元組一致，無法證明報告是真實雲端產生、版本對應部署 commit、身份隔離、CPU/記憶體、實際清理或相容性。另由管理者核對部署 run/commit、Access、帳號隔離、實際雲端 metrics、清理與回退結果，未取得指標明確標註；任何失敗維持 production off。輸出只含合成 ID、大小、聚合時間、通過的副本數及 manualReviewRequired:true / productionActivationAuthorized:false。CI 只檢查生成的合成 pack 和模擬資料，不生成或發布偽造真實 Staging 報告。

## 2026-12-09｜PR #82 已合併；C2d.10 本機可操作簡報試用
main dda940e43e39da9e68030880fd95df5ba1a28ddc；PR ac9b065 Verify 48259213400/PPTX 48259213448 雙綠（177/177、23/23、5/5、4/4+4/4），main Verify 48261867502/Demo 48261867537 綠。lazy gzip106541/105941/109653、total205147/204208/208361、Staging餘347B；Demo總+12B已揭露。使用者詢問是否可用完整簡報：目前正式原檔上傳仍off、私人播放及桌面編輯未整合。為避免只重複容量小修，先提供可操作的本機試用包（非正式功能）：專項CI在固定兩份12頁合成候選通過screen後，打包已測React reader與 exact hash-bound renderer、兩個loopback origin（127.0.0.1:8765/8766）、資產hash核對、精確GET路由/Host、拒上傳/任意檔/網路；Node22+解壓後 node start.mjs，無npm install/憑證/DB，CI用實際包驗收兩尺寸跳頁與關閉、禁止路由及CSP、保存獨立 artifact pptx-local-reader-preview（14日）。僅合成唯讀，不可公開部署或用私人檔案；manifest hash非簽章、中文取決本機字型、手機用桌面模擬。既有正式app、Worker、schema、依賴、安全與預算不變。真正私人播放仍須管理者核准 staging/獨立registrable domain/安全證據與gated reader；桌面編輯另階段，Markdown保留。下一步優先完成實際環境準備與核准，而非將本機包冒充正式啟用。待同SHA雙CI，Issue #66保持open，不自行merge/deploy。
