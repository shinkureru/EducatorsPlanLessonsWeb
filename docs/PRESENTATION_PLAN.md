# 簡報備課路線圖（Issue #66）
2026-12-08 使用者確認：手機不提供 PPT 編輯。保留原 Markdown 教案與教材備註；PPTX 原檔是教材附件，並非替換全文。桌面編輯待引擎驗證；平板暫採閱讀／投影，日後依操作測試決定。
## 批次 A：隔離播放器操作驗證
本 PR 提供獨立 HTML 原型與純函式測試，不接入正式 UI、API、R2，不讀取真實 PPTX、不載入第三方引擎。以合成投影片驗證等比例顯示、鍵盤、觸控按鈕、全螢幕與退出；手機不顯示編輯入口。原型放 docs/spikes，非 Vite public 靜態資源。原生全螢幕受瀏覽器限制，失敗維持頁內播放。需以桌機及手機真機驗收。
## 批次 B：PPTX 引擎驗證
在獨立測試入口固定依賴版本，評估 PPTXjs（alpha 不視為正式可用）；使用合成及經同意的去識別化中文簡報驗證 16:9、4:3、字型、圖片、母片、圖表、動畫及影片。限制 ZIP 解壓、XML、外部關聯、資源用量；不得將私人檔案送至公共預覽服務。PDF 備援另驗證。
## 批次 C：附件與正式閱讀器
同時調整 Worker/前端 allowlist、OOXML 驗證、容量、ZIP 備份與還原、owner scope、CAS、CSP、下載、錯誤處理。Demo 合成資料，不更動正式資料或部署。先保留原 10 MiB 單檔上限，待備份與容量測試再決定是否提高。
## 批次 D：桌面編輯
評估 ONLYOFFICE Docs Connect/自架及授權成本、資料流、JWT、儲存 callback、版本衝突；獨立全視窗，手機不下載編輯器 chunk，不發出編輯服務請求。平板先唯讀。不得聲稱完整 PPT 相容。正式部署需人工批准。

## 進度紀錄
B2 合成簡報引擎 CI 成功（48043903449），原網站 CI 成功（48043903098）；B3 擴充含圖片與圖表的合成檔、鍵盤及生命週期回歸。B3 CI 待確認，尚無真機或 PowerPoint 原貌比對。手機不提供簡報編輯、平板暫唯讀不變。

B3 修正 CI 48045861778、48045861970 均成功；B4 新增四組比例/視窗交叉驗證、全螢幕進出、合成 PNG 證據及固定引擎 tarball integrity/fflate 版本。尚待 B4 CI、截圖人工比對、完整 lockfile 與不可信檔案隔離安全驗證。不開放正式上傳。

B4 專用 CI 48047352924 成功、原站 Verify 48047353050 第二次同 SHA 成功（首次 Demo 逾時仍記錄）。B5.1 新增隔離 ZIP 封裝預檢及負向測試，播放器僅固定合成檔先預檢再渲染。尚無 XML/OPC 安全審核與隔離、完整依賴 lockfile，不開放正式 PPTX 上傳；下一批補上語意檢查及安全邊界。

B5.1 CI 48049617286：ZIP 單元測試 4/4 成功、瀏覽器在退出全螢幕後幾何溢位。B5.1a 修正佈局同步並增加三次進出回歸，待 CI；XML/OPC 語意安全仍未完成。

B5.1a 專用 CI 48050199632 通過；B5.2 新增瀏覽器 OPC/XML 初步篩檢、四種負向合成包測試，仍只允許固定合成資料。CI 待確認；嵌套 XLSX、隔離、安全審核、依賴鎖定未完成。

B5.2 CI 48050500707 的 ZIP 測試通過，OPC 負向斷言因預設印表機 .bin 過早被拒絕而失敗；B5.2a 受限例外及七種負向驗證、正常檔優先驗證已提交，待 CI。B5.1a 原站 Verify 48050199700 成功。不開放私人檔案。

B5.2a 專用 48051026096、原站 48051025830 成功。B5.3a 加入獨立 opaque sandbox 合成播放器、hash CSP 與四項隔離 probe、兩次開關；CI 待確認。正式專用 origin、完整依賴 lockfile、嵌入物件與安全審核仍未完成；手機唯讀規格不變。

