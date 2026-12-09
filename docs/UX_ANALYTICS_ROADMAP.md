# 備課分析與內容優先改版（使用者已確認）
更新：2026-12-07｜v0.10.13 起；每批接續 PROJECT_HANDOFF.md，勿因換對話而重開規劃。

## 不可遺失的需求
- 移除現行首頁工作總覽的裝飾 hero／重複快速入口，保留根路由 / 改稱「備課分析」。目的不是績效考核，而是讓教師了解教學備課資料累積、偏向及可能值得補充之處。
- 全站內容優先、操作第一眼可見、無濫用空間、大量無效空白或內層捲軸；保留 Aurora Glass、Huninn、明暗與流暢動效、客製化確認、草稿／安全與既有功能。手機／平板／小筆電／桌面同步（320、390、768、1280、1440、1920px；低高度可自然文件捲動，不能硬裁內容）。
- 行事曆：桌面日期選擇與當日課程並排，當日內容同屏，日期格緊湊，今天/月/週/跳日/新增課程易操作；狹窄尺寸維持週優先、月可選、選日後當日 agenda 不需手動捲找，無內部捲軸；讀完整課程仍用既有 reader。收合側欄圖示、選中圓框、軌道同心，不犧牲 hover/spotlight、鍵盤或 mobile drawer。
- 參考 Notion Calendar 密度及 context panel https://www.notion.com/help/notion-calendar-settings 、Notion 行事曆週月 https://www.notion.com/help/calendars 、ClickUp 可行動 dashboard https://clickup.com/features/dashboards 、Asana reporting https://asana.com/features/goals-reporting 。借鑑資訊階層與操作，不複製風格。

## 首頁分析規格與解讀限制
1. 核心總數：教案、教材、影片作文、學習單活動、靈感提示詞、範本、反思、筆記、行事曆課程分列；資料異動後重返首頁自動更新，另有手動刷新及明確 loading/error/empty。不能用已訪問頁面的第一頁資料冒充總數。
2. 備課方向：分類分布（註冊分類包括 0 筆，舊分類及未分類單列）；核心文件類型占比（排課及筆記獨立，不能把事件與文件重複解讀為教案）；提供清楚分母、計數與可點擊的現有功能入口。分類命名由使用者管理，不擅自發明學科或用 AI 假分類。
3. 趨勢：近 7/30 天新增數、每日活動與本月新增；舊筆記未知 created_at 不算新增。v0.10.18 起 API、Demo 與近期課程均採台灣日期（UTC+8），含今天並明示時區，與裝置時區無關，不把修改時間冒充建立時間。跨月份與空資料正確補零；不強迫圖表佔滿版面。
4. 可行動缺口：先以真實計數與分類零筆提示、相對少量而非「不合格」或硬性補幾份；後續依 lesson_id 明確關聯統計近期課程是否有關聯教案、教材／學習單等，未關聯不等於沒有準備。近期課程日期依民用日期；只有已知資料才顯示提醒，不能用未保存草稿或正文推測。分類標籤過多可折疊／展開，預設少量重點。後續考慮標籤出現頻率、反思回顧與可操作篩選。
5. 私人資料：單一 owner-scoped read-only aggregate API，no-store、session pin、無正文/ID/附件檔名；Demo 從同一份記憶體資料統計且零 API，無額外圖表套件、無永久瀏覽器私人快取；離頁 cleanup 取消讀取，保留寫入、附件、草稿、帳號監聽。若服務不可用顯示錯誤而不是假零。無自動正式部署。

