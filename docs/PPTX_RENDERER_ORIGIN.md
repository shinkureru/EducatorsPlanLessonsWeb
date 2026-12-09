# C2a.1 專用 renderer origin 合成驗證
PR #69 已合併 main 42701b5，專用 48071992879、Verify 48071992911 成功。Staging 真實登入及 CPU/記憶體驗收未完成，C2 平行推進。
本批重用鎖定 PPTXjs 合成 spike，建立獨立 renderer HTML 契約；父頁必須是 build-time exact origin，另有兩份合成檔 SHA-256 白名單（1 MiB、3 slides 的既有 spike）。固定 CSP script hash、header frame-ancestors exact parent、sandbox allow-scripts（另 iframe sandbox）、connect/object/frame/worker none、referrer no-referrer、nosniff、no-store；只允許 blob/data 圖片字型，父頁只送 ArrayBuffer/MessagePort，不送帳號/憑證。全螢幕只在父頁，不授權子頁。CI 使用兩個 127.0.0.1 不同 port，真實不同 origin（不是跨 site/正式網域）與乾淨 browser profile 驗收；不代表已證明登入 cookie 不會送到其他正式網域。
正式部署要求獨立無帳號/無 cookie 的不同 registrable domain、固定 allowlist、無 R2/D1/Access token、無 log body、無第三方資產、HTTP response headers、精確 parent frame-src、拒絕其他 parent、版本與 integrity 驗收、私有檔 admission 專用規則、安全評估。不可只靠 query 指定父頁或把 renderer 放到 production assets；不使用 wildcard CSP frame-ancestors。未生成或部署正式網域；目前合成 SHA 白名單與 1 MiB 限制不允許私人簡報。
下一批：負向 parent/hash 驗收、明確 versioned protocol、逾時/生命週期及專用發佈包；再依真實 Staging 安全驗收接 gated reader（下載/PDF fallback；手機唯讀）。完整 PPT 編輯另階段。

C2a.2：共用 version 1 protocol，exact keys、1 MiB、3 slides、絕對目標頁及單調 seq/ack 綁定，錯誤關閉 MessagePort/iframe、逾時仍保留。新增 Node schema 負向與真實跨 origin 合成檔 SHA 改變拒絕、關閉後重開驗收；尚待 CI。仍未證實其他父頁實際 frame-ancestors 拒絕，下一批補驗收；不可視為私人渲染授權。

## C2a.3 合併界線
C2a.1 48074566800 / 48074566798 雙綠。新增真實跨 origin browser 負向 protocol（wrong version ignored, valid retry, seq replay error）、第三 localhost origin CSP frame-ancestors denial + 無 report（待 CI）。獨立 CI artifact pptx-synthetic-renderer-contract 含 renderer.html、完整 HTTP headers.json、manifest SHA256/lock hash/固定兩合成 SHA、README；example origins 不可直接部署、不含實際教材或 credentials。PR #70 以 synthetic separate-origin contract 為可獨立 merge 的範圍，C2b 正式教材庫 reader 仍需獨立真實網域、安全審核與實際 staging。不得把此包部署到正式站。最終雙 CI 同 SHA 通過後才人工 merge；無正式資料變更。

C2a.3a：d38fb97 專項 48075443001 實際通過 CROSS_ORIGIN_PROTOCOL（wrong version/replay/CSP 第三 origin）、CROSS_ORIGIN_PPTX（含 SHA 變更後重開），最後 external=[] 斷言只因第三 origin 的 top-level QA 頁自動 favicon.ico 失敗。加入 data SVG favicon，保持 renderer request 精確數、外部請求空集合與所有負向門檻不變。artifact 因前步失敗尚未產生。最新 CI 待確認。

## C2b.1 React 閱讀器介面（合成 QA）
PR #70 main ac16243，48075791278/48075791427 雙綠，contract artifact 16174722963。新增 src/features/presentation/SyntheticPresentationReader.tsx 與 lifecycle adapter：native dialog、緊湊頁碼/前後頁、全螢幕、錯誤重試、取消與清理；父端串流 1 MiB/精確 MIME/長度/SHA256、固定兩 fixture、loopback origins；未掛正式 route 或附件，無私人 API。CI 以獨立 React entry 實際不同 origin 渲染，1280/390/320/768 尺寸、翻頁、fullscreen、父端 hash 拒絕及重試。待 CI。正式獨立網域、任意私人內容、真實 staging 仍未完成；不得將測試入口部署。