B5.3a 專用 CI 48052448339 成功。B5.3b 加入隔離播放器主頁控制列、頁碼及有界命令確認、桌機全螢幕與手機尺寸閱讀測試、CI npm lockfile 證據及 npm ci/audit；待新 CI。仍需獨立幾何/鍵盤/觸控驗收、審查並提交 lock、正式隔離 origin 與內嵌物件安全。未開放私人檔案。

B5.3b 專用 CI 48052857036 成功，實際截圖人工發現中文缺字與雙控制列。B5.4a 新增 CI CJK fallback 與文字像素驗收、隔離單一控制列、固定獨立 npm lock 並改 npm ci。CI 待確認；不宣稱字型保真，仍需隔離操作、安全與真機驗收。

B5.4a 專用 CI 48053746415 成功：獨立 lockfile npm ci/audit 與四個文字像素檢查通過。B5.4b 新增隔離 iframe 實際鍵盤、手機 CDP 觸控、全螢幕前後新鮮幾何交叉驗收；待 CI。C 階段拆成 C1 原檔安全驗證與附件儲存（先不啟用渲染）、C2 閱讀器與 PDF 備援；正式開放仍需 server-side 驗證、嵌入物件政策、專用隔離 origin 及人工批准。

B5.4b 專用 CI 48054325622 成功；C1a 開始主專案的共用 ZIP 與 Worker 原檔預檢，新增 Node/合成檔測試。僅 archive-only、eligibleForStorage:false；未接上 API 或儲存。C1b 需採用可審查的伺服器 XML parser、OPC/嵌入政策及本地 Workers runtime 資源驗收，C1c 再同步 D1 MIME、API、前端及備份/還原。正式部署依舊人工批准，C2 渲染仍需獨立 origin/相容性及安全驗收。

C1a 專用 CI 48054863985 成功。C1b.1 共用 OPC policy、固定 saxes 解析器、Worker XML 限額及語意測試已提交；待 npm ci/CI。尚未完成 Workers runtime、嵌套 workbook、內容類型完整 allowlist 及安全審查；eligibleForStorage:false。下一批 C1b.2 本地 Workers 執行與嵌入物件政策，C1c 仍需同步附件 API/D1/R2/備份及 UI。手機唯讀、正式部署人工批准不變。

C1b.1 專用 48055580016、workspace 48055580017 通過。C1b.2 加入受限內嵌圖表 XLSX 驗證、公式與外部關聯負向樣本、無正式 bindings 的本地 Workers runtime 驗收。新 CI 待確認。印表機設定仍 opaque；外層完整 MIME/關聯政策及實際資源驗收未完成。C1c 仍須同步 API/D1/R2/備份/UI，尚未開放私人檔案。

C1b.2 專用 CI 48057361073 成功，local Workers 兩正常與三拒絕案例成功。C1b.3 新增外層 OPC 共用路徑/MIME/根節點/關聯白名單、覆蓋及可達性測試；待新 CI。下一批 C1c 開始附件 schema/資料契約與備份遷移（預設仍關閉 PPTX 上傳），圖片/印表機內容、實際資源與真實文件相容性仍待驗收。

C1b.3 專用 48058157819 成功；C1c.1 實查 schema v7 已可存 PPTX MIME，不需重建或新增 migration，保留 schema gate 7。新增共用附件資料契約、候選/active MIME 分離、Worker/備份共用容量與檔名規則、SQLite 合成資料列及 owner/FK/舊資料保存測試，POST/GET 仍拒絕 PPTX，舊 ZIP v1-v3 拒絕 PPTX。新 CI 待確認。下一批 C1c.2 以 docs/PPTX_ATTACHMENT_CONTRACT.md 為準，設計 v4、同步 API/前端及安全門檻；未改正式資料庫。