## 分批狀態
- [x] v0.10.13 提交本規格及永久交接索引；新增 /api/analytics owner 聚合 counts/category/7/30 UTC 日桶，真實 SQLite owner/空資料/未知日期及 worker 驗證測試。PR #57 已 Merge，main Verify/Demo 成功。
- [x] v0.10.13 行事曆第一階段並排與窄版選日定位、空狀態縮減、收合圖示中心修正；保留原功能與查詢取消。四尺寸 geometry 及雙主題收合中心測試通過；真機仍待確認。
- [x] v0.10.14 提交首頁實際替換、真實資料接入、Demo 同源聚合、九類數量、文件/分類分布、7/30天與本月趨勢及基本缺口。統計 UTC asOf 與本月獨立查詢；首頁只讀聚合，字型決策後按需載入，無圖表套件。新增冷載入/錯誤/恢復/Demo 異動/四至六尺寸驗收，第一輪正式版單元／建置／Chromium 通過，Demo lazy gzip 超標519B；第二輪抽取共用元件後 107/107 單元通過，TypeScript 因附件刪除圖示 Trash2 缺少匯入失敗；第三輪 Production/Demo/資安/Migration 均通過，Staging lazy gzip 超1429B；第四輪共用 Hooks 後 Production/Demo/資安/Migration 全通過，Staging lazy gzip 仍超989B；第五輪 GFM 解析精簡成功，PR #58 已 Merge，main Verify/Demo 與 Staging 量測通過。
- [x] v0.10.15 提交近期課程關聯摘要：台灣日期含今天7天、未完成排課、有無有效教案及教材／學習單關聯；單一 aggregate GET、owner 隔離、Demo 同源、舊缺口提示可展開；PR #59 已 Merge，main Verify/Demo/Staging 成功。
- [x] v0.10.16 提交分類精準 drill-down：七種文件計數與 owner-scoped 等值分頁、零筆/未分類、記憶體 scope 及清除，保留草稿與響應式。PR #60 已 Merge，main Verify/Demo/Staging 成功。
- [x] v0.10.17 提交逐堂課程 drill-down：首頁四種統計直接進入行事曆七日篩選清單，與聚合共用 owner 關聯判斷、記憶體 scope、按需載入 summary、既有 reader/editor、清除及六尺寸測試；PR #61 已 Merge，main Verify/Demo 成功。
- [x] v0.10.18 統一台灣日期：7/30 天、本月、每日建立活動及近期課程同一日期基準；保留 UTC 儲存與未知日期、同版 API/前端，新增跨日與 Demo/SQLite 比對測試；PR #62 已 Merge，main Verify/Demo 成功。
- [x] v0.10.19 關聯素材快捷操作：缺口列進入既有編輯器、預帶 lesson_id、手動保存、保留既有草稿，記憶體請求、不新增 API/schema；PR #63 已 Merge，main Verify/Demo 成功。
- [x] v0.10.20 標籤與長期教學主題分析：七類文件真實標籤、每文件去重、累積前30及近30天新增、既有分類面板切換、精準標籤連動；PR #64 第一輪117/117單元與 Production Chromium、Demo build 通過，Demo smoke 因舊共用選擇器誤按分類失敗；已修正控制組識別及互不干擾驗收，PR #64 已 Merge，main Verify/Demo 成功。
- [x] v0.10.21 共用版面第一階段：非首頁頁首、清單/空狀態、筆記工具、設定分組、閱讀欄對齊及編輯頁首；新增10頁六寬度幾何測試與reader驗收；清單共用 lazy CSS 並清理已移除首頁 hero/quick-card 的獨立樣式，原容量上限不變；PR #65 第一輪117/117、正式建置/Chromium、Demo build、60組清單及6組reader幾何通過；Demo後續reset因同路由未離開reader逾時，已修正測試收尾，完整重驗待確認。Lazy CSS 僅餘351 raw/176 gzip bytes，後續優先整併既有樣式。
- [ ] 下一批依幾何結果及真機逐頁局部精修（筆記、教案、教材、影片、規劃、設定、附件、編輯與讀者）；既有 memo/Activity/AbortController 優化繼續，效能退步依分段數據檢查。
- 每批先確認 main/PR/CI，再開獨立 PR、更新此進度與 PROJECT_HANDOFF；使用者自行 Merge；不部署 Staging/Production。