C2b.2：React UI 驗收加實際 touch、父頁與 iframe 鍵盤、child geometry 與外部 iframe rect/比例交叉比對、fullscreen exit 保留頁碼、讀取中關閉 abort（無 late iframe）。正式/Demo/Staging build manifest + JS marker 禁止合成 reader/engine 進入應用產物。專項加入 bounded config/bytes 單元，待 CI；目前 geometry 仍 child self-report 交叉驗證，非安全證明。PR #71 合併界線為可重用 React UI 及本地 synthetic QA；真正教材庫路由須另 PR 待已核准 renderer origin/staging/私人渲染政策。無正式部署。

C2b.3：C2b.1 專項 48185461706 已成功；C2b.2 專項 48185720901 已成功（觸控、鍵盤、geometry、取消讀取）。實際檢查前版 390px screenshot 發現 portrait 下方留白過大，調整合成 React dialog 依比例縮高、iframe 在 stage 居中、全螢幕維持可用範圍；新增中心位置與 portrait 高度斷言，原 containment/比例門檻保留。新 CI 待確認，合併界線不變。

## C2c.1 教材庫 PDF 備援與原檔下載
PR #71 已合併 main 70ec2d4，48186052891/48186052884 雙綠（18/18、152/152）。C2c.1 在真正教材 reader 提供唯一同名 ready PDF 捷徑，僅同一教材附件、NFC stem exact（副檔名不分大小寫），任何重複/未完成不猜配對，保留獨立 PDF tile，提示需核對版本。不是自動轉換/內容一致性確認，不嵌入 PDF 或私人 PPTX。原檔下載與 ZIP export 共用有界串流（既有 10 MiB、MIME、精確長度、owner/account pin），超長中止、連線狀態變更不發起下載。新增 unit 與 mock Chromium 同名 PDF 上下載及含 PPTX/PDF 的 ZIP v4 還原，四尺寸，待 CI。正式 renderer domain/實際 staging、安全核准仍是私人播放阻礙，production PPTX off，不改 schema/API/deploy。

C2c.2：原檔按鈕依目前教材與 server capability（確認前、off 或失敗均關閉；ready PDF 不受 PPTX 開關限制），編輯器亦同。新增 Chromium 錯誤 Content-Length 不產生下載、off 仍明確下載同名 PDF、還原後重新開啟新教材確認獨立配對。合併界線：正式教材庫安全下載 UX 與混合 ZIP v4 回歸，仍無私人渲染、轉檔或正式 PPTX 啟用。待同 SHA 雙綠。

C2c.2a：ca2cad8 專項 48188536805 通過，Verify 48188537070 單元 154/154 通過但 lazyCSS 12115 bytes 超過原 12000；32d7209 Verify 48188792556 同樣失敗。精簡新增 CSS 並重用現有元件樣式（不搬入 eager CSS、不調高門檻），待最新 CI。

C2c.2b：cdcbd7d 正式 build lazy CSS 11823 bytes 通過；Chromium PPTX_PDF_FALLBACK / 混合 v4 實際通過，Demo lazy JS gzip 110705 >110000，故未全綠。使用 Vite compile-time mode guard 排除 Demo 私人配對、提示與雲端原檔串流（保留 memory-only 下載），新增 Demo bundle marker 禁止私有捷徑文字，既有預算不提高。待 CI。

C2c.2c：aa16407 專項 48189375912 成功，Verify 48189375972 正式/Demo build、PDF/mixed ZIP v4、Demo smoke 成功，最後 Staging lazyJS gzip 110766 >110000。共用原檔/圖片串流讀取（2 MiB preview eligibility 保留、10 MiB original）、AbortSignal.any 合併取消及逾時、配對共用 metadata 判斷、Staging 兩種量測共用 cancellable hook，保留報告 schema/按鈕及測試。未提高預算。Issue #66 進度 comment 7535099871。待最新 CI。

C2c.2d：37356a3 專項 48190867898 通過、正式 build 與 PDF 操作通過，但 Verify 48190867889 Demo lazy gzip 110078 >110000。改用直接 Vite build-time 條件排除 Demo 不可能執行的 cloud resource/backup 分支，精簡 Staging/backup 文案，修正 ZIP v4 分類摘要標示；不調高預算，待所有 build/CI。