C1c.1 專用 48058692279 成功；workspace 48058692255 初查 staging 尚執行，單元/正式與 Demo build/smoke/遷移均成功。C1c.2a 新增離線 ZIP v4 候選驗證（原檔 round-trip + server OPC）、正式 restore 寫入前版本/MIME gate、Demo/client 上傳 active MIME gate 及正規化檔名限制。正式 export 仍 v3、PPTX API 未啟用、restoreAllowed:false。新 CI 待確認；下一批完成媒體與資源門檻、受限 API 整合驗收。

C1c.2a 專用 48059508549、workspace 48059508562 通過。C1c.2b.1 新增受限 PNG/JPEG 媒體預檢、三種負向樣本及合成 SHA 白名單附件生命週期（SQLite v7 + memory R2、正式入口仍關閉）。待 CI；本地 D1/R2 bindings、最大檔案壓力、printer/JPEG 完整安全及備份實際還原尚待驗收。

C1c.2b.2 新增獨立 local Wrangler D1/R2 bindings、schema v7 migrations、三合成 SHA 白名單、9–10 MiB raster 壓力檔、byte/count quota 與競態、put/delete failure retry；待 CI。正式入口仍關閉；本地時間非正式 CPU/記憶體，printer/JPEG 等安全審查及 v4 還原仍待完成。

C1c.2b.3：本地 D1/R2 專項 48061172454 通過，加入實際原檔下載/ZIP v4/另一合成 owner 附件還原切片（非正式全工作區 restore），本 PR 以 foundation-only 為合併邊界。C1c 正式啟用、C2 renderer origin、D 編輯器皆留後續 PR；不將合成驗證解讀為一般私人檔案授權。合併前需 final head 全 CI 綠、確認 production route 不啟用。詳 PPTX_ATTACHMENT_CONTRACT.md 與 PROJECT_HANDOFF.md。

PR #67 已合併 main 108a5f2，最終雙 CI 48061658951/48061657774 通過。C1c.3a 新分支 feat/pptx-private-attachments：PNG 壓縮內容串流 row/filter/長度驗證及四負向、近上限回歸；待新 CI。正式入口仍關閉；JPEG/printer 政策、正式資源與 v4/UI 尚待，手機不編輯不變。

C1c.3a 雙 CI 48063658398/48063658393 成功；C1c.3b/c 新增 JPEG baseline framing、original-only printer policy、預設 off 的 server capability/preflight/upload policy，未接部署設定或前端 v4，禁止啟用。下一批同步前端/備份、完整真實路由 QA；不渲染私人檔。

C1c.3d/e：依 server capability 接前端原檔上傳、下載提示及 ZIP v4，還原前逐檔 server preflight、v1-v3 兼容、read-only 禁 restore；JPEG EXIF/ICC 精確受限 opaque。預設 off、無部署 config，待 CI/路由實測。尚未正式允許私人資料。

C1c.3f：修正 TS2345 明確 callback JSDoc；local QA 走真實 production router + local D1/R2（synthetic auth），加入 capability/CSRF/owner/preflight/v4。staging 人工開關 default off，production 仍 off；回退 read-only，不准有檔時 off。新 CI 待確認，正式 staging 真 JWT/資源與相容性仍待。

PR #68 合併界線：staging-ready 原檔管理，off 預設、read-only 回退、enabled 人工 staging。增加 Chromium mock API 與 staging config 回歸；本地真正路由測試另行驗收。正式 production 仍 off，合併後需實際 staging 與安全/資源確認才能另 PR 啟用；C2/D 不在本 PR。

PR #68 已合併 main ed1b4a5，雙 CI 成功。C1c.4a 新增 staging-only preflight timing、合成樣本 artifact、匿名 endpoint smoke、人工實測/回退手冊 PPTX_STAGING_ACCEPTANCE.md；待 CI、實際 staging check/deploy 與登入驗收。正式 off，C2 renderer origin 另批。

C1c.4b：PR #69 新增 staging browser smoke、匿名 POST、off 部署確認；合併界線是 staging 驗收工具，真實雲端仍需人工操作。待 CI，production off。

