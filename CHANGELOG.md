# 版本變更紀錄

本檔以繁體中文記錄每批可交付版本。歷史功能細節見 [永久交接](docs/PROJECT_HANDOFF.md) 與 [Issue #66](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/66)。候選不代表已合併或發布。

## 0.10.48 候選（#100 Access 資源識別修正）
- 2026-12-19｜#100 登入模式唯讀 check 50464939837 失敗於 Access 目的地；D1/R2 通過。官方 API worker_id 為資源 ID，候選改用固定 staging 名稱 GET Worker 核對 ID，分離 app ID/AUD/目的地/override 錯誤，不記錄原值、不接受其他 Worker 或 preview-only。待雙CI及實際唯讀重驗，未授權登入部署。

## 0.10.47（#130 已合併及發布）
- 首次唯讀 49807219770、鎖定部署 49934693391 成功；main 7fd1c05，正式私人登入仍未完成。
- 使用者已回報建立獨立Worker、D1、R2、指定Worker token、GitHub Environment main-only、2 secrets/4 variables；G2建立及唯讀檢查已授權，實際資源與權限尚待preflight。首次 Run workflow 畫面將未引用的 YAML off 選項顯示為 false；修正為明確字串，加入工作流程選項及 bootstrap 拒絕 false/read-only/enabled 的回歸，不將 false 轉換成 off，保留 off 部署確認及所有原門檻。尚未執行遠端 check/deploy。

## 0.10.46（#100 #127 核心資料安全及交付驗收；已發布）
- 2026-12-16｜#129 7bddad3 同SHA Verify49787777586/job153387216493、PPTX49787777676/job153387216760 全綠；205/205、30/5/4/4、BACKUP_FINAL_SNAPSHOT 及原ZIP v5、登入/草稿回歸通過。人工合併 main f1bc1ef，Verify49799508274/job153427677857、Pages49799508470/build153427678049/deploy153429423488 均成功，v0.10.46 已發布。
- 核心資料安全：所有 ZIP 版本在最後完整驗證後重新核對庫存及分類，v5另核對教師決策；增加 v4 原檔預檢期間並行儲存的瀏覽器拒絕下載測試，保留原 v4/v5 還原及帳號隔離契約。修正 #128 合併後瀏覽器測試的路由等待，保留實際點擊與原斷言。同步四核心真人試用與 Staging 交付清單；正式遠端與真人仍未授權。

## 0.10.45（#127 日常導覽收斂；已發布，main Verify 待修）
- 2026-12-16｜#128 d54e6c8 同SHA雙CI全綠；人工合併 main 7132854，Pages49786777275/build153383759703/deploy153385620982 成功，v0.10.45 已發布公開Demo。main Verify49786777412/job153383759970 在 browser-smoke:1525 設定頁舊素材入口點擊失敗，205/205、前段核心功能、Production容量及Demo發布通過；完整main驗收未完成，根因候選為新文件/路由未就緒，待重測，不放寬門檻。
- 依 #127 使用者需求收斂日常導覽為分析、課程、行事曆、筆記；舊素材管理移至工作台設定，保留精確路由、搜尋及資料完整性、原PPTX能力與備份契約。手機四入口加更多五個控制項，原44px與所有容量門檻保留。筆記從主選單進入不再顯示返回舊素材；從舊搜尋開啟仍可返回。首頁舊資料統計與關聯導流保留以避免遺失存取；待同SHA雙CI及人工Merge。

## 0.10.44（#119 整合備份、遷移與搜尋；已發布）
- 2026-12-16｜#126 94d878a 雙CI全綠；人工合併 main 35580cb，Verify49783200646/job153371484684、Pages49783200636/build153371485386/deploy153373519332 成功；v0.10.44 公開Demo已發布。三環境 initial97670/97340/97805、lazy104364/101595/107533、total202034/198935/205338 B，Staging餘2467 B；main Aurora max283/300/283ms，205/205。正式私人能力及遠端部署仍未授權。
- 2026-12-16｜#126 v0.10.44 候選已接通認證搜尋、首頁/素材庫分析與教師確認、ZIP v5 原檔/歷史決策、v8 遷移候選及本地隔離測試。a6d207e 同SHA PPTX49586778279成功；Verify49586778350/job152740143110 205/205、搜尋原檔導流、分析重試、ZIP v5競爭防護與Aurora max333/267/267ms通過，三環境 initial99418/98987/99540、lazy107511/104676/110708、total206929/203663/210248 B，Staging超708 B。已撤回造成容量回升的編輯器分包候選；783911a 改用固定版 Terser 5.44.1（僅建置devDependency、完整lock，保留授權註解、原瀏覽器目標與分包），待 npm ci/audit、同SHA雙CI及三環境實際容量，未證實改善。遠端/真人與私人能力正式啟用仍未授權；v1.0交付優先，不自行Merge或部署。

- #126 新增認證候選 PPTX 中文逐頁文字及備忘稿字面搜尋 API，25筆分頁、原素材及附件ID、頁碼、同帳號ready分析隔離，不回傳原檔雜湊；新增本地真實路由兩帳號、錯誤輸入及正式off測試。正式備份還原介面、v8正式migration、生命週期與搜尋UI/統計完整整合仍待實作；私人能力關閉、不部署，待雙CI。

## 0.10.43（#119 備份/遷移/API及私有介面；已發布）
- 2026-12-15｜#125 0e3234b 同SHA雙CI Verify49437665965/job152178718701 17/17、205/205、audit0；PPTX49437665966/job152178718743 30/30。人工合併 main 8cbfb39，Verify49440312903/job152187766875 17/17、205/205；Pages49440312911/build152187767448/deploy152189001423 成功。三環境 initial99422/98989/99545、lazy106352/104195/109587、total205774/203184/209132 B，Staging lazy餘413 B。main Aurora max317/333/267ms，Pages max200/200/267ms。v0.10.43 已發布公開Demo；v0.10.42 歷史發布失敗保留。私人PPTX仍off，正式遷移與真人驗收未授權。
- #119 v0.10.43 候選：v5教師確認備份 manifest 獨立決策（不含owner、索引或全文），先驗原v4全部原檔及關聯，再於新素材ID/owner回復決策、禁止覆寫、重建分析後才計入確認；歷史來源雜湊保留，正式ZIP仍v1–v4，未授權v5正式還原。v8候選SQL置於docs/spikes，實際本地D1演練，正式migrations維持v7。真實Worker認證路由新增分析摘要、素材/附件狀態、重試、分段證據與確認；必須同源、正確固定帳號header、owner、v8及明確候選授權，production handler硬性false，即使環境變數誤開也拒絕。首頁/素材庫private UI僅伺服器明確回傳pptxAnalysis才lazy載入，顯示狀態、失敗重試、原檔頁欄來源、確認/取消；公開Demo仍獨立合成、無私人API。新增SQLite/v8、local D1/R2 v5及真實認證API、browser mock驗收。待同SHA雙CI、三環境容量、Aurora及原功能回歸；正式備份UI與一致快照、正式migration/API授權、遠端/真人及A5仍未完成。

## 0.10.42（#119 A4；已合併、Pages發布受阻）
- 2026-12-14｜#124 f6e3751 雙CI Verify49314257118/job151739819853 17/17、203/203、audit0；PPTX49314257202/job151739820454 30/30。人工合併 main 7d46fd3，Verify49316137099/job151746538043 17/17、203/203；三環境 initial99425/98982/99543、lazy104275/104197/107987、total203700/203179/207530 B；CSS56607/3885 B。main Aurora max183/200/217ms，但 Pages49316136970/build151746537359 的 Aurora max333/350/350ms 未達 max<350ms；同SHA重跑job151751726191 max383/283/283ms再次失敗。兩次 deploy 均跳過；v0.10.42 已合併但未發布，公開Demo維持前一成功版本v0.10.41。不放寬門檻，候選縮小雙快照mask-size 300%→250%，保留兩組原mask-position端點及720ms，待CI實測。
- #119 A4 v0.10.42 候選：本地 D1 逐批最多10份附件保存有界詞頻及頁欄來源，讀取每20筆metadata分段聚合（最多500附件）；不重新掃描正文，證據不齊時明示未完成；同素材同SHA與全庫唯一原檔去重。教師確認獨立於原分類/標籤/正文，以owner、素材ID、來源SHA集合、詞庫版本、revision原子防護；同SHA重複附件刪除不失效、新來源需重新確認，已確認統計另列。首頁公開Demo使用合成流程示範，可調整、取消、確認及精確導流既有素材；不是真實PPTX擷取、不接私人API、重整重置，五寬度測試與隔離構建待雙CI。尚未加入正式migration/router、遠端排程與正式備份（教師確認屬不可重建資料，須另納入版本化備份還原設計）、正式UI與真人驗收；不擅自部署或放寬門檻。

## 0.10.41（#119 A3租約與A4主題統計；已發布）
- 2026-12-14｜#123 c6c8cf7 雙CI全綠（Verify49306963424/job151713891371 17/17、201/201；PPTX49306963074/job151720944908 30/30，同SHA重跑成功）；人工合併 main 7327342；Verify49309755127/job151723791964 17/17、201/201、audit0；Pages49309754804/build151723789676/deploy151725555319 成功。v0.10.41公開Demo已發布；#123 三環境initial99415/98972/99532、lazy104220/102274/107933、total203635/201246/207465 B，CSS56607/3885 B；Aurora max283/283/300ms。500份10萬頁首/末頁87/191ms、稀有詞87ms、無結果87ms、跨帳號1ms且0筆，非遠端效能保證。
- #119 A3 本地候選：120秒資料庫時鐘租約、逾期重領、最多3次總嘗試，token/期限/live ready雙重保護，舊工作不得提交或覆寫新工作狀態；狀態GET不寫入，重試請求回收耗盡工作。新增本地合成中斷、逾期競爭、上限、原檔及owner隔離驗收。A4 固定國文六類詞庫、NFKC字面命中、頁/欄證據、字典限制版TF-IDF，依素材ID計數與唯一原檔SHA-256分開、同素材同雜湊去重、同雜湊語料只算一次；保留未分析/執行/失敗/成功及無命中狀態、教師確認旗標。不改教師正文、分類、標籤或既有首頁統計。只在本地D1 QA提供聚合，不接正式migration/router/UI；候選最多500附件/每份200頁/全庫200萬字元，超限拒絕而非假稱完整，不宣稱全庫正式效能；仍須正式分段持久化、來源導流、教師確認、排程、授權及A5。

## 0.10.40（#119 A3 本地 D1/R2 生命週期及搜尋；已發布）
- 2026-12-14｜#122 6633a2d 同SHA雙CI全綠（Verify49296754123/job151678074625 17/17、198/198；PPTX49296754218/job151678073905 30/30），人工合併 main adea11b；Verify49298190245/job151683128510 17/17、198/198、audit0；Pages49298190374/build151683128020/deploy151684937078 成功。三環境 initial99415/98972/99530、lazy104220/102274/107948、total203635/201246/207478 B；main/Pages Aurora max250/250/233及200/183/217ms。main合成9954923B/190000字元分別 wall532/33ms、CPU590550/32986µs、RSS delta25677824/3538944B。#122 本地500份10萬頁首/末頁104/231ms、稀有詞111ms、無結果106ms、跨帳號1ms且0筆；FTS5 trigram兩字0、四字1。ZIP還原重建、有限重試、刪除及隔離通過。v0.10.40公開Demo已發布，非遠端Workers或真人驗收。
- #119 A3 本地候選：沿用原安全准入、R2原檔及owner/resource/attachment/ready綁定；離線分析job狀態、最多3次失敗重試、單次並行claim、D1 batch提交、刪除後級聯清除及deleting排除。ZIP v4格式不變，備份只含既有原檔；本地還原演練依新帳號/附件ID重算SHA-256及文字，不信任舊衍生索引。新增500份×200頁（100000頁）合成索引壓測、末頁/稀有詞/無結果/跨帳號及FTS5 trigram可用性探針；實測數據待同SHA CI。候選schema僅本地QA套用，不進正式migrations/router/UI，無自動排程或崩潰租約回收；真實PowerPoint、遠端Workers/D1資源與索引策略、正式備份還原與A4/A5仍待驗。原門檻及私人檔案off不變。

## 0.10.39（#119 A2/A3；已發布）
- 2026-12-14｜#121 a916509 同SHA雙CI全綠（Verify49289757631/job151653805625 17/17、198/198；PPTX49289757574/job151653803501 30/30），人工合併 main 8f17240；Verify49294506918/job151670227928 17/17、198/198、audit0；Pages49294506923/build151670228000/deploy151671774659 成功。三環境 initial99415/98972/99530、lazy104220/102274/107953、total203635/201246/207483 B；main/Pages Aurora max200/183/183及250/200/200ms。main合成9954923B/190000字元兩樣本分別 wall438/44ms、CPU527388/33713µs、RSS delta13570048/4050944B；非遠端Workers或真人驗收。v0.10.39公開Demo已發布，正式PPTX仍預設off。
- #119 A2 共用原准入的 CRC/ZIP解壓及有界SAX，完整OPC/媒體/工作簿/印表機政策成功後才回傳；保留原安全上限。新增單次解壓/後段CRC破壞/近20萬字元CPU及記憶體報告測試。A3 離線候選 schema、SHA-256、原文字與NFKC小寫搜尋副本、owner/附件/素材/ready綁定、逐頁字面查詢分頁；本地SQLite測試，不是D1 migration/API/ZIP接線。正式 D1 相容性、全庫效能、最大合法實檔、失敗/重試、備份還原及 A4/A5 待驗。原檔capability off，不部署、不放寬門檻。

## 0.10.38（#119 筆記庫與 PPTX 文字擷取基礎；已發布）
- 2026-12-14｜#120 821a885 雙CI全綠，人工合併 main ef0d61e；Verify49287821348/job151647073910 17/17、193/193；Pages49287821431/build151647074248/deploy151648598835 成功。main/Pages 五核心各一次點擊，320/390/600px六控制項最小49.656/61.328/96.328×50px；Aurora max183/183/183與267/267/267ms；三環境 initial99415/98972/99533、lazy104220/102274/107966、total203635/201246/207499 B，原門檻不變。公開Demo v0.10.38 已發布，非真人/實機或遠端驗收。
- #119 使用者批准 PPTX 原檔與無 AI 內容分析進入 v1.0 核心需求，筆記庫提升為第五核心入口。首批 N1：沿用 /notes 路由、資料、草稿及延遲載入；桌機側欄和手機五核心＋更多，保留素材搜尋、舊管理連結及返回/頂部快捷，新增320/390/600px至少44×44觸控及十次直接路由驗收。A2 離線候選：沿用原PPTX admission/ZIP/OPC/SAX限制，依sldIdLst及關聯擷取 DrawingML 文字、備忘稿 body、空頁；200頁/20萬字元/1萬段落上限，無外部AI/OCR/渲染，不改原檔，失敗不回傳部分結果。測試實際順序/中文字與XML實體/換行/頁碼排除/原位元、錯誤關聯/DTD/active part/資源限制；未接API、D1/R2、搜尋或首頁，離線雙遍驗證接線前須量測資源並避免重複解壓。A1 原檔功能仍預設off，需授權Staging實測；A3持久化與全文搜尋、A4規則/TF-IDF/分類/相似及統計去重、A5真人驗收後續。#118六文件發布紀錄已承接，原門檻不放寬，v0.10.38 已通過雙CI、人工Merge及公開Demo發布；未部署Cloudflare。

## 0.10.37（#112／#104／#100 交付收斂；已合併並發布）
- 2026-12-14｜#117 72fc3a4 雙 CI 全綠（Verify49220916169/job151422107957、PPTX49220916189/job151422108261，17/17及30/30，190/190、36/36）；人工合併 main 95b8612，Verify49226029290/job151438546511 17步全綠，Pages49226029303/build151438546874/deploy151439538493 成功。main/Pages P2 前後 ID 分別 d89e886b-1de6-41ae-9ac0-d7e50fdf8dc3、668a3472-1e81-4e2f-af29-bdc0a983146a 一致；八類取消/收藏/編輯同ID/刪除0筆（main f1368a03-afbe-4f7b-85d6-fc4754803203、Pages a761a124-bc55-41c2-a36a-ce8e104bca18）。兩組 IA4_LIBRARY_GEOMETRY 320/390/768/1440px 管理區312/312/314/337px（原435/383/340/337），縮減123/71/26/0px、最小控制項44/44/44/38px、管理區在結果前、內層捲動0；教學素材兩欄、備課筆記三入口同行。IA4_LIBRARY_FAILURE_RECOVERY 一次HTTP503、八入口、原簡報閱讀、取消重整及恢復原ID 00000000-0000-4000-8000-000000000201；冷載入及四核心各1次點擊通過。main/Pages Aurora max283/267/267及217/250/250ms，190/190、audit0；三環境 initial99385/98961/99517、lazy104255/102272/107927、total203640/201233/207444 B，initial CSS raw56607（餘393B）、lazy CSS gzip3885（餘115B），Staging lazy餘2073B，原門檻不變，Staging metrics/PPTX probe 零寫入、dry-run通過。v0.10.37 已發布公開Demo，G0完成；非真人、實機或遠端驗收。
- 已轉入真人 IA-4b／P5 試用，不再無證據擴張產品或重構容量。
- 交付收斂候選：依發布版320/390px管理區435/383px實測，僅手機/平板管理區調整兩欄、間距與換行，保留八入口、用途、44px觸控及原順序，不新增收合操作。四尺寸原驗收不變，320/390須短於原基線。增加 IA4_LIBRARY_FAILURE_RECOVERY：全新文件注入搜尋JS HTTP503，檢查錯誤提示、八原入口、實際原簡報閱讀、取消重整及解除故障後確認重整恢復搜尋原ID；原冷載入/資料安全驗收保留。更新教師獨立任務卡、觀察紀錄、操作指南、交付基線；真人IA-4b/P5/G1–G7仍未測或未授權。無新增產品功能、Worker/API/schema/ZIP/依賴；原容量及雙CI門檻不變。v0.10.37 已通過同SHA雙CI及人工Merge/main/Pages；最終排列為教學素材兩欄、備課筆記三入口同行。

## 0.10.36（#112 IA-4a；已合併並發布）
- 2026-12-14｜#116 b77b213 雙 CI 全綠（Verify49215966512、PPTX49215966485），190/190、36/36；人工合併 main 878ac00，Verify49218091891/job151413113002 17步全綠、Pages49218092002/build151413113258/deploy151414092734 成功。main/Pages P2 ID 分別5d96425e-8afa-43ae-8b3d-2bd3a88f8ff6、123fbabd-93d1-422e-a156-9651a2a4a5b9前後一致；冷載入原管理入口、四核心各1次點擊、搜尋已套用/待送出、IA-3/P1–P4通過。四尺寸320/390/768/1440管理區435/383/340/337px、最小控制項44/44/44/38px、檢查範圍內層捲動0。Aurora max183/183/200及283/250/233ms；三環境lazy104233/102268/107938、total203618/201226/207454 B，Staging JS餘2062B、CSS餘115B，無寫入/dry-run通過。IA-4a v0.10.36 已發布公開Demo，非真人驗收。
- IA-4a：原始碼盤點發現素材庫修改尚未送出的搜尋條件時，舊結果沒有顯示實際套用範圍；各類管理連結位於全部結果之後，長清單必須向下找。候選改為明示已套用關鍵字與用途、尚未送出提示；管理區位於搜尋與結果之間，保留八個舊連結、不增加第二套管理操作。手機快速導覽補齊完整無障礙名稱，原四入口與視覺不變。新增 IA4_CORE_TASK_ROUTES（390/1440px、實際 DOM 點擊計數與路由到達耗時）、IA4_LIBRARY_CONTEXT（未套用/已套用狀態、原ID、管理區順序、320/390/768/1440px觸控高度及內層捲動）。維持 P1–P4、IA-3、原分析導流及原安全/容量/載入隔離；不改 Worker/API/schema/ZIP/依賴。合成操作不代表首次使用者理解、真實裝置或教師耗時；IA-4 真人無提示試走、P5、G1–G7 均未測/未授權。候選 v0.10.36 待同SHA雙CI、人工Merge。

## 0.10.35（#112 IA-3b；已合併並發布）
- 2026-12-14｜#115 83442a9 雙 CI 全綠（Verify49207791997、PPTX49207792012），190/190、36/36；人工合併 main f313afe，Verify49208884657/job151383641229 17步全綠、Pages49208884692/build151383641222/deploy151384562745 成功。main/Pages P2 ID 分別8989c578-a57c-4592-98a3-3fbc6c5a6255、a06e6920-9657-499e-8819-a886421e2987前後一致；IA_LIBRARY_ACTIONS_DEMO 八類取消、收藏編輯同ID、刪除後0筆（main 70361b62-5e19-4365-9007-bd93485a398c、Pages 08130090-89f4-45d1-8dd4-e61c2be0f09b）；PPTX client 動態埠及附件/ZIP v4、Staging無寫入/dry-run通過。Aurora max283/283/267及200/200/200ms；三環境lazy104116/102140/107798、total203448/201059/207262 B，Staging JS餘2202B、CSS餘115B。IA-3 v0.10.35 已發布公開Demo，非真人/實機或遠端驗收。
- IA-3b：單一新增素材類型選單，八種類型直達原編輯器，僅從素材庫明確 standalone 意圖可新增無課程關聯草稿；課程捷徑仍要求 lessonId 或原紀錄 ID，calendar 不由素材庫新增。保留草稿/忙碌阻擋、待處理捷徑及明確再操作，不自動重播；原筆記、教材、簡報、規劃的 API、owner、revision、附件、確認及保存契約不改。收藏範圍只查 material/film 原 favorite=1 全集合（各自 q/page/hasMore，簡報不重複），不增加其他來源的收藏欄位；清單顯示原收藏狀態。搜尋原 ID 直接進入既有閱讀器的收藏、編輯、匯出及刪除，返回素材庫保留查詢/頁碼，重新讀取更新後的原紀錄。八個舊管理連結集中同一用途區塊，保留完整管理及舊路由、原分析精確導流、課程三階段；無新資料表/Worker/API/依賴、無另存副本的隱含操作。新增八種類型取消無紀錄、原簡報新增收藏編輯刪除及同ID、伺服器收藏第二頁及零寫入驗收；保留 IA-3a 與原全部回歸。候選 v0.10.35，待同 SHA 雙CI、原容量與人工 Merge；IA-4/P5/G1–G7仍待人工與授權。

## 0.10.34（#112 IA-3a；已合併並發布）
- 2026-12-14｜#114 5b5a348 雙 CI 全綠（Verify49197123774、PPTX49197123748），190/190、36/36；人工合併 main 0a5e4ea，Verify49203437032/job151366064393 17步全綠、Pages49203437015/build151366064582/deploy151367022817 成功。main/Pages P2 ID 分別 6b54ded3-9554-4416-b544-7b8b20cc0cf6、394079d4-2351-4f27-93ab-c0d401b1c594 前後一致；Aurora max200/217/200與250/333/284ms，均低於350ms。三環境 lazy103731/101745/107450、total203078/200666/206922 B，Staging JS餘2550B、CSS餘115B，Staging metrics/PPTX probe無寫入、dry-run通過。document-libraries/document-api 合併壓縮，原首頁/分析/筆記/搜尋/編輯器隔離通過；三庫首次冷載入靜態JS增至27517B（Production），#95保留實機耗時待驗。IA-3a v0.10.34 已發布公開 Demo，非真實教師或遠端驗收。
- IA-3a：素材庫單一搜尋表單（可留空瀏覽）及三用途篩選。七個原來源各自以 q、page、hasMore 查詢完整集合：material（含精確簡報標籤、只查一次）、film、worksheet、idea、template、note（home/focus 歷史）、reflection；不將第一頁當全庫，不聲稱跨來源全域排序或總筆數。只回傳現有摘要；各類錯誤獨立顯示與重試，離頁取消讀取及移除清單 DOM，返回保留查詢/各來源頁碼，失去授權卸載。結果依原 ID 開啟真實閱讀器，沿用原 kind/簡報標籤檢查、owner/revision/附件/API/草稿；範本及筆記納入既有捷徑，筆記草稿或忙碌時待使用者明確操作，不自動重播。不複製、改綁或新增資料，保留舊入口及分析導流。搜尋模組延遲載入，不改 Worker/schema/ZIP/依賴；新增模擬第二頁原 ID、七來源帳號及無寫入、Demo簡報/範本/筆記、用途與返回/四尺寸測試。待新 SHA 雙 CI、容量及人工 Merge。IA-3 後續視首次試走改善收藏/管理操作整合，IA-4/P5、G1–G7 人工/授權未測。

## 0.10.33（#112 IA-2；已合併並發布）
- 2026-12-14｜#113 a250a68 雙 CI 通過（Verify49190192238、PPTX49190192302），189/189、36/36；人工合併 main 2198ffd，Verify49193407064/job151333659442、Pages49193407107/build151333660057/deploy151334534826 均成功。main/Pages P2 前後 ID 分別 2cc7dbd8-9c92-4bdf-8e08-4917fe5179a9、10b0a571-cd56-41bb-a298-dbb7b062fb40 一致；Aurora max200/200/200及183/217/200ms，原門檻通過。Production/Demo/Staging lazy106002/104999/109909、total205327/203920/209401 B，Staging JS餘91B、CSS餘115B。Staging metrics/PPTX probe無寫入及dry-run通過。v0.10.33 已發布公開 Demo，IA-2 結案；非真實教師或遠端雲端驗收。
- IA-1：App 保留原 page.path、categoryScope/tagScope、courseScope、linkedCreate、courseRoute、keepCourse、visited/active；分析首頁九類 Link 及分類、主題、排課導流完全不改，精確舊路由仍是真實集合。useNavSelection 改用核心歸屬，不影響實際路由及草稿清理。ResourceLibrary 的簡報仍為 material 精確標籤，Planner 及筆記保持原讀寫/分頁；未改 Worker/API/schema/ZIP。IA-2 候選：桌機/手機四主入口，設定在底部，既有頂部筆記快速捷徑保留為輔助工具（非核心入口）；/library 為用途入口（教學素材、備課筆記、歷史教學紀錄），八個原資料類型可達，原子頁可返回素材庫，課程捷徑優先返回原課程；子頁選中素材庫。我的課程以快速建立為主，空狀態直接進入只填標題；原全文編輯保留。課程工作空間提供備課／上課／課後三階段：備課查原素材及準備事項，上課僅本教案資產與安全來源，課後只查排課及反思（可跨課查閱、不改綁）；階段切換重設搜尋、範圍與分頁，原課程返回保留階段；既有長文閱讀預設收合，空正文預設展開，避免壓縮正文。原排課仍獨立按日期及狀態管理。IA-3 才整合跨庫清單、搜尋、必要篩選及一致操作；本批用途入口不假稱全庫搜尋，不新增資料。真實教師與 G1–G7 未測/未授權。
- 新增四入口、八舊路由可達性、四視窗與課程三階段回歸；原效能/容量、安全與 P1–P4 驗收不放寬，待同 SHA 雙 CI。

## 交付文件整理（P5 準備；已合併並發布）
- #111 962bd23 同 SHA Verify49112671350/job151075831813、PPTX49112671347/job151075831724 全綠，188/188、23/5/4/4，P2 ID d8f07b21-4741-47f5-bb05-8877c4bdd0a4 前後一致；人工合併 main 0ee26d9，Verify49115416659/job151084477003 成功（P2 ID 2bc2629a-d76e-4d72-bf5d-c5c5758d7e4d、Aurora max300/300/300ms、p95 67/67/50ms）。Pages49115416546 首輪 build151084477367 因 max350/283/250ms 未達嚴格<350ms，deploy skipped；僅原 SHA 失敗工作重跑一次，第二輪 build151089956025/deploy151090664825 成功，max217/167/167ms、p95皆33ms，三情境字型零請求與 loader、P2 ID afcee3e8-a911-4987-8693-2cd76b003df8 前後一致、完整 Demo 回歸通過。三環境 lazy106052/104762/109980、total205108/203430/209177 B 為舊產品基線，原門檻不變；#95 間歇性根因未證實。v0.10.32 已發布，文件已合併。
- #112 使用者核准四入口與任務導向改版；完整路由對應、保留契約及 IA-1～IA-4 追加至永久交接檔，改版尚未實作。#111 首輪 Verify49110163382 在 P2 取消備課清單後筆數0≠1；字型、Aurora max250ms/p95 50ms、188/188、Production/Demo 容量通過，Staging 未執行。0371c88 修正同次可見非載入快照，比對唯一原 ID，待最新 SHA 雙 CI，不放寬門檻。
- 整理 P1–P4 發布證據、P5 教師「高三國文・赤壁賦」連續試走與原流程比較表、G0 最新基線及 G1–G7 人工/授權界線。只改文件，沿用已發布產品 v0.10.32；不新增功能或部署。文件 PR 待 CI 與人工 Merge，人工結果仍未測。

## 0.10.32（#104 P4；已合併並發布公開 Demo）
- 2026-12-13｜#109 P4 bc72984 同 SHA Verify49099699128、PPTX49099699080 全綠；合併 main ebfa870 Verify49100877574 通過，但 Pages49100877580 首輪 Aurora p95 167/max400ms 超標，第二輪提前字型請求1≠0，均未部署。#110 7263c18 僅修正 browser-smoke.mjs 舊頁字型穩定與 CDP loader/零請求診斷，Verify49103584428/job151047009416、PPTX49103584394/job151047009421 雙綠。人工合併 main e43e466，Verify49104125346/job151048718980、Pages49104125297/build151048719253/deploy151049469204 成功；188/188、audit0、三情境 server/CDP 零字型請求且 loader 不同，FONT_PRIORITY/STARTUP/DEADLINE 通過。main Aurora max183/183/183ms、p95皆33ms，Pages max183/200/183ms、p95 33/34/33ms，median皆17ms、nonIncreasing0；兩邊 editor max183ms、longTasks0，trace 對齊且無資料遺失。P1–P4、草稿/原關聯/閱讀/投影/附件/DEMO/STAGING smoke 及 dry-run 通過。Production/Demo/Staging lazy106052/104762/109980、total205108/203430/209177 B，Staging JS餘20B、CSS餘115B。原 gate 不變，#95 保持 open；兩類歷史失敗根因未證實，不宣稱永久修復。P1–P4 已發布公開 Demo，非真實教師或雲端驗收。
- 2b9ec63：PPTX49097402514/job151027472092 成功；Verify49097402565/job151027471812 的188/188、audit0、Production/Demo lazy106081/104751、total205143/203422 B，Aurora max267/250/250ms、p95皆50ms、P1/P2與原閱讀回歸通過。P4 在 browser-smoke.mjs:1017 取消反思後分兩次 CDP 讀取列表（先看到原 ID，隨後 count=0）失敗，符合返回後重新載入骨架的競態可能，未取得中間 trace，不能宣稱唯一根因；Staging 未執行。修正測試先確認浮窗關閉，以同次 DOM 快照確認可見、非載入且含原 ID，再嚴格比對唯一 ID；追加跨課既有反思 ID305 原文開啟、返回及不改綁確認。容量僅在 LessonLibrary 共用搜尋重置與快速建立空正文初始化，簡化精確簡報判定（依資產 kind 及原精確標籤），不改資料/安全/容量門檻。待新 SHA 雙 CI。
- 324a9a4：PPTX49096518453/job151024679049 成功；Verify49096518468/job151024679492 的188/188、audit0、PPT_COURSE_REFLECTION、P1–P3、草稿、四尺寸與 Aurora max183/183/183ms、p95皆33ms 通過。Production/Demo/Staging lazy106040/104748/110003、total205093/203417/209214 B，Staging 超原110000 B 3 B，後續 Staging smoke 未執行。必要容量修正限定 LessonAssets：合併相同素材標籤、備課/上課選項一次產生，保留選項順序、顯示名稱、關聯與原功能，不改 Worker、CSS、安全或容量門檻，待同 SHA 雙 CI。
- 2026-12-13｜#104 P4：課程工作空間備課模式增加教學反思類型，沿用 Planner reflection 的原 ID、lesson_id、revision、欄位及下次調整正文模板；可建立、查閱、搜尋跨課歷史反思或教材，原紀錄不複製/改綁。授課安排列顯示原 calendar.status（待處理／已完成），開啟原排課編輯狀態並儲存，返回原課程更新摘要；不新增教案全域完成狀態或反思到單一排課的關聯，避免將一次排課完成誤認為全部課程完成。上課模式不顯示反思，返回備課後可使用。重用 ReaderFrame、EditorFrame、既有草稿/版本/權限；無新 schema、API、依賴或遠端部署。候選 v0.10.32，待雙 CI、原容量及人工 Merge。

## 0.10.31（#104 P3a；已合併並發布公開 Demo）
- 2026-12-13｜#108 3ff87a7 Verify49089467676/job151002449416、PPTX49089467689/job151002449419 雙綠，187/23/5/4/4、audit0；PPT_CLASSROOM_MODE、PROJECTION_READER、DEMO_ATTACHMENT、READER_DENSITY、EditorFrame 回歸通過。人工合併 main 45d209f，Verify49094673313/job151018828258、Pages49094673314/build151018828559/deploy151019504278 成功；main max267/267/283、p95 83/67/67，Pages max283/283/283、p95 67/83/67ms。三環境 lazy105958/104666/109896、total205008/203338/209102 B，Staging JS餘104 B、CSS餘115 B，原 gate 不變。P3 已發布 Demo，#95 保持 open，真實教師/雲端/外部平台未測。
- 09f9788：PPTX49089013015/job151001028813 成功；Verify49089013013/job151001028999 的187/187、audit0、PPT_CLASSROOM_MODE、P1/P2、PROJECTION_READER、DEMO_ATTACHMENT、READER_DENSITY（六尺寸）、草稿及 Aurora max250/233/233ms、p95皆50ms 通過。Production/Demo/Staging lazy106119/104798/110075、total205178/203466/209276 B；較794ff9a lazy減80/83/66 B，Staging仍超原110000 B 75 B，後續 Staging smoke 未執行。保留已驗 ReaderFrame/ReaderStatus，第三次必要整合三庫編輯外框及既有版本操作，維持原欄位、浮窗、附件、日期、確認、狀態、DOM與操作順序；不改安全、容量或原測試。待最新 SHA 雙 CI。
- 794ff9a：PPTX49088501057/job150999415659 成功；Verify49088501049/job150999415356 的187/187、audit0、PPT_CLASSROOM_MODE（含無網址教材/影片）、P1/P2、草稿及 Aurora max317/283/317ms、p95皆50ms 通過。Production/Demo/Staging lazy106199/104881/110141、total205247/203552/209354 B，Staging gzip 較02bc104增加29 B，超原 gate141 B；Staging smoke 未執行，不能宣稱前次共用化有效。第二次必要整合三庫重複閱讀框架、工具列、錯誤狀態與背後閱讀器，保留原 DOM、操作順序、附件、投影、草稿與各庫專屬功能；原門檻不變，待新 SHA 驗收。
- 02bc104：PPTX49086237499/job150992205627 成功；Verify49086237478/job150992205517 的187/187、audit0、PPT_CLASSROOM_MODE、P1/P2、草稿、四尺寸及 Aurora max217/200/200ms、p95皆33ms通過。Production/Demo/Staging lazy106196/104907/110112、total205248/203575/209316 B；Staging 超原110000 B gate112 B，後續 Staging smoke 未執行。共用既有 lazy 閱讀器的安全來源連結及三庫分類範圍重置，保留原摘要限制、草稿與所有驗收門檻；追加無網址教材、影片原紀錄回退測試。待修正 SHA 雙 CI，不移動至入口規避容量。
- 2026-12-13｜#104 P3a：既有課程工作空間新增上課模式，進入即以本教案精確簡報標籤查詢，按種類切換簡報、教材、學習單、影片、授課安排；保留正文及原投影大字，收起備課搜尋/新增/全部素材/提示詞。選用 sources=1 僅可與同帳號 lessonId 一起取得既有資產 HTTPS 來源摘要；一般 API 不回傳 URL，無新 schema/寫入，外部來源由使用者主動開新分頁且不傳 referrer。無來源或需查附件、版本及全文時開啟原紀錄，沿用返回原課程與草稿保護；不是站內 PPTX 播放。單類型按需分頁，不預載所有教材；退出上課模式回備課預設素材。候選 v0.10.31，待雙 CI、原容量及人工 Merge。

## 0.10.30（#104 P2b；已合併並發布公開 Demo）
- 2026-12-13｜#107 3f027a1 同 SHA Verify49070681672/job150943282226、PPTX49070681711/job150943282075 全綠，187/23/5/4/4、audit0，PPT_PREPARATION_RETURN/REUSE 通過；f5e5af0 逾時本輪未再現，唯一根因未證實。人工合併 main e240d40，Verify49085445005/job150989707639、Pages49085445036/build150989707593/deploy150990333250 成功；main max183/183/183、p95皆33；Pages max284/267/283、p95皆67ms。三環境 lazy105952/104626/109869、total205011/203291/209072 B，Staging JS餘131 B、CSS餘115 B。P2 已發布 Demo，永久多課程共用待教師需求，#95 仍 open，真實教師/雲端未測。
- f5e5af0：PPTX49070248088/job150941911591 成功；Verify49070248093/job150941911499 的187/187、Production/Demo lazy105914/104619 B、Aurora max250/233/250ms、P1與既有草稿保護通過；P2b 首次 returnCourse 在 browser-smoke.mjs:936 等待可見原課程逾時，Staging 未執行。程式盤點發現 Router 延後切頁可能先更新返回目的地、使隱藏教案被提前清理；尚無中間狀態 trace 證明此為唯一根因。修正返回過渡期保留教案、捷徑顯示仍精確目標頁，測試以可見教案標題核對、追加從素材頁一般切回教案庫不保留閱讀器。原 gate 未改，待新 SHA 雙 CI。
- 2026-12-13｜#104 P2b：從課程工作空間開啟既有素材或關聯草稿後，在目標頁提供「返回原課程」。只在本次記憶體導覽有效，保留原教案閱讀及素材類型、範圍、搜尋、頁碼，隱藏期間停止素材查詢，返回重新查詢摘要；一般側欄／其他頁面不保留此捷徑，登入狀態不允許時清除。返回保留已讀教案快照（非強制重新讀取正文），原頁重新讀取操作仍可用。沿用既有草稿、權限與關聯契約，不新增儲存、路由參數或資料表。合併教案/Planner 重複錯誤訊息及素材類型映射，避免因新增功能超容量；不移動 lazy 功能至入口。候選 v0.10.30，待同 SHA 雙 CI、容量及人工 Merge。

## 0.10.29（#104 P2a；已合併並發布公開 Demo）
- 2026-12-13｜#106 bdf823a 同 SHA Verify49066546875/job150930103405、PPTX49066546889/job150930103523 全綠，187/23/5/4/4、audit0，PPT_PREPARATION_REUSE 與原回歸通過。人工合併 main 53c6a2e，Verify49068954207/job150937787150、Pages49068954186/build150937787232/deploy150938387804 成功；main max167/167/167、Pages max200/200/183ms、p95皆33ms。Production/Demo/Staging lazy106051/104780/109948、total204996/203304/209047 B；Staging JS 餘52 B、CSS餘115 B；原 gate 不變。P2a 已發布 Demo；#95 風險仍開放，真實教師及雲端未測。
- 6adeb1e：PPTX49064514144/job150923563395 成功；Verify49064514164/job150923563674 的 187/187、audit0、PPT_PREPARATION_REUSE、PPT_COURSE_WORKSPACE 與原 Aurora max333/283/250ms、p95皆50ms 通過；Production/Demo/Staging lazy106218/104916/110170、total205157/203445/209268 B，Staging 超原110000 B gate 170 B，後續 Staging smoke 未執行。修正採用既有 CollectionRow 與 collectionFeedback、整合搜尋表單、精簡重複清單分支/待處理捷徑；保留所有功能、驗收及安全 gate，不搬移至入口規避容量。待修正 SHA 雙 CI。
- 2026-12-13｜#104 P2a：課程工作空間新增影片、靈感／提示詞類型及已關聯／全部素材查閱切換、關鍵字搜尋；按需分頁、開啟原紀錄，既有關聯不變，不複製或自動改綁其他課程的教材。從工作空間新增關聯靈感與影片草稿；靈感文件使用可選 Markdown 備課清單，沿用原提示詞複製與 MD 匯出。沒有多對多資料表、AI API、PPTX 編輯、部署或新依賴。此批不提供永久多課程同一資產關聯；若教師實測需要，再設計安全與 ZIP 契約。候選 v0.10.29，待同 SHA 雙 CI、原容量及人工 Merge。

## 0.10.28（#104 P1；已合併並發布公開 Demo）
- 2026-12-13｜#105 51478a9 雙綠 Verify49060277448/job150909969008、PPTX49060277400/job150909968755，187/23/5/4/4、audit0；PPT_COURSE_WORKSPACE 等通過。人工 Merge main 1301fb1，Verify49063915645/job150921677282、Pages49063915721/build150921677516/deploy150922220887 成功。main max283/267/283ms、p95 50/50/50；Pages max283/250/250ms、p95 50/50/100，原 gate 不變。三環境 lazy105915/104644/109812、total204780/203098/208833 B，Staging JS 餘188 B、CSS 餘115 B。P1 已發布 Demo，真實教師/雲端仍未測，#95 風險保持 open。
- 2026-12-13｜#104 P1：教師以自製 PPT 為主，新增快速建立課程（只必填標題，分類/標籤可選，正文空白），與原教案共用 ID、revision、備份及搜尋。教案閱讀器的課程工作空間按需切換關聯簡報/教材、學習單、排課；原紀錄可直接開啟，亦可建立已關聯草稿。Planner 新增 owner-scoped lessonId 精確分頁查詢，沒有新資料表、遷移、PPTX 功能或部署。維持原始容量/動效、安全及草稿閘門。候選 v0.10.28，待同 SHA 雙 CI、人工 Merge。真實教師與 Staging 驗收仍未完成。

## 交付驗收文件（#103 已合併並發布）
- main b30870d Verify48709361398/job149728465009、Pages48709361310/build149728464900/deploy149729372495 成功，適用 CI 與原容量 gate 通過；G0 完成，G1/G2 待人工與授權。
- 新增教師實作工作單、明確前置核對及驗收紀錄；不改產品、版本或部署。

## Aurora 診斷（#102 已合併並發布公開 Demo）
- 2026-12-11｜#102 6689120 同 SHA Verify48700406638/job149698267196、PPTX48700406609/job149698266686 全綠，184/23/5/8、audit0；CSSOM 關鍵影格、720ms 雙遮罩、fallback 通過。max267/283/283ms，p95 83/67/67ms；trace marker存在、dataLoss=false、62 frames、RasterTask2868/Paint178。人工合併 main fc5ac1d；Verify48704542207/job149712262307 成功，Pages48704542164/build149712262900/deploy149713077819 成功，main max183/200/200ms、Pages max167/167/200ms，p95皆33ms。Production/Demo/Staging lazy105259/103947/109133、total204134/202402/208154 B；原 gate 不變。產品 CSS 恢復原版，#95 未證實根因、保留間歇性風險；不再非必要最佳化。
- 8519a31：PPTX48696523551/job149685002033 成功；Verify48696523462/job149685001821 在 browser-smoke.mjs:442 新增關鍵影格斷言失敗，getKeyframes() 未回傳 maskPosition shorthand（序列化為 [null,null]）。Production/Demo 容量通過，Staging/原動效三輪/fallback 尚未執行。main、48d2a33、8519a31 的 src/style.css blob 均為 3883344e708e38c9bc11644627f5af7cfcc96a02，產品CSS逐位元一致。改以 CSSOM 讀取原 @keyframes 的 mask-position，並保留兩組實際動畫720ms、實際 effect 關鍵影格 offset 0/1、原三輪與 fallback 斷言；不放寬原門檻。#95 間歇性效能風險仍開放，不宣稱永久修復。
- 716d3db 雙綠：Verify48695642708/job149681943854、PPTX48695642693/job149681943655，184/23/5/8、audit0；三環境 lazy105180/103960/109211、total204046/202416/208233 B，原 gate 通過。Trace marker存在、dataLoss=false，62 frames、RasterTask2994/Paint187，較48d2a33 3473/217少約13.8%，但原三輪max283/283/283、p95 83/83/67ms，基準max183/233/200、p95皆33ms；追蹤最大gap283ms raster重疊561ms（基準200ms/398ms）。不同runner，不證實因果或改善；每取樣影格raster約48.3對49.6。撤回100%遮罩實驗，產品CSS逐字恢復基準（未宣稱候選像素等價）；保留診斷、原720ms雙遮罩及門檻，追加原動畫時長/關鍵影格及遮罩能力缺失的fallback測試。間歇性效能風險仍開放，後續需同runner對照與真機驗收；不以無證據重構阻塞交付，不宣稱根因修復。
- 48d2a33 雙綠：Verify48694176673/job149676944504、PPTX48694176707/job149676945309，184/23/5/8；原三輪 max183/233/200ms；Production/Demo/Staging lazy105259/103947/109133、total204134/202402/208154 B。Trace aligned=true（單一 marker，非獨立時鐘驗證）、dataLoss=false、70 frames、RasterTask3473/Paint217/Layout13；200/183ms gap 分別有70/73 raster tasks、累計398/364ms，Paint各1ms。跨執行緒重疊非 wall time；非原失敗輪，根因未證實。候選將300%遮罩換成100%遮罩並以註冊百分比移動等價漸層停止點；保留原色帶、方向、720ms easing、雙遮罩及舊實作 fallback。待新 SHA CI、容量、trace 與視覺驗證，不宣稱已改善。
- 5d33cd6：PPTX 48688771919 成功；Verify 48688771916/job149658417953 失敗，原三輪 max417/300/400ms，ready 25–140ms、update 2–3ms；Production/Demo 容量通過，Staging 尚未執行。原斷言先於獨立 trace，故失敗時無 AURORA_RENDER_TRACE。修正順序，保留原樣本及原斷言；追蹤錯誤也須輸出狀態且不可掩蓋原 gate 失敗。獨立追蹤仍非同一失敗影格，產品渲染根因未證實。
- 5a9da5a：Verify 48686872067/job149651830663、PPTX 48686872130/job149651830510 均成功，原容量 gate 通過；Aurora max283/283/283ms，六次 callback 等待5–18ms、update 2ms、ready 46–83ms、動畫732–749ms。不能據此確定 GPU/paint 根因。
- 新增獨立 CDP trace 輪，使用 console.timeStamp 對齊 rAF，彙總 Paint/RasterTask/CompositeLayers 等事件與最長八個影格間隔；不替代原 gate，未取得新 trace 前不宣稱修復。
- 合成 Chromium 測試新增六次 native transition lifecycle 診斷，區分快照等待與動畫時間；不改產品 bundle、視覺或原門檻。根因及效能改善待證據，不宣稱修復。

## 0.10.27（2026-12-11，main 923663d 已發布公開 Demo；v1.0 交付準備）
### 新增
- [#100](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/100) 現行 v1.0 交付清單、教師繁中操作指南、備份與復原指南；區分實作、自動測試、真實裝置與遠端驗收，包含放行閘門及合成案例。
### 修改
- 修訂 Staging 前置條件與 workflow 選項（check/deploy、bootstrap/staging、PPTX off 確認），同步 README、歷史驗收文件、正式架設指南與 AGENTS。
- 補登入、路由、備份、附件、安全驗證、部署及 Staging 腳本與 workflow 繁中註解；不刻意更動執行邏輯、資料契約、安全或容量門檻。
### 驗收
- 2026-12-11：#101 cf273c6 雙 CI 通過並合併；main 923663d Verify 48673644982 成功；Pages 48673644993 首輪 max367/267/283ms（lightSweep 367ms）失敗，第二輪 build149643650995/deploy149644686562 成功，max217/233/200ms，原嚴格 <350ms 不變。#99 Pages 第三輪已成功。間歇性根因未證實。未建立/修改雲端資源、未執行遠端 check/deploy，未正式發布 v1.0。

## 0.10.26（2026-12-10，main ef2ce35 已發布公開 Demo）
### 修改
- 依實際大型 chunk 分布精簡四庫共用清單列；保留紀錄 ID、焦點、選取、收藏、摘要、操作鎖及原 DOM。
- Markdown 固定圖資使用建置時環境條件，私人建置不包含 Demo 圖資解析器；保留 GFM、安全連結及外部圖片阻擋。
- 依首次模組圖，裁除 Production/Demo 不可使用的 Staging 專用診斷入口及其殘留模組；新增建置守衛，Staging 功能不變。
- 新增 Rollup 實際模組長度、套件分布與靜態/動態依賴圖量測，僅 CI 日誌、不發布診斷中繼資料；補繁中註解。
### 修正
- 主題/側欄動效三輪與各階段數據於原效能斷言之前輸出，門檻及測試輪數不變。
### 驗收
- [#95](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/95)：[PR #99](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/99) `118b04c` 同 SHA 雙綠（184/184、23/23、5/5、8/8），Verify 48552739050 首輪 Chromium DevToolsActivePort 啟動逾時，重跑 job149176969826 成功，PPTX 48552738741 成功。[main Verify](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48555037374) job149181882518 成功。Production/Demo/Staging lazy gzip 105259/103947/109197 B，總 JS 204134/202402/208225 B，Staging 餘803 B；Demo 較 0.10.24 再減978 B。非 Staging 無診斷模組。[Pages](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48555037415) 首輪 job149181882586 動效 max 333/383/383 ms、重跑 job149211508720 max 283/283/350 ms，未達嚴格 <350 ms，deploy 未執行；main 同 SHA max200/250/250 ms 通過。根因未證實，門檻未放寬，其後第三輪 build149219732015/deploy149221351977 成功發布，根因仍未證實。

## 0.10.25（2026-12-10，main f64d1a0 已發布公開 Demo）
### 修改
- API 儲存、Worker 文件驗證及 ZIP 備份共用固定欄位白名單；備份仍逐筆核對版本、容量與原檔。
- 教案、教材及規劃編輯器共用標題與正文欄位，保留原有 Markdown、標籤、草稿及延遲載入。
- 新增欄位投影契約測試、編輯器載入邊界檢查，補充或翻譯 20 個程式與測試檔案的繁中註解（[#91](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/91)）。
### 驗收
- [#95](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/95)：[PR #98](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/98) `418fb93` 雙綠（182/182、23/23、5/5、8/8）；[Pages](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48547931775) 成功，main [Verify](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48547931822) 首輪主題/側欄效能斷言失敗，未輸出失敗樣本；同 SHA 重跑 job149160505545 完整成功（三輪 median17/p95 50/max250ms），根因未證實，未放寬門檻。Production/Demo/Staging lazy gzip106171/104970/109336 B，總JS205125/203526/208344 B，Staging餘664B，Demo總量較0.10.24增加146B。

## 0.10.24（2026-12-10，main 5ec342f 已發布公開 Demo）
### 修改
- 共用教案、教材、規劃與筆記的離頁閱讀清理、清單載入與錯誤回饋；共用閱讀及編輯器延遲載入畫面。
- 共用 Staging 診斷取消、匯出及狀態呈現；保留所有量測、安全檢查與既有功能。
- 補充 18 個模組的繁中註解（[#91](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/91)）。
### 驗收
- 容量優化 [#95](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/95)：[PR #97](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/97) `786c73c` 雙綠（181/181、23/23、5/5、8/8），[main Verify](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48542669812) 與 [Pages](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48542669770) 成功。Production/Demo/Staging lazy gzip 106169/104829/109348 B，總 JS 205127/203380/208355 B，Staging 餘 652 B；原門檻不變。

## 0.10.23（2026-12-10，main c25bd234 已發布公開 Demo）
### 新增
- 教案閱讀頁可展開關聯簡報與教材，按教案 ID 精確分頁查詢；點選開啟原有資產，保留既有草稿與授權（[#92](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/92)）。
- Worker 驗證教案及教材所有權，新增跨帳號、分頁與瀏覽器測試。
- 持續補充教案閱讀、關聯捷徑、教材 API、Worker 及測試繁中註解（[#91](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/91)）。
### 驗收
- 原資料表、備份格式、容量門檻與 PPTX capability 不變。[PR #94](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/94) `ea4191e` 雙綠（181/181、23/23、5/5、8/8）；草稿衝突專屬測試通過；[main Verify](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48539249269) 與 [Pages](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48539249458) 成功。Staging lazy/total gzip 109713/208609 B，餘287 B；Demo 105277/203721 B。

## 0.10.22（2026-12-10，main af3d007 已發布公開 Demo）
### 新增
- 工程治理規範：繁中註解、Code Review、Issue 分層與版本追蹤（[#91](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/91)）。
- 第一批 18 個資產、教案、路由、API 與權限核心模組繁中註解；既有程式逐批補齊。
- 建立教案關聯資產及版本管理計畫（[#92](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/92)）。
### 驗收
- 本批僅註解、文件與版本中繼資料；不刻意修改產品行為或容量門檻；[PR #93](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/93) 雙綠，main [Verify](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48532260171) 與 [Pages](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48532260255) 成功。Demo lazy/total gzip 104460/202863 B。

## 0.10.21（2026-12-10，main 0f150e7 已發布公開 Demo）
- [PR #90](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/90)：移除自製簡報編輯器，改為共用教材資料的簡報資產庫；支援外部 HTTPS 連結、搜尋、分類、標籤、教案關聯、版本備註及既有原檔能力。
- [PR #89](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pull/89) 關閉未合併；僅移植公開 Demo 私有 API 快取裁除。
- PR 雙 CI 通過（180/180、23/23、5/5、8/8）；Demo lazy gzip 104460 B，總 JS 202863 B，較 #88 各減 5148 B。
- [Pages 發布](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48431234159) 成功；[main Verify](https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/48431234157) 首次因合成編輯動效單幀 367 ms 超標失敗（Pages 同 SHA 該測試 300 ms 通過），同 SHA 重跑成功（job149082571834，最大幀間隔 233 ms），未放寬門檻，根因未證實。
- 正式私人 PPTX 授權、真實 Staging、版本自動化、OneDrive 同步及教案反查仍未完成。

## 0.10.21 之前的歷史批次
先前多個 PR 共用同一套件版本，故以 PR 編號及 SHA 區別，不回填虛構版本號。詳見 [已合併 PR](https://github.com/shinkureru/EducatorsPlanLessonsWeb/pulls?q=is%3Apr+is%3Amerged)、[歷史 Issue #66](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/66)、[永久交接](docs/PROJECT_HANDOFF.md)。