C2c.2e：744987f PPTX 專項 48191353925 綠；Verify 48191353924/job147919690545 的154/154、Production/Demo build 與 Chromium、PPTX_PDF_FALLBACK、PPTX_CLIENT_SMOKE、audit、migration、deployment bundle 皆成功，僅 Staging lazyJS gzip 110259 >110000（超259B）。Production/Demo lazy gzip 107142/106024；lazy CSS 11823/3892。原 PR 共用 JSON body adapter（教案/規劃/筆記/分類保留 URL、method、timeout、取消、JSON header 與原 jsonRequest 帳號/快取/寫入政策），API 明確 build-time guard 排除非當前 mode 分支，精簡量測及備份重複文案但保留部分寫入警示、操作與報告欄位；不改安全限制、測試、預算或部署。實際容量及 Staging smoke/dry run 待同 SHA 雙 CI，禁止紅燈合併；正式 PPTX off、私人 renderer 仍待人工核准網域與真實 Staging。

C2c.2f：8e087f2 PPTX 專項 48197113533 綠；Verify 48197113692/job147939677251 單元154/154、正式 build/Chromium、PDF fallback 通過，Production lazy gzip 106875（較744987f減267B）。PPTX client smoke 在 read-only restore refused 逾時：上一批將警示「尚未啟用」縮成「未啟用」，舊驗收仍等前者；該次未完成整段拒絕驗收，不能宣稱全部通過。恢復原關鍵詞及未寫入說明，強化 mock 記錄所有非 GET/HEAD 請求、唯讀拒絕時無新增 mutation/preflight、無確認按鈕/對話框、既有建立與上傳計數不變。資源 JSON write 共用 adapter（45000ms 不變），分類及分析使用明確 Vite mode guard，保留原安全政策和報告、測試/容量上限。新 CI 待確認；Demo/audit/Migration/Staging 在8e087f2因前步失敗未跑。PR #72 維持 Draft，production PPTX off，不部署、未啟用私人渲染。

## 2026-12-09｜PR #72 已合併；C1c.5 離線 Staging 驗收資料核對
main a431413df912baecc069f525a80c1df7a6bdf415；PR 1dc1594 Verify 48199375331/PPTX 48199375381 雙綠；main Verify 48202383344/Demo 48202383297 成功。154/154、PDF/ZIP v4、read-only拒絕零寫入、Staging mock/dry run 皆通過。PR 最終 lazy JS gzip 正式106862/Demo106024/Staging109964（僅餘36B），lazy CSS11823/3892。新分支 feat/pptx-staging-evidence：本機 Node 工具核對五個固定合成樣本、18份預檢報告及9份正向原始/還原/read-only下載的 SHA256、版本、精確欄位、模式與結果；四組 unit 負向及專項實際 CI fixture pack 檢查；無前端/Worker/dependency/schema/預算/部署變動。報告來源、實際雲端與帳號隔離仍需管理者驗證，工具永不授權 production。詳 PPTX_STAGING_ACCEPTANCE.md。此 PR 僅離線驗收工具，完整 CI 待確認；真實 Staging 尚需管理者核准，獨立 renderer domain/私人渲染與桌面編輯仍待。未自行部署或 Merge。

## C2d.1 發佈包重建與 HTTP 契約驗收
CI 在 artifact 發佈前依同一 checkout 產生的鎖定 bundle、CSS、lockfile、合成 fixture pack 重建 renderer HTML 與 headers，核對 manifest SHA-256、兩固定合成 SHA、protocol v1、example origins 和精確 header 值；即使修改檔案後重算 manifest，仍須與獨立重建結果一致。工具 `docs/spikes/renderer-release-check.mjs` 僅支援現有 example origins，不接受真實工作台或任意私人文件。CLI 使用記憶體 Response，不連網，輸出 localResponseFixtureVerified；不是已部署 HTTPS 驗收。新增可注入 HTTP Response 的受限驗證：200、未 redirect、精確 CSP/header、拒 cookies/CORS/reporting/Link/Location、受限串流 SHA-256 與長度；在合成測試中驗證被替換內容、錯誤 header、重導向等失敗。無新的 renderer deploy 或正式前端入口。

真正網域階段由管理者提供已核准的 parent/renderer HTTPS origins、確認不同 registrable domain（含 public suffix 與 cookie Domain 屬性）、無 shared login/cookies/Access/DB/R2、批准部署與 rollback；此工具的 URL 語法與明顯 hostname 重疊檢查不替代 public suffix 驗證。先用專用合成包做真實 TLS、HTTP headers、無 Cookie、無 redirect、非允許 parent CSP denial、真實跨 site Chromium/network/cookie QA；目前 example artifact 不得直接部署，也不改為真實 parent。只有真實 Staging 與獨立域證據、安全審核、私人 admission 政策完成後，才另 PR 設計 gated 私人 reader。PDF 下載備援保持，production PPTX off。manifest 與重建來源必須來自可信 CI checkout，非簽章或來源證明。沒有將合成報告當作真實雲端證明。

