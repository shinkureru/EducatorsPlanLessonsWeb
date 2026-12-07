# 專案目錄與模組責任
本文件是逐批遷移的方向，不是已完成的大規模搬移。避免同一批同時改路徑、功能和資料格式。

## 現況與目標
- worker/courseCoverage.mjs 與 src/lib/courseCoverage.mjs：聚合與逐堂 coverage 清單共用關聯判斷，planner GET 僅於選擇首頁課程統計後依七日 scope 讀取摘要；App 記憶體 courseScope、Planner course-agenda 與一般月/週曆切換。
- App categoryScope 與 components/CategoryScope.tsx：首頁分類到七種文件清單的記憶體導覽，exactCategory 由三個 list API 在分頁前精確匹配；不寫入導覽網址或永久儲存。
- src/lib/courseCoverage.mjs：台灣七日民用日期、coverage 驗證、Demo 同源計算；worker/analytics.mjs 同一 owner 聚合查詢加入課程關聯計數。
- src/lib/useCollectionRead.ts、useLinkedLessons.ts：共用清單／關聯教案讀取、debounce 與草稿守護，保留各頁的 key、refresh、取消及筆記特例。apiClient 的 readUncachedJson 供 Staging 固定量測，無快取／重試。
- components/EditorActions.tsx、DocumentActions.tsx 的 DocumentMenu、DocumentFields 的 CategoryTags/LinkedLesson、CollectionPagination、lib/lockedOperation.ts：共用呈現與鎖定操作流程，功能各自保留草稿與資料狀態；編輯工具列只在 lazy editor 載入。
- src/features/analytics：AnalyticsHome、analyticsApi、model.mjs 與按需 CSS；shell 字型決策後載入，正式環境不載入 Demo 資料模組。demoAnalytics 只用既有可變記憶體資料的 metadata 快照，統計不讀全文或附件。
- docs/UX_ANALYTICS_ROADMAP.md：使用者已確認的長期備課分析與內容優先改版規格，逐批更新進度。
- worker/analytics.mjs：owner-scoped GET /api/analytics，只回傳分類/類型數量與 UTC 日桶；不包含正文或文件 ID；首頁已接入；統計 asOf、UTC 近7/30日與本月，資料不持久快取。
- src/features/planner/calendar-layout.css：隨規劃功能按需載入，日期選擇與當日 agenda 響應式佈局；保留單一文件捲動。
- src/App.tsx、main.tsx：入口、路由、共用外框；不得靜態載入各功能資料 API 或完整功能頁。已訪問功能父層保留狀態；LessonLibrary、ResourceLibrary、Planner、CloudNote 只在 active 時掛載 collection-list DOM，編輯器仍保留，避免切頁丟稿。
- src/features/planner/PlannerEditor.tsx：五種規劃文件共用按需編輯視窗，Planner 保留日期、狀態、草稿與資料操作。
- src/features/planner/pages.ts：純規劃路由設定，第一個功能分類模組；不匯入 API、Demo 或 React。
- src/CloudNote.tsx：memo NoteRows、useMemo 顯示資料；輸入及草稿狀態不重算清單文字；ReadingNavigation useCallback 保留原閱讀焦點與捲動。
- scripts/measure-build.mjs：FEATURE_BUILD_METRICS 依 scripts/feature-build.mjs 實際 Rollup rendered module 歸屬與靜態 imports/CSS 計算相對初始入口的依賴 closure，排除動態子模組；共用 chunk 可在不同功能各自計入，不加總當成網站總量。
- src/features/notes/NoteEditor.tsx：獨立延遲載入筆記編輯視窗，草稿由 CloudNote 管理；清單不靜態載入編輯器或 Markdown 預覽。
- src/features/lessons/LessonEditor.tsx：教案編輯視窗獨立延遲載入，LessonLibrary 保留草稿與資料操作。
- src/features/resources/ResourceEditor.tsx：教材、影片共用按需載入編輯視窗，ResourceLibrary 保留草稿、關聯教案及附件操作；檔案選擇器留在編輯視窗內。
- src/features/lessons、resources、planner、notes（持續逐批）：畫面、專屬元件、資料操作、功能內型別。
- src/features/settings/CategorySettings.tsx、categoryCatalog.ts：私有共用分類管理及 API；設定頁按需載入，GET 接受 consumer AbortSignal，設定頁卸載/重新載入及 CategorySelect cleanup 取消各自的獨立讀取，分類寫入與備份不傳取消訊號。
- src/components/FavoriteToggle.tsx：教材與影片閱讀／編輯共用收藏按鈕，閱讀由 ResourceLibrary 儲存，編輯只修改草稿。
- src/components/MoreActions.tsx：閱讀與編輯共用原生 details 選單；統一關閉、焦點及開啟期間外部事件，保留兩種視覺 class。
- src/MarkdownEditor.tsx：共用編輯器；Activity 僅包已開啟的唯讀預覽，active 控制 hidden/visible，草稿與匯入交易及編輯欄位在外；正文 bytes 依 value memo。DocumentActions 在匯出或列印時才組合全文。
- src/MarkdownPreview.tsx、lib/remarkGfmRead.mjs：共用按需 Markdown 渲染，僅註冊原 GFM 解析擴充，不載入不使用的序列化註冊；保留 remark-gfm 作為測試比對基準；memoized MarkdownBody 隔離正文與目錄搜尋、分頁狀態，正文變更仍正常更新。
- src/components/DocumentFields.tsx：共用簡單文字欄位、分類選單；CategorySelect active 控制訂閱與讀取，回頁刷新分類。EditDialog 與 EditorMore/MoreActions 以 active 控制通知、暫態計時器、選單監聽及顯示用連線訂閱。跨功能元件不得靜態依賴完整功能頁。
- src/components（持續逐批）：跨功能的確認視窗、讀者、編輯器、附件預覽與載入提示；禁止反向依賴功能頁。
- src/backup.ts、BackupPanel.tsx：備份流程與設定介面；src/lib/backupValidation.mjs 負責 ZIP 格式、容量、分類合併的純驗證，分類操作重用 categoryCatalog，不另建資料通道。
- scripts/browser-smoke.mjs：驗證頂部筆記意圖預載不掛載功能或讀取資料、首次載入狀態順序、側欄單一寬度動畫與 reduced motion；保留整體動效與載入門檻，新增 AURORA_PHASE_METRICS 與 NOTE_LOAD_PHASE_METRICS 分段診斷；src/style.css 的 theme-reveal 範圍暫停控制項重複 transitions，不改平常樣式。
- src/motion.ts：既有動效入口；src/motion/interruptions.mjs：共用暫態動畫中斷監聽生命週期，獨立單元測試，不依賴 React 或功能頁。主題與字型外框責任後續漸進整理。
- src/lib/listFilters.mjs：教案正規化搜尋條件與分頁 identity；src/lib/calendar.mjs：民用日期與穩定週／月區間，Planner 以實際區間作為清單依賴。
- src/lib/readCoordinator.mjs、apiClient.ts：清單 metadata GET 共用、10秒/32項快取、消費者 AbortSignal 與最後消費者中斷傳輸；非清單交易不加入共用取消。各清單及關聯教案選項 Effect 負責 consumer cleanup。
- src/lib：共用純工具與政策。
- worker、migrations：後端、資料庫版本，不與前端混放。
- scripts、tests、docs、public：建置驗收、自動化測試、文件、公開靜態資源。

## 遷移原則
先確認實際依賴，再按功能小批重構；不為了移動目錄而改 API/資料格式；保留既有 import 相容性直到引用確認。每批檢查入口靜態 chunk graph、原容量/速度/動效 gates、Demo 與安全測試。資料夾不會自己提升效能，模組依賴邊界才影響載入。純設定與功能資料邏輯分離，不建立深層或過多空資料夾。未完成目錄不預先建立。
