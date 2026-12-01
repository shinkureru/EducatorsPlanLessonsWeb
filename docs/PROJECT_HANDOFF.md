# 永久交接檔 · EducatorsPlanLessonsWeb

更新：2026-12-01｜v0.1.0｜第 1 批

## 工作規則
- 每批先檢查 main、未合併 PR、交接檔及實際程式碼；開獨立分支，更新本檔，檢查資安與測試，建立 PR。使用者自行 Merge，收到確認才做下一批。
- 禁止將學生名冊、姓名、聯絡資料、成績、個人照片等納入資料模型；Google 登入最小必要身分資訊例外，勿寫入公開 repo。
- 繁中介面、Inter + Noto Sans TC（本地打包 Google Fonts），通常 400 字重，必要標題 500；柔和灰綠漸層、圓角、輕彈回饋、尊重 reduced motion。
- 大區塊可拖曳及鍵盤調整，限幅，窄螢幕改單欄/抽屜；所有教材自由文字使用共用 Markdown 工具列、預覽、匯入；不自動載入外部圖片。未來結構化欄位如日期、下拉、搜尋等屬操作控制，不用 Markdown。
- 不使用 AI API，先以複製 GPT 內容或匯入 MD 為主。暫不使用 Redux Toolkit；React state 足夠，資料層複雜後評估。

## 調研與資訊架構
- Planbook https://planbook.com/ ：週/循環課表、教案與範本。
- PlanbookEdu https://www.planbookedu.com/ ：週計畫、教材附件、課程標準。
- Common Planner https://www.commonplanner.com/for/teachers ：重用教案、範本與彈性課程排程。
- CAST https://www.cast.org/resources/tips-articles/udl-tips-developing-learning-goals/ ：目標、方法、教材、成果評量對齊；本案僅保留教學設計，不儲存學生評量紀錄。
- 妹妹的主要用途：整理 GPT 結果、表格、課程架構、皮克斯短片作文引導。
- 導覽：總覽、教案、課程行事曆、教材資源、影片與作文、學習單與活動、靈感與提示詞、範本、反思、設定。

## 批次
| 版本 | 內容 | 狀態 |
| --- | --- | --- |
| v0.1.0 | React/Vite/TS/Routing、版面、主題、Markdown 工作區、本機展示、基礎測試 | 本 PR |
| v0.2.0 | Cloudflare Workers + Google Access、JWT 驗證、同源/CSRF、D1 migration、R2 private binding，逐步架設 | 待開發 |
| v0.3.0 | 教案 CRUD、分類/標籤、D1 儲存與搜尋、衝突/錯誤/載入回饋 | 待開發 |
| v0.4.0 | R2 附件、限制、授權、教材及影片資料庫 | 待開發 |
| v0.5.0 | 行事曆、範本、課堂活動與學習單、反思 | 待開發 |
| v0.6.0 | Markdown/列印匯出、完整 ZIP 備份還原、資料刪除、資安/無障礙/響應式回歸 | 待開發 |

## v0.1.0 目前行為與限制
- 所有頁面有可操作導航，教材頁目前是示範草稿，非完整 CRUD、行事曆或教材庫。編輯只存 React 記憶體；離開/重整前匯出，變更後 beforeunload 提醒（瀏覽器不保證一定顯示）。僅外觀和欄寬存 localStorage。
- Google 登入、Worker、D1、R2 尚未實作/部署。不得將此版當成正式私人資料服務；不含真實資料。
- Markdown 使用 react-markdown + remark-gfm，不啟用 raw HTML，僅允許 HTTPS 連結，禁用外部圖片自動載入，下載連結使用 noopener/noreferrer；匯入限制 UTF-8、256 KiB、md/markdown/txt，覆寫需確認；安全測試涵蓋檔案上限、URL 與欄寬。未做瀏覽器端 E2E 或實際部署驗證。
- 本批採記憶體而非持久化以防誤認為已上雲。依賴需要 install/lock/audit/CI 驗證後才能正式部署。

## v0.2.0 安全設計/架設
- Cloudflare Workers 靜態資源與 API 同源，使用 SPA fallback；所有 API Worker-first，未完成 auth 時預設拒絕。拒絕未驗證請求；Access policy 僅指定 Google 帳號；驗證 JWT issuer/audience/signature/expiry，服務端授權 owner，不信任客戶端提供的 owner 或 email header；不允許未保護的 preview/dev hostname 繞過。
- D1 SQL prepared statements；R2 私有 bucket（不要開 public dev URL 或 public domain）、由受驗證 Worker 提供檔案。先限制容量、檔案格式及檔名，禁止任意 HTML/SVG 執行，附件使用安全回應標頭；不將秘密放 VITE_ 或 git。
- 部署前加入 CSP、nosniff、referrer-policy、禁止 framing、private/no-store 敏感回應；驗證 CSRF 與跨來源；測試未授權、JWT 偽造、IDOR、XSS、SQL injection、上傳限制。資料庫與 R2 binding 透過 Wrangler，所有正式雲端設定由使用者確認。
- 官方文件： https://developers.cloudflare.com/workers/static-assets/ ; https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/ ; https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/ ; https://developers.cloudflare.com/r2/get-started/workers-api/ .
- 下一批開始前：讀本檔、確認本 PR 已 merge、檢查 npm install / build / test / audit 結果，再做實際 auth + bindings，提供繁中控制台逐步指引。不要先開通付費 Workers，不要要求使用者貼密鑰。

## 驗收指令
Node 22.12+；npm install；npm run test；npm run build；npm run dev。依賴鎖檔生成後需提交，CI 改用 npm ci。

## 第 1 批 CI 驗證紀錄
- 功能提交 b73efba12f02caf0ba067ab9649b1f0b1094d273，GitHub Actions run 46647913912（https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/46647913912）：依賴安裝成功，Node 測試 3/3 通過，TypeScript + Vite production build 成功，npm audit 回報 0 vulnerabilities（當次依賴解析結果，不代表永久安全）。
- 尚未提交 package-lock.json；下一批首要工作為生成鎖檔並改用 npm ci。尚未執行實機瀏覽器 E2E、正式 Access JWT/D1/R2 驗證；合併不等於正式上線。