## C2d.2 本機跨 site HTTPS 及 Cookie 隔離驗收
新增獨立 Chromium QA：三個保留 `.test` 主機（lesson.test、renderer.test、other.test）只經 host resolver 導向127.0.0.1，拒其他解析、無 proxy；同一 TLS listener 按 Host 精確路由，臨時自簽 SAN 憑證、Node 明確 CA/hostname、Chromium 僅信任該 SPKI（不使用全域 ignore-certificate-errors）。先透過真實 TLS GET 檢查 renderer header/byte hash，再測父頁 Secure HttpOnly host-only 及 Secure Domain cookie 確實送回父頁；renderer 三個 browser frame request 皆 Sec-Fetch-Site cross-site、無 Cookie/Referer/Authorization，合成 16:9 桌面、4:3 手機播放及翻頁，第三 site CSP frame-ancestors 拒絕，禁止額外網路。專用 QA 不進 app bundle，不接受真實檔案或真實域名，不部署。此為本機跨 site 與臨時 TLS 信任模型，不能證明正式公開 CA、CDN/Access/cookie scope、安全審核或實際雲端資源；正式網域仍待管理者核准。待 CI。

## 2026-12-09｜PR #75 已合併；C2d.3 離線渲染候選准入
main 9ccf3eac465b052c02dd627c303c77f87c366216；PR 25a3b4b Verify 48220235611/PPTX 48220235662 雙綠，CROSS_SITE_TLS_QA 434272B、3 sites、父頁 Cookie 正向、4 renderer requests/3 cross-site frames、0 Cookie/referrer/auth、foreign CSP denial、1280/390；main Verify 48222328543/Demo 48222328733 綠。新分支 feat/pptx-render-candidate：獨立 offline render-candidate-v1，1MiB/3頁/256 entries/16MiB expanded、16:9或4:3、16 PNG/8M pixels、禁止 printer/chart/workbook/JPEG（包括縮圖）、核對 presentation slide IDs、關聯唯一映射、拒 timing/transition/hlink 等 slide feature，重用既有完整 OPC/media、SHA256 snapshot、abort checkpoints；輸出 renderingAuthorized:false、productionActivationAuthorized:false。兩份新生成合成候選及原檔可保存但不能成為候選的三檔負向、四組單元測試；不渲染候選或負向、不掛 Worker/API/UI、不改任何原檔/備份/PDF/production 開關、容量或部署。限制是保守試驗範圍，不是一般 PPTX 相容性保證，也非完整安全證明；原檔合法但不符合候選時仍走原檔/PDF 備援。待同 SHA 雙 CI，真實 Staging/域名/安全批准仍缺。Issue #66 保持 open，未自行 merge/deploy。

## 2026-12-09｜PR #76 已合併；C2d.4 合成候選與閱讀器生命週期
main e4033a02cdc49561691889aff48ec08ad9eb3921；PR b799aa6 Verify 48223811868/PPTX 48223811916 雙綠（166/166、20/20、4/4 candidate，兩個3頁候選27774/27768B、三原檔-only拒絕）；main Verify 48224691016/Demo 48224690928 綠。新分支 feat/pptx-candidate-reader-lifecycle：CI 本機固定候選 route 在每次 GET 前以 render-candidate-v1 篩選並核對既定 hash/aspect/3頁，React QA-only reader 支援兩個固定候選；另在 QA 階段以兩候選 SHA 建立本機 renderer doc，不變更原 CI artifact 或 TLS SHA pair。新增實際桌面1280、手機390播放/翻頁/關閉、拒絕、待回應取消、已篩選後傳輸篡改、重試歸零，精確 frame/請求計數；強化讀取拒絕與 abort 時 body/reader 清理，build marker 禁候選進應用。仍僅固定合成檔，候選 report 不授權渲染；本機測試另外授權固定 SHA。既有原檔/PDF/ZIP、Worker/API/schema/依賴/容量/部署均不變。最新 CI 待確認。實際雲端、真實網域與私人安全授權仍缺，production off；Issue #66 保持 open，不自行 merge/deploy。

C2d.4a：`b31e479` Verify 48227891277 綠，但 PPTX 48227891278/job148044073020 在 Chromium 第一份 screened candidate rendered 逾時；既有 React 四尺寸/全螢幕/取消/重試已通過，後續 TLS/像素/發佈包因失敗未執行。候選產生器原使用 ET 重序列化關聯與 manifest，將 default namespace 改成 ns0；改用 python-pptx 已有 lxml 保留原 default namespace，增加明確 namespace assertion，未改候選准入或 SHA 白名單政策。另補合成 server 篩選與 reader/child 固定 phase 診斷、error fail-fast，保留原 15s/所有驗收與計數，未放寬安全條件。此為可能相容性根因修正，仍須最新 CI 確認；無正式 app/Worker/API/依賴/部署變動，PR #77 維持 Draft。

