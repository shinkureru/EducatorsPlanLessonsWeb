# 歷史正式交付驗收紀錄（v0.10.1 及先前批次）

現行放行清單改由 [V1_RELEASE_CHECKLIST.md](V1_RELEASE_CHECKLIST.md) 統一管理。以下為歷史細項與原門檻，保留作測試追溯；不代表已執行真機/遠端驗收，不以舊功能限制取代現行版本。
狀態：候選版，非正式上線。使用者 Merge 後只發布 GitHub Pages Demo；不得執行 Production workflow，直到使用者確認。正式站無變更。
## 自動驗證範圍
- [ ] 最新 PR 的 npm test、Production/Demo build、bundle budget、npm audit、schema 7 migration、Worker dry run 全數成功。
- [ ] Chromium 320/390/768/1440 響應式、觸控導覽、編輯/閱讀/取消/匯入、八類文件、筆記歷史、縮圖原圖、確認與 toast、重整 Demo 隔離。
- [ ] 模擬 503 寫入只送一次且保留草稿；401 後可重新確認原帳號；離線及重連；帳號不一致拒絕到達資料 handler；過長文字不接受且顯示錯誤。
- [ ] 同一版本以 3 次以上冷/暖啟動測試再比較效能；目前 CI 為單次冷啟動，不能判斷 p95 或實際 R2/D1 延遲。
## 使用者／真實裝置驗收（尚未完成）
- [ ] iPhone Safari、Android Chrome、平板：虛擬鍵盤、橫直向、safe area、44px、中文輸入法、Markdown 選取、匯入/匯出、圖片、日曆。
- [ ] 桌機 Chrome/Edge/Safari：明暗主題、欄寬、閱讀/編輯、確認焦點、鍵盤操作、列印。
- [ ] 以受保護的獨立 staging（新 D1/R2、測試帳號、無真實教材）測試正式 Access、session 到期、兩個帳號隔離、真實 API latency、附件上/下載及 v1/v2/v3 ZIP。
- [ ] 真實 D1 schema 5→6 遷移前備份與驗證原 workspace_notes 留存；匯出正式資料（舊版可用格式）並確認附件完整。確認 staging migration 和復原方案。不要直接對正式 DB 試錯。
- [ ] 正式站尚未開放妹妹使用前，檢查兩個允許帳號與 Google Access policy、Token 到期、CSP/no-store、無匿名 API。憑證不得寫進 GitHub 或文件。
- [ ] 取得使用者明確上線批准才執行 Production workflow；部署後真實登入 E2E、讀寫/刪除測試資料、備份與版本確認。若出錯停止交付；資料庫遷移不等於可隨意回滾，須先確認 schema 兼容。
- [ ] PWA 目前只是規劃，不是此候選版的完成項目。
## 剩餘風險
舊分頁原本就會保留已讀教材與草稿在記憶體；登入失效不會抹除草稿，也不自動重新整理。帳號改變後禁止此分頁的新雲端讀寫，需匯出後重新開啟。舊版客戶端未帶 account pin，伺服器維持 JWT owner 驗證以兼容。安全措施不代表完整第三方滲透測試。附件縮圖在裝置端生成，無 server-side thumbnail；無真實 Safari 或正式雲端效能測試。ZIP 還原若中斷可能部分寫入，需核對後再操作。

- v0.7.1 新增空白/搜尋/錯誤重試與閱讀排版自動檢查；實際視覺與實機仍待使用者驗收。獨立 staging 規劃詳見 STAGING_PLAN.md，尚未架設。

- [ ] v0.7.5 長篇文件：至少 85 個標題，搜尋最後一頁與重名標題、清空搜尋、回目錄、窄屏橫直向、寬表格及程式碼局部捲動、鍵盤焦點與列印不顯示目錄；Chromium 自動測試不代替 iOS/Android/桌機實機驗收。

- [ ] v0.7.6 按 STAGING_SETUP 先執行 check-only bootstrap / staging；保留 read-only readiness 結果，再另行手動 deploy。依 STAGING_ACCEPTANCE.md 實際驗收與清理合成資料；不可將 check-only 視為正式放行。

- [ ] v0.7.7 真機明暗圓形揭示、快速重複切換、側欄展收/拖曳、滑鼠局部光暈與 reduced motion；粉圓實際載入、可複製教材但 UI 不誤選，三次以上 frame timing、冷暖字型載入與 320/390/768/1440 排版、草稿保留。

- [ ] v0.7.9 Staging deploy 後實際打包資產匿名拒絕抽樣（入口 JS、另一 JS 若有、CSS、WOFF2），及 Worker session／效能報告版本一致性；僅 mock CI 不代表真實遠端驗收。

- [ ] v0.8.0 手機／平板導覽：兩個開啟入口、抽屜開啟焦點、Tab／Shift+Tab 循環、背景不可操作、Escape／關閉返回原入口、選頁後聚焦標題、開啟時轉桌機後解鎖捲動。以實際鍵盤、觸控及螢幕閱讀器重測；Chromium 模擬不代替真機。