## 2026-12-09｜PR #81 已合併；C2d.9 內容雙軌與共用純驗證
main 47c1e4f9882f827ef1aa8fe14c95d5d76af9778b；PR 97ffdc7 Verify 48254798643/PPTX 48254798760 雙綠（173/173、23/23、5/5、4/4+4/4），main Verify 48257253315/Demo 48257253409 綠；lazy JS gzip Production/Demo/Staging 106651/105926/109786（Staging 餘214B），total gzip205250/204196/208499，notes static gzip9465/12272/9500，lazy CSS11742/3885。
內容架構決策：Markdown 保留為教案、教學靈感、範本、課後反思、筆記、學習單及教材文字說明的可攜文字格式，不要求使用者手打語法；標題/分類/日期/短欄位維持簡單表單。PPT 是獨立視覺教材、投影片與投影流程，手機唯讀/播放、桌面未來獨立編輯；目前正式 PPTX 播放與編輯均未啟用，不以合成 QA 冒稱正式整合。未來可將教案轉成投影片草稿，但非無損雙向同步；原有 Markdown/GFM、匯出、備份 v1-v4、搜尋與現有文章不可破壞，不為容量刪功能或更換解析器。
C2d.9 新分支 perf/shared-document-validation：備份原引用三 Worker route 模組，抽出純 documentValidation + legacy attachmentSignature，Worker 原 API export 重導至同一純實作，統一精確欄位/UUID/revision/UTF-8上限/NUL/非空標題/HTTPS/關聯/日期時間；備份重用驗證、欄位與簽章，保留版本與PPTX獨立預檢。新增跨三種資料正負測試、Worker export 同一實作檢查、實際 Rollup browser chunk 禁三 Worker route 模組及負測試。SQL、owner、寫入、schema、備份格式、依賴、Markdown parser、介面、預算及部署不變。實際容量改善待同 SHA CI，若無實質下降或 feature 回歸須修正，不能以抽象化宣稱已節省。真實 Staging/獨立網域/私人安全授權仍缺，production off。Issue #66 保持 open，不自行 merge/deploy。

## 2026-12-09｜PR #83 已合併；C2e.1 GitHub Pages 原生簡報工作區第一階段
main b3a1597e97e1b73537a6bb356ebe524fff3e885d；PR 2e43b7c Verify 48265619408/PPTX 48265619461 雙綠（177/177、23/23、5/5、4/4+4/4；LOCAL_PREVIEW_QA，artifact16264063091）；main Verify 48267832344/Demo 48267832346 成功；容量與#82相同（lazy gzip106541/105941/109653，Staging餘347B）。使用者澄清不需本機安裝或趕工，期待原 Pages Demo 體驗。新分支 feat/demo-presentation-workspace：僅 Vite demo mode 下 lazy HashRouter /presentations 導覽及 retained memory deck（version1/16:9、3份固定合成投影片、最多12頁、穩定ID、標題24/三重點各28 UTF16 units、純字串/固定 SVG text nodes、不接收HTML/OOXML），桌面>=901px且fine pointer新增/文字編輯/前後移/客製確認刪除（保留至少一頁）、手機/平板唯讀、選頁/前後頁、native modal投影、全螢幕舞台及鍵盤、離頁關閉、重新整理重置。不接API/storage/任意檔案/外部資源/私人教材；無PPTX匯入匯出、物件編輯/復原/自由排版，非完整PPT編輯器；原Markdown保留。重用原有UI/CSS、不加依賴、不放寬CSP/容量上限，所有JS納入原budget；production/staging及initial/四庫graph禁止native demo module，既有synthetic renderer隔離guard保留；2組model unit和Demo browser驗收（真實fullscreen gesture、移動/刪除取消確認、3手機尺寸、路由留存/重置/no API）。同SHA雙CI及容量驗收後才人工Merge，Pages發布由既有main workflow執行，不自行部署。正式私人PPTX渲染/編輯仍須核准真實Staging與獨立網域，後續逐步擴充原生投影片模型、版型、物件及匯出，不因展示趕工。Issue #66保持open。

