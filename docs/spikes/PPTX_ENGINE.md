# B 批次：隔離式真實 PPTX 渲染驗證
上游 GitHub release v2.0.0（2026-11-19）標為正式 release，但該 tag package.json 仍是 2.0.0-alpha.0。兩者不一致，不認定已成熟。上游 API： https://github.com/meshesha/PPTXjs/blob/v2.0.0/docs/api.md
## 本地隔離測試（尚未執行）
在獨立臨時資料夾以 npm view @meshesha/pptxjs@2.0.0-alpha.0 dist.integrity 確認版本是否實際發布，再用 npm pack @meshesha/pptxjs@2.0.0-alpha.0；若不存在，停止並驗證上游 tag 的可重現建置，不任意升級。檢查授權、依賴、tarball 與 dist export；將 ESM bundle 及其本地依賴、CSS 放在 docs/spikes/vendor（若 ESM 有 bare import，先在隔離目錄打包成單一 ESM，不能直接依賴 CDN）。不要把 vendor 或真實教材加入 Git。
執行 python docs/spikes/make-pptx-fixture.py 生成三頁最小 OOXML 測試包（無母片／版型，並非完整 PowerPoint 相容性樣本）。使用 python -m http.server --bind 127.0.0.1 --directory docs/spikes 8080，開啟 http://127.0.0.1:8080/pptx-viewer.html。若引擎拒絕最小包，另以 PowerPoint 建立無私人資料的三頁合成教材，替換本地 fixture，不提交私人內容。
## 驗收矩陣（全部未執行）
- 三頁繁中文字、原始 16:9 比例、頁碼、鍵盤、全螢幕、手機唯讀、清除後重載。
- 另製 4:3、字型替換、母片、圖表、圖片、SmartArt、動畫、影片樣本；與 PowerPoint 實際畫面逐頁比對；影片暫停用，動畫不承諾。
- 檔案大小／解壓限制、外部關聯、XML、惡意內容需另行測試；本原型只讀取固定合成路徑，不開放檔案選擇器。CSP 限制網路及 frame，但不是完整不可信內容隔離，禁止使用私人或不可信 PPTX。
- 記錄實際 bundle gzip、首次載入、渲染耗時、手機記憶體與瀏覽器差異。未達標不進入正式產品；可採 PDF 備援。
此批只新增隔離入口與合成檔案產生腳本，未安裝引擎、未驗證 npm 發布、未執行瀏覽器、不修改正式網站依賴或資料。

## B2 自動化驗收
新增獨立 PPTX engine spike workflow：以固定 python-pptx 產生具母片的 16:9 與 4:3 合成簡報，固定 npm 套件候選版本，隔離安裝（不改主站 lockfile），Chromium 量測載入並檢查繁中文字 DOM、版面溢位、清除、唯讀及外部請求。測試不等於 PowerPoint 像素比對，不驗證動畫、影片、真機、完整安全或正式部署。套件不存在或驗收失敗則 workflow 紅燈，不採用其他版本掩蓋問題；依賴尚未有獨立 lockfile，通過後仍需固定完整依賴與安全審查。尚待 CI 實際結果。

## B3 回歸擴充
B2 實際 CI 48043903449、Verify workspace 48043903098 均成功（commit b5cb9a4）。B3 新增合成 PNG 與柱狀圖，測試鍵盤翻頁、末頁邊界、圖片解碼、清除及重新載入；圖表目前僅測試含圖表投影片可導航，非圖表視覺保真。新增測試尚待 CI。仍不接受私人檔案、不部署、不宣稱完整相容。下一階段須取得渲染圖像比對與安全檢查，再決定教材庫導入；固定完整依賴 lockfile 尚未完成。