PR #69 已合併 main 42701b5（48071992879/48071992911 綠）。C2a.1 平行開發：專用 renderer HTML exact parent / 合成 SHA 白名單 / CSP header / 兩本地 origin browser 驗收（非 cross-site）；待新 CI。無正式網域、私人渲染或部署，實際 Staging 驗收仍待人工。詳 PPTX_RENDERER_ORIGIN.md。

C2a.2：versioned exact message protocol、seq/ack target、SHA 負向與重試測試；待 CI。私人渲染未開放。

C2a.3：C2a.1 雙 CI 48074566800/48074566798 通過；新增真實第三 origin CSP denial、protocol wrong version/replay、example origins renderer contract artifact。PR #70 合併範圍僅合成隔離契約；待 final CI。C2b 真實 reader/網域與 staging 另 PR，production off。

PR #70 已合併 ac16243，最終雙綠。C2b.1：可重用 React 唯讀閱讀器 UI/生命週期，僅獨立本地合成 QA entry，父端 MIME/size/SHA 限制、四尺寸/全螢幕/重試驗收，待 CI。正式教材庫掛接與真實網域/安全驗收另階段。

C2b.2：四尺寸 touch/keyboard、geometry/fullscreen、取消讀取與 late-frame 防護、正式/Demo/Staging 禁止合成 reader bundle，待 CI。PR #71 僅 React reader UI 與本地 QA 合併界線，真正教材掛接待網域、安全/雲端驗收。

C2b.3：真實截圖回饋修正 portrait 空白，依比例縮高 dialog、iframe 居中，中心/高度驗收。C2b.1/2 專項通過，最新 CI 待確認。

PR #71 已合併 70ec2d4，雙綠。C2c.1 真正教材庫同名 PDF 備援捷徑（不自動轉換/渲染，唯一同教材 ready、核對版本），有界原檔下載/ZIP export，混合 v4 與四尺寸 mock 測試，待 CI。私人 renderer/staging 尚待人工，正式 PPTX off。

C2c.2：依 capability 關閉 PPTX 原檔按鈕但保留 PDF 下載；錯誤長度拒絕及還原副本配對驗收。PR #72 合併後仍須實際 staging 與獨立 renderer 網域/安全批准才能啟用私人播放。非 PDF viewer 或自動轉檔。

C2c.2e：744987f PPTX 專項 48191353925 綠；Verify 48191353924/job147919690545 的154/154、Production/Demo build 與 Chromium、PPTX_PDF_FALLBACK、PPTX_CLIENT_SMOKE、audit、migration、deployment bundle 皆成功，僅 Staging lazyJS gzip 110259 >110000（超259B）。Production/Demo lazy gzip 107142/106024；lazy CSS 11823/3892。原 PR 共用 JSON body adapter（教案/規劃/筆記/分類保留 URL、method、timeout、取消、JSON header 與原 jsonRequest 帳號/快取/寫入政策），API 明確 build-time guard 排除非當前 mode 分支，精簡量測及備份重複文案但保留部分寫入警示、操作與報告欄位；不改安全限制、測試、預算或部署。實際容量及 Staging smoke/dry run 待同 SHA 雙 CI，禁止紅燈合併；正式 PPTX off、私人 renderer 仍待人工核准網域與真實 Staging。

C2c.2f：8e087f2 PPTX 專項 48197113533 綠；Verify 48197113692/job147939677251 單元154/154、正式 build/Chromium、PDF fallback 通過，Production lazy gzip 106875（較744987f減267B）。PPTX client smoke 在 read-only restore refused 逾時：上一批將警示「尚未啟用」縮成「未啟用」，舊驗收仍等前者；該次未完成整段拒絕驗收，不能宣稱全部通過。恢復原關鍵詞及未寫入說明，強化 mock 記錄所有非 GET/HEAD 請求、唯讀拒絕時無新增 mutation/preflight、無確認按鈕/對話框、既有建立與上傳計數不變。資源 JSON write 共用 adapter（45000ms 不變），分類及分析使用明確 Vite mode guard，保留原安全政策和報告、測試/容量上限。新 CI 待確認；Demo/audit/Migration/Staging 在8e087f2因前步失敗未跑。PR #72 維持 Draft，production PPTX off，不部署、未啟用私人渲染。