C2e.1a：`74bc6be` PPTX 48269399029/job148183035626 已綠，Verify 48269398981/job148183034643 單元179/179、Production build/Chromium/PPTX client、Demo build、LINKED_CREATE_DEMO 通過，但新 Demo presentation browser 第790行桌面初始 mount/editor 等待逾時，尚未驗證後續編輯/投影/手機，Staging未執行。Production lazy/total gzip106517/205138、Demo109342/207750（lazy餘658B），原預算通過，非最終數據。假設 headless 無滑鼠 pointer:none（未取得該輪媒體值，不能宣稱唯一根因）；本次允許寬桌面 pointer:fine 或無touch的pointer:none（支援鍵盤桌面），仍拒窄viewport及coarse/touch-only裝置，mutation同步重新檢查，事件同步同規則。CI明確切換touch emulation，分開route/editor逾時並輸出真實pointer/touch/width，新增1024寬touch-only負向；全螢幕手勢前等待modal動畫完成，不放寬逾時；private warmRoute guard compile-time移除。其他既有操作、CSP、容量與安全限制不變。待同SHA新雙CI，Draft不解除，未部署。

## 2026-12-09｜PR #84 已合併且 Pages 發佈；C2e.2 縮圖與固定版型
main 23acf0429ec53af749b201cc99a4362c40cbc492；PR 79f5e3c Verify 48270412229/PPTX 48270412186 雙綠（179/179、23/23、5/5、4/4+4/4；DEMO_PRESENTATION_QA），main Verify 48291597035/Demo 48291597094 成功（deploy job148261266135）。公開 Demo https://shinkureru.github.io/EducatorsPlanLessonsWeb/#/presentations 已由既有workflow發布（未另行部署或公開頁實機操作）。基線 lazy gzip106512/109390/109598、total205123/207799/208322、Demo餘610B、Staging餘402B、lazy CSS3885。新分支 feat/demo-presentation-layout：桌面左側縮圖與右側畫布/屬性，縮圖重用同一SVG renderer、穩定ID、aria-current及可點選，保留原下拉/前後頁、無額外scroll容器；兩種固定版型 points/center，不刪內容、共用預覽/投影，新增版型指令allowlist/唯讀guard與模型測試，維持原文字/頁數上限；手機平板只顯示預覽/投影，不顯示縮圖編輯欄/版型屬性。新增1100/1440/1920桌面幾何/無巢狀scroll、縮圖選擇、版型同步投影、route留存/reload重置及原四種touch負向測試。重用既有CSS與少量局部style、不增加依賴、原CSP/容量/正式隔離guard不變；Demo新增容量待CI，若超限精簡而不提高預算。尚未加入自由畫布/物件、字級顏色、undo/redo或PPTX匯入匯出，逐批開發；正式私人渲染仍缺真實Staging/核准獨立網域/安全授權。Issue #66保持open，待同SHA雙綠與容量驗收才人工Merge，不自行部署。

C2e.2a：`9ed1fab` PPTX 48292765078/job148264244818 綠（23/23、5/5、4/4+4/4、PAGE_NAVIGATOR_QA/LOCAL_PREVIEW_QA），Verify 48292765038/job148264244706 單元180/180、Production build/Chromium/PPTX client、Demo build/LINKED_CREATE_DEMO通過；新增縮圖點選及下拉同步等待已通過，但第801行全文件querySelector('[aria-current=page]')誤取側欄當前頁「簡報工作區」而非縮圖「前往投影片 2」，造成失敗。修正為限定縮圖nav範圍並驗證恰好一個current項目，不改產品程式、不刪驗收。Production lazy/total gzip106512/205123與#84一致；Demo109770/208184（lazy餘230B，較#84+380/+385B），原預算合格；後續版型、投影、響應式與Staging尚未執行，不宣稱通過。待最新同SHA雙CI及完整容量驗收才解除Draft，不部署、不放寬預算。