## B3 首次失敗與修正
CI 48045212658 在 Chromium smoke 第39行等待第一次右鍵翻頁至 index=1 時逾時；fixture、npm 安裝及 bundle 已通過，gzip 87932 bytes（非正式 bundle 預算）。原站 Verify workspace 48045212750 成功。原因尚未證實，推測引擎內建 keyboard 焦點與外部 host 不一致；改用 host-scoped keydown、明確 goTo 與頁碼同步，關閉引擎自帶鍵盤以避免雙翻，保留測試及焦點斷言、增加逾時診斷。修正後 CI 尚待確認；不宣稱圖片或圖表已通過。

## B4 畫面證據與全螢幕驗收
修正後 CI 48045861778 與 Verify 48045861970 均成功。實測合成三頁 1280×800 的載入/翻頁/清除 164ms、重新載入 109ms；390×844 為 118ms/104ms（含自動化操作，非獨立首屏或真機效能）。B4 擴為 16:9/4:3 各自桌機及手機，檢查可見投影片比例與容器幾何、桌面真實滑鼠全螢幕進出，保存每頁及全螢幕 PNG 至 CI artifact（僅合成資料、7 日保留）。固定已觀察 npm tarball integrity 與 fflate 版本，完整 lockfile、安全審核仍待完成。圖表仍僅為含圖表頁面可播放及截圖證據，需人工與 PowerPoint 比對，不能宣稱像素保真。B4 CI 尚待執行確認。

## B5.1 ZIP 封裝預檢
B4 專用 CI 48047352924 成功（截圖 artifact 16162605505）；原站 Verify 48047353050 首輪 Demo 關聯建立捷徑逾時、第二次同 SHA 通過，不能排除既有偶發問題。新增隔離 JS 封裝預檢：10 MiB 原檔、2048 parts、64 MiB 展開、16 MiB/part、200:1 展開比；只接受初始嚴格 ZIP32 profile，拒絕加密、descriptor、extra、comment、ZIP64、路徑穿越、大小寫重複名稱、重疊/間隙、缺必要 parts；逐 part 串流解壓核對長度及 CRC，合成播放器在 engine.load 前執行。拒絕部分合法 ZIP 變體屬刻意保守，不代表所有 PowerPoint 都能接受。未檢查 XML 語意/DTD/外部關聯/宏/OLE/嵌入 xlsx 或渲染器安全，不可用於接受不可信任 PPTX；尚未接入 Worker、備份或真實檔案。完整 lockfile、XML/OPC 驗證與隔離待下一批。新增 Node 測試及合成 browser regression，CI 尚待確認。

## B5.1a 全螢幕回歸修正
CI 48049617286 的 ZIP 預檢 4/4 通過，正常合成檔已進入播放；Chromium 第57行（退出全螢幕後的第二頁）容器 576px 高、投影片 720.56px 高，溢位。懷疑 fullscreenchange 與視窗幾何更新不同步；在 fullscreenchange/resize 後以雙 rAF 重新套用公開 setOptions({scale:'contain'})，清除時取消 pending frame；不改上游。測試增加三次連續進出、全螢幕及退出後實際幾何、2 秒內恢復原容器、保留比例/邊界斷言及退出截圖。此為有界非同步佈局驗收，不是取消幾何檢查。修正尚未取得 CI。先不擴大 XML 安全範圍，待播放器穩定；不開放真實檔案。