- [ ] v0.8.1 離線遷移演練：CI 以合成 schema 5 SQLite 檔案備份、升級、在獨立檔案復原及重新升級；比對所有舊表、revision、外鍵、筆記歸屬及舊客戶端衝突/配額回滾，驗證遷移筆記 ZIP v2 格式。實際 D1 migration history、R2 實體檔案、雲端備份復原仍必須獨立驗收；不可將 SQLite 檔案複製當成 D1 復原指令。

- [ ] v0.8.2 Aurora Sweep：桌機／手機側欄 Workspace 與控制共列、首項功能緊貼，不恢復品牌空盒；雙向明暗以 720ms 斜向柔邊色帶掃過，快速重複操作、原地捲動、切換系統減少動態、resize 與不支援遮罩/高像素成本回退。真機視覺及幀時間另行驗收，Chromium 不保證 60/120 FPS。

- [ ] v0.8.3 Sweep 操作優先：轉場途中捲動、觸控滑動、點選功能、鍵盤操作或路由變更，應立即讓位給實際頁面；非主題操作不被攔截，快速連點主題維持最後意圖。CI 每輪獨立 rAF，拒絕非遞增時間戳，記錄中位、p95 幀間隔及長間隔；是合成整輪交互樣本，不是實機 FPS 或單次動畫耗時。

- [ ] v0.8.4 明暗啟動：已儲存深色後重整，主應用 JS 未載入時背景應先套用深色；React 接手不觸發 sweep，清理暫時樣式，正常切換仍保留 Aurora Sweep。預設亮色與無法讀取 storage 的回退不變；外部同源腳本納入初始 JS budget 與 Staging 匿名探測。真實慢網路、初次 HTTP 請求前的瀏覽器空白頁、Safari 及裝置仍須驗收。

- [ ] v0.8.5 高三圖文情境：所有八類文件與筆記讀者皆有自製示意圖、真實課綱來源、合成文字；總覽有本週備課紀錄，設定保留功能入口。逐一離開再返回確認清單，未儲存編輯例外保留防遺失。320/390/768/1440 響應式、筆記區間距、投影可讀性、外部圖片不自動載入、Demo 無 API。實際投影仍須驗收。

- [ ] v0.8.6 投影大字：更多操作切換，正文/表格/段落標題同步放大、320/390/1440 不橫向溢出、關閉還原及離開清單重置；真實投影距離、亮度與可讀性仍需驗收。Demo 兩類教材的原創 PNG 可由附件縮圖、原圖、下載使用，刪除後再進不復活、重整恢復；沒有真正影片或出版社 PDF。

- [ ] v0.8.7 正文優先：桌機正文高度至少300px，短欄位格式可展開，分類/標籤/關聯/時間/狀態等預設收合，儲存取消可見、更多保留原操作及確認。320px、390×420 鍵盤縮小視窗、1440px 驗證；總覽移除本週備課紀錄並保留區塊間距。各文件圖文、草稿與資料不變。

- [ ] v0.8.8 動效：桌機共享背景、編輯入口 morph、短距離設定與更多展收；快速操作、resize、即時減少動態與低成本回退、草稿及確認不受影響。CI 每次原初始容量限制及 lazy JS/CSS 紀錄；主題三輪與編輯交互幀間隔（median≤34、p95≤150、max<350ms，編輯 long task max<350ms）為合成防嚴重退步門檻，不等於 60/120 FPS。實際真機、教室投影、Staging 另驗收。

- [ ] v0.8.9 動效互斥/速度：頁面入場僅標題與可見短 hero，暫停共享背景後切主題應清理；快速收合及關閉編輯無殘留 clipping/動畫。CI 受限 150ms RTT、1.6Mbps、4x CPU、390×844 local mock：shell/FCP≤5000ms、note list≤2500ms；lazy JS raw/gzip≤320/110KB、lazy CSS≤12/4KB（不含獨立 font CSS，仍有原限制）。保留原初始與幀時間 gate；門檻僅防嚴重退步，不是正式站或真機保證。

- [ ] v0.9.0 放大/字型：共享背景裁切於 sidebar，縮放、捲動、尺寸變更取消；Chromium 1100×700 DPR1.5→720→1440 模擬（非實際瀏覽器 zoom），另真機驗收 125/150/200/400%。首屏 Huninn 提前載入、重整與延遲字型回退鎖定，最多1400ms（自應用啟動起），其他教材新字仍按 Unicode 子集載入。CI 完全相同 rAF timestamps 合併並報告次數、倒退仍失敗；保持原速度/容量/幀時間門檻，確認 main Verify 與 Demo publish 均成功。