## 2026-12-09｜PR #85 已合併與發布；C2e.3 Demo 靜態圖資與共用簡報控制
main f350cc2cbd1932d4eaf40213455e6c9cce4d5c07；PR 3787d85 Verify 48294707308/PPTX 48294707475 雙綠（180/180、23/23、5/5、4/4+4/4；DEMO_PRESENTATION_LAYOUT_QA），main Verify 48299267652/Pages 48299267616 deploy job148288332961成功，公開Demo已由原workflow發布。基線lazy gzip106512/109770/109598、total205123/208184/208322、Demo餘230B、Staging餘402B。實際Demo MarkdownPreview45087B、DemoPresentation3805B；不移除Markdown/GFM。新分支 perf/demo-assets-presentation-controls：將原五個固定自製SVG（由原字串完全相同組裝結果轉存，原尺寸800×450，raw 5262B）改為Demo-only同源靜態圖資，精確5-key allowlist、拒任意URL/路徑、Vite僅demo emit、同源PNG附件 raster仍保留，沒有額外外網、預先載入或API，原CSP不變；正式/staging圖檔禁止存在。新增靜態圖資8192 raw/4096 gzip獨立上限及JS+圖資總量報告，明確區分JS節省與額外圖檔傳輸，不宣稱全部傳輸一定下降；原JS/CSS預算不變。簡報preview/player共用Pager，保留原value/id、標籤、頁碼及前後頁邊界；memo SlideCanvas使未修改的縮圖在相同index下可跳過重新render，無新功能/依賴。新增固定圖key負測試、無eager/same-origin browser驗收，原Markdown、PNG、投影/版型/觸控/安全回歸保留。待同SHA雙綠與實際容量報告，不自行merge/deploy；後續版型屬性/物件/undo/redo/PPTX匯出待開發，正式私人渲染仍缺真實Staging/核准獨立網域/安全授權。


## 2026-12-09｜PR #86 合併發布；C2e.4 原生簡報文字屬性
main `49685ac6fabe4abcbd79f23d3937661cadf425b1`；PR 97e176c Verify 48301500450/PPTX 48301500341 雙綠（181/181、23/23、5/5、4/4+4/4；DEMO_STATIC_FIGURE_QA、DEMO_PRESENTATION_LAYOUT_QA）；main Verify 48302568219/Pages 48302568259 deploy job148299684017 成功，公開 Demo 已由原 workflow 發布。基線 lazy gzip105011/108502/108124、total203625/206911/206846、Demo餘1498B、Staging餘1876B、lazy CSS3885。Demo 五SVG 5262 raw/2672 gzip、JS+圖資209583（較#85 +1399B），按需請求、JS減1273B，不宣稱實際載入時間或全部傳輸下降。
新分支 feat/demo-presentation-text-style：每頁共享不可變文字屬性，標題36/42/46/48、重點28/32/36/38（1280×720座標單位）、重點粗體、固定深色調色盤、依版型/左/中/右對齊、重設樣式；三畫面重用 SlideCanvas、版型與內容保持獨立、頁ID不變。固定 allowlist、唯讀 guard、無新增依賴/網路/持久化/任意CSS，手機平板仍唯讀；新增模型拒絕不合法值、重設及瀏覽器實際SVG屬性一致性、排序/路由/刷新與觸控回歸。保留原容量門檻及安全契約，待同SHA雙CI與實際容量及完整驗收，不自行merge/deploy。非自由物件排版或PPTX匯入匯出；正式私人渲染仍缺真實Staging/核准獨立網域/安全授權。Issue #66保持open。


## 2026-12-09｜PR #87 合併發布；C2e.5 編輯歷史
main `d60bcf619e8ca594d4cdf981f6eb318878a1d6c2`；PR 95bcba8 Verify 48303706236/PPTX 48303706216 雙綠（182/182、23/23、5/5、4/4+4/4；DEMO_PRESENTATION_STYLE_QA）；main Verify 48309277489/Pages 48309277414 deploy job148323142018 成功。基線 lazy gzip105011/109194/108124，total203625/207600/206846，Demo餘806B、Staging餘1876B、CSS3885。Demo五SVG gzip2672、JS+圖資210272。新分支 feat/demo-presentation-history：最近30步不可變快照，涵蓋文字輸入變更、樣式、版型、增刪排序；選頁不計入歷史、不清redo，無效/相同值不計，新的有效修改清redo，ID高水位保留避免重用，歷史僅記憶體、刷新重置。桌面復原/重做按鈕及步數、工作區焦點內 Ctrl/Meta+Z、Ctrl/Meta+Shift+Z、Ctrl/Meta+Y；跳過原生輸入/IME、對話框、投影、觸控及非活躍頁。文字逐次有效輸入事件記步，未做語意合併或可點選歷史時間線。共用樣式選單產生方式減少重複 JSX，不改選項/標籤/行為。新增模型30步/分支/ID/唯讀與瀏覽器回歸；保留容量門檻及安全契約。待同SHA雙CI及實際容量，不自行merge/deploy。正式私人渲染仍缺真實Staging/核准獨立網域/安全授權，Issue #66保持open。