## B5.2 OPC/XML 初步篩檢
B5.1a 專用 CI 48050199632 成功，上一版本 workspace 48049617409 成功；同 SHA workspace 48050199700 最初仍執行中。新增 browser-only OPC 篩檢：CRC/長度驗證後逐 XML part（2 MiB 上限）交 DOMParser，拒絕 DTD/entity/xml-stylesheet、非 UTF-8 或 malformed XML、外部 TargetMode、越界/不存在目標、重複 relationship Id、錯誤根節點、常見宏/ActiveX/OLE 類型與部分主動格式；要求標準 presentation content type 和根 officeDocument 關聯。允許合成圖表所需的 ppt/embeddings/*.xlsx，未遞迴解析，不能視為安全。四個負向合成包只送驗證器，不渲染；正常合成播放仍保留。尚未執行新 CI，未做完整 OPC schema/relationship allowlist、嵌套 workbook/媒體安全、獨立 origin sandbox、Worker 驗證或 lockfile。不得接受私人/不可信 PPTX。

## B5.2a 印表機設定相容性
CI 48050500707：ZIP 4/4 通過，但四個 OPC 負向樣本均提前遭 active_part 拒絕，未實際到達各自目標檢查。本地以 python-pptx 產生正常 deck，確認預設模板含 ppt/printerSettings/printerSettings1.bin（9395 bytes）、標準 printerSettings MIME 與 presentation.xml 的 printerSettings 關聯；上一批一律拒絕 .bin 不相容。僅對精確路徑、單 part 64 KiB、標準 bin Default MIME、presentation.xml 專屬關聯建立例外，其他 .bin 仍拒絕；新增正常包先驗證及三個負向樣本（任意 bin、錯誤 MIME、錯誤關聯）。印表機設定與內嵌 xlsx 仍是未解析的資料，非安全承諾，僅合成原型。新 CI 待確認；渲染隔離及完整 lockfile 未開始。

## B5.3a opaque sandbox 合成播放器
B5.2a 專用 48051026096 與原站 48051025830 均成功，七種負向樣本及正常檔通過。新增獨立 iframe sandbox=allow-scripts（無 allow-same-origin）、合成檔由 parent 無憑證 fetch 後以 MessageChannel/transferable 傳入；child 自含 bundle、hash CSP、connect-src none、禁止 frame/worker/form，僅回報頁數及固定四項 probe。測試兩次開關、parent DOM/儲存/cookie 讀取受阻、網路探針未抵達伺服器，保留現有直接播放器驗收。iframe 初始 HTML 仍從同一測試 origin 取得，正式版需專用無 cookie/無 API origin、限制導航及訊息協議、檢查 sandbox fullscreen/鍵盤及跨裝置操作；opaque sandbox 不是完整資源用量隔離，不允許私人檔案。完整 lockfile 尚未產生，未變更主站。新 CI 待確認。

## B5.3b 隔離播放器操作及依賴證據
B5.3a 專用 CI 48052448339 成功；workspace 48052448459 初查仍執行。B5.3b 新增主頁上一頁/下一頁、頁碼、邊界、狀態與命令確認逾時、主頁容器全螢幕（可退出並保留頁碼）、隔離子頁縮放回報，固定合成 16:9/4:3。桌機/手機模擬各兩次開關及翻頁；桌機測 fullscreen，仍需驗證子頁實際鍵盤/觸控、真機與全螢幕幾何（子頁回報不是獨立證據，可能是前一幀）。CI 保存本次 npm package-lock 並以 npm ci 重裝、audit high；此 lock 尚未審查及提交，不能視為跨次固定。原有 sandbox/CSP/probes 不放寬，未接入主站，不接私人教材。新 CI 待確認。

## B5.4a 實際畫面檢查與依賴固定
B5.3b 專用 CI 48052857036 成功。下載 artifact 16162988449，人工檢視 isolated-fullscreen.png 與 isolated-synthetic-player-390.png：介面出現缺字方框、投影片文字區域空白，且內外雙控制列。先在 CI 裝 Noto CJK 系統 fallback、以四組首張實際 PNG 上半部文字色像素檢查（非 glyph/PowerPoint 像素比對），隔離版只保留 parent 控制列。下載 lock 清單共 29 個非 root 套件（26 esbuild 平台包＋3 直接套件），全為 registry.npmjs.org、具 integrity；依 artifact 內容重建獨立 package/lock（root 名稱改固定名稱），改用 npm ci，不改主站依賴。新版 CI 尚未確認；仍需驗證真實文字、隔離鍵盤/觸控、內嵌物件及專用 origin，不能接私人檔。CI CJK 套件不等於產品內嵌字型。

## B5.4b 隔離操作及新鮮幾何回歸
B5.4a 專用 CI 48053746415 成功；npm ci/audit 日誌 0 vulnerabilities，四個文字像素樣本分別 1601/1601/67/273（不是 OCR 或逐字保真）。B5.4b 新增 child pointer focus、鍵盤頁碼同步、desktop CDP 真實滑鼠聚焦 iframe 後按左右鍵；mobile CDP touchStart/touchEnd 操作 parent 控制列，非真機；child 回報 viewport/slide 數字，parent 只接有限數值，CI 將 child viewport 對照外層 iframe 實測矩形及原始比例，等待新尺寸而非僅舊 fits=true。桌面正常/全螢幕/恢復與手機幾何均驗證。仍非對不可信 child 的獨立安全證明。完整嵌套 workbook、正式專用 origin、真機及保真審查仍未完成。新 CI 待確認。下一階段可先設計 C1 私人原檔附件的 server-side 驗證與儲存（不啟用渲染），C2 才接閱讀器；不能直接放行不可信檔案。

## C1a 共用封裝與伺服器原檔預檢
B5.4b 專用 CI 48054325622 成功，workspace 48054325603 初查仍執行；B5.4a workspace 48053746449 成功。封裝驗證移至 src/lib/pptxEnvelope.mjs 單一來源，CI 複製到隔離 vendor，Node 測試直接引用共用模組。新增 worker/pptx-preflight.mjs，先用 10 MiB 原檔、256 parts、16 MiB 展開、2 MiB XML/嵌套工作簿及 64 KiB 印表機保守限制，進行 CRC/解壓與 XML 宣告篩檢、主動 part 名稱拒絕；標記未解析的 opaque parts。回報固定 eligibleForStorage:false，沒有接入 POST、D1、R2、備份或正式 UI。原始附件上傳仍不接受 PPTX。Node 單元與合成檔驗收已加入；真正 Workers runtime/CPU/記憶體、完整 XML parser/OPC、嵌套內容政策、備份及 schema 尚未驗證。原型本地手動建置需將 src/lib/pptxEnvelope.mjs 複製至 docs/spikes/vendor/pptx-envelope.mjs。新 CI 待確認。

## C1b.1 共用 OPC 與伺服器 SAX 解析
C1a 專用 CI 48054863985 成功；workspace 48054864093 初查執行中。將原瀏覽器 OPC 政策抽至 src/lib/pptxOpcPolicy.mjs，由 browser DOMParser 或 Worker saxes adapter 提供 root/direct children；共同檢查主文件 MIME/namespace、外部/缺失/重複關聯與印表機政策。Worker namespace-aware SAX 全文解析、不建完整 DOM、拒絕 DTD/PI/非 UTF-8/不合法 XML；2 MiB/part、64 depth、50k elements/part、150k/archive、128 attrs、4096 direct children。固定 saxes 6.0.0 與 xmlchars 2.2.0 lock integrity 參照公開 lockfile，CI npm ci 尚待驗證（本地 npm registry DNS 無法連接）。Node 單元及正常合成/七種負向測試已加入，不是完整 OOXML schema 驗證；opaque xlsx/印表機內部資料未解析、Workers 實際 runtime/資源未驗證。回報 eligibleForStorage:false，未改 API/D1/R2/備份/UI。手動 spike build 複製 src/lib/pptxEnvelope.mjs 與 pptxOpcPolicy.mjs 至 vendor；仍不得開放私人檔案。新版 CI 待確認。

## C1b.2 內嵌圖表資料與 Workers 本地驗收
C1b.1 專用 48055580016 與 workspace 48055580017 均成功。C1b.2 將 ZIP 封裝支援明確 xlsx profile、CRC 後才交 server-only nested workbook 驗證；只允許基本 workbook/worksheet/sharedStrings/styles/theme/docProps 及必要 rels，精確 MIME、根節點、關聯目標及覆蓋；拒絕公式、外部關聯、部分主動元素及其他 part。最多 4 工作簿、各 64 parts、合計 4 MiB 展開；保留 printerSettings opaque，unparsedParts 明示。新增內嵌公式與外部關聯合成負向測試。新增 wrangler dev --local 專用測試 Worker（無正式 D1/R2、無 deploy）驗證兩個正向及三個負向，記錄本地端到端時間而非正式 CPU。新 CI 待確認；仍非完整 OOXML schema、惡意內容保證，未完成外層 MIME/關聯完整 allowlist、圖片安全、正式資源測試、附件備份/API 接線；eligibleForStorage:false。

## C1b.3 外層 OPC 白名單
C1b.2 專用 CI 48057361073 成功；本地 Worker 正常兩檔 30/16ms，外部關聯/內嵌外部關聯/公式拒絕 7/17/17ms（合成小檔端到端，非 CPU），各 46 parts、42 rels、1 workbook、1 opaque printer。workspace 48057360785 初查執行中。C1b.3 依本地 python-pptx 合成模板 manifest/relationships 建立共同精確 part path、MIME、XML root、source→target relationship allowlist、Default/Override 唯一及覆蓋、根關聯可達性。新增六項 Node 負向案例及三個生成/Worker 負向樣本；未解析媒體本體與印表機內容，不是完整 OOXML schema/防毒或真實檔案相容性。仍 eligibleForStorage:false，新 CI 待確認。下一批 C1c 可開始不啟用上傳的 schema/附件資料契約與備份遷移驗收，不必等待渲染全部完成；開放前仍需資源政策、安全評估及正式批准。

## C1c.1 附件資料契約
C1b.3 專用 48058157819 通過；workspace 48058157939 初查執行中。現有 schema v7 attachments.media_type TEXT、resource_id FK 及 state 已足夠，不新增 migration；共用 active MIME 與候選 MIME、限制和檔名規則，保留舊備份 v1-v3 拒絕 PPTX，Worker POST/GET 明確仍拒絕，SQLite 測試不碰正式資料。詳 docs/PPTX_ATTACHMENT_CONTRACT.md；下一批需備份 v4、入口前安全審查/資源及 API/UI 同步。新 CI 待確認。

## C1c.2a ZIP v4 候選驗收
C1c.1 專用 CI 48058692279 通過。新增離線 v4 manifest + 真實合成 PPTX bytes round-trip、Worker OPC 驗證、三負向；正式 v1-v3 保留且還原前 fail closed，v4/私人 PPTX 不開放。前端/Demo active MIME gate 與正規化檔名邊界補強。新 CI 待確認；尚無正式 API/備份還原與媒體、最大容量資源驗收。

## C1c.2b.1 媒體與合成附件 API
C1c.2a 雙 CI 48059508549/48059508562 綠。新增 server raster bounds/PNG chunk CRC/JPEG signature、合成負向；獨立合成 SHA fixture handler 走原附件流程，SQLite+memory R2 驗證原檔、owner、刪除與 failure cleanup，正式 handleFiles 無 verifier。新 CI 待確認；不能視為完整圖片解碼/防毒、正式 D1/R2、最大檔案或 printer 安全驗收。eligibleForStorage:false 不變。

## C1c.2b.2 本地附件 bindings
新增 local-only D1/R2 Wrangler config、暫存資料庫、原 schema v7、三合成 SHA、近 10 MiB deterministic raster deck、容量/競態與失敗重試測試。CI 待確認。正式 API、備份 v3、eligibleForStorage:false 均不變；不宣稱正式資源或內容安全驗收。

## C1c.2b.3 合成還原與 foundation 合併邊界
B.2 專項 48061172454 綠，near-limit 9,663,411 bytes 398ms（local upload）。新增 local D1/R2 v4 原檔還原切片，不等於正式 restore。PR #67 目標改為可獨立合併的安全/測試基礎，正式 PPTX 仍關閉、v3、schema 7，待 final CI。後續另 PR 完成圖片/印表機、正式資源與授權、v4 全流程、正式隔離播放器及桌面編輯。
