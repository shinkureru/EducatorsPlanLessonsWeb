# Lesson Studio · 教師備課工作台
v0.10.4 · Aurora Glass / 教案庫。完成 Cloudflare 設定及 migrations 後，教案與教材可儲存至 D1，附件儲存至私人 R2；課程行事曆與教學文件亦可儲存；獨立筆記庫中的隨手記與快速筆記亦可雲端儲存。Vite dev 提供獨立記憶體展示，重整清除，不連接正式資料。
Node.js 22 LTS：
```sh
npm ci
npm test
npm run build
npm run dev
```
正式部署至 Cloudflare Workers（不是 GitHub Pages）。[架設指南](docs/CLOUDFLARE_SETUP.md) · [永久交接檔](docs/PROJECT_HANDOFF.md)

完整備份及還原需正式部署；ZIP 與列印限制詳見永久交接檔。

正式部署採 GitHub Actions 手動觸發，無須本機 CLI；先 bootstrap 鎖定部署，再設定 Google Access，最後 production。詳見 [全雲端架設指南](docs/CLOUDFLARE_SETUP.md)。

效能與響應式：功能、Markdown 預覽及字型按需載入，手機可開啟快速筆記；CI 驗證入口 bundle 與 Chromium 模擬 API。正式環境仍須驗收。

### 開發測試站
GitHub Pages 使用 `npm run build:demo` 與 `Publish Lesson Studio Demo` 工作流程，只發布虛構記憶體資料的獨立 `dist-demo`；重整重置。正式 Cloudflare `Deploy Lesson Studio to Cloudflare` 維持手動 Production。公開 Demo 不放私人資料，正式登入保護不得移除。已存文件預設閱讀模式，點編輯才開啟工具列。新增隨手記歷史與 schema 6，舊筆記保留，ZIP v2 相容匯入 v1；新增及編輯使用大型浮動視窗、共用果凍載入回饋。

互動規範：客製確認視窗、局部骨架與處理狀態、非阻擋式成功提示；正式部署仍手動，開發先使用 Demo。

效能：清單短期記憶體請求合併、搜尋防抖、按意圖預載及安全附件圖片縮圖。正式資料仍受登入保護且不持久快取。

手機：底部快速導覽、固定編輯操作、Markdown 觸控工具列、週行事曆與私人圖片放大。PWA 尚在規劃，詳見 docs/PWA_PLAN.md。

候選版：登入／連線恢復、帳號切換防誤寫、操作回饋一致性。正式交付須完成 docs/RELEASE_ACCEPTANCE.md，未經批准不部署 Production。

產品體驗精修：共用空白/搜尋/錯誤狀態、閱讀排版、明暗及響應式控制。獨立 staging 僅規劃，詳見 docs/STAGING_PLAN.md。

Staging 部署及讀取效能量測工具已加入，尚未架設，詳見 docs/STAGING_SETUP.md。

閱讀優先：移除右欄，獨立筆記庫，清單與文件閱讀分離，主工作區單一垂直捲動。新增與編輯仍為客製浮窗。

閱讀工作流：主要操作集中、更多操作折疊、長篇目錄、回頂與返回清單焦點。

長篇閱讀：目錄包含所有實際渲染標題，超過 20 個時可搜尋與分頁；文末返回目錄，寬表格／程式碼只局部橫捲。

Staging 安全驗證：手動工作流程預設 operation=check，只做設定與資源讀取，不遷移或部署；明確選 deploy 才寫入。真實驗收見 docs/STAGING_ACCEPTANCE.md。

Aurora Motion：Aurora Sweep 斜向柔邊極光主題轉場、局部滑鼠光暈、側欄展收、選取保護及粉圓官方推薦網頁版 Huninn（本地 Unicode 分區，OFL 授權見 public/licenses）。

Staging 驗收：部署後匿名探測實際打包入口、抽樣 JS/CSS/WOFF2 與 API；效能報告及 Worker session 版本統一取 package.json。尚無真實雲端驗收結果。

交付候選版 v0.8.0：手機及平板導覽的鍵盤焦點管理與跨尺寸回歸；真實 Staging／裝置驗收尚待完成，不代表正式上線。

資料完整性：CI 新增純合成 SQLite schema 5→6、封閉檔案備份／獨立復原、關聯保留、舊客戶端衝突與容量回歸。不等於真正 Cloudflare D1/R2 備份復原。

Aurora Sweep 操作精修：非主題操作、捲動及路由變更可中止快照，避免遮住即時內容；CI 每輪獨立 rAF 幀間隔樣本，拒絕非遞增時間戳。

主題啟動：同源小型 theme-init.js 於 React 前讀取已儲存外觀，交接後移除暫時樣式；保留 CSP 與既有預設亮色。啟動腳本列入初始 JS 預算，無額外字型或第三方服務。

高三教學 Demo：以普通高中國語文加深加廣選修「專題閱讀與研究」為課程依據，自製圖文與虛構使用紀錄（非官方教案）；每個文件功能回到清單，未完成編輯仍保留；閱讀及 UI 字級、筆記間距微調。設定及總覽非文件功能，保留原入口。

閱讀工具的更多操作可切換「投影大字」：正文 22–28px、表格 18–24px，僅當前閱讀畫面，離開還原，列印/編輯不受影響。公開 Demo 的教材與影片分鏡各有一份可下載的原創 PNG 圖片附件，第一次讀取才生成，記憶體內可刪除，重整恢復。