## 2026-12-09｜PR #72 已合併；C1c.5 離線 Staging 驗收資料核對
main a431413df912baecc069f525a80c1df7a6bdf415；PR 1dc1594 Verify 48199375331/PPTX 48199375381 雙綠；main Verify 48202383344/Demo 48202383297 成功。154/154、PDF/ZIP v4、read-only拒絕零寫入、Staging mock/dry run 皆通過。PR 最終 lazy JS gzip 正式106862/Demo106024/Staging109964（僅餘36B），lazy CSS11823/3892。新分支 feat/pptx-staging-evidence：本機 Node 工具核對五個固定合成樣本、18份預檢報告及9份正向原始/還原/read-only下載的 SHA256、版本、精確欄位、模式與結果；四組 unit 負向及專項實際 CI fixture pack 檢查；無前端/Worker/dependency/schema/預算/部署變動。報告來源、實際雲端與帳號隔離仍需管理者驗證，工具永不授權 production。詳 PPTX_STAGING_ACCEPTANCE.md。此 PR 僅離線驗收工具，完整 CI 待確認；真實 Staging 尚需管理者核准，獨立 renderer domain/私人渲染與桌面編輯仍待。未自行部署或 Merge。

## 2026-12-09｜PR #73 已合併；C2d.1 renderer 發佈包重建驗收
main f4530db99cc2a8041fccd75ad541eb197396ecf6；PR 63d82f5 Verify 48208270803/PPTX 48208270697 雙綠（158/158 workspace、20/20專項、4/4離線、5 fixture）；main Verify 48210855298/Demo 48210855278 綠。Staging lazy gzip109964，餘36B。新分支 feat/pptx-renderer-release-check：合成 CI artifact 發佈前由鎖定 bundle/CSS/lock/fixture 獨立重建 HTML 與精確 headers；新增受限 Response 驗證與篡改/重導向/Set-Cookie/CORS/報告/長度/明顯 origin 重疊負向，四組測試；CLI 不連網，僅 in-memory Response，未證實 real TLS/domain/cookie scope。保留 example origins、兩合成 SHA 白名單及原安全/容量限制。無 app/Worker/dependency/schema/deploy 變動。待同 SHA 雙 CI；合併界線為合成發佈包驗收，真實 Staging/獨立網域、私人 renderer admission/security 與桌面編輯仍需後續，production off。詳 PPTX_RENDERER_ORIGIN.md；Issue #66 保持 open。未自行 merge/deploy。

## 2026-12-09｜PR #74 已合併；C2d.2 本機跨 site TLS 隔離驗收
main 0b92c3388787df452638099704076387eadbfc59；PR 99814b9 Verify 48211782521/PPTX 48211782653 雙綠（162/162、20/20、4/4、4/4、434269B renderer 重建），main Verify 48218626210/Demo 48218626033 成功。新分支 feat/pptx-cross-site-tls：保留同 origin/port 原 QA，新增三個保留 .test site 的 loopback TLS、臨時 cert/SPKI、真實 HTTP response、父頁兩種 Cookie positive control、cross-site renderer cookie/referrer/auth 零、CSP foreign parent denial、16:9桌面與4:3手機。無 app/Worker/schema/dependency/deploy/預算變動。待雙 CI，尚無實際公開域名/CA/Cloudflare Access 或私人渲染證據，production off；合併界線僅 synthetic QA。Issue #66 保持 open，未自行 merge/deploy。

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

C2d.7a：PR #80 `15a184a` PPTX 48248157942/job148111703063 綠（23/23、5/5 candidate、4/4 evidence、4/4 release；PAGE_NAVIGATOR_QA 1280/390 各3跳頁、桌面父子鍵盤/全螢幕、44翻頁/6像素/TLS；artifact 16256878355）。Verify 48248157718/job148111702285：170/170、正式/Demo build 與 responsive/PPTX client 通過，Demo 關聯捷徑第二次 material 建立在 scripts/browser-smoke.mjs:772 `enabled course shortcut` 斷言失敗。原 readiness 與 dispatch 分兩 CDP task，可能碰上 retained row 重新讀取而 disabled；改同一 browser task 核對 calendar route/visible/enabled/not inert 後 dispatch 一次，沿用原25s readiness deadline；不重試已發送 click、不跳過 route/draft/linkedId/取消無寫入/儲存/coverage/demo 隔離斷言、不放寬效能預算、不改 app。此為測試競態修正，仍須新 CI 證實，未執行 audit/migration/Staging 等後續步驟不可視為通過。PR #80 維持 Draft，production off，不部署或自行 merge。