- [ ] v0.9.1 字型啟動：三種 build 的同源 hashed CSS / 最多2個 WOFF2 hints（≤48KB），Chrome 暫緩 app JS 時確認實際預載、正常重整 Huninn/延遲固定備援；原1400ms上限、navigation 3200ms 軟截止與 fontWaitMs。原所有 gate 不放寬；比較 shell/FCP/note、字型成功率、真機慢網路及 Safari/Android，未驗證前不宣稱加速。

- [ ] v0.9.2 字型優先序（取代 v0.9.1 提前請求驗收）：建置 HTML 不預載 font CSS/JS/WOFF，阻塞 app 時零字型請求；故意延至 navigation 3300ms 後放行，deadline fallback 不下載字型，正常重整恢復 Huninn。保留停住字型後不晚換字、原所有速度/容量/動畫 gate，紀錄 fontReason、fontWaitMs、初始與筆記載入後 font request counts。實際慢網路、快取、Safari/Android、投影待驗收。

- [ ] v0.9.3 模組責任：三種 build 的 static entry graph 不含各文件 API/完整功能頁/Demo samples；純 planner pages 可靜態載入，原路由、Demo 資料、草稿、API 行為與各 gate 保留。字型 CSS 晚到後不追加明確 glyph load；已開始請求不保證取消。比較實際初始/lazy 容量、shell/FCP/note 與動畫數據，真機另驗收。

- [ ] v0.9.4 筆記編輯按需載入：build static note graph 不含 NoteEditor/EditDialog/MarkdownEditor/MarkdownPreview；Chrome 首次閱讀未請求 NoteEditor、首次新增請求並可取消；保留原新增/編輯/複製/刪除/篩選及草稿確認。記錄 coldEditorMs（非真機指標），不放寬任何原效能 gate。另驗收慢速或斷線首次編輯，無正式部署。

- [ ] v0.9.5 教案編輯按需載入：static lesson graph 不含完整編輯器/Markdown 預覽；首次閱讀不請求 LessonEditor，首次編輯請求並可取消，記錄 coldEditorMs；保留原新增、修改、另存、刪除、匯入、投影、草稿確認及所有效能門檻。首次編輯慢網路與斷線需實機驗收。

- [ ] v0.9.6 教材/影片共用編輯按需載入：static resource graph 不含完整編輯器及 Markdown 預覽，入口亦禁止；首次閱讀不請求 ResourceEditor、首次編輯載入及量測、影片重用同一 chunk。保留原附件上傳/下載/刪除/縮圖與原圖、關聯教案、草稿確認及效能 gate。真機及慢網路首次編輯另驗收。

- [ ] v0.9.7 桌機首頁 1440×900、1920×1080 無額外文件捲軸，短視窗仍自然捲動；更多浮動選單開關不改工具列高度、窄視窗可操作；標題/標籤簡單文字、分類下拉、正文保留 Markdown 格式/匯入確認；分類設定新增/改名/刪除、Demo 重置、舊分類保留、私有 owner/revision 及 schema 7 migration。ZIP v2 獨立分類清單尚未納入，正式交付前補備份/還原及雲端實測。原效能/安全門檻不放寬。

- [ ] v0.9.8 ZIP v3 分類清單：實際 Staging 匯出/匯入含未使用分類、空清單、舊文件分類保留、兩帳號隔離、同名合併、100 個超限未寫入、並行修改 revision 衝突、備份期間分類變更拒絕、舊 v1/v2 相容及中斷核對。合成 ZIP/SQLite 不代表正式雲端測試；原 schema 7、所有效能/資安 gate 維持。

- [ ] v0.9.9 規劃編輯按需載入：static planner graph 不含 editor/preview，首次課程閱讀無 PlannerEditor 請求、首次編輯載入及耗時、四種其他規劃頁重用；原日曆、日期時間、關聯、分類、範本、提示詞及草稿流程保留。正文完整 Markdown、非正文原 plain controls；備份專用 CSS 延遲載入，確認正式備份畫面與容量進度樣式。原速度/容量/動畫 gate 不放寬，真機、Staging 待驗收。

- [ ] v0.10.0 共用更多選單：讀者及編輯器 Escape 關閉後焦點還原、編輯器仍保持開啟、點擊外部關閉、原投影/匯出/列印/刪除確認與草稿保留；窄視窗浮動選單不擠版，清除右欄殘留 CSS。原容量、速度、動效、資料安全 gate 不放寬；真機鍵盤及觸控、Staging 待驗收。

- [ ] v0.10.1 動效共用生命週期：單元測試一組監聽/全 8 種中斷/重複註冊釋放，Chromium 連續兩輪在同一 browser task 觸發/暫停實際 disclosure WAAPI、keydown/wheel 同步取消、清理 overflow 並維持 open；獨立 reduced-motion 測試並等待 media/兩個 animation frames 更新，快速反轉與 modal teardown 亦採同 task 凍結；原 shared selection/theme 排斥與 zoom 清理測試維持；原 theme sweep、zoom、reduced motion、快速反轉、modal teardown、容量與幀時間門檻保留。真機及 Safari/Android 另驗收。