## 2026-12-09｜PR #88 合併發布；C2e.6 容量及固定文字槽架構
main `41ebb63727ba6176c87ff7f06bb9996072caaae8`；PR 3f6adb3 Verify 48315321272/PPTX 48315321255 雙綠（183/183、23/23、5/5、4/4+4/4；DEMO_PRESENTATION_HISTORY_QA）；main Verify 48317474688/Pages 48317474725 deploy job148352061827 成功。基線 lazy gzip105011/109608/108124，total203625/208011/206846，Demo餘392B、Staging餘1876B、CSS3885，Demo五SVG gzip2672、JS+圖資210683。新分支 refactor/demo-capacity-object-foundation：共用教案、教材、行事曆、筆記清單載入/錯誤呈現及前三者記錄列（保留原請求、資料、選取、篩選、讀者及編輯器邊界）；固定文字槽的 field ID、文字、座標、字級、字重、色彩及條列計算由純函式派生，共用SVG渲染，無新持久化或自由物件資料；準備下一批獨立物件選取/移動。新增固定幾何與槽身份測試，保留原瀏覽器回歸、容量預算及安全契約，實際容量改善待CI量測，不宣稱已節省或實測速度提升。正式私人渲染仍缺真實Staging/核准獨立網域/安全授權。Issue #66保持open，不自行merge/deploy。


### C2e.6 第二輪容量調整
9d0e681 同SHA Verify 48328213111/PPTX 48328213071 雙綠（184/184、23/23、5/5、4/4+4/4）；Production/Demo/Staging lazy gzip104952/109736/108171，total203565/208142/206898，Demo餘264B，較#88 lazy +128B、total +131B，未達容量改善目標。原始共用清單使各功能靜態圖增加約163–215B（Demo），不宣稱性能改善。改用直接回傳載入/錯誤節點的共用函式，保留 React DOM、空狀態與請求；Demo三類資料搜尋與30筆分頁共用純函式，保留精確分類/標籤、收藏、日期、排序及私有API；簡報共用次要按鈕及投影片建構，去除冗餘SVG群組。新增Demo搜尋分頁測試；實際節省待新SHA量測。原預算與安全、唯讀、歷史契約不變，未自行Merge/deploy。


### C2e.6 第三輪：公開 Demo 私有傳輸裁除
`e4e60ba` 同SHA Verify 48330422829/job148397085525、PPTX 48330422843/job148397082891 雙綠（185/185、23/23、5/5、4/4+4/4）；三桌面及四觸控、八讀者、歷史/投影/PNG/no API、Staging dry run、audit 0 通過。Production/Demo/Staging lazy gzip104948/109653/108065，total203558/208061/206787；Demo餘347B，較#88 lazy+45B/total+50B，仍未達兩項下降。第三輪將公開 Pages 模式的 API read coordinator 建構與監聽、transport entry points 以編譯期條件排除，禁止 Demo 輸出任何 readCoordinator 模組；意外呼叫明確拒絕（原 sessionKey 亦拒絕 Demo 網路）。保留 Production/Staging/本機DEV 行為及測試；新增 Rollup 模組隔離正負測試。未提高預算、未把容量移往靜態素材、未減少功能；待同SHA雙CI與實際容量，不自行Merge/deploy。