正文優先編輯：短欄位預設只顯示文字，格式與匯入可展開；分類、標籤及其他設定收合，儲存／取消保持可見，次要操作放入更多。移除總覽示範備課大圖，保留各文件的完整示範內容。

Aurora Motion II：桌機編輯視窗入口變形、側欄單一共享選取背景、短距離設定/更多展收；行動及減少動態效果回退。所有動效以短暫、可中止為原則，不新增套件。CI 保留原容量限制、記錄 lazy assets、量測主題與編輯幀間隔及 long tasks；合成門檻不代表真機 FPS。

動效效能：頁面入場只動畫標題與短 hero；主題/編輯開啟前清理其他暫時動效，關閉編輯清理內部展收。CI 加入 lazy JS/CSS 容量與受限網路/CPU 啟動門檻；原門檻不放寬，持續比較真實 CI 數據，不宣稱真機 FPS。

放大及刷新修正：共享選取背景限於裁切圖層、尺寸/捲動變更取消；啟動即載入 Huninn 首屏 Unicode 子集，最多等待 1400ms（自應用啟動起），超時本次頁面鎖定系統字體，避免遲來換字。CI 相同 rAF timestamp 合併計數，倒退仍失敗，速度/大小/幀時間門檻不放寬。

字型啟動優化：建置後依固定首屏字元、實際 Huninn CSS Unicode range 及檔案大小加入同源字型 CSS 與最多 2 個 WOFF2 預載（合計≤48KB），不預載全部字型。首屏等待最多 1400ms 且以 navigation 3200ms 為軟截止；超時本次固定備援。保留原初始與字型預算，新增預載及等待時間量測。

字型請求優先序（v0.9.2，取代 v0.9.1 預載）：取消 HTML 字型 CSS/WOFF2 eager hints，主應用先載入；原1400ms/3200ms等待預算剩不到250ms時直接固定備援，不發起無法使用的字型請求。正常重整仍準備粉圓。CI 記錄字型等待原因、請求數及原速度/動畫/容量，不保證實機加速。

模組責任與漸進式分類：[專案目錄指南](docs/PROJECT_STRUCTURE.md)。規劃功能純路由設定獨立於資料 API；建置檢查入口 static chunk graph，避免功能實作混入首屏。字型 CSS 晚到時不再追加已過期限的明確 glyph load。

筆記清單、閱讀及編輯按需載入：`src/features/notes/NoteEditor.tsx` 為首個獨立編輯模組，草稿仍由清單元件掌管；建置驗證筆記清單不靜態包含編輯器或 Markdown 預覽。第一次編輯可能需等待 chunk，保留取消與原草稿保護。

教案編輯器亦獨立按需載入（`src/features/lessons/LessonEditor.tsx`），保留原草稿狀態、確認及儲存流程；建置檢查教案清單不得靜態包含完整編輯器或 Markdown 預覽。

教材與影片共用獨立按需編輯器 `src/features/resources/ResourceEditor.tsx`；附件操作、關聯教案及草稿仍由 ResourceLibrary 管理。建置驗證首屏與三類清單不靜態載入完整編輯器或 Markdown 預覽，瀏覽器量測首次教材編輯及影片重用。

介面精簡：桌機首頁修正外框高度及 margin collapse；更多操作為不推擠內容的浮動選單；標題與標籤純文字欄位，分類由工作台設定的共用選單管理，完整 Markdown 工具只留正文。schema 7 新增私有分類清單（100 個、版本衝突防護）；既有文章分類保留，改名/刪除只改選項。Demo 記憶體重置；ZIP v2 仍含文件分類，但不含獨立分類清單設定，後續需補備份驗收。

ZIP v3：完整保存工作台分類選項（含未使用及空清單），仍接受 v1/v2。還原以目標帳號既有分類為基礎合併去重，先驗證容量與 revision 再新增文件副本；不中途覆蓋舊文章，若中斷可能留下已合併分類及部分副本，需核對紀錄。schema 維持 7。

規劃類編輯器按需載入：課程、學習單、靈感、範本、反思共用 `src/features/planner/PlannerEditor.tsx`；保留日期、草稿、分類與原資料操作。Markdown 專用正文，移除舊 compact 模式；備份專用 CSS 隨設定備份模組載入。

共用互動元件：`src/components/MoreActions.tsx` 統一閱讀/編輯更多選單的外部點擊、Escape、焦點還原及操作後關閉，只有開啟時監聽外部 pointer；移除已退役右欄樣式。保留既有尺寸、資料及動效。

動畫生命週期：`src/motion/interruptions.mjs` 統一所有短暫 WAAPI 動畫的中斷事件，僅在有動畫時註冊一組監聽，最後一個結束即釋放；主題快照及側欄幾何特殊處理保留。原動效時長與效能門檻不變。

長篇閱讀效能：Markdown 正文與目錄搜尋／分頁分離，正文未改變時不重新解析，保留寬表格的水平捲動位置；原安全渲染、按需載入與目錄功能不變。

收藏與檔案取消：教材／影片閱讀頁直接加入或取消收藏（立即儲存），編輯頁收藏隨草稿儲存或取消；收藏篩選沿用既有欄位。共用編輯視窗區分自身與檔案輸入的 cancel 事件，取消圖片/PDF/Markdown 選擇不關閉編輯視窗。未修改資料格式。

清單查詢：教案相同搜尋條件不重跑清單，行事曆同一週／月跳日共用實際查詢區間，月曆日期與課程統計按依賴記憶化；明確重新載入、跨區間、資料異動及重新進入仍依原規則讀取。