## 2026-12-09｜PR #77 已合併；C2d.5 合成候選逐頁可見內容驗收
main 7611c2e4a9a7d87f1277c486de61aba2f4f30d7e；PR 00d5770 Verify 48233962900/PPTX 48233962673 雙綠（167/167、21/21、4/4 candidate、4/4 evidence、4/4 release；CANDIDATE_READER_QA 4篩選回應/1拒絕/1取消/3合法frame），main Verify 48235627500/Demo 48235627585 成功。新分支 feat/pptx-candidate-visual-fidelity：兩固定合成候選仍3頁/1PNG、16:9/4:3，新增逐頁不同顏色的繁中標題、原生矩形、PNG、2x2靜態原生表格與表格文字；Chromium 1280/390 每頁截圖與 iframe 幾何、末頁/上一頁；Python PIL 核對每頁實際 composited pixels、其他頁標題不得殘留，6張新證據與幾何隨 artifact 保存。保留原4張文字像素及所有 lifecycle/安全驗收。此為狹窄相容性 QA，不保證字形/Office精確排版、未放寬頁數/圖片/封包/安全或正式 bundle；未使用真實教材，不修改 Worker/API/schema/部署，production off。待同 SHA 雙 CI；真實 Staging/網域/安全授權仍缺。Issue #66 保持 open，不自行 merge/deploy。

## 2026-12-09｜PR #78 已合併；C2d.6 長簡報本機效能/連續翻頁 QA
main 1dececbff4c9e7ae4af9a7c6a58de2f811ca4002；PR 19914cc Verify 48239106122/PPTX 48239106123 雙綠（167/167、21/21、6/6逐頁像素及12/12准入/安全；artifact 16254330514）；main Verify 48242301680/Demo 48242301732 綠。新分支 feat/pptx-long-candidate-qa：保留原3頁候選、原兩 SHA 發佈包與 TLS QA；新增兩固定12頁、各4 PNG/41600像素、繁中多段文字候選。獨立 longSynthetic 明確 opt-in 的離線檢查只接受12頁，原 v1仍最多3頁；其他封包/媒體限制不變。僅 local=true 的不同127.0.0.1 HTTP origins 允許 :12 hash 綁定，renderer/parent 檢查 exact count、索引和 sequence，未增加公開 artifact 可用頁數。Chromium 1280/390 各11次下一頁與11次上一頁、首末邊界、frame reuse、幾何、關閉、末頁截圖，記錄載入及翻頁中位/最大耗時（包含 QA 輸入/輪詢，不代表真實使用者延遲）；原6頁像素/安全/生命週期全部保留。新增3組單元測試與 build marker，無正式 app/Worker/API/schema/依賴/部署/容量門檻改動。待同 SHA 雙 CI。真實 Staging、網域、安全授權仍缺，production off；Issue #66 保持 open，不自行 merge/deploy。

## 2026-12-09｜PR #79 已合併；C2d.7 緊湊頁碼導覽/首末頁/投影
main c18f1eb5066e790558b1352add35002f57a4d704；PR 29ae458 Verify 48243259104/PPTX 48243259144 雙綠（170/170、23/23、5/5 candidate、4/4 evidence、4/4 release、44/44連續翻頁；1280 load314ms/median105ms/max106ms，390 load230ms/median133ms/max136ms，僅QA輸入/輪詢；artifact 16255516495）；main Verify 48245850013/Demo 48245849857 綠。新分支 feat/pptx-reader-page-navigation：QA-only React 頁碼變按鈕，按需數字面板、目前頁 aria-current、焦點返回、Escape 優先關閉導覽、跳頁沿用既有 bounded seq/ack、Home/End 父頁與隔離 child、全螢幕跳頁保留目前頁；1280/390 真實點擊/觸控，首末/中間頁、開關、焦點、面板無溢位、單一frame reuse、桌面鍵盤/投影，保留原44翻頁/像素/安全。選擇數字導覽而非真正縮圖：目前跨隔離不傳內容截圖、不放寬 CSP、不引入依賴、不新增常駐側欄；縮圖需另行安全審核。無正式 app/Worker/API/schema/deploy/預算變動，Staging lazy gzip仍待本次CI，上一批餘36B；正式整合前應先降低容量並完成真實 Staging、獨立網域/安全批准，production off。待同 SHA 雙 CI，Issue #66 保持 open，不自行 merge/deploy。