## 2026-12-09｜PR #80 已合併；C2d.8 正式整合前容量優化（一）
main f4df718004f63923c952b0cb60c4d7fdb584223d；PR fbb5962 Verify 48248767914/PPTX 48248767933 同 SHA 雙綠（170/170、23/23、5/5 candidate、4/4 evidence、4/4 release；PAGE_NAVIGATOR_QA、44翻頁、6像素及 LINKED_CREATE_DEMO 回歸通過；artifact 16257567601）；main Verify 48250193709/Demo 48250193638 成功。基線 Production/Demo/Staging lazy JS gzip 106862/106024/109964（Staging 餘36B）、lazy CSS 11823 raw/3892 gzip，initial JS gzip 98599/98267/98711。新分支 perf/shared-collection-frames：抽取四庫共用清單讀取/錯誤/結果切換、row DOM、編輯器 Suspense fallback；三文件庫共用 reader toolbar/status/content/end、behind 原稿；保留既有 DOM class/role/aria、資料讀寫、選取/焦點、retaining、inactive、NoteRows memo、附件/PDF、安全及 lazy editor import。另加 BUNDLE_CAPACITY_DETAIL：initial+lazy JS/CSS 總量、lazy餘裕與最大12個chunk，防止僅轉移容量誤認優化；不提高任何預算，不改 CSS/Worker/API/schema/依賴/部署，synthetic仍不進正式 app。實際節省量尚待同 SHA CI，若 gzip 無實質下降或入口容量回歸須再修正；不能據原始碼縮短聲稱已節省。真實 Staging/獨立網域/私人安全授權仍缺，production off。Issue #66 保持 open，不自行 merge/deploy。

C2d.8a：`712f9bd` Verify 48252086421/PPTX 48252085690 同 SHA 雙綠，170/170、23/23、5/5、4/4+4/4；但實測 lazy JS gzip 106616/105720/109688（較基線 -246/-304/-276B，Staging 餘312B），initial 98581/98255/98694，總JS gzip 205197/203975/208382（較基線 -264/-316/-293B），lazy CSS仍3892B。尤其筆記冷讀取靜態圖 9476→11215B（Production）、9508→11237B（Staging）、12271→14019B（Demo）；不得把總量下降當成足夠優化。這次拆分 CollectionFrames / DocumentReaderFrames、增加 note static graph 禁 document reader 的實際 Rollup 驗收與負向測試；三文件庫共用純本機 draft state/accept/restore/clear/beginEdit，保留各庫 guard/確認/附件/route departure/寫入；復用既有 safeLink，移除兩個已覆蓋 CSS 宣告。維持原預算及既有安全/渲染禁止，實測容量與功能待新 CI，不宣稱已節省，PR #81 維持 Draft。

C2d.8b：`ddda8b2` PPTX 48253579587/job148129683620 綠；Verify 48253579558/job148129683455 171/171、Production/Demo build/smoke、audit/migration/dry run 通過，但 Staging lazy JS gzip 110020 > 110000（超20B），尚未執行後續 Staging probe。lazy gzip 106952/106115/110020；total gzip 205549/204384/208727；note static gzip 9809/12602/9832（較首輪改善，但高於 #80 基線9476/12271/9508）；lazy CSS 11742/3885（-81/-7B）。撤回兩輪 CollectionFrames/DocumentReaderFrames/useDocumentState 及四庫 UI 重構，以已驗收 main f4df718 tree 為底，保持 PR parent ddda8b2；保留 BUNDLE_CAPACITY_DETAIL、note graph 禁 ReadDocument+負測試及 CSS dead declaration 清理。改用獨立純 request adapter 共用三文件 API create/update/delete/query，保持精確 path/method/body/query order、null/empty、各 timeout、compile-time demo、single write/account pin/cache；新2組單元測試。保留 safeLink 復用。無 Worker/schema/依賴/預算/部署變動，未宣稱實際節省，待同 SHA 雙 CI 和總量、各 feature 靜態依賴重新量測；若不達標，維持 Draft。真實 Staging/獨立網域/私人授權仍缺。

## 2026-12-09｜PR #81 已合併；C2d.9 內容雙軌與共用純驗證
main 47c1e4f9882f827ef1aa8fe14c95d5d76af9778b；PR 97ffdc7 Verify 48254798643/PPTX 48254798760 雙綠（173/173、23/23、5/5、4/4+4/4），main Verify 48257253315/Demo 48257253409 綠；lazy JS gzip Production/Demo/Staging 106651/105926/109786（Staging 餘214B），total gzip205250/204196/208499，notes static gzip9465/12272/9500，lazy CSS11742/3885。
內容架構決策：Markdown 保留為教案、教學靈感、範本、課後反思、筆記、學習單及教材文字說明的可攜文字格式，不要求使用者手打語法；標題/分類/日期/短欄位維持簡單表單。PPT 是獨立視覺教材、投影片與投影流程，手機唯讀/播放、桌面未來獨立編輯；目前正式 PPTX 播放與編輯均未啟用，不以合成 QA 冒稱正式整合。未來可將教案轉成投影片草稿，但非無損雙向同步；原有 Markdown/GFM、匯出、備份 v1-v4、搜尋與現有文章不可破壞，不為容量刪功能或更換解析器。
C2d.9 新分支 perf/shared-document-validation：備份原引用三 Worker route 模組，抽出純 documentValidation + legacy attachmentSignature，Worker 原 API export 重導至同一純實作，統一精確欄位/UUID/revision/UTF-8上限/NUL/非空標題/HTTPS/關聯/日期時間；備份重用驗證、欄位與簽章，保留版本與PPTX獨立預檢。新增跨三種資料正負測試、Worker export 同一實作檢查、實際 Rollup browser chunk 禁三 Worker route 模組及負測試。SQL、owner、寫入、schema、備份格式、依賴、Markdown parser、介面、預算及部署不變。實際容量改善待同 SHA CI，若無實質下降或 feature 回歸須修正，不能以抽象化宣稱已節省。真實 Staging/獨立網域/私人安全授權仍缺，production off。Issue #66 保持 open，不自行 merge/deploy。

## 2026-12-09｜PR #82 已合併；C2d.10 本機可操作簡報試用
main dda940e43e39da9e68030880fd95df5ba1a28ddc；PR ac9b065 Verify 48259213400/PPTX 48259213448 雙綠（177/177、23/23、5/5、4/4+4/4），main Verify 48261867502/Demo 48261867537 綠。lazy gzip106541/105941/109653、total205147/204208/208361、Staging餘347B；Demo總+12B已揭露。使用者詢問是否可用完整簡報：目前正式原檔上傳仍off、私人播放及桌面編輯未整合。為避免只重複容量小修，先提供可操作的本機試用包（非正式功能）：專項CI在固定兩份12頁合成候選通過screen後，打包已測React reader與 exact hash-bound renderer、兩個loopback origin（127.0.0.1:8765/8766）、資產hash核對、精確GET路由/Host、拒上傳/任意檔/網路；Node22+解壓後 node start.mjs，無npm install/憑證/DB，CI用實際包驗收兩尺寸跳頁與關閉、禁止路由及CSP、保存獨立 artifact pptx-local-reader-preview（14日）。僅合成唯讀，不可公開部署或用私人檔案；manifest hash非簽章、中文取決本機字型、手機用桌面模擬。既有正式app、Worker、schema、依賴、安全與預算不變。真正私人播放仍須管理者核准 staging/獨立registrable domain/安全證據與gated reader；桌面編輯另階段，Markdown保留。下一步優先完成實際環境準備與核准，而非將本機包冒充正式啟用。待同SHA雙CI，Issue #66保持open，不自行merge/deploy。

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
