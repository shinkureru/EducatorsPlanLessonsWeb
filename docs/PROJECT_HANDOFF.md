# 永久交接檔 · EducatorsPlanLessonsWeb

更新：2026-12-16｜v0.10.46 已發布｜v0.10.47 Staging 檢查候選

## 最新接續點
2026-12-19｜#100 登入模式唯讀 check 50464939837 失敗於 Access 目的地；D1/R2 通過。官方 API worker_id 為資源 ID，候選改用固定 staging 名稱 GET Worker 核對 ID，分離 app ID/AUD/目的地/override 錯誤，不記錄原值、不接受其他 Worker 或 preview-only。待雙CI及實際唯讀重驗，未授權登入部署。
首次鎖定部署 49934693391 成功；使用者已回報 Google-only、七變數及 ALLOWED_EMAILS 設定完成。
2026-12-16｜#129 7bddad3 同SHA Verify49787777586/job153387216493、PPTX49787777676/job153387216760 全綠；205/205、30/5/4/4、BACKUP_FINAL_SNAPSHOT 及原ZIP v5、登入/草稿回歸通過。人工合併 main f1bc1ef，Verify49799508274/job153427677857、Pages49799508470/build153427678049/deploy153429423488 均成功，v0.10.46 已發布。

使用者已回報建立獨立Worker、D1、R2、指定Worker token、GitHub Environment main-only、2 secrets/4 variables；G2建立及唯讀檢查已授權，實際資源與權限尚待preflight。首次 Run workflow 畫面將未引用的 YAML off 選項顯示為 false；修正為明確字串，加入工作流程選項及 bootstrap 拒絕 false/read-only/enabled 的回歸，不將 false 轉換成 off，保留 off 部署確認及所有原門檻。尚未執行遠端 check/deploy。

2026-12-16｜#128 d54e6c8 同SHA雙CI全綠；人工合併 main 7132854，Pages49786777275/build153383759703/deploy153385620982 成功，v0.10.45 已發布公開Demo。main Verify49786777412/job153383759970 在 browser-smoke:1525 設定頁舊素材入口點擊失敗，205/205、前段核心功能、Production容量及Demo發布通過；完整main驗收未完成，根因候選為新文件/路由未就緒，待重測，不放寬門檻。

核心資料安全：所有 ZIP 版本在最後完整驗證後重新核對庫存及分類，v5另核對教師決策；增加 v4 原檔預檢期間並行儲存的瀏覽器拒絕下載測試，保留原 v4/v5 還原及帳號隔離契約。修正 #128 合併後瀏覽器測試的路由等待，保留實際點擊與原斷言。同步四核心真人試用與 Staging 交付清單；正式遠端與真人仍未授權。

2026-12-16｜#126 94d878a 雙CI全綠；人工合併 main 35580cb，Verify49783200646/job153371484684、Pages49783200636/build153371485386/deploy153373519332 成功；v0.10.44 公開Demo已發布。三環境 initial97670/97340/97805、lazy104364/101595/107533、total202034/198935/205338 B，Staging餘2467 B；main Aurora max283/300/283ms，205/205。正式私人能力及遠端部署仍未授權。

依 #127 使用者需求收斂日常導覽為分析、課程、行事曆、筆記；舊素材管理移至工作台設定，保留精確路由、搜尋及資料完整性、原PPTX能力與備份契約。手機四入口加更多五個控制項，原44px與所有容量門檻保留。筆記從主選單進入不再顯示返回舊素材；從舊搜尋開啟仍可返回。首頁舊資料統計與關聯導流保留以避免遺失存取；待同SHA雙CI及人工Merge。

2026-12-16｜#126 v0.10.44 候選已接通認證搜尋、首頁/素材庫分析與教師確認、ZIP v5 原檔/歷史決策、v8 遷移候選及本地隔離測試。a6d207e 同SHA PPTX49586778279成功；Verify49586778350/job152740143110 205/205、搜尋原檔導流、分析重試、ZIP v5競爭防護與Aurora max333/267/267ms通過，三環境 initial99418/98987/99540、lazy107511/104676/110708、total206929/203663/210248 B，Staging超708 B。已撤回造成容量回升的編輯器分包候選；783911a 改用固定版 Terser 5.44.1（僅建置devDependency、完整lock，保留授權註解、原瀏覽器目標與分包），待 npm ci/audit、同SHA雙CI及三環境實際容量，未證實改善。遠端/真人與私人能力正式啟用仍未授權；v1.0交付優先，不自行Merge或部署。

2026-12-15｜#125 人工合併 main 8cbfb39，Verify49440312903/job152187766875 17/17、205/205；Pages49440312911/build152187767448/deploy152189001423 成功。v0.10.43 公開Demo已發布。三環境 initial99422/98989/99545、lazy106352/104195/109587、total205774/203184/209132 B；main/Pages Aurora max317/333/267及200/200/267ms。#126 v0.10.44 新增既有認證候選路由的逐頁文字/備忘稿搜尋及本地兩帳號測試；正式私人PPTX仍off，v5正式備份介面、v8正式migration及生命週期/搜尋UI/統計完整整合尚待實作，無遠端授權。

## 歷史接續點（以下為舊版紀錄）
2026-12-14｜#124 f6e3751 雙CI Verify49314257118/job151739819853 17/17、203/203、audit0；PPTX49314257202/job151739820454 30/30。人工合併 main 7d46fd3，Verify49316137099/job151746538043 17/17、203/203；三環境 initial99425/98982/99543、lazy104275/104197/107987、total203700/203179/207530 B；CSS56607/3885 B。main Aurora max183/200/217ms，但 Pages49316136970/build151746537359 的 Aurora max333/350/350ms 未達 max<350ms；同SHA重跑job151751726191 max383/283/283ms再次失敗。兩次 deploy 均跳過；v0.10.42 已合併但未發布，公開Demo維持前一成功版本v0.10.41。不放寬門檻，候選縮小雙快照mask-size 300%→250%，保留兩組原mask-position端點及720ms，待CI實測。

#119 v0.10.43 候選：v5教師確認備份 manifest 獨立決策（不含owner、索引或全文），先驗原v4全部原檔及關聯，再於新素材ID/owner回復決策、禁止覆寫、重建分析後才計入確認；歷史來源雜湊保留，正式ZIP仍v1–v4，未授權v5正式還原。v8候選SQL置於docs/spikes，實際本地D1演練，正式migrations維持v7。真實Worker認證路由新增分析摘要、素材/附件狀態、重試、分段證據與確認；必須同源、正確固定帳號header、owner、v8及明確候選授權，production handler硬性false，即使環境變數誤開也拒絕。首頁/素材庫private UI僅伺服器明確回傳pptxAnalysis才lazy載入，顯示狀態、失敗重試、原檔頁欄來源、確認/取消；公開Demo仍獨立合成、無私人API。新增SQLite/v8、local D1/R2 v5及真實認證API、browser mock驗收。待同SHA雙CI、三環境容量、Aurora及原功能回歸；正式備份UI與一致快照、正式migration/API授權、遠端/真人及A5仍未完成。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#123 c6c8cf7 雙CI全綠（Verify49306963424/job151713891371 17/17、201/201；PPTX49306963074/job151720944908 30/30，同SHA重跑成功）；人工合併 main 7327342；Verify49309755127/job151723791964 17/17、201/201、audit0；Pages49309754804/build151723789676/deploy151725555319 成功。v0.10.41公開Demo已發布；#123 三環境initial99415/98972/99532、lazy104220/102274/107933、total203635/201246/207465 B，CSS56607/3885 B；Aurora max283/283/300ms。500份10萬頁首/末頁87/191ms、稀有詞87ms、無結果87ms、跨帳號1ms且0筆，非遠端效能保證。

#119 A4 v0.10.42 候選：本地 D1 逐批最多10份附件保存有界詞頻及頁欄來源，讀取每20筆metadata分段聚合（最多500附件）；不重新掃描正文，證據不齊時明示未完成；同素材同SHA與全庫唯一原檔去重。教師確認獨立於原分類/標籤/正文，以owner、素材ID、來源SHA集合、詞庫版本、revision原子防護；同SHA重複附件刪除不失效、新來源需重新確認，已確認統計另列。首頁公開Demo使用合成流程示範，可調整、取消、確認及精確導流既有素材；不是真實PPTX擷取、不接私人API、重整重置，五寬度測試與隔離構建待雙CI。尚未加入正式migration/router、遠端排程與正式備份（教師確認屬不可重建資料，須另納入版本化備份還原設計）、正式UI與真人驗收；不擅自部署或放寬門檻。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#122 6633a2d 同SHA雙CI全綠（Verify49296754123/job151678074625 17/17、198/198；PPTX49296754218/job151678073905 30/30），人工合併 main adea11b；Verify49298190245/job151683128510 17/17、198/198、audit0；Pages49298190374/build151683128020/deploy151684937078 成功。三環境 initial99415/98972/99530、lazy104220/102274/107948、total203635/201246/207478 B；main/Pages Aurora max250/250/233及200/183/217ms。main合成9954923B/190000字元分別 wall532/33ms、CPU590550/32986µs、RSS delta25677824/3538944B。#122 本地500份10萬頁首/末頁104/231ms、稀有詞111ms、無結果106ms、跨帳號1ms且0筆；FTS5 trigram兩字0、四字1。ZIP還原重建、有限重試、刪除及隔離通過。v0.10.40公開Demo已發布，非遠端Workers或真人驗收。

#119 A3 本地候選：120秒資料庫時鐘租約、逾期重領、最多3次總嘗試，token/期限/live ready雙重保護，舊工作不得提交或覆寫新工作狀態；狀態GET不寫入，重試請求回收耗盡工作。新增本地合成中斷、逾期競爭、上限、原檔及owner隔離驗收。A4 固定國文六類詞庫、NFKC字面命中、頁/欄證據、字典限制版TF-IDF，依素材ID計數與唯一原檔SHA-256分開、同素材同雜湊去重、同雜湊語料只算一次；保留未分析/執行/失敗/成功及無命中狀態、教師確認旗標。不改教師正文、分類、標籤或既有首頁統計。只在本地D1 QA提供聚合，不接正式migration/router/UI；候選最多500附件/每份200頁/全庫200萬字元，超限拒絕而非假稱完整，不宣稱全庫正式效能；仍須正式分段持久化、來源導流、教師確認、排程、授權及A5。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#121 a916509 同SHA雙CI全綠（Verify49289757631/job151653805625 17/17、198/198；PPTX49289757574/job151653803501 30/30），人工合併 main 8f17240；Verify49294506918/job151670227928 17/17、198/198、audit0；Pages49294506923/build151670228000/deploy151671774659 成功。三環境 initial99415/98972/99530、lazy104220/102274/107953、total203635/201246/207483 B；main/Pages Aurora max200/183/183及250/200/200ms。main合成9954923B/190000字元兩樣本分別 wall438/44ms、CPU527388/33713µs、RSS delta13570048/4050944B；非遠端Workers或真人驗收。v0.10.39公開Demo已發布，正式PPTX仍預設off。

#119 A3 本地候選：沿用原安全准入、R2原檔及owner/resource/attachment/ready綁定；離線分析job狀態、最多3次失敗重試、單次並行claim、D1 batch提交、刪除後級聯清除及deleting排除。ZIP v4格式不變，備份只含既有原檔；本地還原演練依新帳號/附件ID重算SHA-256及文字，不信任舊衍生索引。新增500份×200頁（100000頁）合成索引壓測、末頁/稀有詞/無結果/跨帳號及FTS5 trigram可用性探針；實測數據待同SHA CI。候選schema僅本地QA套用，不進正式migrations/router/UI，無自動排程或崩潰租約回收；真實PowerPoint、遠端Workers/D1資源與索引策略、正式備份還原與A4/A5仍待驗。原門檻及私人檔案off不變。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#120 821a885 雙CI全綠，人工合併 main ef0d61e；Verify49287821348/job151647073910 17/17、193/193；Pages49287821431/build151647074248/deploy151648598835 成功。main/Pages 五核心各一次點擊，320/390/600px六控制項最小49.656/61.328/96.328×50px；Aurora max183/183/183與267/267/267ms；三環境 initial99415/98972/99533、lazy104220/102274/107966、total203635/201246/207499 B，原門檻不變。公開Demo v0.10.38 已發布，非真人/實機或遠端驗收。

#119 A2 共用原准入的 CRC/ZIP解壓及有界SAX，完整OPC/媒體/工作簿/印表機政策成功後才回傳；保留原安全上限。新增單次解壓/後段CRC破壞/近20萬字元CPU及記憶體報告測試。A3 離線候選 schema、SHA-256、原文字與NFKC小寫搜尋副本、owner/附件/素材/ready綁定、逐頁字面查詢分頁；本地SQLite測試，不是D1 migration/API/ZIP接線。正式 D1 相容性、全庫效能、最大合法實檔、失敗/重試、備份還原及 A4/A5 待驗。原檔capability off，不部署、不放寬門檻。

## 現行接續點（優先於下方歷史紀錄）
#119 使用者批准 PPTX 原檔與無 AI 內容分析進入 v1.0 核心需求，筆記庫提升為第五核心入口。首批 N1：沿用 /notes 路由、資料、草稿及延遲載入；桌機側欄和手機五核心＋更多，保留素材搜尋、舊管理連結及返回/頂部快捷，新增320/390/600px至少44×44觸控及十次直接路由驗收。A2 離線候選：沿用原PPTX admission/ZIP/OPC/SAX限制，依sldIdLst及關聯擷取 DrawingML 文字、備忘稿 body、空頁；200頁/20萬字元/1萬段落上限，無外部AI/OCR/渲染，不改原檔，失敗不回傳部分結果。測試實際順序/中文字與XML實體/換行/頁碼排除/原位元、錯誤關聯/DTD/active part/資源限制；未接API、D1/R2、搜尋或首頁，離線雙遍驗證接線前須量測資源並避免重複解壓。A1 原檔功能仍預設off，需授權Staging實測；A3持久化與全文搜尋、A4規則/TF-IDF/分類/相似及統計去重、A5真人驗收後續。#118六文件發布紀錄已承接，原門檻不放寬，候選v0.10.38待雙CI、人工Merge，不擅自部署。

新需求依 [Issue #119](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/119) 分批，不恢復站內PPT編輯或私人渲染，不將開發批准視為遠端授權。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#117 72fc3a4 雙 CI 全綠（Verify49220916169/job151422107957、PPTX49220916189/job151422108261，17/17及30/30，190/190、36/36）；人工合併 main 95b8612，Verify49226029290/job151438546511 17步全綠，Pages49226029303/build151438546874/deploy151439538493 成功。main/Pages P2 前後 ID 分別 d89e886b-1de6-41ae-9ac0-d7e50fdf8dc3、668a3472-1e81-4e2f-af29-bdc0a983146a 一致；八類取消/收藏/編輯同ID/刪除0筆（main f1368a03-afbe-4f7b-85d6-fc4754803203、Pages a761a124-bc55-41c2-a36a-ce8e104bca18）。兩組 IA4_LIBRARY_GEOMETRY 320/390/768/1440px 管理區312/312/314/337px（原435/383/340/337），縮減123/71/26/0px、最小控制項44/44/44/38px、管理區在結果前、內層捲動0；教學素材兩欄、備課筆記三入口同行。IA4_LIBRARY_FAILURE_RECOVERY 一次HTTP503、八入口、原簡報閱讀、取消重整及恢復原ID 00000000-0000-4000-8000-000000000201；冷載入及四核心各1次點擊通過。main/Pages Aurora max283/267/267及217/250/250ms，190/190、audit0；三環境 initial99385/98961/99517、lazy104255/102272/107927、total203640/201233/207444 B，initial CSS raw56607（餘393B）、lazy CSS gzip3885（餘115B），Staging lazy餘2073B，原門檻不變，Staging metrics/PPTX probe 零寫入、dry-run通過。v0.10.37 已發布公開Demo，G0完成；非真人、實機或遠端驗收。

現階段停止無實際證據的產品功能迭代及容量重構。先將 [教師任務卡](TEACHER_TRIAL.md) 交給教師，不預告操作路徑；觀察者使用 [驗收工作單](TEACHER_ACCEPTANCE.md)，完成無提示試走後才提供 [操作指南](USER_GUIDE.md)，再做 P5 赤壁賦連續流程與原備課方式比較。IA-4b/P5/G1 尚未測，G2–G7 仍待人工驗收或明確授權；Cloudflare 不自行 check 或 deploy，私人 PPTX 預設 off。實際阻塞、安全或資料遺失優先處理；沒有實際失敗不另開功能 PR。此次僅同步既有發布版文件，不新增產品版本、tag 或 Release。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#116 b77b213 雙 CI 全綠（Verify49215966512、PPTX49215966485），190/190、36/36；人工合併 main 878ac00，Verify49218091891/job151413113002 17步全綠、Pages49218092002/build151413113258/deploy151414092734 成功。main/Pages P2 ID 分別5d96425e-8afa-43ae-8b3d-2bd3a88f8ff6、123fbabd-93d1-422e-a156-9651a2a4a5b9前後一致；冷載入原管理入口、四核心各1次點擊、搜尋已套用/待送出、IA-3/P1–P4通過。四尺寸320/390/768/1440管理區435/383/340/337px、最小控制項44/44/44/38px、檢查範圍內層捲動0。Aurora max183/183/200及283/250/233ms；三環境lazy104233/102268/107938、total203618/201226/207454 B，Staging JS餘2062B、CSS餘115B，無寫入/dry-run通過。IA-4a v0.10.36 已發布公開Demo，非真人驗收。

交付收斂候選：依發布版320/390px管理區435/383px實測，僅手機/平板管理區調整兩欄、間距與換行，保留八入口、用途、44px觸控及原順序，不新增收合操作。四尺寸原驗收不變，320/390須短於原基線。增加 IA4_LIBRARY_FAILURE_RECOVERY：全新文件注入搜尋JS HTTP503，檢查錯誤提示、八原入口、實際原簡報閱讀、取消重整及解除故障後確認重整恢復搜尋原ID；原冷載入/資料安全驗收保留。更新教師獨立任務卡、觀察紀錄、操作指南、交付基線；真人IA-4b/P5/G1–G7仍未測或未授權。無新增產品功能、Worker/API/schema/ZIP/依賴；原容量及雙CI門檻不變。候選v0.10.37待同SHA雙CI/Merge/Pages。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#115 83442a9 雙 CI 全綠（Verify49207791997、PPTX49207792012），190/190、36/36；人工合併 main f313afe，Verify49208884657/job151383641229 17步全綠、Pages49208884692/build151383641222/deploy151384562745 成功。main/Pages P2 ID 分別8989c578-a57c-4592-98a3-3fbc6c5a6255、a06e6920-9657-499e-8819-a886421e2987前後一致；IA_LIBRARY_ACTIONS_DEMO 八類取消、收藏編輯同ID、刪除後0筆（main 70361b62-5e19-4365-9007-bd93485a398c、Pages 08130090-89f4-45d1-8dd4-e61c2be0f09b）；PPTX client 動態埠及附件/ZIP v4、Staging無寫入/dry-run通過。Aurora max283/283/267及200/200/200ms；三環境lazy104116/102140/107798、total203448/201059/207262 B，Staging JS餘2202B、CSS餘115B。IA-3 v0.10.35 已發布公開Demo，非真人/實機或遠端驗收。

IA-4a：原始碼盤點發現素材庫修改尚未送出的搜尋條件時，舊結果沒有顯示實際套用範圍；各類管理連結位於全部結果之後，長清單必須向下找。候選改為明示已套用關鍵字與用途、尚未送出提示；管理區位於搜尋與結果之間，保留八個舊連結、不增加第二套管理操作。手機快速導覽補齊完整無障礙名稱，原四入口與視覺不變。新增 IA4_CORE_TASK_ROUTES（390/1440px、實際 DOM 點擊計數與路由到達耗時）、IA4_LIBRARY_CONTEXT（未套用/已套用狀態、原ID、管理區順序、320/390/768/1440px觸控高度及內層捲動）。維持 P1–P4、IA-3、原分析導流及原安全/容量/載入隔離；不改 Worker/API/schema/ZIP/依賴。合成操作不代表首次使用者理解、真實裝置或教師耗時；IA-4 真人無提示試走、P5、G1–G7 均未測/未授權。候選 v0.10.36 待同SHA雙CI、人工Merge。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#114 5b5a348 雙 CI 全綠（Verify49197123774、PPTX49197123748），190/190、36/36；人工合併 main 0a5e4ea，Verify49203437032/job151366064393 17步全綠、Pages49203437015/build151366064582/deploy151367022817 成功。main/Pages P2 ID 分別 6b54ded3-9554-4416-b544-7b8b20cc0cf6、394079d4-2351-4f27-93ab-c0d401b1c594 前後一致；Aurora max200/217/200與250/333/284ms，均低於350ms。三環境 lazy103731/101745/107450、total203078/200666/206922 B，Staging JS餘2550B、CSS餘115B，Staging metrics/PPTX probe無寫入、dry-run通過。document-libraries/document-api 合併壓縮，原首頁/分析/筆記/搜尋/編輯器隔離通過；三庫首次冷載入靜態JS增至27517B（Production），#95保留實機耗時待驗。IA-3a v0.10.34 已發布公開 Demo，非真實教師或遠端驗收。

IA-3b：單一新增素材類型選單，八種類型直達原編輯器，僅從素材庫明確 standalone 意圖可新增無課程關聯草稿；課程捷徑仍要求 lessonId 或原紀錄 ID，calendar 不由素材庫新增。保留草稿/忙碌阻擋、待處理捷徑及明確再操作，不自動重播；原筆記、教材、簡報、規劃的 API、owner、revision、附件、確認及保存契約不改。收藏範圍只查 material/film 原 favorite=1 全集合（各自 q/page/hasMore，簡報不重複），不增加其他來源的收藏欄位；清單顯示原收藏狀態。搜尋原 ID 直接進入既有閱讀器的收藏、編輯、匯出及刪除，返回素材庫保留查詢/頁碼，重新讀取更新後的原紀錄。八個舊管理連結集中同一用途區塊，保留完整管理及舊路由、原分析精確導流、課程三階段；無新資料表/Worker/API/依賴、無另存副本的隱含操作。新增八種類型取消無紀錄、原簡報新增收藏編輯刪除及同ID、伺服器收藏第二頁及零寫入驗收；保留 IA-3a 與原全部回歸。候選 v0.10.35，待同 SHA 雙CI、原容量與人工 Merge；IA-4/P5/G1–G7仍待人工與授權。

## 現行接續點（優先於下方歷史紀錄）
2026-12-14｜#113 a250a68 雙 CI 通過（Verify49190192238、PPTX49190192302），189/189、36/36；人工合併 main 2198ffd，Verify49193407064/job151333659442、Pages49193407107/build151333660057/deploy151334534826 均成功。main/Pages P2 前後 ID 分別 2cc7dbd8-9c92-4bdf-8e08-4917fe5179a9、10b0a571-cd56-41bb-a298-dbb7b062fb40 一致；Aurora max200/200/200及183/217/200ms，原門檻通過。Production/Demo/Staging lazy106002/104999/109909、total205327/203920/209401 B，Staging JS餘91B、CSS餘115B。Staging metrics/PPTX probe無寫入及dry-run通過。v0.10.33 已發布公開 Demo，IA-2 結案；非真實教師或遠端雲端驗收。

IA-3a：素材庫單一搜尋表單（可留空瀏覽）及三用途篩選。七個原來源各自以 q、page、hasMore 查詢完整集合：material（含精確簡報標籤、只查一次）、film、worksheet、idea、template、note（home/focus 歷史）、reflection；不將第一頁當全庫，不聲稱跨來源全域排序或總筆數。只回傳現有摘要；各類錯誤獨立顯示與重試，離頁取消讀取及移除清單 DOM，返回保留查詢/各來源頁碼，失去授權卸載。結果依原 ID 開啟真實閱讀器，沿用原 kind/簡報標籤檢查、owner/revision/附件/API/草稿；範本及筆記納入既有捷徑，筆記草稿或忙碌時待使用者明確操作，不自動重播。不複製、改綁或新增資料，保留舊入口及分析導流。搜尋模組延遲載入，不改 Worker/schema/ZIP/依賴；新增模擬第二頁原 ID、七來源帳號及無寫入、Demo簡報/範本/筆記、用途與返回/四尺寸測試。待新 SHA 雙 CI、容量及人工 Merge。IA-3 後續視首次試走改善收藏/管理操作整合，IA-4/P5、G1–G7 人工/授權未測。

## #112｜IA-1 盤點與 IA-2 候選接續（2026-12-13）
#111 962bd23 同 SHA Verify49112671350/job151075831813、PPTX49112671347/job151075831724 全綠，188/188、23/5/4/4，P2 ID d8f07b21-4741-47f5-bb05-8877c4bdd0a4 前後一致；人工合併 main 0ee26d9，Verify49115416659/job151084477003 成功（P2 ID 2bc2629a-d76e-4d72-bf5d-c5c5758d7e4d、Aurora max300/300/300ms、p95 67/67/50ms）。Pages49115416546 首輪 build151084477367 因 max350/283/250ms 未達嚴格<350ms，deploy skipped；僅原 SHA 失敗工作重跑一次，第二輪 build151089956025/deploy151090664825 成功，max217/167/167ms、p95皆33ms，三情境字型零請求與 loader、P2 ID afcee3e8-a911-4987-8693-2cd76b003df8 前後一致、完整 Demo 回歸通過。三環境 lazy106052/104762/109980、total205108/203430/209177 B 為舊產品基線，原門檻不變；#95 間歇性根因未證實。v0.10.32 已發布，文件已合併。

IA-1：App 保留原 page.path、categoryScope/tagScope、courseScope、linkedCreate、courseRoute、keepCourse、visited/active；分析首頁九類 Link 及分類、主題、排課導流完全不改，精確舊路由仍是真實集合。useNavSelection 改用核心歸屬，不影響實際路由及草稿清理。ResourceLibrary 的簡報仍為 material 精確標籤，Planner 及筆記保持原讀寫/分頁；未改 Worker/API/schema/ZIP。IA-2 候選：桌機/手機四主入口，設定在底部，既有頂部筆記快速捷徑保留為輔助工具（非核心入口）；/library 為用途入口（教學素材、備課筆記、歷史教學紀錄），八個原資料類型可達，原子頁可返回素材庫，課程捷徑優先返回原課程；子頁選中素材庫。我的課程以快速建立為主，空狀態直接進入只填標題；原全文編輯保留。課程工作空間提供備課／上課／課後三階段：備課查原素材及準備事項，上課僅本教案資產與安全來源，課後只查排課及反思（可跨課查閱、不改綁）；階段切換重設搜尋、範圍與分頁，原課程返回保留階段；既有長文閱讀預設收合，空正文預設展開，避免壓縮正文。原排課仍獨立按日期及狀態管理。IA-3 才整合跨庫清單、搜尋、必要篩選及一致操作；本批用途入口不假稱全庫搜尋，不新增資料。真實教師與 G1–G7 未測/未授權。

待同 SHA 雙 CI、原容量與人工 Merge；若容量超標僅修正實際超標，不放寬或搬至入口規避。#112 IA-4 與 P5 待改版後重新試走。

## #112｜已核准的四入口改版（2026-12-13）
使用者確認：備課分析、我的課程、課程行事曆、備課素材庫。目的為首次使用即可辨識任務，不只是收起原側欄或改名稱。此為 P5 首次使用阻礙，優先於真實教師放行與雲端部署；保留 P1–P4 已發布功能與原資料。#111 先完成文件及既有回歸修正、人工 Merge，再以實際 main 開獨立 IA 分支。

| 原入口／路由 | 新入口及任務 | 保留契約 |
| --- | --- | --- |
| 備課分析 / | 備課分析，不改畫面、數字與統計口徑 | 九類計數、分類/標籤/近期排課 drill-down 指向原精確集合 |
| 教案規劃 /lessons | 我的課程：建立課程，備課／上課／課後 | 原 lesson ID/revision、空正文、閱讀與草稿、返回原課程 |
| 課程行事曆 /calendar | 課程行事曆：依日期安排、查閱及完成原排課 | 原 calendar ID/lesson_id/status，完成僅一筆排課 |
| /resources、/presentations、/films、/worksheets | 備課素材庫：教學素材，依必要類型篩選 | 簡報仍為 material 精確標籤，不重複計數或寫入；原附件、來源、分頁 |
| /ideas、/templates、/notes | 備課素材庫：備課筆記 | 原提示詞、範本、筆記歷史和各自保存契約，不強行合併 |
| /reflection | 課程內課後；素材庫查閱歷史教學紀錄 | 原反思與教案關聯、不改綁；無關聯紀錄仍可管理 |
| /settings | 底部設定與主題 | 原資料/備份/安全及外觀設定 |

IA-1 先完成路由、分析導流、關聯回返及草稿盤點；以既有路由作相容入口，設計主入口選中歸屬，不把舊路由當成新資料。IA-2 實作四個入口、課程列表主要行為及課程內備課／上課／課後任務，避免一排原類型分頁；日曆只負責時間安排。IA-3 實作素材庫少量用途分組、搜尋及篩選，先驗證現有各 API 的搜尋/分頁範圍；不以未載入資料或首頁第一頁冒充全庫結果，原讀寫與草稿仍可達。IA-4 在手機與桌機無提示試走，記錄錯選、找入口步數、耗時與理解；真實教師結果未測。每批檢查分析精確導流、舊連結、返回狀態、原 ID、取消不新增、隱藏查詢、備份/附件、原容量與 Aurora/響應式、安全及適用 CI；不放寬原 gate、不新增資料表或依賴作預設方案。先完成一批再人工 Merge，不自行部署。

#111 既有 CI 49110163382/job151067833348：188/188、Production/Demo build、三情境字型零請求及 loader、Aurora max250/250/250ms、p95皆50ms 通過；P2 返回取消後 browser-smoke.mjs:979 筆數0≠1，Staging 未執行。前一條件看到原標題，疑為返回查詢骨架切換，未證實根因。0371c88 改同次可見非載入快照，比對儲存前後唯一原 ID 並輸出證據，不減少原驗收；待新 SHA 雙 CI。既有 P5 文件只是已發布版本測試劇本，改版後須重驗，不把本次規劃當成 UI 已實作或教師已通過。

## 現行交付接續點（優先於下方歷史候選記錄）
- 2026-12-13｜#109 P4 bc72984 同 SHA Verify49099699128、PPTX49099699080 全綠；合併 main ebfa870 Verify49100877574 通過，但 Pages49100877580 首輪 Aurora p95 167/max400ms 超標，第二輪提前字型請求1≠0，均未部署。#110 7263c18 僅修正 browser-smoke.mjs 舊頁字型穩定與 CDP loader/零請求診斷，Verify49103584428/job151047009416、PPTX49103584394/job151047009421 雙綠。人工合併 main e43e466，Verify49104125346/job151048718980、Pages49104125297/build151048719253/deploy151049469204 成功；188/188、audit0、三情境 server/CDP 零字型請求且 loader 不同，FONT_PRIORITY/STARTUP/DEADLINE 通過。main Aurora max183/183/183ms、p95皆33ms，Pages max183/200/183ms、p95 33/34/33ms，median皆17ms、nonIncreasing0；兩邊 editor max183ms、longTasks0，trace 對齊且無資料遺失。P1–P4、草稿/原關聯/閱讀/投影/附件/DEMO/STAGING smoke 及 dry-run 通過。Production/Demo/Staging lazy106052/104762/109980、total205108/203430/209177 B，Staging JS餘20B、CSS餘115B。原 gate 不變，#95 保持 open；兩類歷史失敗根因未證實，不宣稱永久修復。P1–P4 已發布公開 Demo，非真實教師或雲端驗收。
- 下一步：教師依 [教師實作驗收工作單](TEACHER_ACCEPTANCE.md) 走 P5 赤壁賦連續流程並比較實際步驟/時間；依 [現行交付清單](V1_RELEASE_CHECKLIST.md) 完成 G1–G7。G0 為 e43e466 已發布產品基線；文件 PR 尚待適用 CI/人工 Merge。#104 P5、#100、#92、#95 保持 open，不預填人工結果。G2 先按 [Staging 前置準備](STAGING_SETUP.md) 人工核對與另行批准 check-only，未批准資源建立、部署、私人 PPTX。停止非必要功能擴張及容量微調。

## 工作規則
- v0.10.13 起，先閱讀 [UX_ANALYTICS_ROADMAP.md](UX_ANALYTICS_ROADMAP.md) 的使用者確認規格與分批狀態，接續未完成項目，不重新規劃或遺漏首頁分析、內容優先及響應式要求。
- 每批先檢查 main、未合併 PR、交接檔及實際程式碼；開獨立分支，更新本檔，檢查資安與測試，建立 PR。使用者自行 Merge，收到確認才做下一批。
- 禁止將學生名冊、姓名、聯絡資料、成績、個人照片等納入資料模型；Google 登入最小必要身分資訊例外，勿寫入公開 repo。
- 繁中介面、Huninn（粉圓官方推薦網頁分支，自託管 Unicode 子集），通常 400 字重，必要標題 500；Aurora Glass 淡藍、薰衣草紫、薄荷綠、暖粉淡彩毛玻璃漸層、圓角、輕彈回饋、尊重 reduced motion。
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
| v0.1.0 | React/Vite/TS/Routing、版面、主題、Markdown 工作區、本機展示、基礎測試 | 已合併 PR #1 |
| v0.2.0 | Cloudflare Workers + Google Access、JWT 驗證、同源/CSRF、D1 migration、R2 private binding，逐步架設 | 已合併 PR #2，待帳號設定 |
| v0.3.0 | 教案 CRUD、分類/標籤、D1 儲存與搜尋、衝突/錯誤/載入回饋 | 已合併 PR #3 |
| v0.4.0 | R2 附件、限制、授權、教材及影片資料庫 | 已合併 PR #4 |
| v0.5.0 | 行事曆、範本、課堂活動與學習單、反思 | 已合併 PR #5 |
| v0.6.0 | Markdown/列印匯出、完整 ZIP 備份還原、資料刪除、資安/無障礙/響應式回歸 | 本 PR，正式環境驗收待執行 |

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

## v0.2.0 新增內容與驗收門檻
- Apple HIG Materials https://developer.apple.com/design/human-interface-guidelines/materials 與 WWDC25/26 Liquid Glass 為材質參考；原創 Aurora Glass 色系，明暗主題、導航/控制半透明、編輯區高不透明度、果凍動畫、高對比及 reduced motion fallback；不是 Apple 原生元件。保留欄寬與 Markdown。
- Worker 所有靜態資源及 API 均先通過固定 origin、Access JWT RS256/issuer/audience/exp/iat/sub/type/email allowlist；jose 驗證，從受信任 team URL 取得 JWKS；沒有本機或 production auth bypass。不信任使用者傳入 owner 或未簽署 email header。Cloudflare Worker-level Access 保護 all traffic，preview_urls=false。CSP/防框架/私有 no-store/禁止 CORS，style-src unsafe-inline 用於 React 動態欄寬（不允許 inline script）。
- D1 migration 建立 schema_meta、lessons、attachments（owner_id，無學生欄位）。R2 私有 binding。僅 GET /api/session、GET /api/health；健康檢查讀取 migration 及 R2 head；沒有實際教材 CRUD 或檔案上傳/下載，下一批再進行 IDOR/SQL 注入、容量限制、revision 等真實端點驗證。
- Cloudflare 尚未建立於使用者帳號。docs/CLOUDFLARE_SETUP.md 是逐步指引；wrangler.example.jsonc 為模板，本機 wrangler.jsonc 忽略提交；ALLOWED_EMAILS 由 CLI secret 輸入；Google OAuth secret 只在 Cloudflare 設定。預設缺設定 503，不部署真正內容。正式上線前完成無痕、非允許帳號、有效帳號與實際 binding 驗收。
- 本批 CI 包含前一批 3 tests + Worker 7 tests、build/audit、SQLite migration 重跑；實際結果以 Actions 為準。尚無實機 UI 截圖/E2E、Cloudflare 實際部署、真正 Google OAuth、R2 上傳壓測。
- v0.3.0 前檢查 PR merge、正式設定狀態、鎖檔及 CI；再開教案 CRUD，避免將此階段草稿誤標為已儲存。

### 本批驗證紀錄
- 首次 CI run 46649670374（https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/46649670374）：Node tests 10/10、Vite build、SQLite migration 重跑、npm audit 0 vulnerabilities 均成功。
- 已從該次 CI 的實際 npm install 產出取回完整 package-lock.json（lockfileVersion 3，326 package entries），改用 npm ci；後續 CI 新增 Wrangler deploy --dry-run 檢查，不部署、不使用正式帳號。正式 Cloudflare 登入、實際 D1/R2 與瀏覽器操作驗收仍待執行。

### v0.2.0 鎖檔修正
- CI run 46649912034 於 npm ci 失敗（Vite 的 Node 20/22+ peer 與 Cloudflare SDK 的 Node 18 間接依賴衝突）。明確加入 @types/node ^22.12.0，使用 npm 重新產出鎖檔，再執行 npm ci；run 46650361743（https://github.com/shinkureru/EducatorsPlanLessonsWeb/actions/runs/46650361743）所有步驟通過，包括 Worker dry-run、測試、build、audit、SQL migration。保留 Cloudflare SDK 所需的獨立間接版本，不使用 --force 或 --legacy-peer-deps。最終提交將重新產生的鎖檔納入版本控制，移除臨時產生步驟，恢復嚴格 npm ci 驗證；需確認最終提交 CI 綠燈後才 Merge。

## v0.3.0 教案庫
- PR #2 已合併（1b32a79318d7aa7af609c645fa7c322e8264f128）；最終 CI 46650500343 成功。GitHub Pages 設定不影響 CI，但正式部署用 Workers，同源 Access，不需要 Pages deploy workflow。
- 新增 lesson CRUD、搜尋、分類精確篩選、標籤子字串搜尋、30 筆分頁、另存副本、永久刪除確認。所有教案自由文字使用 Markdown（標題512B、分類512B、標籤2048B、內容256KiB），匯入匯出沿用安全編輯器。標題/分類/標籤清單使用純文字避免 HTML；分類及標籤篩選為搜尋操作，不是內容欄位。
- D1 migration 0002 增加 category_md/tags_md；依 Wrangler migration history 單次套用。每 owner 最多500筆。所有 SQL 值綁定、owner 取自驗證 JWT，不接收 owner_id；PUT/DELETE 原子 revision 條件，過期 409，不自動覆蓋；POST client UUID 支援相同內容重試；資料流最多1.6MB，驗證 JSON/UTF8/欄位/大小，未知欄位拒絕；清單不回 body/owner。原有全站 auth、CSRF、CSP/no-store 保留。
- UI 手動儲存，成功才標記 D1 已儲存；失敗保留草稿，重新讀取需確認，另存副本，請求期間鎖定編輯；頁內導覽保留工作區，beforeunload 保護未存草稿。Vite dev 只有獨立記憶體示範，不使用正式 API、不假造登入；重整清除。其他頁面仍暫存。未完成復原/回收桶、離線同步、R2 附件及資料庫備份。
- Node 22 node:sqlite 真實 SQL 測試包含 CRUD、owner 隔離、版本衝突、參數化搜尋、驗證和 Worker CSRF。CI npm ci/build/audit/migration/dry-run。無實際 Cloudflare 部署或實機瀏覽器 E2E；下一批讀取最新 CI、PR merge、架設狀態，再實作 R2 附件和影片資源庫。不要合併未通過 CI 的 PR。

## v0.4.0 教材資源庫
- PR #3 已合併 82860ccecf77263a7c0f4057254a073525c5ff76，CI 46652267771 成功（16/16）。本批 resources/films 取代草稿頁，Markdown 標題、分類、標籤、內文（影片主題、引導、作文題目）、HTTPS 來源、收藏、搜尋、分頁、同 owner 教案關聯、版本檢查。網址/選擇器屬結構化操作控制；外部影片不嵌入、不抓取。每 owner 500 筆教材。
- migration 0003 建 resources 及 attachments resource_id/state；教案刪除關聯設 null；教材刪除須先清除附件。R2 使用 server UUID key，不接受外部 key；D1 owner 驗證、原子容量保留（每 owner 250 MiB/500 檔，單檔 10 MiB），限制實際串流 byte 數、格式 allowlist 與 magic bytes，檔名清洗、Content-Disposition attachment、no-store/nosniff；不允許 SVG/HTML/Office/影片檔。magic bytes 非完整解碼/防毒，禁止任意檔案內嵌執行。前端選配 WebP 壓縮（1920px，若較小才使用），原圖選項，PDF 不壓縮。
- D1/R2 無跨服務交易：先保留 pending 再寫 R2 再 ready；失敗保留 failed/pending 索引與容量以便清理，刪除先標 deleting 再刪 R2 再移索引；重試刪除，pending 一小時後可清理。逾時或中斷後重新讀取附件，勿盲目重複上傳；未做自動孤兒巡檢、完整 ZIP 備份或防毒掃描。R2 必須為私人 bucket。實際雲端驗證未完成。
- Vite dev 只記憶體示範，不連正式 D1/R2；真實 API 仍需 Access、固定 origin、migration 3。下一批課程行事曆/範本/學習單/反思；先確認 PR merge、CI、安全限制、實際部署狀態。
- 官方 R2 Worker API: https://developers.cloudflare.com/r2/api/workers/workers-api-reference/ ；D1 prepared statements: https://developers.cloudflare.com/d1/worker-api/prepared-statements/ 。

## v0.5.0 課程與教學文件
- PR #4 已合併 c5dbb3522fca0604cd4ada10fe747b6b52004722，CI 46653431109 成功（24/24）。課程行事曆（月/週、週一開始、按日查看、日期/開始結束時間、完成狀態）、範本、學習單與活動、靈感與提示詞、教學反思全部接上 D1 CRUD。共用 Markdown 編輯器及 Aurora Glass；自由文字均有匯入/匯出/預覽。範本可獨立建立教案，提示詞複製原文（不串接 AI API）；各項可關聯同 owner 教案、另存副本、搜尋/分頁（非行事曆），手動儲存及錯誤保留草稿。
- Migration 0004 planner_entries；日期與時間為民用本地標籤，範圍2000-2099，非跨午夜；月曆固定42格，週曆7格，最多查42天，最多500筆/種類/帳號。每個 API 以驗證 owner 隔離，原子 revision，驗證 UUID、日期、欄位大小、kind、狀態、同 owner 關聯；刪除教案關聯設 null。無循環排程、拖曳課程、Google Calendar 同步、學生名冊或個人成績；首頁隨手記/右側筆記仍暫存。Vite 本機展示與正式 API 分開。
- 測試使用 node:sqlite 真實 SQL 及 calendar 純函式，保留 CI npm ci、build、audit、migration、Worker dry-run。尚未做實際 Cloudflare / 真實瀏覽器 E2E 或備份還原。下一批 v0.6.0 重點是完整 ZIP（含實體附件）、安全還原/匯出/列印、資安與響應式驗收及正式架設；先確認 PR/CI、使用者部署狀態。不要在驗收之前保存正式資料。

- 相容性修正：lessonApi/resourceApi 寫入只送 API 明確允許的欄位，排除 created_at/updated_at 等伺服器回傳資料，避免舊版載入後再次儲存收到 400。範本套用以同 UUID 重試；本機 lesson API 模擬同內容建立重試。

## v0.6.0 備份、筆記及匯出
- PR #5 已合併 f71caf0d73cda72698cf5e6c1a28bae20dc0d1a1，CI 46655740083 成功（32/32）。使用者已註冊 Cloudflare；尚未確認 Email 驗證、2FA、workers.dev、Zero Trust、D1、R2、Google OAuth 或部署。勿要求重複註冊；先引導架設，不收取金鑰或帳密。
- migration 0005 workspace_notes，首頁與右側筆記獨立 slot、owner 與 revision CAS；手動儲存、匯出、beforeunload；切換導覽與收合右欄不卸載。GET inventory 以 D1 batch 讀取同 owner 清單，不回 owner、body 或 R2 key；應用程式容量顯示（不是實際 D1 磁碟/Cloudflare 帳單）。
- ZIP 採本站專用標準 ZIP32 STORE（不壓縮），manifest.json + files/UUID，CRC32、局部/中央標頭、連續偏移、名稱、重複、大小、無 trailing bytes 驗證；拒絕其他壓縮/加密/ZIP64/路徑穿越。總上限320 MiB、manifest48 MiB、每檔10 MiB/總附件250 MiB；過大拒絕，無分卷。匯出已儲存資料，不含憑證/未存草稿/外觀設定。前後 inventory 與 revision 比對，偵測已知並行變更；不是跨服務 ACID 快照。pending/failed/deleting 附件先清理，不靜默忽略。CRC 不提供加密/真偽保證，備份需妥善保存。
- 還原先驗證整份 manifest、共用 API 欄位、關聯、檔名、實際 bytes、容量；確認後 UUID 重映射並逐筆透過原 API 建立獨立副本，不覆寫；已存在筆記則轉成靈感副本。所有寫入仍由 Worker 驗證 owner、CSRF、quota。非原子、失敗停止並顯示已確認項目，提供 log；最後失敗請求可能已寫入，不可盲目重跑。不做自動 rollback 或續傳。僅正式部署模式提供備份/還原/容量，Vite demo 不觸碰真實資料。
- 教案、教材、教學文件提供完整內容 MD 及 A4 print preview（安全 Markdown 渲染、不含附件本體/外部圖片，瀏覽器列印可存 PDF）。仍需真實瀏覽器與列印驗收。無整帳號一鍵刪除、回收桶、自動孤兒清理、完整防毒；正式驗收前不存正式教材。CI 測試、build、audit、migration、dry-run；不是部署成功。下一步按架設指南進行 Cloudflare 設定與實機驗收，必要時另開修補批次。

## v0.6.1 GitHub Actions 全雲端部署（取代本機架設預設）
- PR #6 已合併 cd1beaa7d24e1056aafdec027b38ff70e1b2e471，CI 46657765485 成功（40/40）。使用者已確認 Workers 子網域 shinkureru、Zero Trust Free team patient-dream-b19d、D1 lesson-studio-db（初始零表）、R2 lesson-studio-files（無 public URL/custom domain/CORS）。D1 ID 未知；Email 驗證/2FA、Google IdP、Access AUD、部署尚未確認。不重複建立資源，不更動 Warframe Worker。使用者不要本機部署。
- .github/workflows/deploy.yml 僅 workflow_dispatch main/指定 repo，environment lesson-studio-production、concurrency 不取消進行中部署；checkout 不保留憑證，read-only GitHub 權限、依賴鎖定、測試/建置/audit 先於 remote 操作。GitHub Environment 需使用者設定 main-only branch policy、兩個 Secrets（CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID）、variables CF_D1_DATABASE_ID/CF_WORKERS_SUBDOMAIN/CF_ACCESS_TEAM，production 另加 CF_ACCESS_AUD；不要放 Google secret/email 名單在 git。
- scripts/deploy-config.mjs 固定 Worker/D1/R2 名稱、檢驗 UUID/hex/hostname、無 routes/preview、run_worker_first true，生成忽略提交的 wrangler.jsonc。bootstrap 強制不合法 AUD（即使已設 ALLOWED_EMAILS 也 503），production 必須合法 AUD 且 access_confirmed。remote preflight 比對 D1 UUID/name；production 只檢查 Worker ALLOWED_EMAILS secret_text 存在；不授予 Access 管理權限、不自動查政策內容。Token 只給遠端步驟，API 不輸出內容；D1 migration history 避免重跑，仍需備份。部署後匿名 smoke 首頁/API 阻擋檢查，拒絕公開200/陌生 redirect；不能代替真正登入或所有端點驗收。失敗不自動 rollback，需檢查 remote 狀態。
- 正式 Access 只保護 lesson-studio All traffic、Google-only、逐 email allowlist（勿保護所有 Workers）；Google client secret 只在 Cloudflare IdP；ALLOWED_EMAILS 只放 Worker Secret，Wrangler deploy 保留 secret。首次帳號層級 Workers token 仍有影響其他 Workers 的權限，設定期限及後續縮小 scope；未實際建立 token 或部署，不宣稱正式環境通過。
- 新版 docs/CLOUDFLARE_SETUP.md 取代舊本機指南。下一步：使用者 merge、建立 GitHub Environment/Cloudflare token、填 D1 ID，執行 bootstrap，接著 Google OAuth + Access + secret + AUD，最後 production 與實際驗收。任何後續修正走獨立 PR；不可自行 Merge 或自動部署。此前資料模型和功能不變，schema 維持 5。

- v0.6.1 CI 初次 run 47261879224：44/44 測試及 build 通過，但 2026-12-01 公告 GHSA-37g9-w4hg-h9qr 新漏洞使 npm audit 阻擋（ws 8.21.0 經 miniflare/wrangler 間接依賴）。使用 npm audit fix --package-lock-only --ignore-scripts（不 force、不降低 audit 門檻），run 47262002232 重新解析 Wrangler 4.171.0 / ws 8.23.1，44/44、build、0 vulnerabilities、migration、兩種模式 dry-run 全數通過；將實際產生的鎖檔提交，移除暫時更新步驟，恢復嚴格 npm ci。最終提交仍須 CI 成功再 Merge。Actions 舊版固定 SHA 有 Node 20 runtime 轉換警告，未阻擋本批，後續可審查升級固定版本。

## v0.6.2 效能及手機響應式
- 正式 v0.6.1 deployment run 47518341461 成功，匿名首頁/API 為 302；使用者反映速度慢與手機需求。基準 build：JS 511.61 kB（gzip 159.42），CSS 289.81 kB（gzip 116.04），446 個 woff/woff2 建置檔（不是實際網路請求數）。登入後正式網站未能直接測試，不能把建置或 mock 指標當實際網路速度。
- lazy/Suspense 依首次訪問載入功能；visited 保留 mounted views 和未存草稿，不卸載；Markdown parser 與備份分離，MD 下載 helper 不再連帶 import 備份。僅有編輯草稿時讀取關聯教案選項；手機/平板不開右欄就不讀 focus note。區塊載入失敗有局部提示；重整仍可能失去草稿，必須先確認。
- Inter latin 400/500；Noto Sans TC 400 延後載入，使用系統繁中字型先呈現，500 由瀏覽器合成。保留淡彩漸層與果凍 transform，移除全頁/重疊 backdrop blur 與 fixed gradient。窄版 <=900 抽屜導覽，<=1150 快速筆記抽屜，44px 操作目標、16px 輸入避免 iOS 自動放大、safe-area。保留桌面欄寬功能。
- Worker 在原 JWT/owner/CSRF 全部驗證後，只允許成功 GET、hash 命名的 JS/CSS/font、符合 MIME 且無 Set-Cookie 靜態資源 private max-age=3600 immutable；HTML、API、R2、錯誤、未登入一律 private no-store。無 CDN shared cache、無 service worker、無本地教材持久快取、無 schema 變更。瀏覽器可能保留無個資的靜態程式碼一小時，所有實際資料仍需登入。
- build manifest 測量入口靜態依賴與 gzip，限制 initial JS 400kB/gzip125kB、CSS50kB/gzip18kB、font 檔250；manifest 測量後移除。CI Chromium smoke 使用本機模擬 API，不接正式帳號；測 390x844 150ms RTT/1.6Mbps/4x CPU 及草稿、筆記、320/768/1440、明暗。真實 Safari/iOS、正式網路仍需使用者驗收。維持手動 Merge + Production；不自動部署。
- 目前帳號設定：Google OAuth 已測成功、Access 指定兩個 Gmail、session 一週、Production 部署成功；原有 Token 2027-03-04 到期。勿在交接檔記錄實際 email/secret。正式資料安全驗收仍待完成。

## v0.6.3 開發測試站與閱讀模式（本批）
- 使用者已 Merge PR #8，main 70816261a822c0ef1a85671209cf5f4bd0cb9e3d；正式部署 v0.6.2 是否執行須依 Actions 實際紀錄確認。使用者不急正式交付；先完善架構、系統、效能、RWD，明確保留手動 Production 部署，未經使用者指示不觸發。每批次依舊建立 PR、使用者 Merge、更新永久交接檔。
- 公開測試站：GitHub Pages 預定 https://shinkureru.github.io/EducatorsPlanLessonsWeb/，Settings > Pages Source: GitHub Actions（先前使用者曾設定，發布狀態仍需確認）。獨立 .github/workflows/demo.yml，main push/手動觸發，只建置 dist-demo，不使用 Cloudflare Secrets、不使用 D1/R2、不部署正式 Worker。動態路由 HashRouter，編譯時 mode=demo、固定 base；非 URL/瀏覽器設定可切換。示範教案/教材/各類文件/筆記均虛構，修改僅存在記憶體、重整重置，公開站禁止私人資料。demo meta CSP connect-src none（不做正式 API 或第三方網路 fetch），noindex 非存取控制，備份功能仍不可用。正式 build dist、BrowserRouter、JWT/owner/CSRF 不變，禁止以關閉登入換取測試便利。Pages 部署需實際 merge 後確認，公開 URL 不保證模型能互動操作；CI 可用 Chrome 測試與後續獨立截圖工件。真實 D1/R2 延遲仍需正式或受保護獨立 staging 驗收。
- 教案、教材、影片、行事曆、學習單與活動、靈感、範本、反思：已存內容點擊進入閱讀模式，Markdown 安全渲染、分類/標籤、關聯提示、來源/附件下載，點編輯才顯示工具列；新增直接進入編輯，保存回閱讀，取消恢復原資料，未存資料確認。教材上傳附件在編輯模式（先儲存再進編輯）。保持 v0.6.2 按需載入與 drafts，無 DB schema 變更。操作回饋以「已儲存」「附件已上傳」等使用者語言取代 D1/R2 技術細節。隨手記仍是兩個 slot 最新內容覆寫（無歷史），本批只加明確儲存狀態及非技術提示。不可宣稱已實作歷史。
- 下一批 v0.6.4：優先做隨手記歷史（首頁及右側來源識別、時間、摘要、閱讀/編輯、搜尋、歷史保存/還原、刪除策略），既有筆記遷移不能丟失。資料庫 schema 6+、原子寫入/CAS、跨帳號隔離、配額及完整 ZIP 備份格式版本向下相容、還原不覆寫既有資料；使用者驗收 Demo 再決定正式部署。原有被覆寫筆記不能由此版本復原，勿捏造歷史。之後改善首頁、全站動線、速度（同條件 benchmark、登入後 API timing）、手機及視覺品質。正式站持續鎖定，不交付前不強迫上線。

- PR #9 CI 修正（2026-12-05）：run 47520953920 的 45/45 原有測試、正式 build、響應式 smoke、demo build 與八類文件互動均完成，但最後 demo reload assertion 失敗，後續 audit/migration/dry-run 被跳過。CDP Page.reload 的回應不保證新頁面就緒，舊 DOM 可能被誤讀；修正為先確認 hash route 和已修改標題，再以 performance.timeOrigin 變更、document.readyState、route、banner 及新 HTML 請求確認完整重載，驗證舊標題消失且原始範例標題完全相符。保留原有重置、隔離、資安與效能測試，不降低門檻；最新 CI 結果須查 PR #9。正式環境無變動，未 Merge/部署。

## v0.6.4 隨手記歷史、浮動編輯與共用果凍載入
- PR #9 已合併（main 33a11fa8a768f4902ea3d4fdcbe2c21a686a7737），GitHub Pages 首次 Publish Lesson Studio Demo run 47521464269 及 Verify run 47521464140 成功。開發優先，正式 Cloudflare 維持登入保護及手動 Production，不執行正式部署。每批 PR 由使用者 Merge。
- 新增 schema 6 note_history（owner_id,id PK、slot home/focus、body_md、revision、時間），既有 workspace_notes 非空內容一次遷移，原始建立時間未知用 NULL，原資料不刪；兼容舊版 API 寫入以 SQL trigger append，防止舊分頁覆寫後新站看不到。新站每次新增獨立保存，修改既有筆記以 CAS 更新同一項，另存可保留獨立副本；不是每次編輯的逐版快照，也不可能復原 v0.6.4 前已覆寫的內容。每帳號 500 筆、每筆 256 KiB、分頁 20、搜尋 80 字，POST UUID 重試、owner scoped SQL bind、GET/PUT/DELETE、錯誤保留原稿、刪除須確認且不可復原。首頁歷史含兩種來源、右欄只看快速筆記；可搜尋、閱讀、編輯、另存、匯出 Markdown、刪除，同頁事件更新清單。Demo 僅 memory fixtures，重整重置，無正式請求。
- ZIP v2 新增 history（保留原始 created_at，還原為新 UUID，revision/updated_at 重設）；舊 v1 可驗證並還原非空 slot 到歷史，不覆寫現有筆記。v2 notes 留空避免與遷移資料重複；inventory 仍含 legacy notes 供兼容，history 含 ID/revision 防止備份途中變更。保留 ZIP 320 MiB、manifest 48 MiB、每筆/筆數限制及部分還原警示，超大資料可能需另做分批備份。遷移及真正 D1/R2 遠端 E2E 尚未執行，正式部署前必須先備份/驗收。現有 JWT、Access、CSRF、no-store、owner 邊界不變。
- 共用 native dialog showModal：8 類文件的新增/編輯與筆記使用大型浮動視窗，背景閱讀清單保留、儲存關閉回閱讀、取消/ESC/關閉確認未存內容、處理中禁止關閉，原生 focus/inert；行動版幾乎滿版、可捲動、44px、16px input。路由切換隱藏 modal 但保留記憶體草稿；列印從閱讀模式使用，編輯中仍可匯出 MD。未啟用離線教材持久快取。動畫遵循 reduced-motion，避免大面積 blur。
- JellyLoading 統一使用三點柔和果凍彈跳與浮動卡片，按需 chunk、清單、讀取詳情、儲存、附件上下載、Markdown 匯入/預覽、列印預覽、備份與使用量。清單/區塊局部提示，操作浮層；快速請求不額外等待，短暫動畫延遲避免閃爍。圖像自動外連仍禁止，未來 R2 授權縮圖/圖片預覽採懶載入、骨架/動畫與錯誤重試；本批未開放圖片預覽或外部圖片。保留 v0.6.2 bundle budget、CI Chromium 模擬慢網路、真實手機與正式 API 延遲仍需驗收。
- 新增 CI 驗證 migration 6 legacy body preserved、history ownership/CAS/CSRF/quota/validation、v1/v2 ZIP、Demo 多筆保存/編輯/副本/刪除/兩欄同步、native modal 與保留草稿、實際重整隔離及 loader。最新 CI 結果依 PR 查詢，不先宣稱通過。下一批 v0.6.5 操作動線/資訊架構（可依使用者驗收調整）。

## v0.6.5 客製確認、情境式載入與操作動線
- PR #10 已合併至 main fd73cfb47a66adffe0f6c78d2e99ac4f70dbbe10，Demo run 47522766400、Verify run 47522766274 成功。持續先 Demo 驗收、使用者 Merge，禁止自動 Production 部署。
- ConfirmationProvider/useConfirm 共用 async Promise、native dialog top layer（客製 UI，非 window.confirm/alert/prompt），同時只允許一個確認、預設 focus 取消、Escape 取消、背景 inert、關閉恢復原焦點。適用所有教案/教材/短片/課程/學習單/靈感/範本/反思/筆記刪除、附件刪除、放棄未存修改、Markdown 覆蓋匯入、範本套用、ZIP 還原、chunk error 重新整理。危險操作紅色，描述清楚、未確認不執行；沒有修改原 auth/CSRF/owner/CAS。瀏覽器關閉或重整頁面 beforeunload、OS 檔案選擇及列印為瀏覽器原生安全/系統 UI，無法可靠客製，仍保留。
- LoadingFeedback Skeleton 提供 list/document/workspace/compact，清單、詳情、chunk、Markdown preview、列印及關聯選項/容量載入採局部骨架，短請求不強制延長；脈動延遲250ms，動畫減量模式支援。PendingStatus 局部按鈕區及 aria-busy，保留鎖與 disabled，普通操作不再全畫面遮罩；備份/還原進度在設定頁顯示。Markdown 匯入顯示 footer 處理狀態、避免重複選檔。成功結果沿用非阻擋式 toast/編輯窗通知，錯誤留在原區塊，不冒充已儲存。原 JellyLoading 元件暫保留但不再由業務頁引用，未來不得恢復無必要的全頁 overlay。
- 操作動線：閱讀頁在編輯時保留原始資料的背景快照；新增取消回原選取項，教材附件快照隨已完成的附件操作更新；移除重複 Demo 提示/清單版本號，保留全站 Demo banner 與正式隱私提醒。配額文字以一般使用者語言呈現。未完成後續完整視覺重設、真正 R2 圖片預覽及正式 E2E。無 schema 變更，仍是 6，無資料遷移或正式部署。
- CI 擴充：原生對話框禁止靜態檢查；Chromium 驗證刪除取消/確認、巢狀 Escape、草稿保留、Markdown 匯入取消/確認、成功 toast、局部 skeleton、無原生確認/阻擋載入，保留原 50 項、Demo 隔離、響應式、ZIP/migration/dry-run。最新 CI 以 PR 實際紀錄為準。
- 下一批 v0.6.6 深度效能與真實網路測量規劃，視使用者驗收調整；圖片預覽需 authenticated R2 代理、大小限制、lazy、骨架、錯誤狀態，仍禁止自動外部圖片。

- PR #11 初次 CI run 47523626538：51/51、正式 build/Chromium、Demo build 成功，新增巢狀確認 Escape 測試超時；補上確認視窗顯式 Escape keydown（preventDefault/stopPropagation，取消不傳遞至編輯窗），保留原生 cancel fallback，修正 close 事件的舊 dialog 判斷，並用 CDP rawKeyDown/keyup 重新驗證；匯入測試等待文字欄解除 disabled。未降低任何測試標準，CI 最終結果仍以最新 run 為準。

## v0.6.6 讀取效能、預載與圖片附件縮圖
- PR #11 已合併 main d16d4666e17cf4a305fe9cc6d4b152521050cccb，Demo run 47524299407 / Verify 47524299470 成功。持續 Demo 優先，使用者 Merge；未執行 Production。
- 共用 apiClient + readCoordinator：僅 list endpoints (lessons/resources/planner/notes/history) 精確 URL 同時請求合併、10 秒 TTL、LRU 32 筆、structuredClone；記憶體限定，非 HTTP/CDN/LocalStorage/IndexedDB cache。所有 mutation 前後清空，手動刷新、tab hidden/pagehide、BFCache 恢復及 401/403 清空；generation 防舊 in-flight 結果回填 cache。原 request credentials/redirect:error/no-store 與 timeout 維持；只對 list GET 的 TypeError/502/503/504 重試一次（250ms），不重試 mutation、權限或衝突。詳細內容與 inventory/ZIP 備份仍直接讀取、revision 驗證不變。已呈現的資料保留於目前 document 記憶體（和原架構相同），不是跨帳號共享 cache；正式 Access 保護及 CAS 未改，不能把短 TTL 當成授權或即時多裝置推播。
- 同查詢再進入保留清單，背景刷新，不重複遮罩；新查詢 skeleton；重新前景刷新，錯誤顯示原有訊息。搜尋輸入 debounce 350ms，仍保留搜尋按鈕；預載只在 pointer hover/focus 觸發 JS module，慢速2G/saveData 跳過，無主動 API prefetch。memo 保留頁面，降低 layout/toast rerender。沒有新增依賴。
- 教材與短片閱讀附件卡片：ready JPEG/PNG/WebP <=2MiB 才自動 lazy preview，IntersectionObserver，沿用已驗證 owner 的 /api/files/:id、same-origin、no-store、MIME 與 stream bytes/size 校驗；前端解析 raster header 且尺寸<=8192、16MP 上限才 decode，480px client thumbnail，blob URL 在卸載/切頁 abort/revoke。PDF、SVG、較大圖不自動預覽，提供下載；外部 Markdown 圖仍禁止自動載入。無 R2 新物件或公開網址；縮圖需先下載符合上限的原檔，因此只降低顯示/記憶體負擔，不是伺服器縮圖流量最佳化。真正 R2 讀寫與 Safari 尚待驗收。
- 新測試：coalescing、TTL、clone、LRU、generation、錯誤不快取、retry 邊界、排除 inventory/detail、圖片 MIME/size/尺寸，Demo Chromium 本地 PNG 上傳及 480px blob thumbnail，保留 51 項及兩種 build budget/資安/遷移測試。CI mock 效能條件沿用 390x844、150ms RTT、1.6Mbps、4x CPU；非正式站實測。無 schema 變更（6），無正式資料遷移。下一批 v0.6.7 手機與平板使用體驗；如需真正伺服器端縮圖/完整網路 benchmark，需受保護 staging 及獨立資料。

## v0.6.7 手機和平板操作體驗
- PR #12 已 Merge（main 345c9d48a1afe405e23c920f3829d76128a81c82），Verify 47525202009、Demo 47525202046 成功。只以 Demo 測試，正式部署維持手動且暫停，使用者自己 Merge。
- <=600px 新增底部總覽/教案/課程/教材/更多，與既有 route、抽屜及預載一致；601–900px 平板仍走抽屜，桌機三欄/拖曳不變。底部固定導覽、toast 上移、viewport-fit=cover、safe-area padding、至少 44px 主要觸控目標。明暗沿用原主題。
- EditDialog 把原 action strip 移出可捲動區（無複製儲存按鈕），桌機置頂、<=900px 固定底部，儲存優先，其他操作橫捲。visualViewport resize/scroll 計算可視高度、offsetTop，pinch scale >1.05 則使用原 CSS，不禁止使用者縮放；無 VisualViewport 則 dvh fallback。欄位 16px、保留 native dialog focus/inert、客製確認、草稿。Markdown toolbar 文字格式區可水平捲動、匯入/匯出/預覽固定、44px、保留選取並同步 focus 後套格式；所有原功能及大小限制不變。
- 小手機首次開啟行事曆預設週檢視，月/週可切、切換維持選取日期、前往日期 native date input、當日課程按時間排序；有課程的小點及數量、以 Map 統計，避免每格重掃清單。日期仍是 civil date，原 API 不變。日期輸入系統 UI 保留。
- 附件縮圖點擊開啟私人 raster viewer，符合畫面/原始尺寸切換及捲動；由原受保護 API 再取原檔，既有 <=2MiB、16MP、8192px、MIME/stream size、owner/CSRF/no-store 保留。無公開 URL，僅 blob URL，關閉/切頁 abort/revoke；舊 Safari 不依賴 AbortSignal.any，使用 controller+15s timer；PDF/SVG/大圖下載。未做自訂 pinch 手勢或伺服器縮圖。
- PWA 僅規劃 docs/PWA_PLAN.md，未註冊 SW、未新增 manifest 或離線快取，不能宣稱可安裝 App。正式 Google OAuth standalone/Access、iOS Safari/Android 真機、虛擬鍵盤及 safe area 尚待真機驗收。CI Chromium 以真實 touch event、320/390/768/1440 viewport、390x420 高度變化模擬鍵盤、格式選取、儲存區可視、週/月、原圖 viewer、既有資安/備份測試；非 iOS/Android 實機測試。Schema 6、無新依賴、無資料遷移、無 Production 部署。下一批 v0.7.0 先做正式交付前驗收清單與必要修復，不自動上線。

## v0.7.0 交付前候選版與異常恢復
- PR #13 已 Merge，main bc70887c0d274bc895080e5607de061528547a33；Verify 47526400685 / Demo 47526400645 成功。正式交付仍未獲批准；只允許使用者 Merge 後自動發布 Demo，不執行 Production，不連正式資料。
- connection store + useSyncExternalStore：初始 session 檢查共用 in-flight、8s timeout，online/visibility/pageshow 重查；區分離線、401/opaque redirect、403、連線未確認、帳號變更。頁面與編輯窗顯示提醒/重新確認；不強制 reload、不自動重試寫入，保留目前草稿及 Markdown 匯出。失敗不顯示成功，應先核對不確定寫入。只讀 transient retry 沿用。
- Worker /api/session 回傳依 issuer/audience/JWT sub SHA-256 衍生的 accountKey（非憑證、非 email），客戶端僅目前文件記憶體 pin，所有 JSON、附件、備份 HTTP 請求帶 X-Lesson-Account；Worker 在資料 handler 前檢查與實際驗證 JWT owner 相符，409 專用 header，偵測不一致後本頁永久阻止新雲端操作直到重新開啟。維持原 owner、JWT、CSRF、no-store；舊客戶端未帶 header 仍按既有 auth 兼容。舊分頁已讀資料仍在記憶體，不把 session pin 當授權或遠端登出；禁止將帳號 key 持久化。正式舊版與新 Worker 並存需正式驗收。Demo 不發任何 API。
- 成功/錯誤/資訊 toast 分型；編輯窗同步語意、明暗警示色系，匯入失敗與超限不再用成功提示。保留骨架/客製確認/果凍與 reduced motion。圖片壓縮前驗 raster header <=40MP、單邊<=16384（20MiB input 原限制），下載比對原 metadata 長度，R2 與預覽原限制不變。無新依賴、schema 仍6。
- CI 增加 session pin/response category、Worker account switch、Chromium mock 503 不重試寫入、401/離線/恢復/換帳號不寫入與草稿保留、超限輸入錯誤。保留原 57 項測試、Demo 隔離、兩種 build、migration 與 dry run。新增 docs/RELEASE_ACCEPTANCE.md 驗收矩陣，最新 CI 結果以 PR 為準；真正 iOS/Android、正式/staging D1/R2、Access 過期與兩帳號驗收、冷暖啟動多次量測未完成，不能宣稱正式可交付。下一步由使用者驗收 Demo，若滿意建立受保護 staging 或針對實機修正，仍不自動 Production。PWA 尚為規劃。

## v0.7.1 產品體驗精修
- PR #14 已 Merge，main 32055b5b444b5c4f3a65075e40bc186eab5fadcb，Verify 47527209511 / Demo 47527209501 成功。先 Demo、使用者 Merge、正式 Production 保持手動暫停。
- CollectionState 統一教案、教材/短片、課程/各類教學文件、首頁與右欄筆記的空白/搜尋無結果/清單錯誤狀態；可直接新增、清除關鍵字及篩選、重新載入，行事曆空白可新增所選日期。保留 disabled、原本客製編輯/確認、安全與錯誤提示，選取列 aria-pressed。這是視覺與動線精修，不增資料功能。
- Aurora Glass 延續現有淡色/深色玻璃材質，集中 panel/control radius、spacing、動畫時長；改善主按鈕對比、清單、選中狀態、閱讀標題、分類/收藏/時間/關聯標記、內文段落/標題/清單/引用/程式碼、可鍵盤操作且區域橫捲的 Markdown 表格。保留 skipHtml/safeLink/禁止外部圖片。手機輸入16px、主要操作44px，既有底部導覽、原生 dialog、reduced-motion/contrast、列印規則不變，未加入額外 backdrop-filter。首頁常用區增加行事曆與靈感入口，不再一直提示建立第一份教案。
- 新增 docs/STAGING_PLAN.md，獨立 Worker/D1/R2/Access AUD/GitHub environment 與最小權限規劃；本批只寫規劃，沒有建立任何雲端資源、沒有改 production workflow、沒有驗證實際帳單/權限。實際建立時須先查官方文件與使用者帳號設定；勿共用 production 資源/secret，勿影響 Warframe。正式部署仍需明確批准。
- Chromium 新增搜尋無結果→清除篩選、選取狀態、閱讀表格、320/390 明暗與 overflow、mock 清單503→重試→空白新增；保留 60 項與原 recovery、Demo isolation、手機、schema6、build budget、audit/dry-run。最新 CI 以 PR 實際紀錄為準。無 schema/依賴變更。真機、正式/受保護 staging E2E、暖冷多次量測、使用者視覺驗收仍未完成；不宣稱全站實際視覺 QA 已完成。下一批可依使用者 Demo 意見修 UI 或實作 staging 安全配置/測試（需建立獨立資源），不自動部署。

## v0.7.2 獨立 staging 部署與效能量測
- PR #15 已 Merge，main bc8264fbf64d38afb27cda737477e1210ffbf5fe；Verify 47527878421、Demo 47527878455 成功。維持使用者 Merge、只自動發布 Demo、正式不部署。
- 新增 staging-config/preflight、手動 .github/workflows/staging.yml、獨立 environment lesson-studio-staging 與 STAGING_CLOUDFLARE_API_TOKEN。固定 Worker/D1/R2 名稱，production D1 UUID/AUD 非秘密參照值比對、拒絕重複、bootstrap invalid AUD；preflight D1 name/UUID、R2 managed disabled/custom domains empty、Access 唯一 staging destination/no public override/AUD、secret metadata；只在通過後遷移，anonymous smoke。真正 policy、token scope、secret 值仍需人確認；D1/R2 account scope 非完全資源隔離，實際 Access API 格式尚未驗證。正式 workflow/config 不改。未建立資源或部署。詳見 docs/STAGING_SETUP.md。
- npm run build:staging 使用獨立 Vite mode，非 demo、真實 API，明確 staging banner/noindex；設定頁 lazy metrics 只在 staging。固定 5 個 GET、三組首次/立即重複共30次，繞過 coordinator/no-store、保留 account pin，單次15s abort、可取消、失敗停止，不重試不寫入。僅報告 timing/版本/時間、目前 navigation 完成值，不保存資料內容或 credentials。首次不保證 cold、健康不等於 R2 傳輸，真正冷暖、實機、CRUD、兩帳號、R2/ZIP 整合仍未完成。
- CI 新增 config/preflight mock 拒絕 prod ID/公開 bucket/錯誤 Access、benchmark summary/cancel/error、staging build+Chromium mock read-only report、兩種 staging dry run，保留原 60 tests 及兩種原 build/smoke。無 schema/新依賴，最新 CI 以 PR 為準。下一步使用者按 STAGING_SETUP 建立三個獨立資源及 token/env、bootstrap、Access、staging；先驗收再考慮正式。不自動執行任何部署。

- PR #16 初次 CI 47528595924：64/64 單元測試成功，TypeScript 因 JS benchmark callback 未明確宣告參數型別而阻擋 build。補齊 JSDoc 的 read/AbortSignal/progress/sample 型別，不放寬 strict、不略過測試。最新 CI 仍須確認。

## v0.7.3 閱讀優先排版重構
- PR #16 已 Merge，main 4e6bc20faef6b4ec7033caf3640457af77cfd220。依使用者截圖右欄與外頁多重垂直捲軸、閱讀區被清單推到下方，改兩欄：左側主導覽、單一主內容。參考 Notion sidebar/full width、OneNote page navigation、Planbook lesson layouts（https://www.notion.com/help/navigate-with-the-sidebar 、 https://support.microsoft.com/en-us/onenote/onenote-help-and-learning/navigate-your-notes-with-onenote 、 https://www.planbook.com/teachers ），採文件選擇/閱讀分離，不照搬樣式。原 Aurora Glass、配色、字型、暗色、果凍回饋維持。
- 移除右欄 DOM、drawer、resize、focus state、右欄 prefs 使用；左欄仍可調寬/收合；手機底部導覽維持。主工作區採 document 唯一垂直捲動，nav 不獨立捲動（窄屏抽屜、編輯 dialog、圖片 viewer 本身仍可獨立捲動），高螢幕左欄 sticky，短螢幕隨 document。閱讀頁清單保留於 DOM 但 hidden，開啟即跳頂部、返回清單保留查詢/日期/分頁/原捲動位置，新增/編輯仍原 modal、成功回閱讀、取消保留原選擇、刪除回清單。閱讀狀態是目前分頁記憶體，不是每份文件專屬 URL，瀏覽器上一頁仍是路由歷史，返回清單請用畫面按鈕。閱讀模式收窄文字行長、減少重複外框及標題。保留 Markdown 表格局部水平捲動。
- 筆記功能集中 /notes，左側、首頁快捷、頂部按鈕皆可進入；原 home/focus 來源資料與歷史 API 完全保留，提供新增筆記及新增快速筆記、全部/隨手記/快速筆記篩選、閱讀/編輯/複製/刪除/匯出。首頁不再直接撈筆記，原教案捷徑由首頁與側欄提供。修正筆記搜尋欄未套樣式。無 schema/依賴/登入/正式資料變更。
- CI 更新原有所有 reader/notes/手機/草稿/圖片/隔離驗證，新增閱讀時清單隱藏、返回、兩類筆記、無右欄、無主要版面巢狀垂直捲軸；首頁 noteMs 改點筆記入口到完成，不和舊首頁自動讀取比較。CSS raw budget 50KB→54KB 容納版面規則，gzip 18KB 限制不變，JS 預算不變。真實手機/使用者視覺、真實 Staging 尚待驗收。只在 Merge 後發布 Demo，不部署 Production/Staging。永久交接更新。

## v0.7.4 閱讀工作流精修
- PR #17 已 Merge main 5b93e46f8cb9a415abea157a8746387f6a3bc2e6，Demo 47529737955 / Verify 47529737968 成功。維持先 Demo、使用者 Merge、手動 Staging/Production 暫不部署。
- 共用 ReaderToolbar/ReaderEnd：八類文件與筆記閱讀頁整合返回/編輯，低頻操作（匯出/列印、另存副本、重讀、刪除）集中「更多操作」原生 details 客製外觀，不是新增 modal；特殊範本套用/GPT 複製仍直接可見，原客製刪除確認及 busy lock 保留。Escape 關閉展開區，手機更多操作在原頁展開，避免視窗爆版；文末返回/回頂。原列印預覽流程保留。清單標題最多顯示兩行，完整原文與閱讀內容未修改。
- MarkdownPreview 可選 outline，只有閱讀內容啟用（編輯預覽、標題及列印不啟用）；從實際渲染 h1–h6 收集最多 60 個非空標題，至少兩個才出現，折疊在原頁上方，不增加右欄或垂直捲動容器；點選聚焦原 heading 並跳轉，重名標題仍各自定位，不把私人標題放 URL/儲存。維持 safeLink、skipHtml、外部圖禁止。返回清單嘗試恢復先前選中列鍵盤焦點與原捲動位置；刪除後列不存在則回新增按鈕，清單查詢與日期維持。
- CI 擴充 Demo 目錄跳轉/焦點、回頂、更多操作 Escape/320px、返回清單焦點，筆記複製/刪除仍須原確認。保留 64 項、原資安、migration schema6、staging mock/dry run。無依賴/資料/API/正式部署變更。維持 54KB raw/18KB gzip CSS 原預算，CI 結果依最新 run。尚未進行實機 Safari、真實 Staging、使用者視覺驗收。閱讀仍非文件專屬 URL；沒有新增全域搜尋或永久離線草稿。下一批以 Demo 實際回饋與必要的長文件/跨裝置驗收為先。

## v0.7.5 長篇閱讀與跨裝置精修
- PR #18 已 Merge main f57e342ea157d5e6274b068256e496e663099666，Verify 47531665923 / Demo 47531665940 成功。下一批仍由使用者自行 Merge，不執行 Production 或 Staging 部署。
- 共用 MarkdownPreview 閱讀目錄移除原 60 標題截斷：依安全渲染後實際非空 heading 收集、保留重名及原順序；超過 20 個時按 20 個分頁、可搜尋所有標題（NFKC/大小寫正規化），無結果提示。文末回目錄並聚焦 summary，跳轉聚焦原 heading；新內容重置搜尋及分頁，不寫 URL/storage、不增 API，不載入外部圖片。保留原短篇折疊目錄、列印/編輯不顯示目錄、Aurora Glass、原確認與草稿。
- 閱讀內文不建立垂直捲動容器，表格及程式碼仍局部橫捲。新增 85 標題純虛構筆記的 Chromium 測試，涵蓋超過 60、重名、搜尋無結果、返回目錄、320/390/844 landscape/768/1440 viewport、橫向溢出、刪除測試筆記；新增 outlinePage 純函式測試，保留原 CI 門檻、schema6、無新依賴。CI 以本 PR 實際紀錄為準，非實機 Safari 或真實 staging 驗收。
- 下一批先依 Demo 使用者回饋修正長篇教材閱讀及實機問題；若無 UI 阻擋，按 STAGING_SETUP 及 RELEASE_ACCEPTANCE 逐步完成受保護 staging 與真實驗收，仍需使用者設定獨立雲端資源，正式部署不得自動執行。

## v0.7.6 Staging 安全驗證與交付前操作表
- PR #19 已 Merge main 38adc8cd696ea87e3d4a84bd54c24b4d0113ca4c，PR Verify 47532712223、main Verify 47533217725 / Demo 47533218207 全數成功。無新 UI 回饋，依上批規劃先補 staging 安全驗證與實際操作表；不新增右欄，不更動 UI 或資料模型。
- .github/workflows/staging.yml 增加 operation=check（預設）/deploy 明確選擇，原 mode bootstrap/staging 不變；check 執行本地依賴、測試、建置、audit、config、main revision 與唯讀 Cloudflare preflight，明確跳過 D1 migrations、Worker deploy、anonymous smoke。只有明確 deploy 才遠端寫入；所有既有 main-only、專屬 environment、Access 確認、固定資源、部署前檢查及部署後匿名 smoke 保留。不改 production workflow，CI 不自動執行 staging。
- Preflight 固定 GET、redirect:error、20s timeout；分階段 D1/R2 managed/custom/Access app/Worker secret metadata，錯誤訊息不回傳遠端 body、token 或 ID。bootstrap 延後 Access/secret checks；check 通過只代表讀取到選定 metadata，未證明實際 Access policy、token write scope、secret 值、部署/登入/真實 CRUD/R2。GitHub connector 無法讀 environment 清單，實際 staging 資源/Secrets 尚未確認；未執行遠端 check 或 deploy。不可改用正式 token 或要求使用者傳憑證。
- 新增 STAGING_ACCEPTANCE.md（實際操作/驗收紀錄、合成資料、雙帳號、revision、附件、ZIP、清理及真機），更新 STAGING_SETUP / PLAN / RELEASE_ACCEPTANCE。新增 GET-only/error redaction/early stop/workflow gating 測試；原 CI 與 schema 6、依賴、bundle budget 保留。最新 CI 以本 PR 為準。下一批優先由使用者建立或確認 staging 獨立資源與 GitHub environment，按 check/bootstrap→deploy/bootstrap→Access→check/staging→deploy/staging→實機與真實驗收；未批准不自動部署或修改正式資源。

## v0.7.7 Aurora Motion 與粉圓字體
- PR #20 已 Merge main 2cee0e94d11de644a4b6467350aab93ba6b5dbc1；main Verify 47586866702 / Demo 47586866813 成功。依使用者 7 項新要求暫緩 Staging，先做體驗。使用者自行 Merge；不部署正式或 Staging。
- 主題採 MDN View Transition 圓形揭示 https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using ，從操作按鈕中心向全頁擴散，520ms easing；快速重複切換 skip、React flushSync、reduced motion 直接切換、無支援/高像素成本回退輕量淡入；不增加動畫套件。側欄游標局部 radial-gradient 參考 https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/interactive-content-reveal ，只對 mouse 使用 rAF 合併最新位置、離開清理、無 React 每幀 state；選中回饋、頁面切換短淡入、桌機 width 360ms（拖曳時關閉 width transition）、手機抽屜 translate。維持單一主要垂直捲動、不重新卸載頁面及草稿。移除截圖左上品牌整塊，保留獨立收合/關閉控制。
- 全站 Huninn，採指定 https://github.com/justfont/open-huninn-font 官方推薦 Google Fonts 網頁分支 https://github.com/justfont/Huninn（與 jf open-huninn 2.1 原始 TTF 不完全相同），@fontsource/huninn 5.3.1 固定 lock integrity，移除 Inter/Noto；Unicode 子集、閒置載入 CSS、font-display swap、自託管，無執行時 CDN；缺字用系統 fallback。單一 400 字重，保留原標題字重設計由瀏覽器合成。授權全文置 public/licenses/Huninn-OFL.txt。全站 UI 不可選取，Markdown 教材原文、輸入、標籤、附件名等內容例外；不攔截 copy 或 JS clipboard。
- 效能以原 JS raw/gzip 與 CSS gzip 18KB 維持；CSS raw 上限由 54KB 微調至 57KB（動態新增樣式，不包含延後字型 CSS），增加字型 CSS 與 WOFF2 體積上限，仍限制 250 font files。Chromium Demo 新增 3 次明暗與收合循環 frame interval/長間隔紀錄、游標追蹤、reduced motion、字型實際載入、文字選取、無品牌與 overflow；CI 需通過，並不等於真實裝置 60/120fps。後續依 Demo 回饋改善，真實 iOS/Safari/Android 與 Staging 驗收仍未做。無 schema、授權、資料或部署變更。

## v0.7.8 Aurora Motion 穩定性與效能精修
- PR #21 已 Merge main 867c97303d1d5fbaf2563465a54e69ea10e1d796；PR Verify 47588553847、main Verify 47589093531 / Demo 47589093491 成功。無其他未合併 PR。使用者要求繼續下一批，本批自行選定動態生命週期及大型閱讀區繪製成本為重點；仍由使用者 Merge，暫不部署 Production/Staging。
- 光暈維持 mouse-only/rAF、無 React 每幀 state；新增 blur、visibility、resize、scroll、pointercancel、即時 reduced-motion change 清除，rAF 實際命中檢查防止版面改變後殘留。頁面動畫使用 WeakMap 取消同元素舊動畫，動畫結束清除媒體監聽；不動畫超過兩倍 viewport 高或完全離開 viewport 的內容區，保留標題及短內容淡入。主題高成本/不支援 View Transition 時只淡入標題，避免整個長文主區分層；原圓形揭示及意圖切換保留，即時 reduced-motion 可中止進行中 transition，處理 updateCallbackDone rejection。
- Chromium Demo 增加 blur/即時 reduced-motion 光暈清除與抑制、三次快速主題切換與 CSS 變數清理驗證；保留原三輪 frame timing、所有 build budgets、原測試、schema 6、無新依賴/資料/API/正式部署變更。版本同步 package/lock/README。CI 結果以本 PR 最終 run 為準；未實測 Safari/iOS/Android、120Hz 或真實 staging，不聲稱穩定 60/120 FPS。下一批依實際 Demo 回饋修正，無 UI 阻擋則回到受保護 Staging 驗收。

## v0.7.9 Staging 安全驗收與版本一致性
- PR #22 已 Merge main a3671a14583d520a3ea0b6ebf4974fc3393feb00；PR Verify 47589435640、main Verify 47589600700 / Demo 47589600674 成功。無未合併 PR；使用者要求繼續，無新 UI 回饋，依上批交接回到 Staging 驗收準備。
- 發現部署後匿名 smoke 未覆蓋實際打包資產、Worker session 與 staging report 版本仍寫死 0.7.7。本批新增 staging-smoke：由當次 dist/index.html 與 dist/assets 取入口 JS、另一 JS（若有）、入口 CSS、抽樣 WOFF2；缺少必要檔案拒絕，目的地固定 staging，沿用匿名 GET/不跟隨 redirect/拒絕規則及原首頁/API 探測。只在手動 deploy 後執行，check-only 無遠端寫入或匿名探測；Production workflow 與原預設探測路徑不改。
- package.json 為版本單一來源，Worker session、StagingMetrics 顯示/JSON 與 browser mock 同步；Worker JSON import 由 Node 22 與 Wrangler bundle 驗證。API 欄位及資料模型不改，無依賴/schema/預算變更。新增 mock tests 驗證實際路徑、缺檔、公開資產拒絕、非 staging 拒絕、bootstrap/staging 差異；原測試、部署 dry run、UI 及動畫規範保留。CI 結果以本 PR 為準。
- 尚無實際 Cloudflare staging 資源、token/environment 或登入的確認；未部署、未執行遠端 check 或匿名探測。抽樣不等於完整資安或真實使用驗收。下一批優先依 STAGING_SETUP 由使用者確認獨立資源、environment、check/bootstrap，再手動部署及驗收；仍不可自行 Merge、部署正式站、要求提供密鑰。
- CI staging build 後另執行 --validate-build，以實際產物確認可選出匿名探測路徑，不讀憑證、不發網路請求。

## v0.8.0 交付候選版與跨裝置導覽
- PR #23 已 Merge main 135a3f937d332dd7218f9ee7d4956f866a815ba2；PR Verify 47590021164、main Verify 47590418195 / Demo 47590418116 成功。無其他未合併 PR。依交接，本批選定手機／平板鍵盤及導覽可用性為可在 Demo 驗證的重點；不增加大型功能，不自行 Merge 或部署 Staging/Production。
- <=900px 開啟導覽時設 dialog/aria-modal、main 與底部導覽及 toast inert，背景仍保留 DOM 與草稿，scrim 不進 Tab 順序；焦點移入關閉控制，Tab／Shift+Tab 在可見控制間循環，Escape 或關閉返回開啟按鈕，選頁則聚焦主標題，轉桌機若入口消失則聚焦標題並解除 scroll lock。原展收/光暈/主題動畫、字型、兩欄與資料層均維持，不改 CSS 或增加依賴。native 編輯與確認 dialog 保留優先權。
- Chromium Demo 增加鍵盤 Tab 雙向循環、背景 inert、兩入口焦點返回、選頁焦點、390/768/1440 breakpoint 清理；原 CI、安全/資料/動畫/大小預算保留。版本統一 package.json/lock/README，schema 6 不變。CI 結果以本 PR 為準。
- 未完成真正 iOS/Safari/Android、螢幕閱讀器、真實 Staging Access/D1/R2/雙帳號驗收。Staging 資源及 GitHub environment 尚未確認，未執行遠端 check/deploy。後續優先使用者依 STAGING_SETUP 確認獨立資源並手動 check/bootstrap；實際驗收前不得宣稱 v1.0.0 已放行。

## v0.8.1 資料完整性與遷移演練
- PR #24 已 Merge main f33f68c26aa5134d62c5d7819225a38d452e963d；PR Verify 47590776208、main Verify 47590959648 / Demo 47590959634 成功。無其他未合併 PR。依使用者繼續下一批，自行選定交付前資料完整性；GitHub connector 無法讀取 environment 清單，未確認獨立 Staging，故不觸發遠端操作。
- 新增 migration-rehearsal.test.mjs（納入現有 npm test）：建立合成 schema 5 的暫存 SQLite 檔案，關閉後備份、升級 schema 6、比對舊表所有欄位/外鍵/版本/附件索引，驗證兩帳號筆記遷移、未知建立日期、UUID、API owner 隔離及實際遷移筆記 ZIP v2 驗證；將原快照複製到獨立檔案復原並重新升級，核對原快照未變。只測附件索引，不含真實 R2 bytes。
- 追加舊 API stale revision、相同內容不新增歷史、500 筆 quota trigger 原子回滾及另一帳號仍可寫入；測試直接呼叫 workspace handler，quota trigger 例外由上層 Worker 錯誤處理，未改 API 或 schema。所有合成檔案測後清理；原 CI 不變、不增依賴、不改 UI/CSS/budget。
- 真實 D1 migration history、雲端備份復原、R2、Access、真機尚未驗收，SQLite 檔案複製不是 D1 復原方式。CI 以本 PR 為準。使用者自行 Merge，下一步優先確認 Staging 資源/environment，再依 STAGING_SETUP 手動 check/bootstrap；未批准不得部署正式站。

## v0.8.2 Aurora Sweep 與導覽頂部精修
- PR #25 已 Merge main 9c0fd25720e4a02355e76dc4c480b73d852976c8；PR Verify 47591307713、main Verify 47591462335 / Demo 47591462342 成功。無其他未合併 PR。依使用者截圖，上方移除品牌後空白過大；將既有 Workspace 標籤與展收/關閉控制合併同列、縮短上方 padding 與列間距，不新增品牌、裝飾空盒或第三欄；收合仍隱藏標籤，手機保留 44px 控制與安全區。
- 使用者選 Aurora Sweep，取代原硬邊圓形 reveal。原生 View Transition 仍作底層快照引擎，視覺改為 720ms 斜向雙柔邊 CSS mask，舊/新快照互補遮罩的過渡區露出薄荷/淡紫/淡藍漸層，暗色使用低亮度配色。無全頁 blur、WebGL、粒子或新增動畫套件；mask-position 可能觸發繪製，不能保證純 GPU 或真機 60/120 FPS。設計選擇：固定左上至右下掃掠，雙向同節奏。
- 保留快速連點最終意圖、即時 reduced motion、8.5MP 高像素成本與不支援 View Transition/mask 的標題淡入回退；新增 resize/背景分頁中止與清理。原草稿、鍵盤焦點、游標光暈、單一垂直捲動、粉圓及選取規則不變。
- Chromium Demo 增加實際 sweep CSS 動畫、快速切換後無殘留、禁用 native transition 回退、桌機/手機頂部緊湊幾何及原三輪 frame timing。維持原 JS/CSS/font budgets，無依賴/schema/API/資料變更。CI 以本 PR 為準；使用者需 Demo 驗收實際視覺與 Safari/Android/120Hz 流暢度。自行 Merge 後只發布 Demo，不部署 Production/Staging。

## v0.8.3 Aurora Sweep 操作優先與量測修正
- PR #26 已 Merge main aa489a820ccbbe86c36fc0b9220e7d56287ed36c；PR Verify 47593732471、main Verify 47594050833 / Demo 47594050775 成功。無未合併 PR。main CI job 145906810947 production initial JS raw 300225/gzip 97077、CSS raw 56312/gzip 12182 bytes；原三輪 frame median 17/0/0 ms，後兩輪存在重複 timestamp（前輪 rAF callback 可能被下一輪共用旗標復活），不可採為 FPS 證據。
- 保留使用者選定 720ms 左上至右下雙柔邊 Aurora Sweep、色帶、緊湊側欄與全部原規範。本批自行選擇操作優先：快照在非主題 pointerdown/click、鍵盤（純 modifier 例外）、wheel/touchmove/scroll、路由變更時 skipTransition，不 preventDefault、不攔截事件；主題按鈕 data-theme-toggle 保留 rapid intent 處理。所有新監聽只在轉場期間存在且清除，背景分頁不啟動 sweep。無全頁 blur、CSS 或依賴增加。
- Chromium Demo 新增暫停 sweep 後觸發 wheel/pointer/即時 reduced-motion，驗證最終主題與清理，避免自然完成造成假陽性。每輪 rAF 使用獨立陣列識別與明確 cancel，拒絕非遞增 timestamp/0 中位；新增 p95 幀間隔，保留既有最大間隔門檻。數值屬 CI 整輪操作樣本，非真機 FPS，未宣稱性能提升幅度。
- 無 schema/API/資料/CSS/budget 變更。CI 以本 PR 為準，使用者自行 Merge 後發布 Demo；實機 Safari/Android/120Hz 視覺與真實 Staging 仍待驗收，不部署 Production/Staging。

## v0.8.4 主題啟動與載入體驗
- PR #27 已 Merge main d8d78857d6a8df6960f2f2defa77cf27d188bee5；PR Verify 47595368124、main Verify 47596576633 / Demo 47596576715 成功。main job 145914846755 三輪有效整輪 rAF intervals 128/140/138、中位 17/17/17ms、p95 33/33/33ms、最大 50/50/33ms（四捨五入）、>50ms 0、非遞增 0；production initial JS 301106/97257、CSS 56312/12182 bytes raw/gzip。非真機 FPS。
- 無新 UI 回饋，延續 Aurora Sweep，自行選定深色重整啟動一致性。新增 public/theme-init.js（classic 同源腳本，head 中 %BASE_URL% 對應 Demo 與其他模式），僅讀 lesson-theme、預設亮色、storage 例外回退亮色；先套 dataset/themeBoot、背景與 color-scheme，React 初始化接手並移除暫時 inline style 與 marker，不啟動 sweep。保留原 720ms 主題切換與動態操作規範。新增一次小型同步請求，不放寬 CSP、不讀任何教材/帳號/憑證、不保證 HTTP 請求前無空白。
- measure-build 驗證每種 base 路徑並將小腳本納入既有 initial JS raw/gzip 預算；Worker 原 auth/no-store 規則保留，Staging 匿名探測納入 /theme-init.js。新增 VM 測試、Worker/探測回歸；Chromium Demo 暫緩 app JS，檢查 React 前深色背景、接手清理、正常切換與原完整測試。CI 以本 PR 為準。
- 無新依賴、CSS、schema、API 或正式資料變更；實際首屏、慢網路、Safari/Android/120Hz 仍需使用者真機驗收，Staging 未驗收。使用者自行 Merge 後發布 Demo；不執行遠端 check 或部署 Staging/Production。

## v0.8.5 高三圖文 Demo、清單優先與字級
- PR #28 已 Merge main ae0069933076a7130034a772c6bd54e17e4344dc；PR Verify 47597204110、main Verify 47597593530 / Demo 47597593633 成功。依使用者 4 項 UI 需求實作。
- 課程選普通型高中國語文加深加廣「專題閱讀與研究」，高三開設例參考 https://aade.project.edu.tw/example/4391 與 https://www.csghs.tp.edu.tw/school_day_desc/sday_1132/113-2%E8%AA%B2%E7%A8%8B%E8%A8%88%E7%95%AB/ ，課綱來源 https://www.naer.edu.tw/PageSyllabus?fid=19 。自製校園閱讀角情境、雙文本、評量表、分鏡、日曆、學習單、提示詞、範本、反思、隨手記/快速筆記及總覽紀錄；非官方教案、非真人/真實班級、不聲稱全國高三固定同一單元。固定 demo-figure 白名單生成原創 SVG data image，僅 publicDemo 渲染，保留所有外部圖片阻擋與 CSP；沒有實際短片或出版社 PDF。資料仍為記憶體 Demo，刷新重置，正式模式不植入樣本。
- 四個 collection 元件離開清除閱讀選取，延遲中的操作結束再清理；未儲存/開啟的編輯視窗保留，避免損失草稿，既有瀏覽器返回草稿測試保留。行事曆返回原月/週主入口，總覽與設定不是文件清單。列表篩選仍保留，ReaderNavigation 離開清除舊焦點/捲動記錄。
- 側欄、按鈕、列表、摘要、搜尋及閱讀正文略放大（閱讀桌機18/窄屏17px），筆記按鈕/標題/搜尋/篩選間距修正。保留 Huninn、Aurora Sweep、動效、原 budget 與 schema/API；新增圖文閱讀、再進入清單與間距/字級回歸測試，原數量及刷新測試同步。CI 以本 PR 為準；真機、實際投影、真實 Staging 尚未驗收。使用者自行 Merge，不部署 Production/Staging。

## v0.8.6 投影大字與示範圖片附件
- PR #29 已 Merge main de4a727175c465b98a4ee621b94e58137d19457d；PR Verify 47600900969、main Verify 47601119933 / Demo 47601120043 成功。main job 145929314760 production JS 301897/97661、CSS 56584/12234 bytes，CSS budget 57000；Demo 三輪 rAF 中位17/17/17ms、p95 67/67/50ms、>50ms 9/9/7、最大117/117/100ms，較先前合成量測差，不宣稱效能提升或實機 FPS。
- 自行選擇投影需求深化：ReaderToolbar 更多操作加入投影大字 toggle，僅當前 reader-panel / note-reader，正文22–28、表格18–24px、段落標題1.2em；離開卸載即清理，不影響編輯或 print（@media screen），不新增持久偏好。保留原清單導覽、粉圓與 Aurora Sweep。
- Demo 教材與影片分鏡各加一份真正 PNG File（800x450），第一回讀取才 lazy import 並將固定原創 SVG 轉 PNG，使用既有記憶體 files/縮圖/原圖/下載/刪除流程；同 id 共用 Promise，刪除不重建，刷新恢復。僅 publicDemo，無網路、無 API/CSP/schema 變更。固定圖 data URI 快取最多5種，避免重複編碼。非實際影片或出版社 PDF。
- Chromium 增加投影切換與320/390/1440檢查、預置 PNG 縮圖/原圖/下載連結（攔截 anchor，不聲稱實際存檔）、刪除後不重建，保留原上傳與圖像測試。維持原 CSS/JS/font budget，CI 以本 PR 為準。實際投影、Safari/Android/120Hz、Staging 未驗收，不部署 Production/Staging；使用者自行 Merge。

## v0.8.7 正文優先編輯器
- PR #30 已 Merge main cb2dff1c44ec63957c82705ad408f73a2a86a679；PR Verify 47601808038、main Verify 47616134170 / Demo 47616134131 成功。使用者提供編輯器與總覽截圖，要求縮短標題/分類/標籤、減少操作列、增加正文面積、移除本週備課紀錄、改善間距及搜尋開源動效。
- 共用 MarkdownEditor 短欄位預設隱藏完整工具列與 footer，保留文字輸入、格式與匯入展開、byte 限制與確認；正文保留完整工具列、高度桌機300–680px/窄屏260–520px（視窗相對）、17px 文字。Lesson/Resource/Planner 的分類、標籤、關聯、時間等放入原生 details，預設收合。儲存、取消保留在固定操作列，原匯出、另存、重新讀取、刪除、收藏等依功能放更多；原操作 handler、草稿、資料與確認不改。筆記沿用共用正文尺寸。移除總覽 DemoOverview 引用，保留各文件圖文、快速開始與 hero，增加16px區塊間距；新 CSS 由 lazy EditDialog 引入，保留初始 budget。
- Chromium 增加1440px編輯幾何、更多/資料展收、總覽移除、既有320px格式及縮短視窗儲存回歸；CI 以本 PR 為準。開源動效候選 Motion layout/shared element、Motion Primitives、Anime.js stagger/spring、Animate.css 微動畫；先供使用者挑選，不安裝新套件、不改 Aurora Sweep。實際視覺、真機、投影及 Staging 仍未驗收。使用者自行 Merge，不部署 Production/Staging。

## v0.8.8 Aurora Motion II
- PR #31 已 Merge main d47b3acf85de612fefcd5103b10cb939362aed0f；PR Verify 47617448749、main Verify 47617754727 / Demo 47617754740 成功。main job 145981672284 production initial JS 301786/97594、CSS 56902/12309 bytes（raw/gzip），Demo 三輪 median17/17/17、p95 50/50/67、max83/100/117ms、>50ms 4/8/8。不是實機 FPS。使用者同意 A+B+E，明確要求每批檢查動畫流暢與網頁速度。
- A: native modal 即時開啟，桌機由焦點來源近似位置/比例變形至完整編輯器260ms，窄屏/短視窗140ms輕量淡入，不延遲關閉/確認/焦點。B: 桌機側欄單一臨時共享選取背景從上一連結到目前連結270ms，僅 transform/scale，結束移除並還原 active 樣式；手機仍直接選取並關閉抽屜。E: native details 語意立即改變，桌機且高度差≤360px時190ms緩出收合，有限 height layout，不使用持續 spring loop；窄屏/短視窗直接展收。所有 transient 動效在輸入、resize、偏好或可見度改變時可中止、清理，無每幀 React state，維持 Aurora Sweep、高成本 8.5MP 回退、無新套件。關閉 modal 不做反向 morph；收合是近似彈性緩出，非物理 spring。
- CI 原三輪 sweep/collapse 門檻由 max1500ms 收緊到 median≤34、p95≤150、max<350ms，新增桌機編輯操作獨立 rAF/longtask 樣本、共享背景與 modal/disclosure 動畫存在、reduced-motion 回歸。保留所有舊 build caps，額外記錄 lazy JS/CSS（僅報告）。門檻僅防嚴重退步，不宣稱 60/120FPS；每批檢查 CI 指標、比較上一版，超預算或失敗先修正，不自行放寬。CI 以本 PR 為準。
- 無資料/API/schema、依賴、正式環境變更。真實裝置、Safari/Android/120Hz、投影及 Staging 未驗收；使用者自行 Merge 後發布 Demo，不部署正式/Staging。

## v0.8.9 動效互斥與速度回歸
- PR #32 已 Merge main 2ebc0dc33de72dc9035a3ccf7d25b6c594542e08；PR Verify 47618376681、main Verify 47618991215 / Demo 47618991196 成功。main job 145985554518 production initial JS 305150/98622、CSS 56851/12297、lazy JS 273448/92719、lazy CSS 2024/760 bytes raw/gzip；staging lazy JS 277957/95058。受限網路/CPU shell2632、FCP2632、note424ms（v0.8.7 2665/2676/821ms）；Demo 三輪 median17/17/17、p95 67/50/67、max83/83/100ms、>50ms 12/5/7，編輯92 intervals median17/p95 17/max233/>50ms 1、longtask報告0（未 drain 待修正）。合成測試未證明真機速度提升。
- 自行選定動效效能精修：移除整塊內容容器/quick-grid/settings入場，僅標題200ms、可見且≤半 viewport 高的 hero 180ms；共用 transient 管理，主題快照與 modal 開啟前清理所有暫時動效，dialog teardown/更多操作關閉清理內部展收，blur/輸入/resize/visibility/reduced motion 中止，WAAPI 失敗安全復原，清除不用的 nav-select keyframes。保留 Aurora Sweep 720ms、共享背景、modal morph、短距離收合、草稿/確認；無新動畫、依賴、schema/API/資料變更。
- Chromium 增加暫停共享背景後主題清理、限定小區域、快速收合及 modal teardown、longtask takeRecords 與支援檢查。受限環境速度 gate shell/FCP≤5000ms、note≤2500ms；lazy JS raw/gzip≤320/110KB、lazy CSS≤12/4KB（不含原獨立 font CSS），原初始容量、動畫門檻全保留。這些是防嚴重退步門檻，不代表目標 60/120fps。CI 以本 PR 為準，未實測真機或 Staging。使用者自行 Merge；不部署 Production/Staging。

## v0.9.0 側欄放大、字型啟動與 Demo 修復
- PR #33 已 Merge main c5012b4271a851740520ac01c1478ccd58c3ab01；PR Verify 47619590733、main Verify 47623709255 成功，但 Demo run 47623709341 build job 146000292918 的 Verify demo isolation and UX 因 EDITOR_INTERACTION_METRICS nonIncreasing=1（97 intervals, median17/p95 17/max250ms）失敗；部署跳過。不是 Merge 失敗；未驗證實際非遞增值為相同或倒退，修正相同 timestamp 去重並保留負值失敗，不繞過真正異常。main Verify job 146000292512 production initial JS 304775/98514、CSS 56775/12268、lazy JS273480/92719、CSS2024/760；受限 shell2473/FCP2488/note711ms；Demo p95 67/67/67、max117/117/133ms，編輯 p95 17/max283ms。未宣稱效能提升。
- 使用者圖1：shared highlight 偏位/雙背景。改獨立 absolute clipped layer，以自身實際 rect/offset 尺寸轉座標，限制起訖均可見且在 sidebar 內，隱藏原背景時暫停 CSS transition、恢復後再啟用；鍵盤 focus-visible/捏合放大/拖曳時直接選取。resize/viewport/scroll/ResizeObserver/欄寬清理；手機原選取保留，無新動畫套件。Chromium 模擬放大 CSS viewport 1100×700 DPR1.5，中途凍結幾何檢查及 breakpoint 720→1440；實際瀏覽器 125/150/200/400% 待驗收。
- 使用者圖2：原 fonts 在 idle 載入必然有 fallback→Huninn 風險。改 React 初始 shell 先 hidden 並 flushSync render，立即 import 既有獨立 font CSS、document.fonts.load 首屏文字 Unicode 子集（不預載全部222檔），ready 後顯示。1400ms 自應用啟動起 deadline 或失敗時鎖定系統 fallback 至刷新，不讓遲來字型替換；無新增 font/CSP/budget。首屏可能短暫無文字；未涵蓋後續新字或真實慢網路視覺。Chromium 新增正常冷載入/重整、故意停住字型與晚到 fallback 不換字，慢網路 shell 計時改真實 reveal。
- 共用 summarizeFrames 合併完全相同相鄰 rAF 時間戳並記錄 duplicateTimestamps，倒退或無效時間仍失敗、長間隔保留，新增單元測試。原初始/lazy/字型/速度/幀時間 gate 不變；CI 以本 PR 為準。使用者自行 Merge 後需確認 main Verify 與 Demo publish；未部署 Production/Staging，真機/投影未驗收。

### PR #34 同批 CI 修正
- 首次 Verify 47624318753/job 146002222679：unit、production build、受限網路 smoke、Demo build、FONT_STARTUP、原動效與新增 1100×700 DPR1.5 裁切/720 breakpoint 檢查均執行成功；在 browser-smoke.mjs line 267 切回1440px後呼叫僅適用手機的 route helper，找不到「開啟導覽」而中止。修正 helper 依900px media query 選擇抽屜或桌機直接導覽，驗證抽屜語意及清理、桌機選取狀態；保留原全部效能與 UI assertions，不跳過其餘測試。
- 首輪 production initial JS 306579/99081、CSS56775/12268 bytes，受限 shell4002/FCP4016/note1810ms、fontStatus fallback；上一版2473/2488/711ms。仍在 gate 內但速度退步，後續優先研究更輕量的首屏粉圓預載，不把通過預算當作改善。Demo 三輪 P95 67/67/67ms。未確認完整 CI 或真機結果；維持 v0.9.0 與 PR #34，使用者自行 Merge，未部署。

### PR #34 第二次 CI 修正
- Verify 47627347835/job 146011726055：unit、production build 及容量通過；production Chromium responsive and synthetic performance smoke 在 line 379 首次導覽尚無 documentElement 時讀 dataset，引發 TypeError，未取得速度數據，Demo 及後續檢查尚未執行。統一 fontVisible poll，必須具備 html/root/h1、實際可見及有效 fontStatus 才通過；正常/延遲/恢復重整額外確認 performance.timeOrigin 已更新，避免舊頁面假陽性；主題啟動等待亦防空節點。不捕捉或忽略一般 JS 例外，不延長既有等待與效能上限。僅改測試與交接，不改正式程式、版本或部署；完整 CI 尚待重跑。

## v0.9.1 字型預載與首屏等待
- PR #34 第三輪 Verify 47636270384 成功，Merge main 7831c91757eba03c0aaa5b323e8732051dcb3842；main Verify 47637408796 / Demo 47637408787 成功。main job 146043675598 production JS306579/99081、CSS56775/12268、font CSS110409/38395、lazy JS273480/92732、lazy CSS2024/760 bytes，222 font files/WOFF2 2473240 bytes。慢網路 shell3924/FCP3868/note1770ms、fontStatus fallback；v0.8.9 2473/2488/711ms，退步須優先處理。Demo 三輪 P95 50/50/50、max67/83/67ms、>50ms 3/2/2、median17，editor87 intervals P95 17/max233ms，無非遞增 timestamp，非真機 FPS。
- 自行選擇降低字型啟動成本：measure-build 在原 gate 通過後，從實際 hashed fonts CSS 的 unicode-range 與本機 WOFF2 檔案尺寸，針對固定公開首屏字元選最多2個高覆蓋子集（總≤48000 bytes），加上既有 font CSS preload；同源、正確 Demo base、crossorigin，font hints low priority，不讀私人文字、不新增資源或依賴，不預載全部222檔。保留原動態 fonts import / fallback / CSP，無額外 runtime code path 用於 hints。原 font CSS/WOFF2 容量單獨計量，提前請求可能競爭頻寬，待 CI 實測。
- 保留1400ms 自應用啟動字型等待上限，另加 navigation 3200ms 軟截止（已耗時過長則立即回退），縮短慢網路追加等待；本頁 fallback 鎖定避免晚換字，可能提高慢網路 fallback 比例，不宣稱全部情境必定顯示 Huninn。新增 fontWaitMs 數據。測試單元驗證 base、範圍、來源/尺寸限制，Chromium 阻塞 app JS 驗證實際提前請求，保留正常重整/故意停住字型/回復及全部原效能 gates。無新增動畫或資料/API/schema/CSP/預算變更。CI 以本 PR 為準；真機、實際瀏覽器 zoom、投影、Staging 尚未驗收。使用者自行 Merge，不部署 Production/Staging。

## v0.9.2 字型請求優先序與首屏效能
- PR #35 Verify 47638483624、Merge main f1703764608adc39a0f5b51085d98b50c51922df、main Verify 47638732754 / Demo 47638732706 均成功，無未合併 PR。main job 146047960646 production initial JS306693/99127、CSS56775/12268、font CSS110409/38395、lazy JS273480/92733、lazy CSS2024/760 bytes raw/gzip，fontFiles222/WOFF2 2473240，實際預載單一 huninn-122 WOFF2 42028 bytes、覆蓋固定首屏41字元。慢網路 shell4067/FCP3908/note1914ms、fallback/wait154ms，相較 v0.9.0 3924/3868/1770ms 未改善；三輪 median17、P95 67/67/67、max117/117/117、>50ms 11/10/8；editor median17/P95 17/max283ms。單次合成測試，不證明因果或真機FPS。
- 自行選定回退無效預載：移除 v0.9.1 HTML font hints 及其已無用途的生成器/單元測試，build gate 改禁止 font CSS 進入 initial manifest 或 HTML 提前引用 font CSS/JS/WOFF，保留獨立 font budget、原222檔、所有其他 JS/CSS budget。主程式先下載，再依原首屏字型路徑準備 Huninn；1400ms/3200ms 時間上限不放寬，若剩餘<250ms直接固定 fallback，不 import fonts。其他情況仍嘗試載入，已開始的 import/字型請求不能保證取消。記錄 fontReason ready/deadline/timeout/error、waitMs 與初始/筆記載入後字型請求數。可能增加極慢網路 fallback 機率，正常載入仍使用 Huninn；不宣稱已加速。
- Chromium 替換原 preload 存在測試為 app 阻塞時零字型流量，故意延遲至3300ms 驗證 fallback 無請求及正常刷新恢復；原冷載入、重整、字型停住、晚換字防護、動畫、草稿、資安、響應式、速度 gate 保留。無新依賴、動畫、API、schema、資料、CSP/正式部署變更。CI 以本 PR 為準；真機、實際 zoom、投影與 Staging 未驗收，使用者自行 Merge。

## v0.9.3 模組責任與首屏依賴精修
- PR #36 Verify 47639577382、Merge main f6a289cebda40f7fd01d801cbaa5c71bb36bf071、main Verify 47639910118 / Demo 47639910060 全數成功，無未合併 PR。main job 146051681186 production initial JS306807/99176、CSS56775/12268、lazy JS273480/92761、CSS2024/760、font CSS110409/38395 bytes；慢網路 shell3224/FCP3244/note2189ms、fallback timeout/wait846ms、初始7/到筆記10次字型請求；v0.9.1 4067/3908/1914ms，首屏改善但筆記較慢。三輪 median17/P95 33/33/33/max50/50/50ms、>50ms 1/0/0；editor P95 17/max233ms。單次合成非實機證明。
- 使用者詢問資料夾分類是否有助協作，非明確要求大搬移。自行選定小範圍、有實際依賴效益的起點：將 plannerPages/Kind 純設定抽至 src/features/planner/pages.ts，App/Planner 直接引用，plannerApi 仍保留相容 re-export；App 不再為路由設定靜態載入 plannerApi、其相依的 lessonApi/Demo 記錄。新增 docs/PROJECT_STRUCTURE.md 說明現況與漸進式目標，其他檔案不搬移。Vite generateBundle 驗證實際 static entry chunk graph（遞迴 imports、只檢查 renderedLength>0），禁止完整文件功能/API/Demo samples，單元測試涵蓋 dynamic vs static、循環、Windows 路徑與 tree-shaken。原 lazy/initial/font 等 gate 不變，可能改變 chunk 分布，待 CI 驗證。
- 字型補充：import fonts CSS 返回時若已過原 deadline 或頁面已決定備援，不再追加明確 document.fonts.load；已開始的請求或 CSS 自動載入不能保證取消。原等待時間與固定 fallback 不變。無新依賴、動畫、UI、資料/API/schema/CSP 變更。實際加速須新 CI 與真機確認，未驗收 Staging/Production、投影與實際 zoom；使用者自行 Merge。

## v0.9.4 筆記編輯按需載入
- PR #37 Verify 47640446215、Merge main dd21cd561734cf37d0bdda19b717ba11e1a9a17f、main Verify 47641155068 / Demo 47641155047 全數成功，無未合併 PR。main job 146055627203 production JS303111/97893、CSS56775/12268、lazy JS277664/94909、lazy CSS2024/760 bytes；受限 shell3310/FCP3264/note855ms、fallback timeout560ms、font requests1/1；v0.9.2 3224/3244/2189ms，筆記明顯改善但首屏小幅退步。三輪 median17/P95 50/50/50/max100/100/83ms、>50ms 7/4/5；editor P95 17/max300ms。單次合成量測不代表真機。
- 自行選定筆記功能小批分類及按需載入：src/features/notes/NoteEditor.tsx 提取原視窗/Markdown editor，CloudNote 動態 import，草稿/確認/儲存/讀取/列表/導覽等邏輯仍在原元件；首次等待顯示既有 skeleton 與取消，ChunkBoundary 處理載入失敗，未修改其他頁編輯器。workspaceApi 直接引用 apiClient/demoMode，不為錯誤類別與 demo flag 載入 lessonApi。Vite 驗證筆記清單靜態 graph 不含 editor/preview，單元測試涵蓋 transitive import；Chrome 檢查清單及讀者無 NoteEditor request、首次新增按需載入/取消並記錄 coldEditorMs，原筆記編輯回歸保留。首次編輯可能增加延遲，未驗證 chunk 分布或加速效果。
- 無新增依賴、動畫、API/schema/資料/CSP 或預算放寬；原全部容量、速度、幀時間、資安與草稿測試保留。真機、實際 zoom、投影、Staging 尚未驗收；CI 以本 PR 為準。使用者自行 Merge，不部署 Production/Staging。

## v0.9.5 教案編輯按需載入
- PR #38 Verify 47642113967、Merge main edac569e4edde4f9b391c3feb8b7862210f08e4c、main Verify 47642545186 / Demo 47642545105 全數成功，無未合併 PR。main job 146059967132 production JS303194/97923、CSS56775/12268、lazy JS279044/96312、lazy CSS2024/760 bytes；受限 shell3269/FCP3260/note429ms、fallback timeout648ms、font requests1/1；v0.9.3 shell3310/FCP3264/note855ms。Demo 首次筆記編輯317ms/1 request；三輪 median17/P95 50/50/50/max67/83/83ms，editor P95 17/max300ms。單次合成測試，非真機保證。
- 延續筆記分類，自行選擇教案編輯 UI 拆分為 src/features/lessons/LessonEditor.tsx，原 JSX、欄位與操作保留，LessonLibrary 管理所有草稿、資料、確認及導覽。首次載入使用現有 Skeleton、取消及 ChunkBoundary；首次編輯可能延遲，其他功能不變。新增 Rollup 靜態教案依賴 gate 及傳遞依賴測試、Chrome 首次讀者無 LessonEditor 請求/編輯後有請求/取消及耗時紀錄。原動效及其測試不放寬；更新目錄指南。
- 無新增依賴、動畫、API/schema/資料/CSP、正式部署或預算放寬。CI 以本 PR 為準；未確認新版速度及真機、實際 zoom、投影、Staging，使用者自行 Merge。

## v0.9.6 教材與影片編輯按需載入
- PR #39 Verify 47643098365、Merge main e9aed5885211729edfb73509d9af61e8fc33d1dc、main Verify 47644574159 / Demo 47644574153 全數成功，無未合併 PR。main job 146066433500 production initial JS303332/98005、CSS56775/12268、lazy JS281181/97917、lazy CSS2024/760 bytes；staging lazy JS285313/99979。受限 shell3276/FCP3244/note739ms、fallback timeout684ms、font requests1/1；v0.9.4 3269/3260/429ms，筆記回升。Demo 首次筆記312ms、教案321ms，各1 request；三輪 median17/P95 34/33/33/max50/83/67ms，editor P95 17/max200ms。單次合成非真機保證。
- 自行選定教材、影片共用 ResourceEditor 拆至 src/features/resources/ResourceEditor.tsx，保留原 JSX、欄位、資料操作；ResourceLibrary 持有草稿、確認、附件、關聯教案與原上傳壓縮/安全 HTTPS 邏輯，透過 props 傳遞，僅 file input ref 移到視窗內。首次編輯等待可取消，使用既有 Skeleton/ChunkBoundary。建置統一 note/lesson/resource graph 檢查且入口禁止 editor/preview；單元測試靜態傳遞與入口違例，Chrome 驗證教材首次閱讀未請求、首次編輯請求與耗時、影片共用 chunk，原附件流程測試保留。首次編輯可能額外等待，未證明新版加速。
- 無新增套件、動畫、CSS、資料/API/schema/CSP 或正式部署，原容量/速度/幀時間/草稿與資安 gate 不放寬。CI 以本 PR 為準，真機、實際 zoom、投影及 Staging 未驗收；使用者自行 Merge。

## v0.9.7 介面空間與分類管理精修
- PR #40 Verify 47645388446、Merge main 045ea4d1a1d3f30ad47c067643f94e4c903d07e1、main Verify 47646660070 / Demo 47646660069 成功。job 146073071167 production JS303318/98002、CSS56775/12268、lazy JS282920/99332、lazy CSS2024/760 bytes；慢網路 shell3225/FCP3264/note2431ms、fallback timeout782ms、字型7/10 requests，筆記接近2500ms上限；三輪 median17/P95 67/67/67/max100/100/117ms、editor P95 33/max283ms、教材首次編輯324ms。合成量測退步，後續須優先改善，非真機保證。
- 使用者圖1首頁多餘捲軸：#root flow-root 防 margin collapse，桌機 sticky sidebar min-height 扣除外框2px邊線（100dvh-34px）；不隱藏 document overflow。新增 1440×900、1920×1080、短視窗及手機檢查。圖2更多：編輯器改 compact absolute menu，桌機向下、手機向上，原按鈕不全寬、不推擠正文；Escape、外部 pointerdown、操作後關閉，讀者手機更多也取消整行展開。圖3：所有教案/教材/影片/Planner 標題與標籤使用 PlainField，維持原 bytes 上限與原字串，分類用 CategorySelect，僅正文和筆記保留完整 Markdown。原資料欄位 _md 不改名，既有 Markdown 標題閱讀相容保留。
- 工作台設定分類 CRUD：獨立 private workspace_categories schema 7、GET/PUT /api/categories、owner JWT/帳號 pin/same-origin/CSP 沿用，JSON/名稱/100個/512 bytes限制及 revision CAS。未建清單從既有文件分類（最多100個合法名稱）取得初始選項，第一次修改後明確保存；改名/刪除只改選項、不批量改寫既有文件，既有分類可保留。Demo 記憶體、正常刷新重置。分類請求僅設定/編輯時發出，失敗保留原值，原資料操作無改動。新增 SQLite 私有及衝突、驗證、migration 7、瀏覽器設定操作/選單/純欄位/正文格式匯入/空間測試。新版 health 需 schema 7，正式/測試環境尚未執行 migration。ZIP v2 仍備份文章中的分類，但獨立分類清單尚未納入備份還原，下批補；實際瀏覽器、真機及 Staging 待驗收。
- 本批優先使用者 UI 問題，原規劃 Planner editor 拆分暫緩；原效能限制不放寬、無新套件，CI 以本 PR 為準。使用者自行 Merge，不部署 Production/Staging。

- PR #41 第一輪 Verify 47648747139 / job 146079687471：npm test、production build、一般 Chromium、Demo build 全過，Demo 在 1440×900 HOME_HEIGHT 失敗，後續 audit、migration 與 staging 未執行。production 初始 JS303659/98107、CSS56658/12251、lazy JS289736/102854、lazy CSS3359/1282 bytes；慢網路 shell3254/FCP3284/note451ms、fallback timeout554ms，動畫本輪尚無量測。第二輪在同一 PR 修正桌機首頁 padding/hero/卡片/段落間距，移除舊右欄 1151–1400px 單欄覆寫，新增 1280×900 驗收及 HOME_GEOMETRY（各區塊實測高度、位置、scrollHeight）診斷。保留原 1440×900、1920×1080、短視窗正常捲動斷言，不隱藏 document overflow、不改效能 budget。第二輪 CI 待驗證。

## v0.9.8 ZIP v3 分類備份與安全合併
- PR #41 第二輪 Verify 47649274586 成功，Merge main ebf0a8f9fa640d2ee588a4685d7df53fe53932f8、main Verify 47650239485 / Demo 47650239398 成功。job 146084368890 production initial JS303659/98110、CSS56836/12291、lazy JS289736/102839、lazy CSS3359/1282 bytes；staging lazy JS294093/105084，gzip 接近110KB上限。慢網路 shell3340/FCP3156/note808ms、fallback deadline/0ms、字型0/0；相較 v0.9.6 3225/3264/2431ms，筆記改善而首屏略退步。三輪 median17/P95 67/67/67/max100/100/83ms；editor P95 17/max267ms。HOME_GEOMETRY 1440×900、1280×900、1920×1080 scrollHeight 分別900/900/1080，短視窗可捲動；CATEGORY_SETTINGS / PLAIN_FIELDS 成功。合成數據非真機保證。
- 補 v0.9.7 缺口：ZIP manifest v3 必含 categories:string[]（不含來源 owner/revision），保留未使用及空選項，仍驗證 v1/v2。匯出前後讀取分類與 inventory，revision 或內容差異拒絕；非原子快照，仍須停止其他裝置編輯。還原先檢查文件容量、合併目標分類（同名精確去重、保留目標順序/選項）、100個上限，再依目標 revision CAS 保存；revision 0 推導清單先固化（含空），避免匯入舊文章分類自動變新選項。v1/v2 不修改分類設定；v3 無新選項且已保存時不寫。分類寫入先於文件副本，衝突停止，不覆蓋舊文件。中斷可能留下已合併分類或部分文件，原 log 保留，不承諾跨資源交易/自動回滾。設定頁同步 category event，驗證保存回應；新增 ZIP 舊版/空/非法/容量、SQLite 兩帳號與 revision 衝突測試。schema 7/API/安全政策不變，無新增套件、動畫、CSS 或容量放寬。
- 本批自選優先補資料保護；完整 ZIP 實際下載/上傳、Staging/Production、真機未驗收。CI 以本 PR 為準；使用者自行 Merge，不部署 Production/Staging。

## v0.9.9 規劃編輯按需載入與樣式清理
- PR #42 Verify 47651178529、Merge main 0af487867e9fe65453d31ebecb87b8921a6c413a、main Verify 47651387101 / Demo 47651387129 全部成功。job 146088015574 production initial JS303662/98107、CSS56836/12291、lazy JS291172/103418、lazy CSS3359/1282 bytes；staging lazy JS295529/105634。受限 shell3243/FCP3260/note798ms、fallback timeout431ms、字型1/1；三輪 median17/P95 67/50/50/max100/83/83ms，editor P95 17/max250ms。合成非真機保證。
- 自選延續模組責任：PlannerEditor 移至 src/features/planner/PlannerEditor.tsx，五類共用按需載入，原 Planner 持有草稿、日期、關聯教案、確認、儲存、範本套用及提示詞複製。首次載入使用既有 Skeleton/ChunkBoundary 與取消。建置將 Planner 加入 static graph gate，單元測試與 Chromium 首次課程編輯耗時/五類共用 chunk/純欄位測試；原全部操作與速度 gate 保留。
- 全部 MarkdownEditor 現只用於正文（原 maxBytes 大欄位），刪除 compact tools state/條件分支及已無引用的 compact CSS，保留 Markdown 正文格式、匯入/匯出/預覽與 bytes 驗證。保留仍使用的 .compact-editor 純欄位外框。備份專用 CSS 從 style.css 移至 src/features/settings/backup-panel.css 並由 BackupPanel import；保留全站 [hidden]、print styles 及其餘樣式。無新增套件、動效、schema/API/資料或效能門檻放寬。首次 planner editor 可能增加等待，CSS/chunk 實際容量及真機效能待驗證；實際雲端備份、Staging/Production 未驗收。使用者自行 Merge，不部署 Production/Staging。

## v0.10.0 共用更多選單與樣式整理
- PR #43 Verify 47652401324、Merge main 34b0b7a8a3a8a21fd12a5a45d20e4fb23f311364、main Verify 47654240436 / Demo 47654240370 全數成功。job 146096911908 production initial JS303574/98070、CSS56325/12184、lazy JS292728/104683、lazy CSS3192/1375 bytes；staging lazy JS297085/106818。受限 shell3280/FCP3260/note441ms、fallback timeout610ms、字型1/1；三輪 median17/P95 50/50/33/max83/83/67ms，editor P95 17/max200ms；首次 planner 編輯321ms/1 request。相較 v0.9.8 首屏略慢、筆記及動畫量測改善，非真機保證。
- 自選小批共用元件整理：MoreActions.tsx 統一 ReaderToolbar/EditorMore，保留 native details/summary、原 class/文字/icon尺寸、既有動效與各 action。外部 pointerdown 僅開啟期間註冊（toggle/卸載清除），Escape 在選單內攔截並還原焦點，操作後關閉不搶走已轉移至外部的焦點，點外部不強制焦點回跳，busy 禁止開啟但可關閉；DOM contains 防 portal 內 action 被誤認為選單 action。保留讀者 projection ref 與原編輯 modal/draft。Chrome 新增兩種選單 Escape/焦點、外部 pointer、編輯視窗不被關閉，原幾何/投影/確認與效能測試保留。右欄已不存在，移除舊 right-panel/right-toggle/right-resizer/focus-drawer-header 專用 CSS，保留仍使用的 focus-card、手機 safe-area。未搬動 motion.ts，下一批再整理動效生命週期。
- 無新依賴、動畫、schema/API/資料、正式部署或預算放寬；實際打包與新版 CI 待驗證，真機觸控/鍵盤、Staging、雲端備份未驗收。使用者自行 Merge，不部署 Production/Staging。

## v0.10.1 動畫生命週期與效能整理
- PR #44 Verify 47655468037、Merge main afc45a7876a8facdaeb708586a7bdc9d78031d10、main Verify 47655907154 / Demo 47655907108 全數成功。job 146102121304 production initial JS303574/98063、CSS56012/12118、lazy JS292601/104626、lazy CSS3192/1375 bytes；staging lazy JS296959/106855。受限 shell3271/FCP3260/note533ms、fallback timeout660ms、字型1/1；三輪 median17/P95 33/33/33/max67/67/50ms、editor P95 17/max200ms。READER_MORE_DISMISS / EDITOR_MORE_DISMISS 通過。合成非真機保證。
- 自選小批動效整理：src/motion/interruptions.mjs 單一全域暫態 WAAPI 中斷 scope，原每動畫各 8 種 listeners 改為整組活躍動畫共用 8 種，第一個註冊/最後一個停止時釋放，保留原 capture/passive 與所有事件類型；cancel finally cleanup，重複 stop 安全。matchMedia lazy singleton 共用，原 spotlight/主題及 nav geometry 特殊中斷規則保留；未改動任何 keyframes/時長/easing/視覺、React 路由或 CSS。單元驗證 listeners 數與8種事件及重複週期；Chromium 暫停導航動畫後 wheel 清理/重新導航、暫停 disclosure 後 keydown 清理 overflow 保留 open，原 theme 排斥、zoom、reduced、快速反轉與 teardown 保留。實際效能改善待 CI，不能從監聽數推論 FPS。
- 無新增套件、動畫、CSS、schema/API/資料、正式部署或預算放寬。真機、Safari/Android、投影、Staging 與實際雲端備份尚未驗收；使用者自行 Merge，不部署 Production/Staging。

### PR #45 第一輪 CI 修正
- Verify 47656630322/job 146104449731：npm test（新增8種中斷/重複註冊單元測試）、production build、一般 Chromium、Demo build 與 Demo 原主題/首頁/分類/讀者及 MOTION_EXCLUSION 均通過；在 browser-smoke.mjs:333 新增的 theme 完成後再次要求 nav-shared 出現的測試逾時25秒。未能確認是幾何、focus、scroll 中斷或輪詢時序，不能宣稱正式動畫故障或無故障。production JS303747/98193、CSS56012/12118、lazy JS292601/104682、lazy CSS3192/1375 bytes；受限 shell3247/FCP3260/note467ms，fallback timeout579ms、font1/1；Demo 三輪 P95 50/50/50、max100/67/83ms，median17，較 v0.10.0 P95 33 退步。editor/資安/migration/Staging 後段尚未執行。
- 同一 PR 修正新增的重複 route 測試：保留原已通過的 nav-shared/theme exclusion 及後續 zoom/responsive 清理、原 reduced/快速反轉/modal teardown；改以實際可見且暫停的 disclosure WAAPI 連續兩輪測試共用 scope 的 keydown/wheel 中斷，確認事件發送前存在動畫與 overflow:hidden、發送後立即 idle、清除 dataset/overflow、視窗與 disclosure 仍開啟，再關閉重複註冊。不只等待動畫自然結束；原8種事件單元測試、效能門檻及所有正式程式不變。此為不同層級的中斷驗收，非新增的特定 route 轉換測試；原側欄驗收仍保留。第二輪 CI 待確認，未部署。

### PR #45 第二輪 CI 修正
- Verify 47657420390/job 146106952398：單元、production build、一般 Chromium、Demo build、MOTION_EXCLUSION、NAV_ZOOM、EDITOR_INTERACTION_METRICS 及 EDITOR_MORE_DISMISS 均過；新增 disclosure 在 browser-smoke.mjs:368 等候 open+data-interaction-motion 逾時25秒。該測試緊接 Emulation.setEmulatedMedia features:[]，可能遇到 MQL change 排程或190ms 動畫在 CDP 輪詢間消失，log 未能證實確切原因。production JS303747/98193、CSS56012/12118、lazy JS292601/104682；shell3252/FCP3268/note458ms、fallback timeout566ms、font1/1；三輪 P95 83/67/67、max133/100/133ms、median17，較 v0.10.0 P95 33 明顯退步；editor P95 17/max283ms、longTasks0。原 gates 通過但資安/migration/Staging 後段未執行。
- 第三輪同 PR：把新增兩次真實 disclosure 中斷移到 reduced-motion 模擬之前；同一 Runtime.evaluate task 直接點 summary、取得實際 WAAPI animations、pause、發送 keydown/wheel、斷言 idle/overflow 還原/open/dialog 不變，若未啟動立即失敗且列印媒體、幾何、動畫與 document 狀態，不延長等待或略過動畫。原 reduced-motion 獨立驗收，明確設定 no-preference 並等 matchMedia + 兩個 rAF；原快速反轉及 modal teardown 同樣採即時 freeze，不再跨 CDP 輪詢短動畫。正式程式與容量/速度/幀時間 gates 不變，仍待第三輪 CI；未部署。

## v0.10.2 長篇閱讀渲染隔離
- PR #45 已 Merge main 707ad52acb7b77b04332521e81d0eeb0ab80c1c9，main Verify 47658153027 / Demo 47658153071 成功；job 146109322929 production initial JS303747/98193、CSS56012/12118、lazy JS292601/104682、lazy CSS3192/1375 bytes；staging lazy JS296959/106826。受限 shell3249/FCP3260/note455ms、fallback timeout588ms、字型1/1；editor P95 17/max183ms、longTasks0、MOTION_SCOPE 通過。合成非真機保證。
- 自選小批長篇閱讀效能：原 MarkdownPreview 每次更新目錄 query/page/headings 都重新執行 ReactMarkdown，內部新建 table/image 等元件定義。以 memoized MarkdownBody 隔離正文 value 及穩定 ref，目錄變更不需重新解析正文，避免搜尋及分頁重建寬表格 DOM、丟失水平捲動位置；正文 value 改變仍正常渲染，既有 heading 收集/重名/跳轉、safeLink、skipHtml、外部圖限制、Demo 圖、GFM、列印與編輯預覽全部保留。不新增全域快取、不儲存私人正文。
- Chromium 在原 85 標題合成筆記測試中增加表格 DOM identity 及非零 scrollLeft 在翻頁與搜尋後保留的斷言，保留所有原長篇、響應式、動畫、安全與容量門檻。無新增依賴、CSS、動畫、API/schema、資料及正式部署變更；CI 以本 PR 為準，未量測長篇解析耗時或真機 FPS，Staging/Production、實際雲端備份與真機仍未驗收。使用者自行 Merge，未部署。

## v0.10.3 收藏操作與檔案取消修正
- PR #46 已 Merge main 064f8ff42b792e0c4edded442274efb107c362a4；main Verify 47660323872 / Demo 47660323870 成功。job 146116132951 production initial JS303747/98200、CSS56012/12118、lazy JS292687/104710、lazy CSS3192/1375 bytes，staging lazy JS297045/106886。受限 shell3253/FCP3268/note458ms、fallback timeout548ms、font1/1；editor P95 17/max283ms、longTasks0；LONG_READER 保留寬表格 DOM 與捲動。合成非真機量測。
- 依使用者回饋：教材/影片原收藏藏在編輯更多，移出為共用 FavoriteToggle，閱讀工具列直接操作並以既有 revision CAS/owner 授權儲存，成功後更新讀者及清單；失敗保留原狀，不做樂觀寫入或自動重試。編輯頁正文前顯示收藏，隨草稿儲存或取消，原更多移除重複項。原收藏欄位/篩選、附件與 API 不變。使用現有可換行工具列與44px手機按鈕，不新增捲動容器。
- 共用 EditDialog onCancel 先確認 event.target===currentTarget：檔案 input 的 bubbling cancel 不再被視為關閉編輯視窗，真正 dialog Escape/關閉、busy lock、客製丟棄確認保留；同時適用圖片/PDF與 Markdown 匯入。Headless Chromium 模擬瀏覽器原生 file cancel DOM 事件，並非操控 OS 原生選檔器，真實平台 Safari/Android/桌機仍需人工重現驗收。
- 順暢度：MarkdownPreview 外層也採 memo，父元件 busy/收藏等更新且 value/outline 不變時不重算目錄；原 memoized MarkdownBody、安全渲染與按需載入保留。新增 Demo 收藏立即儲存/篩選/移除、編輯儲存與放棄、320/390/768/1440px 編輯器幾何、檔案 cancel、真實 Escape 確認回歸及 FAVORITE_METRICS（含測試輪詢時間，不等於實際雲端或真機延遲）。保留原全部容量、啟動、動效、資安與響應式 gates，不放寬；CI 以本 PR 為準。
- 無新增套件、schema/API、資料格式、動效或正式部署；實際 Staging/Production、雲端備份、真機效能仍待驗收。使用者自行 Merge，未部署。下批先確認本批 CI 及 Demo 使用者回饋，再續清單搜尋及讀取效能。

### PR #47 第一輪 CI 修正
- Verify 47661182644/job 146118867437：npm test、production build、一般 Chromium、Demo build、原長篇/主題/首頁/分類/動效測試與教材收藏/選檔取消四種尺寸全過；FAVORITE_METRICS resources [4,3,4,2]ms（Demo 合成，不代表雲端）。影片在 browser-smoke.mjs:438 點擊收藏篩選時 assertion false：全域 querySelector 選中 App 保留的隱藏教材頁面（教材與影片 DOM 同時存在）；後續影片、附件、audit/migration/Staging 尚未驗證。
- 同一 PR 修正新增收藏回歸的定位，限定 main .content 直屬未 hidden 的功能容器及未 hidden 的清單，等待可見篩選再點擊；讀者收藏狀態同樣限定當前功能。不移除任何原斷言、不跳過影片、不放寬門檻；正式程式不變。保留隱藏頁面草稿機制。
- 第一輪 production initial JS303760/98205、CSS56012/12118、lazy JS293454/104947 bytes；受限 shell3287/FCP3268/note503ms、fallback timeout579ms；主題三輪 P95 50/50/67ms、max100/100/117ms、median17；editor P95 17/max250ms、longTasks0。較 v0.10.2 shell3253/note458ms 小幅退步，單次合成不證明因果；原 gates 通過。第二輪 CI 尚待確認，未 Merge 或部署。

### PR #47 第二輪 CI 修正
- Verify 47714791725/job 146288416324：npm test、production build、一般 Chromium、Demo build、既有主題/閱讀/動效及教材 FAVORITE_PICKER 通過；影片 FAVORITE_METRICS [2,4]ms、共用 editor chunk 驗收通過，四尺寸及檔案 cancel 測試已執行到後續 Escape 確認，在 browser-smoke.mjs:460「cancel discard retains editor」失敗。日誌顯示確認取消後編輯視窗不可見，但未記錄原生 cancelable 或焦點，不能斷定是哪個瀏覽器 close watcher 行為造成。後段附件、audit/migration/Staging 尚未執行。
- 第三輪同 PR：共用 EditDialog 先在自身 DOM 範圍內處理鍵盤 Escape，preventDefault/stopPropagation，尊重已處理事件、busy 和 repeat；內部 MoreActions 可先消耗 Escape。保留 native dialog cancel 與 file input target 區分；若 native close 不可取消，先記錄不可取消的 native request，於 onClose 恢復仍掛載且 active 的 editor showModal 後才詢問放棄，確保確認位於 top layer 最上方；真正完成取消/儲存卸載或切換 inactive 時不恢復。回歸對教材/影片各以實際 Escape、可取消 native cancel 模擬、不可取消 native cancel+close 模擬，確認取消放棄後同一 dialog DOM、正文及收藏值保留，原確認放棄、儲存、響應式、附件與效能 gates 不刪減。原生 OS 選檔器/手機實體返回鍵仍須人工驗收。此為正式共用視窗修正，不僅測試定位。
- 第二輪 production initial JS303760/98205、CSS56012/12118、lazy JS293454/104947 bytes，受限 shell3251/FCP3264/note458ms、fallback timeout544ms、font1/1；主題 P95 50/50/33ms、max100/83/67ms；editor P95 17/max217ms、longTasks0。教材收藏 [3,3,3,6]ms，影片 [2,4]ms（Demo 合成）。較第一輪部分改善，正式程式此前相同，單次合成不能證明因果。第三輪 CI 及實際裝置未驗收，不 Merge 或部署。

## v0.10.4 穩定搜尋與行事曆查詢
- PR #47 已 Merge main b6af2b92c88d9edc86f0f7160a9fa66816a299e9，main Verify 47717605571 / Demo 47717605465 成功。job 146297474199 production JS303760/98209、CSS56012/12118、lazy JS293833/105132、lazy CSS3192/1375 bytes；staging lazy JS298191/107333。受限 shell3256/FCP3280/note486ms、fallback timeout567ms；主題三輪 P95 67/67/50ms、max100/100/83ms，editor P95 17/max283ms、longTasks0；教材及影片 FAVORITE_PICKER 含四尺寸、Escape、native cancel/close recovery 均成功；audit 0 vulnerabilities。合成非真機驗收。
- 自選小批讀取效能：教案搜尋以 applyLessonFilters 共用 trim、條件比較及回傳 identity；重複提交相同條件且已第一頁不再重跑清單，明確搜尋從其他頁仍回第一頁，防抖350ms保留。行事曆 periodAnchor 正規化民用週/月，range useMemo，實際裁切 from/to 作為查詢依賴，跳至同區間日期不重啟清單，即使10秒 cache 過期；跨區間、可見性、重新進入、資料異動及原明確 refresh 規則保留。其他規劃頁不再建立無用月曆 range；日課程篩選排序與統計按依賴記憶化，日期標記每輪只算一次 today。其他清單搜尋原 primitive state、序列防過期回應、TTL/讀取合併與草稿隔離保持，不聲稱全部頁面重新設計。
- 新增純函式測試（identity/分頁/各欄位、週月邊界、日期上下界），正式 mock Chromium 驗證快速輸入加 submit 只有1次 GET、等待10秒 cache 過期後相同提交0次、手動刷新1次；320/768/1440px 同月跳日0次、跨月1次及原響應式 overflow，新增 SEARCH_QUERY_METRICS / CALENDAR_QUERY_METRICS。保留原全部資安、動畫、容量、資料及響應式測試，未降低門檻。未新增套件、API/schema、CSS、動畫、持久快取或正式部署；CI 以本 PR 為準，真機與實際雲端仍未驗收。
- 固定每批流程：確認 main/前批 CI 與實際程式，響應式同步、檢查並改善順暢度、更新永久交接檔與效能基準、資安/測試、獨立 PR、使用者自行 Merge；不得擅自部署 Staging/Production。

## v0.10.5 背景清單渲染隔離
- PR #48 已 Merge main 03c0171fcb41e811dc55f5eaad942ec84c52d838；main Verify 47754195478 / Demo 47754195553 成功。job 146413719144 production JS303760/98204、CSS56012/12118、lazy JS294050/105223、lazy CSS3192/1375 bytes；staging lazy JS298408/107437。受限 shell3247/FCP3264/note853ms、fallback timeout653ms、font1/1；相較 v0.10.3 note486ms 本次退步，單次合成不證明因果。主題 P95 50/67/67、max100/83/100ms，editor P95 17/max300ms、longTasks0；CALENDAR_QUERY_METRICS 同月0/跨月1，SEARCH_QUERY_METRICS 快速輸入1/相同提交0/明確刷新1；教材影片 FAVORITE_PICKER、audit 0 vulnerabilities 均過。真機效能未驗收。
- 自選小批背景渲染：App 仍保留 visited 功能父層，LessonLibrary、ResourceLibrary（教材/影片）、Planner（五類）與 CloudNote 的 collection-list 改為僅 active 掛載；離頁移除清單 DOM、避免背景 rows.map 等子樹建構，父層 rows/filter/page/draft/busy 等狀態、編輯器 DOM 與本地編輯狀態保留。同頁閱讀時維持 hidden list，原列焦點／scroll 還原不變；回頁重建清單沿用原 active load、快取、序列防過期回應與寫入/帳號隔離。未卸載整個功能頁、未改編輯器或備份、未宣稱清除全部背景記憶體。
- 新增 Demo 全功能走訪後量測 INACTIVE_COLLECTION_METRICS：首頁清單 DOM 0、背景清單 0、320/768/1440px 搜尋保存與筆記來源篩選保存。Production mock 新增 INACTIVE_DRAFT：跨頁草稿開啟時無背景清單 DOM／教案 GET、編輯 dialog 同一實例保留並正確恢復；原四尺寸、選檔、收藏、讀取、資安及動效 gates 全保留。此次無新增套件、CSS/API/schema、資料格式或正式部署；CI 以本 PR 為準，DOM 減少不等於已量得 RAM 或 FPS 改善，真機、雲端仍待驗收。使用者自行 Merge，下一批依 CI 及回饋再精修讀取速度。

### PR #49 第一輪 CI 修正及 React 生命週期後續規劃
- Verify 47755414865/job 146417525250：npm test、production build、CALENDAR_QUERY_METRICS 同月0/跨月1、SEARCH_QUERY_METRICS 快速輸入1/相同提交0/明確刷新1 均通過；新增跨頁草稿驗收在 CDP Runtime.evaluate 報 -32000 Object reference chain is too long。檢查發現測試 window.__retainedEditor=document.querySelector(...) 回傳 DOM 給 returnByValue，造成序列化錯誤。改以 IIFE 將 DOM 參照留在瀏覽器內，只回傳 boolean 並確認成功捕捉；其餘同一 dialog 身分、關閉/重開、草稿、背景 DOM/API 數量及後續原 gates 不變。不更動正式程式；Demo、資安與 Staging 第一輪未執行。
- 第一輪 production initial JS303760/98206、CSS56012/12118、lazy JS294062/105271、lazy CSS3192/1375 bytes；受限 shell3305/FCP3272/note791ms、fallback timeout692ms、font1/1。相較 v0.10.4 note853ms 改善但 shell3247ms 略退，單次合成不證明因果；第二輪 CI 尚待驗收。
- 使用者提出背景工作暫停 Hooks：package.json React/react-dom ^19.2.0，lock React 19.3.1。官方 React 19.2 已提供 Activity（元件非 Hook，hidden 清理 Effects、保留狀態、低優先更新，並不停止所有 JS 或移除全部 DOM）、useEffectEvent（Effect 事件取得最新提交狀態）、useEffect cleanup、useDeferredValue、useTransition、useMemo/useCallback。官方參考 https://react.dev/reference/react/Activity 、https://react.dev/reference/react/useEffectEvent 、https://react.dev/reference/react/useDeferredValue 、https://react.dev/reference/react/useTransition 。下一批先盤點背景 effect/subscription/observer/timer/動畫與請求，再小範圍採 active cleanup 或 Activity；保留 dirty beforeunload、帳號/安全全域監聽、寫入/附件/備份交易、dialog top-layer 與所有草稿，禁止用 Activity 包整個有 dirty guard 的功能父層而未移出必要 effect。可讀取請求取消需考量共用 read coordinator 消費者，不能任意 abort 共用請求或寫入。useDeferredValue/transition 不取代防抖、不保證減少請求；須量測實際背景訂閱與工作量、四尺寸、前後切頁、資料與草稿保留。此次紅燈只修測試及記錄規劃，不混入全站生命週期重構，不 Merge 或部署。

## v0.10.6 編輯器背景生命週期（第一階段）
- PR #49 已 Merge main 62fc131f9a5deb7d16cd51c20f91897195e95586；main Verify 47756349640 / Demo 47756349515 成功。job 146420492587 production JS303760/98206、CSS56012/12118、lazy JS294062/105271、lazy CSS3192/1375 bytes；staging lazy JS298420/107457。受限 shell3235/FCP3248/note735ms、fallback timeout607ms；主題 P95 67/67/50ms、editor P95 17/max250ms、longTasks0；INACTIVE_DRAFT 通過，INACTIVE_COLLECTION_METRICS activeListNodes46/homeListNodes0/inactiveLists0、三尺寸及搜尋/筆記篩選保留；audit 0 vulnerabilities。note 較上一批853ms下降，但未回到 v0.10.3 486ms，合成單次非因果。
- 使用者同意背景生命週期方向。本批實際盤點發現 CategorySelect 在 inactive editor 仍訂閱 categoryEvent 並可能 GET；EditDialog notice 仍監聽並計時；EditorMore 的 MoreActions 仍有 toggle 與 open 時 document pointerdown。採 React useEffect 的 active 依賴及 cleanup，CategorySelect 離頁停止訂閱及忽略舊回應，回頁重新讀分類；EditDialog 離頁清 notice timer/監聽與暫態訊息，inactive 不掛載顯示用 ConnectionBanner；MoreActions 停止 toggle/outside 監聽並關閉暫態選單。教案、教材、影片及五類規劃共同套用，筆記共用 EditDialog 同享通知修正。既有視窗 active 視口監聽與 modal 清理、各清單防抖/序列、AttachmentPreview observer、BackupPanel busy guard、connection 安全全域監聽與 dirty beforeunload 保留；不取消進行中的 API/寫入或附件/備份交易。不用 Activity 包整頁（會清掉必要 guard），本批不引入 Activity 或其他純為使用而使用的 Hook。
- Production mock Chromium 以 CDP DOMDebugger.getEventListeners 量測實際 window category/notice/beforeunload 與 editor details toggle；目標 active 1/1/1/1、inactive 0/0/1/0、resume 1/1/1/1；背景分類事件不 GET、回頁取得更新分類且只 GET 一次，確認同一 dialog/draft、暫態通知與選單清理；原四尺寸、Demo 收藏/取消選檔、資安/容量/動畫及其他 gates 保留。CI 以本 PR 為準，未聲稱量得真機 RAM/FPS 或取消所有 JS 工作。
- 無新套件、CSS/API/schema、資料格式或正式部署；使用者自行 Merge。下一批依實測優先檢查讀取協調與背景 observer/訂閱，評估安全的 Activity 邊界，保留每批響應式、效能驗收、永久交接。

### PR #50 第一輪 CI 修正
- Verify 47757652489/job 146424572533：npm test、production build、CALENDAR_QUERY_METRICS 同月0/跨月1、SEARCH_QUERY_METRICS 快速輸入1/相同提交0/明確刷新1 全過；browser-smoke.mjs:586 在 activeListeners 深度比較失敗，實際 category1/notice1/guard1/menu2，預期 menu1。推定 React DOM 對 details 內建 non-delegated toggle listener 也被 CDP 計入，不能單靠該數字認定自訂監聽器洩漏；inactive/resume 及後段 Demo/audit/migration/Staging 尚未執行。
- 同 PR 修正量測：使用同一 dialog 中 React 渲染且未註冊自訂 toggle 的 EditorMeta details 作為對照，斷言 framework baseline 恰為1且三階段不變；MoreActions 實際 toggle 總數減去這個實測基準，嚴格維持自訂 menu active1/inactive0/resume1，等價總數2/1/2；其他 category/notice/guard、背景請求、通知/選單清理、同一草稿實例、所有原響應式、資安、容量及動效測試不放寬。新增 frameworkToggleBaseline 遙測。未更改正式程式；第二輪 CI 仍須確認對照及後續斷言。
- 第一輪 production JS303760/98207、CSS56012/12118、lazy JS294228/105303、lazy CSS3192/1375 bytes；受限 shell3267/FCP3268/note472ms、fallback timeout521ms、font1/1。較前批 main shell3235/note735ms 首屏小幅退步而筆記改善，單次合成結果不證明因果；本批編輯幀時間/長任務尚未跑到。未 Merge 或部署，真機未驗收。

## v0.10.7 Markdown 預覽 Activity（第二階段）
- PR #50 已 Merge main bdc2ff2fab3958781b32a59888e0baa70da902bd；main Verify 47759991364 / Demo 47759991369 成功。job 146431990726 production JS303760/98207、CSS56012/12118、lazy JS294228/105303、lazy CSS3192/1375 bytes；staging lazy JS298586/107532。受限 shell3259/FCP3260/note462ms、fallback timeout609ms；主題 P95 50/50/50ms，editor P95 17/max267ms、longTasks0。EDITOR_LIFECYCLE_METRICS framework baseline1，category/notice/guard/menu active1/1/1/1、inactive0/0/1/0、resume1/1/1/1，背景分類讀取0、恢復1；audit 0 vulnerabilities。note 462ms 較735ms改善，單次合成不證明因果。
- 實際盤點：AttachmentPreview 既有 active observer disconnect、AbortController 與 URL revoke；readCoordinator 合併多消費者 GET，不能任意 abort；DocumentActions 在每次編輯渲染都 join 完整文件（即使匯出選單未開），MarkdownEditor 每輪 encode 正文統計，預覽原本隱藏功能仍留在一般更新優先級。自選安全小批：使用現有 React 19.3.1 Activity，僅包使用者已開啟的 Markdown 唯讀預覽，active hidden/visible；不預載未開啟的預覽，不包編輯器/草稿守護/附件/寫入/確認/安全 effect。依官方 https://react.dev/reference/react/Activity hidden 清理 Effects、保留 DOM/狀態且低優先更新，不保證完全停止 JS 或網路；不增加背景預覽長期快取。MarkdownEditor bytes 依 value memo，保留實際輸入容量驗證；DocumentActions 按需組合匯出/列印全文（原格式不變）。共用套用教案、教材、影片、五類規劃及筆記。
- Production mock Chromium 新增 MARKDOWN_ACTIVITY 回歸：320/768/1440/390px 預覽跨頁隱藏 display none、同一 DOM 恢復、原 draft guard 持續1、切回編輯保留正文與原 overflow。原監聽器、收藏、選檔、資料讀寫、資安、容量與動畫 gates 保留。此次未重構 readCoordinator 或取消共用 API 請求；未變更 CSS/API/schema、依賴、資料格式或正式部署。CI 以本 PR 為準，沒有量測 Activity 專屬 CPU/RAM/FPS 或真機改善，使用者自行 Merge。
- 下一批評估讀取協調及過期請求生命週期，保持帳號隔離、快取一致性及寫入/草稿安全；每批響應式、效能檢查與永久交接必須更新。
 
## v0.10.8 清單讀取消費者生命週期
- PR #51 已 Merge main 073e53f1864b528e5b9e7b9173274c49d49baa68；main Verify 47763661928 / Demo 47763661593 成功。job 146443765203 production JS303760/98199、CSS56012/12118、lazy JS294358/105340、lazy CSS3192/1375 bytes；staging lazy JS298716/107561。受限 shell3283/FCP3248/note476ms、fallback timeout597ms；主題 P95 33/50/50ms，editor P95 17/max183ms、longTasks0。MARKDOWN_ACTIVITY 四尺寸通過、原 EDITOR_LIFECYCLE_METRICS active1/1/1/1、inactive0/0/1/0、resume1/1/1/1，audit 0 vulnerabilities。筆記較462ms略退、最大幀267→183ms；單次合成非因果，真機未驗收。
- 自選小批：原清單 Effect 序列可忽略舊回應但 transport 仍執行。readCoordinator 每個共用 pending job 使用 AbortController 與消費者計數；各清單（教案、教材、影片、五類規劃、筆記）及教材/規劃的關聯教案選項傳入 Effect 專用 AbortSignal，cleanup 先讓舊回應失效再取消消費者。最後一位消費者離開才移除 pending、abort transport；仍有消費者（包括未傳 signal 的既有呼叫）不取消，cache hit clone、10秒/32項上限、generation invalidation 與原 clear 不取消仍需結果的舊消費者語意保留。取消不得重試、預先取消不開始讀取，取消 retry delay 即清計時器，已放棄工作即使底層忽略 abort 也不回填快取。apiClient 僅對清單 GET 啟用，保留 session pin、帳號驗證、原 timeout、正常暫態錯誤重試一次及原寫入單次嘗試。未取消明細、分類、備份、附件、資料寫入或安全監聽。
- 單元測試新增共享保護、最後取消、已取消訊號、generation 隔離與重試取消；production mock Chromium 以實際 HTTP server close 驗證快速搜尋換條件及離頁均取消持有的 GET、沒有重試，回頁重新讀取且搜尋保留（LIST_CANCEL_METRICS）。維持原手機/平板/桌機、Activity、草稿、收藏、選檔、容量、動畫與資安門檻。未新增套件、API/schema、CSS、資料格式或正式部署；CI 以本 PR 為準，未量測真機 RAM、CPU 或雲端節省幅度。使用者自行 Merge。
- 後續依 CI 結果檢查非共用分類 GET 取消、讀取快取及低速網路體驗，持續響應式、效能檢查、永久交接。

## v0.10.9 分類讀取與低速網路回饋
- PR #52 已 Merge main 17204b76b0d9484c82eeff2a823fa425f335186b；main Verify 47765215716 / Demo 47765215866 成功。job 146448702356 production JS303760/98209、CSS56012/12118、lazy JS295710/105868、lazy CSS3192/1375 bytes；staging lazy JS300063/108019。受限 shell3255/FCP3272/note794ms、fallback timeout555ms；LIST_CANCEL_METRICS abandoned2/cancelled2/retries0/restoredSearch true，EDITOR_LIFECYCLE_METRICS 延續通過。主題三輪 P95 83/83/83ms、max133/150/133ms，editor P95 17/max283ms、longTasks0；audit 0 vulnerabilities。相較前批 note476ms、主題P95 33/50/50ms、editor max183ms，合成單次有退步且不能推論因果；須追蹤，未量真機。
- 自選小批：apiClient 非共用 GET 也傳 consumerSignal 給 load，讀取解析後再確認取消；分類 getCategories 可選傳 signal，CategorySelect active/refresh cleanup、CategorySettings refresh/unmount cleanup 各自取消獨立 GET；不取消分類 PUT、備份、附件、明細或其他寫入。保留原 session pin、timeout、快取範圍、重試規則（分類 GET 無自動重試）與 revision CAS。CategorySelect 讀取中只停用分類、不阻塞正文，顯示明確 status；失敗不清空上次成功選項但仍 disabled，保留既有分類 fallback，重試成功才允許選取；不新增分類 TTL 或持久快取。設定區塊 aria-busy 反映讀寫狀態。無新增套件、CSS、API/schema、資料格式或正式部署。
- Production mock Chromium 新增 CATEGORY_READ_METRICS：server 故意保持編輯器及設定頁各一個分類 GET，確認離頁/卸載實際 close、零重試、讀取中正文可編輯、失敗選項保留不可選、手動重試取得新分類；320/390/768/1440px 檢查溢出與草稿內容。保留原 Activity、背景監聽、清單共享取消、收藏、選檔、資安、容量、動畫及響應式驗收。CI 以本 PR 為準，未實測新版真機效能；使用者自行 Merge。
- 下一批依 CI 追蹤筆記首訪與主題動畫退步，優先量測分階段耗時，再做有依據的改善；每批更新響應式、順暢度、永久交接。

## v0.10.10 主題動畫與分段效能診斷
- PR #53 已 Merge main a147e96cc72afbaab478d5805026850c348f0dae；main Verify 47766542967 / Demo 47766542863 成功。job 146452907951 production JS303760/98203、CSS56012/12118、lazy JS295931/105898、lazy CSS3192/1375 bytes；staging lazy JS300284/108177。受限 shell3287/FCP3272/note499ms、fallback timeout526ms；CATEGORY_READ_METRICS abandoned2/cancelled2/retries0/manualRetryRecovered true、四尺寸通過；主題三輪混合 P95 67/67/83ms、max150/150/117ms，editor P95 17/max317ms、longTasks0；audit 0 vulnerabilities。相比上一批 note794→499ms、主題83/83/83→67/67/83ms，editor max283→317ms 退步。單次合成非因果，真機未驗收。
- 自選保守小批：既有 style.css 已全域覆寫 glass backdrop-filter:none，無需再次移除；Aurora Sweep 兩張快照保留互補漸層遮罩、0.72秒曲線、ribbon、viewport pixel 上限、減少動態偏好、fallback 及所有中斷清理。只在 html[data-theme-reveal=sweep] 時暫停 button/a/quick-card 的一般 CSS transitions，避免新快照取得尚在改變的色彩/陰影、重複動畫；清除 dataset 後原 hover/active/側欄與正常動效恢復，不改平常配色、排版、兩張遮罩或視窗尺寸規則。無聲稱 GPU 合成或實際 FPS 改善；沒有新增依賴、API/schema 或資料格式變更。
- 原 AURORA_MOTION_METRICS 混合明暗與側欄動效，不是單獨主題 P95。保留原完整 rAF 門檻，另外以同一 rAF 串流按 performance.now 邊界分出 darkSweep/collapse/expand/lightSweep 四段（AURORA_PHASE_METRICS），不包含跨界幀間隔，僅診斷含測試輪詢的耗時，非 GPU trace。Chromium 新增 snapshot control transition none、兩個 aurora-sweep 動畫存在、wheel 中斷後正常 transition 恢復的斷言。原減少動態、快速切換、手機/平板/桌機、溢出、草稿、安全及效能門檻不變。
- NOTE_LOAD_PHASE_METRICS：原首訪 noteMs 保留；新增同源 Resource Timing，驗證首訪恰一次完成的 history request，記錄點擊至請求開始、首位元組（含排隊/連線/mock server 延遲）、傳輸與回應後到可見空清單（含輪詢）。不記錄正文/帳號、不新增 production telemetry、不預取私人資料。尚未確認具體筆記瓶頸，下一批依分段數據選擇改善；不因一次波動任意修改門檻。
- 本批完整 CI、實際裝置 GPU/CPU/FPS 及正式雲端驗收仍待確認。使用者自行 Merge，不部署 Staging/Production。固定同步響應式、效能檢查與永久交接。

## v0.10.11 側欄與筆記首訪精修
- PR #54 已 Merge main 070941ae933b554df8b36971ef7820d038b0f335；main Verify 47768334915 / Demo 47768334828 成功。job 146458584706 production JS303760/98208、CSS56094/12128、lazy JS295931/105984、lazy CSS3192/1375 bytes；staging lazy JS300285/108221。受限 shell3266/FCP3276/note819ms、fallback timeout484ms；NOTE_LOAD_PHASE_METRICS before468/firstByte252/transfer2/after99/total821ms；三輪混合 P95 83/67/83ms，分段 dark33/50/50、collapse83/83/83、expand83/67/83、light33/67/100ms；editor P95 17/max267ms、longTasks0，audit 0 vulnerabilities。note 相比499ms退步；側欄反覆高幀間隔與請求前占57%是診斷方向，未證明唯一因果。
- 自選小批：桌面側欄原外層 width 與每個標籤/帳號 max-width 同時 transition；移除後者獨立的 max-width 插值，維持收合終值、寬度0.36秒、opacity 0.16秒及原 gap/ellipsis，減少同時觸發的排版屬性；reduced motion 明確停用標籤與帳號/群組文字 transitions。手機 drawer transform、Aurora Sweep、選取 spotlight、配色及既有響應式不改。外層 width 仍需 layout，未宣稱完全 compositor-only 或 GPU/FPS 改善。
- 頂部筆記 shortcut 過去未沿用 sidebar/quick-card warmRoute；補 pointerenter/focus 意圖載入，沿用 saveData/2g/slow-2g guard 與一次動態 import，不提前掛載、不讀取私人資料、不增加初始靜態依賴。純點擊冷啟動未保證縮短，手機無 hover 時按需載入；CloudNote 初次 loading=true，避免首次回應前顯示空清單。未調整 session pin、快取或資料 API。
- Demo Chromium 驗證從乾淨首頁 focus 觸發 CloudNote 模組、未掛載筆記、仍首頁、無 API；production cold visit MutationObserver 驗證 loading→empty 順序，保留原冷載入計時與單一 history GET、分段量測；桌面 computed transition width/opacity 與 reduced motion none 驗證。原四尺寸、手機抽屜、側欄收合展開、草稿、Activity、收藏、取消請求、選檔、容量、資安與效能 gates 保留。沒有新增套件、資料格式、API/schema、正式部署。CI 尚待確認，使用者自行 Merge；真機與正式雲端未驗收。下一批依分段結果續檢查側欄 layout 與模組依賴，固定同步響應式、順暢度及永久交接。

### PR #55 第一輪 CI 修正
- Verify 47810301920/job 146598666697：單元測試、正式 build、production responsive/synthetic smoke、Demo build 通過；NOTE_FIRST_STATE loading→empty 已過；Demo smoke 在 browser-smoke.mjs:127 等待 noteModuleRequests===warmBefore+1 逾時（25秒），停於 FONT_DEADLINE 後，尚未跑到側欄新斷言、Demo 讀寫、audit/migration/Staging。不能由逾時單獨證明是正式預載功能故障。既有 warmRoute 有 saveData/2g/slow-2g guard，前段測試故意延遲 app/font，headless 網路品質估計不受控制，且未檢查實際 focus 是否成功。
- 第二輪只修測試：在桌面 viewport 明確檢查真實 header shortcut focus，暫時覆寫 navigator.connection 的測試讀值（不改實際 transport），分別驗證 saveData、2g、slow-2g 三種不預載，4g 一次預載，重複聚焦不重複下載；保留不掛載、不導覽、零 API 的原驗收與冷模組請求檢查，finally 還原原 descriptor、焦點與390px viewport。記錄原生網路估計供診斷。未放寬成功門檻、未移除省流量 guard、未改正式程式。實際逾時原因尚需第二輪 CI 驗證。
- 第一輪 production JS303817/98212、CSS56128/12133、lazy JS295931/105997、lazy CSS3192/1375 bytes；shell3279/FCP3276/note827ms、fallback timeout680ms；NOTE_LOAD_PHASE_METRICS before501/firstByte252/transfer1/after76/total830ms，冷首訪較819ms略退，不能以此判定意圖預載效益。Demo JS302567/97784、CSS56128/12133、lazy JS289867/105358；尚無本批側欄分段與 editor 幀間隔結果。保留原全部門檻，真機未驗收，未 Merge 或部署。

### PR #55 第二輪 CI 結果與第三輪修正
- Verify 47811198136/job 146601720584：單元測試、production build/smoke、NOTE_FIRST_STATE、Demo build 均通過；Demo browser-smoke.mjs:140 仍等待 CloudNote HTTP request 逾時。此輪已通過受控 saveData/2g/slow-2g 與 4g 讀值以及 activeElement 檢查，因此不能再將逾時直接歸因網路品質；尚無側欄分段、編輯幀及後續 audit/migration/Staging 結果。
- 第三輪測試修正：CDP Page.bringToFront、Emulation.setFocusEmulationEnabled 明確建立 document focus，驗證 document.hasFocus 及真實 focusin 事件計數，而非僅 activeElement。低速/省流量每種 guard 同時用 CDP mouseMoved 真實 pointerenter 驗證，4g 仍要求 focus 單獨觸發一次模組 GET，重複 focus/hover 不重複下載。保留實際模組完成、未掛載、未導覽、零 API 等驗收，finally 恢復 focus emulation、網路 descriptor、390px viewport。新增 Vite preload error、CSP violation、原生事件計數及近期 HTTP 路徑的失敗診斷；未延長 timeout（focus 等待縮至5秒，模組完成仍原預設）。headless document focus 為待驗證假設，不宣稱已證實根因；未更動正式功能程式或門檻。獨立容器無法解析 github.com，無依賴快取，未能重跑完整專案；以 PR CI 為準。
- 第二輪 production JS303817/98212、CSS56128/12133、lazy JS295931/105997、lazy CSS3192/1375 bytes；shell3298/FCP3260/note833ms、fallback timeout595ms；NOTE_LOAD_PHASE_METRICS before525/firstByte252/transfer3/after55/total834ms。冷載入較首輪827ms略退，未量得意圖預載效益，真機未驗收。未 Merge 或部署。

## v0.10.12 筆記清單渲染與功能依賴量測
- PR #55 已 Merge main b8fe83fdcf1d7a82007381d014652655d24fe388；main Verify 47812745843 / Demo 47812745885 成功。job 146607096174 production JS303817/98212、CSS56128/12133、lazy JS295931/105997、lazy CSS3192/1375 bytes；staging lazy JS300285/108207。受限 shell3237/FCP3260/note686ms、fallback timeout628ms；NOTE_LOAD_PHASE before408/firstByte252/transfer6/after24/total690ms；NOTE_INTENT_WARM 成功（saveData/2g/slow-2g skip，4g focus一次、零API，原生4g），第三輪焦點修正後驗收通過但不能證明唯一根因。分段 dark33/17/17、collapse50/50/50、expand33/33/50、light17/33/33ms；editor P95 17/max200ms、longTasks0；audit 0 vulnerabilities。相較 v0.10.10 note819→686、側欄收合83→50、editor max267→200ms；單次合成非因果、真機未驗收。
- 自選小批：CloudNote 原 rows.map 每輪輸入、草稿更新、busy/notify 等重做 headline 與日期 locale 格式。將列子樹隔離為 memo NoteRows，顯示 metadata useMemo 依 rows 更新，run 與 open useCallback，ReadingNavigation 的 rememberList useCallback 依 reading 更新，保留原 lock、selected、busy、loading、點擊、焦點、scroll、API、草稿與背景清理。沒有 custom comparator 或 stale ref workaround；資料更新仍重新格式化。其他清單未同批重構。原編輯器/預覽 lazy 邊界不變。
- Demo Chromium 在確定兩筆資料已完成後，暫時攔截 Date.prototype.toLocaleString 的既有 zh-TW 日期格式化，輸入四次空白/清空（正規化 query 不變）要求0次格式化、相同 DOM，明確重新載入兩筆資料要求2次格式化，finally 復原原生方法；四尺寸 overflow 與原筆記讀寫、篩選、匯出及編輯器按需測試保留。React render 次數並未直接量測，不能把 DOM identity 當 render count；format calls 是實際工作量驗證。完整 CI 尚待驗收。
- scripts/measure-build.mjs 讀 Vite manifest，新增 FEATURE_BUILD_METRICS notes/lessons/resources/planner 各自的非初始 JS/CSS 靜態依賴 closure raw/gzip/chunk count；共用依賴會在不同功能各自計入，不應加總為總量；不含動態子模組/字型/網路耗時，不變更入口靜態限制或原 bundle budget。此次未任意拆 chunk、未新增套件、資料格式、CSS、API/schema 或正式部署。後續依報告選擇具體依賴改善，持續響應式、效能及永久交接；使用者自行 Merge。

### PR #56 第一輪 CI 修正
- Verify 47814274566/job 146612321253：npm test、tsc、Vite 打包成功；measure-build.mjs:23 報 Missing feature manifest entry src/ResourceLibrary.tsx，實際產出 ResourceLibrary-Dpv57-dc.js，並非功能漏打包。原量測依賴 manifest key/src 與原始路徑一致，但此輸出不符合假設；未取得失敗 manifest 實際 alias，不能斷言 alias 具體形式。Chromium、Demo、audit/migration/Staging 未執行。
- 改由 Vite generateBundle post hook 使用實際 Rollup facadeModuleId、rendered modules（支援 Windows 斜線及 query）、靜態 imports 與 viteMetadata.importedCss 建立每功能實際檔案 closure，去重且忽略 dynamicImports；量測以原 manifest 的初始資產集合扣除已計入入口的資產，保留 raw/gzip/chunk count，所有原容量及 entry boundary 驗收不變。輸出 .vite/feature-files.json 隨原 .vite 診斷目錄清除，不新增部署檔案；缺少功能或靜態依賴、沒有 lazy JS 均明確失敗，不跳過測量或回報假零。新增三項單元測試：合併/改名 chunk、facade、共用去重與動態排除、缺失／tree-shaken、cycle 與缺失依賴。未修改正式功能程式或筆記渲染測試。
- 第一輪 production 初始 JS303817/98210、CSS56128/12133、lazy JS296232/106142、lazy CSS3192/1375 bytes；相較前版 lazy JS295931/105997 增加301/145 bytes，未超既有預算。沒有本批 Chromium 效能數據。第二輪完整 CI 與真機尚待驗收，不 Merge 或部署。

## v0.10.13 內容優先改版與分析基礎
- PR #56 已 Merge main 51b6f1ceb36bdc683e20dd6701ce6b8aba2a909b；Verify 47815584746/job 146616827700、Demo 47815584352 成功。NOTE_ROW_METRICS inputOnly0/refresh2，FEATURE_BUILD_METRICS production notes JS20514/9100、lessons24211/10745、resources35855/15412、planner29355/12847 bytes，均無額外 CSS。Demo editor P95 17/max283ms、longTasks0；側欄收合 P95 67/50/67、展開50/67/67ms，audit 0 vulnerabilities。相較前批側欄50/50/50、33/33/50及 editor max200ms 有退步，合成非因果；Production mock note2396ms、shell3221ms（依 job 原始日誌修正先前誤標 Staging）；單次合成不可推論因果。
- 使用者明確要求永久記錄新版首頁分析（核心總數、偏向/偏少、趨勢、可行動缺口）、行事曆第一眼可用、全站不濫用空間、收合 icon 圓框同心及響應式。完整已確認設計、資料定義、限制、參考、分批進度寫入 docs/UX_ANALYTICS_ROADMAP.md；後續換對話先讀此檔，不重頭規劃。原計畫首頁優先，本批先完成資料安全基礎，同時優先交付兩個明確 UI 問題，首頁 UI 下批接入（尚未移除舊首頁，不宣稱已完成）。 
- worker/analytics.mjs 新增 owner-scoped read-only GET /api/analytics，已由 worker 原 auth、account pin、no-store 路由包覆；D1 batch 按類型/分類聚合全量 count、7/30 天與未知日期、UTC 每日桶、註冊分類清單（未建立目錄 null），不回傳文章正文、標題或 ID，不需 migration。不從備份或遍歷頁面取統計。新增 SQLite 測試 owner/未知/空資料、auth/pin/方法與快取。尚未接首頁或 Demo 聚合；現有首頁冷載入不新增請求。後續 UI 明確區分資料缺少與不足、UTC 與民用日期、行事曆事件與內容，避免假統計。
- Planner 行事曆日期工具/格與當日課程拆成同一 board 的兩個 flex 子區塊，可用寬度足夠即並排、狹窄自然堆疊；選日若 agenda 在 viewport 下方即定位，保留週優先/月可選/跳日/新增/同區間零 GET、單一文件捲動；空狀態減少裝飾與高度。收合側欄 44×44、padding-inline 0、justify center、margin auto，明暗一致，桌面限定，保留 Spotlight/動效及手機 drawer。新增 Chromium 四尺寸 agenda geometry 與桌面雙主題 icon/按鈕/rail 中心測試；原動畫、清單、草稿、取消請求、容量與安全 gates 不變。未量新版實際真機首屏、GPU/FPS，不新增依賴或 schema，不 Merge 或部署。下一批依 CI 完成首頁 UI 與 Demo 同源聚合，逐頁檢查空間密度。
- 提交前補充檢查：行事曆 results JSX 僅 active 時建立，避免重新引入 inactive rows.map；獨立 Node 22 SQLite 精簡 schema fixture 實跑相同 counts/daily SQL 通過（5 筆總數、3 筆近期、未知日期1、他帳與空帳分離）。未執行完整專案 migration/auth/Chromium；以本 PR CI 為準。

### PR #57 第一輪 CI 結果與第二輪重新驗證
- Verify 47820183122/job 146632383942：npm test（含 analytics SQLite、owner/auth/account pin/no-store）、tsc、Vite build、入口及功能容量檢查通過。Production browser-smoke.mjs:658 的 throttled startup and note-list regression budget 失敗：shell5466ms > 5000ms；note701ms <=2500ms、FCP4068ms <=5000ms。NOTE_FIRST_STATE 通過，NOTE_LOAD_PHASE before424/firstByte252/transfer5/after22/total703ms。font fallback deadline/wait1ms、初始及總字型請求0；DOMContentLoaded 3835ms。與上一版 production shell3221/note2396/FCP3256 比較，首屏變慢、筆記變快，並非所有指標都退步。行事曆、收合側欄幾何、Demo、audit/migration/Staging 尚未執行。
- 初始 JS303850/98222、CSS56210/12146、lazy JS296646/106271、lazy CSS4207/1770 bytes；相對上一版初始 JS+33/+12、CSS+82/+13 bytes；規劃功能額外 CSS1015/395 bytes，依舊按需載入。新 API 未接首頁，沒有證據證明本批 UI 或 API 是首屏超標原因，也不能直接確認為 runner 波動。字型截止保護已實際生效，不應以取消字型或放寬門檻掩蓋問題。
- 第二輪只新增失敗診斷 STARTUP_BUDGET_DIAGNOSTICS（量測結束後讀取瀏覽器導航事件與入口／字型／session Resource Timing、傳輸量，不含私人資料或 query）；保留原 shell<=5000、note<=2500、FCP<=5000 及所有其餘 gates，不在同次測試自動重試或挑選較快樣本。正式程式不改，重新完整 CI 驗證；若再次失敗依新數據追查。新版行事曆與側欄仍待驗收，不 Merge 或部署。

## v0.10.14 備課分析首頁
- PR #57 已 Merge main 1e52b6305036a10d4d6504ae8c824e69f68663be；Verify 47823138427/job 146642506010、Demo 47823138690 成功。原首屏超標未重現；日誌有 shell3261/note818ms/FCP3272ms、font fallback timeout474ms（以該次合成測試為準）；CALENDAR_LAYOUT_METRICS 320/390/768/1440px agenda heading 可見、桌面並排，COLLAPSED_ALIGNMENT 明暗通過；editor P95 17/max283ms、longTasks0；側欄三輪 collapse83/83/67、expand83/67/50ms，audit 0 vulnerabilities。合成非因果，未實測真機。
- 依 UX_ANALYTICS_ROADMAP 已移除舊 hero/quick-grid/開始備課及工作總覽命名，根路由改備課分析、手機分析。九種紀錄入口、七類核心文件比重（排課/筆記排除）、分類含零筆/舊分類/未分類與目錄缺失提示、7/30天日桶與本月新增、未知日期、基本相對少量/零筆提示；不以數量評分、不任意要求補幾份。使用 CSS bars 無圖表套件、緊湊桌面雙欄/手機單欄、自然文件捲動、分類前五筆可展開。實際 drill-down 只進入既有功能，不帶分類篩選；關聯課程素材缺口及標籤分析留後續。
- Worker 聚合使用單一 UTC asOf 參數供兩查詢，新增 month 欄位獨立於近30日避免31日月份漏首日；維持 owner/account/no-store，無 migration。正式首頁字型決策後 lazy 載入 AnalyticsHome，單一 GET，不提早讀全文/功能清單，離頁 AbortSignal，回首頁重取，失敗顯示錯誤不假零，帳號狀態非 ready 不展示舊統計；保留原安全和草稿機制。Demo-only dynamic module 從現有 records/mem/history 及分類目錄讀 metadata；教材與規劃新增本機記憶體建立日期 map，新增/刪除同步，更新不改建立日期，不改正式文件 schema、備份格式或附件。Demo 不呼叫 API，重新整理重置。
- 純 model 測試涵蓋 UTC 偏移、31日、未知日期、文件分母、零筆/舊分類、錯誤 payload；Worker 原 SQLite 測試更新；Chromium 新增首頁只一聚合、真空資料、錯誤不顯示數字及重試、Demo 筆記新增/刪除後回頁計數、分類零筆及趨勢切換。原 desktop 1280/1440/1920 無 surplus scroll、短視窗可自然捲動、320/390/768 overflow、原冷啟動 5000ms/筆記2500ms/FCP5000ms、安全、容量、草稿等 gates 保留。未在本地執行完整專案 CI 或真機，未新增套件、正式部署；使用者自行 Merge。下一批依實測與 roadmap 優先做關聯課程素材缺口、首頁密度與時區評估。
- 提交前靜態複查：AnalyticsHome 顯式縮窄 nullable payload；新增 Rollup analytics 靜態依賴邊界與單元回歸，禁止將功能 API、Demo records 或 demoAnalytics 靜態併入首頁分析。未執行完整 CI。

### PR #58 第一輪 CI 與第二輪容量精修
- Verify 47825411582/job 146650335042：單元測試、tsc、production build、Chromium responsive/synthetic smoke 成功；ANALYTICS_HOME_METRICS 單一 aggregate GET、shell 後567ms，shell3250/note654/FCP3236ms，font fallback timeout560ms；日曆四尺寸通過。Demo Vite 成功，measure-build.mjs:30 lazy JS gzip110519 > 110000（超519B），raw302144 < 320000；production lazy JS305526/109931（僅69B餘裕）、lazy CSS7575/2756；Demo initial JS302036/97688、production303229/98079，CSS56210/12146。Demo smoke、audit/migration/Staging 未執行；舊 staging lazy gzip108493，本批尚未測，需關注餘裕。
- 第二輪不調高任何 budget、不將功能搬入初始入口、不關閉圖表或 GFM：抽取三個文件編輯器的共用 EditorActions、DocumentMenu（讀者亦共用）、CategoryTags、LinkedLesson；四種清單共用 CollectionPagination、lockedOperation，保留既有各自 lock ref、錯誤說明、草稿、操作回呼與 lazy 邊界；分析兩種分布共用 Bar。保留既有按鈕標籤、disabled、分類與關聯選項、客製確認、附件、預覽；未增加套件或 API/schema。完整 CI 待確認，實際 gzip 節省量及真機未量測。未 Merge 或部署。
- 提交後靜態複查修正三個 EditorActions JSX 外層多餘括號；以最新 commit 的完整 CI 為準。

### PR #58 第二輪 CI 結果與第三輪修正
- Verify 47827109051/job 146656165303：107/107 單元測試通過，npm run build 在 tsc --noEmit 報唯一錯誤 TS2304: Cannot find name 'Trash2'（src/features/resources/ResourceEditor.tsx:22:470）；共用編輯工具列重構移除舊工具列圖示匯入時，漏保留附件刪除按鈕使用的 Trash2。第三輪補回既有 lucide-react named import，不改附件操作、共用元件、版面、API、資料格式或容量上限。第二輪未進入 Vite/bundle metrics、Chromium、Demo、audit/migration/Staging，沒有新的效能數據；前次 Demo gzip 超標519B，正式版僅69B餘裕，是否因共用元件精簡改善仍須完整 CI 驗證。未於本地執行完整專案建置，不 Merge 或部署。下一批仍依 UX_ANALYTICS_ROADMAP 接續課程關聯缺口。

### PR #58 第三輪 CI 與第四輪容量精修
- Verify 47827611635/job 146657876281：107 單元、tsc、Production build/Chromium、Demo build/完整讀寫、npm audit、migration、兩種部署設定及無憑證封裝均通過，最後 Staging build 容量 gate 失敗。Production lazy JS301934/109267、Demo298581/109861、Staging306288/111429 bytes（raw/gzip；Staging 超1429B）；上限維持320000/110000。初始 JS Production303165/98054、Demo301972/97658、Staging303381/98123，CSS56210/12146、lazy CSS7575/2756。相較第一輪 Production gzip減664B、Demo減658B。Production shell3302/FCP3232/note635ms，首頁 aggregate GET 1、shell 後2063ms（比前輪567ms慢，單次合成不能證明因果）。未達 Staging dry run 後續步驟。
- 第四輪共用 useCollectionRead、useDebouncedQuery、useDraftGuard、useLinkedLessons：四種清單保留各自狀態/查詢 key/refresh、可取消讀取、相同 key 保留畫面、可見性刷新與草稿保護；以每次 Effect 的 AbortSignal 避免已取消結果更新，與舊 sequence guard 等價；筆記初始 loading 與讀取失敗保留 rows 的特例不變；關聯教案選項保持離頁取消、Planner 錯誤提示、Resource 不顯示該錯誤。Staging 量測改重用 apiClient requestJson 的同一安全解析與 timeout，readUncachedJson 不經 list coordinator、無重試、30 次固定目標及報告、取消、版本不改。原容量、入口邊界、響應式、操作、草稿及安全 gates 不放寬，沒有新增依賴或部署。第四輪實際 gzip 與 CI 尚待驗證，本地無依賴快取且 registry DNS 無法解析，不能完整建置；使用者自行 Merge。

### PR #58 第四輪 CI 與第五輪 Markdown 依賴精修
- Verify 47829968330/job 146665982752：單元、tsc、Production build/Chromium、Demo build/讀寫、audit、migration、部署設定與無憑證封裝均通過；Staging build 的 lazy JS gzip110989 > 110000，超989B。Production lazy JS299729/108898、Demo296362/109480、Staging303792/110989 bytes（raw/gzip），較第三輪分別減369/381/440 gzip bytes；初始 JS303209/98075、302016/97685、303425/98154，CSS56210/12146、lazy CSS7575/2756。Production shell3299/FCP3244/note657ms，首頁單一 aggregate GET、shell後553ms（前輪2063ms）；Demo editor P95 17/max317ms、longTasks0，側欄 collapse P95 83/67/50、expand67/67/50ms。單次合成不可推論因果，Staging dry run 尚未到達。
- 第五輪縮小修改範圍，針對最大 lazy chunk MarkdownPreview（第四輪174350 raw/約53910 gzip bytes）移除唯讀渲染不需要的 GFM Markdown 序列化註冊。使用原 remark-gfm 已鎖定的 micromark-extension-gfm 3.0.0 與 mdast-util-gfm 3.1.0 公開解析 API，在 remarkGfmRead 註冊相同預設 micromark/MDAST 擴充、不註冊 gfmToMarkdown，讓 Rollup 可 tree-shake 序列化路徑。兩套件已存在 lock graph，僅改直接依賴宣告，不新增下載套件或升版；保留 remark-gfm 作為輸出比對基準。MarkdownEditor 的文字匯入/匯出、GFM 表格/待辦/刪除線/自動連結/註腳、skipHtml、URL 安全策略、圖片限制、列印與目錄 memo 皆不更動。新增 ReactMarkdown SSR 比對完整 remark-gfm 的多種語法、連結安全及 extension 陣列測試；保留原 Chromium 及所有容量門檻，不把 lazy bytes 移到入口。未能在本地安裝完整依賴（DNS/快取不可用），新測試與打包節省量待 CI，不宣稱已通過，不 Merge 或部署。

## v0.10.15 近期課程關聯分析
- PR #58 最終31ace3d 已 Merge main 493d2e4572e0f819b00e312cf15067d8a614b9ea；Verify 47837817470/job146693269707、Demo47837817500 成功；109/109單元、全三環境容量、Staging read-only 30次量測、資安0漏洞。Production lazy JS275396/101524、Demo272029/102160、Staging279518/103662 bytes（raw/gzip），相較第四輪 Staging 少7327 gzip bytes，餘6338B；初始 JS303209/98073、302016/97682、303425/98152；CSS56210/12146、lazy CSS7575/2756。shell3300/FCP3244/note661、首頁 aggregate GET 1、shell後908ms（前輪553ms退步）；editor P95 17/max283ms、longTasks0；側欄 collapse67/83/83、expand67/83/83ms（前輪83/67/50、67/67/50退步）。合成非因果，真機尚未驗收。
- 依 UX_ANALYTICS_ROADMAP 新增同一 /api/analytics 回傳 coverage：台灣民用日期 UTC+8、含今天共7天、只計 planned calendar，依每次排課計數；LEFT JOIN 教案必須同 owner，教材限 material、學習單限 worksheet，以同 owner 素材 DISTINCT lesson_id 集合 LEFT JOIN 檢查，不計影片為教材，不重複計資源。無有效教案的課程不判定教材/學習單缺口；done/過去/範圍外排課排除。回傳只有起迄日與四個計數，仍一個 GET、同 D1 batch、無正文或ID、無 migration。原建立趨勢仍UTC，未做時區改版。
- Demo 原有記憶體 metadata 加入必要關聯鍵供同源計算，不回傳ID、不額外載入私人正文；首頁沿用右下既有面板，近期關聯優先顯示，舊零筆/偏少提示移至可展開 details（避免增加一整張卡）；既有連結僅進入對應功能、不提供逐堂精準篩選。未關聯不等於未備課。新增 SQLite 跨帳號/重複排課/完成/時區邊界及純模型移除教案或教材測試、Demo seed/展開與手機平板驗收、production真零驗收；原六尺寸、容量、安全、響應式 gates 保留。未新增套件或正式部署，完整 CI 與真機尚待確認。下一批分類 drill-down 或時區一致性、逐頁密度，依永久規格及效能數據接續。
- 提交後精修：教材與學習單先按 owner/kind 形成去重關聯集合再 JOIN，避免逐堂掃描；SQLite fixture 加入相同教案多份教材與學習單，不得放大課程數。查詢計畫與實際 D1 耗時尚待驗證。

## v0.10.16 分析分類精準連動
- PR #59 已 Merge main 8cfdd69a83e82ef4ab0e1aef48b5d091913fd895；Verify 47840992440/job146704285680、Demo47840992596 成功，111/111 單元；Production lazy JS276714/102064、Demo274236/102992、Staging280836/104175 raw/gzip bytes；Staging 距110000餘5825B；首屏3255/FCP3232/note641ms、aggregate GET 1、shell後603ms；editor P95 17/max183ms/longTasks0。相較前批 shell3300/note661/analytics908/editor max283 改善，單次合成非因果，未實測真機。
- 依 UX_ANALYTICS_ROADMAP 首頁分類列可展開各七種文件實際 count，選擇進入既有教案／教材／影片／學習單／靈感／範本／反思，不增加首頁 GET 或預載完整清單。原分類總量與零筆／未分類／舊分類不變，展開內容自然文件捲動。App 只在記憶體保留 scope，未放網址、history.state、local/sessionStorage；離開目的頁或帳號 changed 清除。目的頁顯示可清除的精準篩選，切換 scope 重置搜尋/分頁/收藏，原其他路由無 scope 時不重置；原 modal draft、讀者、附件、背景 cleanup 及安全規則保留，新建文件預帶所選分類。
- 三種 list API 新增可選 exactCategory：null 無額外篩選，空字串僅未分類，其餘完整值（上限512 UTF8 bytes、拒NUL），不 trim、不用模糊搜尋，在 owner/kind 條件下參數化等值 SQL 再 LIMIT/OFFSET，既有 q/舊教案 category/tag/收藏可並用；Demo 同樣等值再分頁。行事曆 range 不接受此篩選，保持既有日期操作。分類查詢會出現在同源 API request query（不在瀏覽器導覽 URL），維持 no-store/session pin，無新增資料庫欄位或套件。
- 新增真實 SQLite 七種文件跨 owner、31 筆分頁、空分類、相似分類、特殊字元/超長/NUL；Chromium Demo 七路由/零筆/清除/不寫 history/六尺寸與正式 mock 確認 exactCategory GET 及清除。原首屏5000/筆記2500/FCP5000、初始/lazy 容量與所有功能 gates 保留。尚未執行完整專案 CI/真機，使用者自行 Merge。逐堂課程缺口精準連動、統計活動日期台灣化與標籤分析尚未實作；下一批優先逐堂課程篩選並持續逐頁密度與渲染優化。
- 提交前檢查補齊七類 Worker 整合測試所需的 FILES 空替身；資源 GET 不使用 bucket，維持正式路由原 storage configuration gate。尚未執行完整專案 CI。

## v0.10.17 逐堂課程缺口精準連動
- PR #60 已 Merge main a64b5ba90508710223b5682901288e1f3b301a6d；Verify 47843867060/job146714326231、Demo47843867263 成功，112/112 單元、三環境容量與既有 gates 通過。Production lazy JS278175/102656、Demo275699/103517、Staging282297/104802 raw/gzip bytes；Staging 餘5198B。首屏3309/FCP3264/note641ms、aggregate GET 1、shell後590ms；editor P95 17/max300ms/longTasks0。相較前批 shell3255、FCP3232、editor max183ms 退步，analytics603→590、note不變；不可由單次合成推論因果，待續追蹤，真機未驗收。
- 首頁四項課程統計改按鈕，傳入 React 記憶體 scope {from,to,filter}，不放 URL/history/storage；清除、離開行事曆或帳號 changed 移除。使用點擊時顯示的台灣七日日期快照，跨午夜不偷偷改期間；回首頁重取。一般行事曆模式/選日仍保留；篩選狀態用自然捲動的緊湊日期／時間／標題清單，直接開啟原課程 reader/editor，可重新載入、回一般行事曆；未關聯不代表未備課。保存/刪除既有 refresh 保留，課程離開條件後重新查詢會移出清單。
- 既有 /api/planner GET 加 coverage=total/unlinked/material/worksheet，只接受 calendar、7日合法範圍、page1、無其他查詢或 exactCategory；owner-scoped 共用 worker/courseCoverage.mjs CTE 與 aggregate 完全同一判斷，白名單 predicate、去重素材 JOIN、500上限（既有 calendar 每 owner 限500）。回傳既有 summary 不含正文或 owner，首頁仍單一 GET/無 ID，不額外預取清單；Demo 按需 dynamic import resource metadata，同 demoCourseLinks 計數/篩選。useCollectionRead 以 requestedKey 避免切換查詢時一幀顯示舊結果，原同 key 保留、AbortSignal cleanup 與草稿機制不變。
- 新增 SQLite 四種篩選與聚合一致性、跨 owner、錯誤參數、刪素材刷新、空結果；純模型 Demo IDs/flags；Chromium Demo 正數（seed 在範圍時）／零筆／reader／清除／六尺寸、cloud mock coverage query/URL。原效能、容量、安全、響應式 gates 保留；未新增套件或 migration，完整 CI/真機尚待確認，未部署。下一批統一活動統計台灣時區，之後標籤與逐頁密度精修。尚無從缺口清單直接建立關聯教材/學習單的捷徑。
- 本批另以獨立精簡 SQLite fixture 實際執行共用 CTE，聚合 (5,3,1,2) 及四種逐堂 ID 順序皆符合預期；非完整 migration/Worker/Chromium 驗收，完整 CI 仍待確認。

## v0.10.18 全站備課統計台灣時區統一
- PR #61 已 Merge main dffa83db9ae4a4e2f6936d5f51fabbfb1d8e24c6；Verify 47847098660、Demo 47847098668 成功。細部效能／容量數據未在本次重新擷取。
- 統計以現代台灣民用日期 UTC+8 為基準（非裝置時區）：Worker D1 date(created_at,'+8 hours')、Demo 共用 taiwanDay、近期課程同一 now 的 range.from；近7/30天含今天，本月獨立日界線，未知建立日期不算新增。原 UTC 儲存時間、民用排課日期、owner 隔離、單一 GET、no-store 及既有 scope 快照不變。API dayBasis 改 Asia/Taipei，舊 UTC 或 coverage.from 不一致 payload 會拒絕；Worker 與前端需同版部署。首頁標明台灣時間，沒有新增畫面區塊或套件，無 migration。
- 新增純模型與 SQLite 跨午夜／月份／7及30日界線／未知日期／明示 offset／跨年閏日驗證；瀏覽器 mock 同步新格式及首頁標籤驗收。保留原效能、資安、容量、響應式 gates。完整 CI 與真機待確認，不自行 Merge 或部署。下一批優先從課程缺口快捷建立關聯教材與學習單，其後標籤／長期教學主題分析、逐頁空間密度精修。

## v0.10.19 關聯教材與學習單快捷建立
- PR #62 已 Merge main 804f486de671c3fbb2353cb176bc851b50a60d9c；PR Verify 47851089593、main Verify 47852056201、Demo 47852055990 均成功。細部效能與容量數據未重新擷取。
- 首頁無關聯教材／學習單數字進入原七日課程篩選；僅在對應缺口且有已儲存 lesson_id 的列顯示新增教材／學習單按鈕，與課程 reader 分離、非巢狀按鈕，窄版自然換行。直接導航既有目的頁並開啟新 UUID 未儲存草稿、預帶 lesson_id，標題及正文維持原本 starter，不寫入資料庫、不將 ID 放 URL/history/storage。目的頁若已有編輯或忙碌操作，保留原稿且捷徑只可在完成後明確點擊，不自動覆蓋/重播；可取消捷徑，離頁或連線非 ready/demo 清除未處理請求。已開草稿仍遵循原草稿守護與客製確認。使用點擊時已保存課程關聯快照；若教案被刪除，原正式 API owner/lesson_id 原子驗證會拒絕保存；不額外預讀正文或自動重關聯。
- 正式資源與規劃 API、owner/session pin、安全檢查、附件、schema 不變；首頁仍單一 GET。Demo 新增操作驗收：第二教案新排課、預帶教案選項、取消不寫入、兩種保存後缺口歸零、四尺寸及無 API；保留既有容量/效能/響應式 gates。完整 CI、真機與目的頁舊草稿衝突實機驗收待確認，無新增套件或 migration，未自行 Merge 或部署。下一批標籤與長期教學主題分析，之後逐頁密度及持續效能精修。

## v0.10.20 標籤與長期教學主題分析
- PR #63 已 Merge main 1425ccdf84e697dc6b9b90a87ede480dbd2287d5，PR Verify 47853381155、main Verify 47855404214、Demo 47855404137 成功；未重新擷取細部效能數據。
- 依七類核心文件已儲存 tags_md 分隔換行/CR、半形全形逗號、頓號，trim 半形/全形空格與 tab，不改原字串、不解析 Markdown/正文、不合併大小寫或近義詞。每份文件同標籤去重，排課/筆記不計；累積總數及近30天建立（目前帶此標籤，非標籤加入時間），未知日期不算近期。SQL owner-scoped 同一 D1 batch 額外聚合，只回傳前30標籤按文件種類的計數，不回 ID/正文/完整標籤欄位；Demo 同規則。按總數降序及 Unicode binary 同分排序，非全站所有標籤清冊；不推斷教學品質。首頁既有分類面板切換主題，5個一頁，可展開跨類型分布，不新增獨立卡片。
- 三種 list API 新增 exactTag 可選精準標籤（UTF8<=2048B、非空、單一正規標籤、拒NUL），同 token SQL 判斷、owner/kind/分頁前過濾；Demo 同分隔。保留 category 與舊模糊 q/tag 行為，calendar 拒 exactTag。App 重用記憶體分析篩選 scope，標籤/分類互斥，離頁/帳號 changed 清除；可取消、新建預帶標籤，不覆蓋既有草稿。標籤僅出現在同源 API 查詢，不寫導覽 URL/history/storage。
- 新增 SQLite 七類、重複/特殊字元、相似標籤、31筆分頁、owner、日期邊界與 Demo parity；純模型前30與排除非文件；Chromium Demo 主題切換/精準連動/清除，保留原完整效能、容量、安全、響應式門檻。尚待完整 CI、真機與實際 D1 大量標籤耗時驗證；無新增套件、migration 或部署。下一批全站逐頁空間密度精修，並追蹤渲染/操作效能。

- PR #64 第一輪 Verify 47857642854/job146762847016：117/117 單元（含主題 SQLite 七類、owner、31筆分頁及 Demo parity）通過，Production build/Chromium 通過，Demo build 通過。Demo smoke 在 scripts/browser-smoke.mjs:179 因共用 .analytics-period 樣式類別誤點分類按鈕，圖表實際仍30天（預期7）；並非 SQL 統計失敗。Production lazy JS 284575/105010、Demo 283908/106794 raw/gzip bytes，初始 JS 304767/98510、303621/98186。資安/Migration/Staging 尚未執行（前步失敗被跳過）。本次原 PR 修正獨立可存取名稱與測試選擇器，新增 7/30 天和分類/主題模式互不干擾的雙向驗收，不刪減原斷言、不放寬門檻；重跑完整 CI 待確認。維持 v0.10.20，未 Merge/部署。

## v0.10.21 全站空間密度第一批：共用清單、閱讀器、設定與編輯器
- PR #64 已 Merge main 0130777cd5f76cc7c6c51031e01e5876cde43c8b；PR Verify 47940782816、main Verify 47943064829/job147061310210、Demo 47943064725 成功。117/117 單元；Production lazy JS 284763/105054、Demo284096/106752、Staging288885/107142 raw/gzip bytes；Staging距110000餘2858B；editor P95 17/max300ms/longTasks0。真機與實際 D1 大資料尚待驗證。
- 保留首頁及行事曆既有幾何驗收、Aurora Glass/Huninn/動效。非首頁縮減上方留白與重複英文 eyebrow；共用清單縮短卡片內距、搜尋與列間距，空狀態改內容導向且無強制大高度；筆記搜尋/類型同組，寬版並排窄版自然換行。設定外觀與版面操作同列分組，分類管理使用可用欄寬，資料與登入獨立分組；備份功能與警示不變。閱讀器標題、metadata、正文與工具列同一最大48rem外框，保留原17/18px正文/line height、投影、局部表格橫向捲動及自然文件縱向捲動；編輯器只移除重複英文 eyebrow、減少頁首內距，保留原正文高度、底部儲存列與客製確認。沒有強制固定列表高度、裁切或隱藏文件內容，44px 觸控目標與既有安全規則不變。
- 增加真實 Chromium Demo 10頁*6寬度幾何、首屏主要操作、390px以上首筆內容、無水平/內層縱向溢出、桌面設定並排、教案reader六寬度左右對齊與可讀字級；保留原首頁/行事曆/編輯/長閱讀/效能容量 gates。未執行新批完整 CI，尚無實際幾何結果及真機截圖，不自行 Merge 或部署。此批為共用版面第一階段，不宣稱各頁已視覺驗收；下一批依 CI 幾何/實機回饋精修逐頁局部配置（尤其筆記、設定分類長清單、附件、行事曆及編輯器）並針對實際渲染效能量測結果優化。

- 提交後容量預檢：前批 initial CSS raw 56309，距57000僅691B。本次把新增共用清單樣式移至四個 lazy collection 共用 CSS（不載入首頁），並移除已被備課分析取代的獨立 hero/quick-card 舊樣式宣告，保留共用 selector、現有 focus-card/動畫、所有容量上限。實際打包容量仍由 CI 確認。

- PR #65 第一輪 Verify 47945193035/job147068730820：117/117 單元、Production build/Chromium、Demo build 皆成功；新增 COLLECTION_DENSITY 10頁×6尺寸全部通過，READER_DENSITY 六尺寸對齊亦通過。1440×900 Demo 首筆內容 top：筆記396、教案/教材/影片/四規劃356、行事曆395、設定400px；390px 寬首筆內容 top 341–463px。Production/Demo initial CSS 55705 raw/11979 gzip（較上一批 raw 減604B），lazy CSS 11649 raw/3824 gzip（距原上限僅351/176B）；Production lazy JS 284983/105098、Demo284316/106874。下一批新增樣式須優先合併/刪減既有 CSS，不調高門檻。Demo smoke 在 reader density 完成後的同路由教案 re-entry 等待逾時（scripts/browser-smoke.mjs:706），原因是新增測試停在教案閱讀器，原 reset 段落假設起始於其他路由。原 PR 修正測試收尾：恢復1440×900、先回首頁並確認reader離開，再執行原教案再進入及完整重整驗收；不修改產品、不延長timeout、不刪原斷言。資安/Migration/Staging 因前步失敗未跑，完整重驗及真機待確認，未 Merge/部署。

## 2026-12-08｜PR #67 PPTX foundation 交接（尚未合併）
- 依使用者指示連續開發到需要人工 merge。PR #67 `feat/pptx-projection-spike` 收斂為 foundation-only；不得將本 PR 合併等同上線完整簡報。原本 Markdown、首頁分析、Aurora Glass/Huninn、手機不編輯規格維持。
- 合成播放、ZIP/OPC/SAX、內嵌 XLSX、媒體限制、候選 v4、schema v7 與本地 D1/R2 容量/競態/失敗重試已建置。上一批專用 48061172454 成功；新增 local v4 原檔還原切片待 final CI。永久細節：[PRESENTATION_PLAN.md](PRESENTATION_PLAN.md)、[PPTX_ATTACHMENT_CONTRACT.md](PPTX_ATTACHMENT_CONTRACT.md)、[spikes/PPTX_ENGINE.md](spikes/PPTX_ENGINE.md)。
- 合併前必須兩 CI 同一最新 SHA 全綠，人工 Merge。正式部署另需人工確認；無 schema migration，正式 API PPTX 415、備份 v3、eligibleForStorage:false、QA worker 禁止部署。
- 合併後：下一 PR C1c 正式附件啟用與 v4 完整還原（先審查 PNG/JPEG 完整內容、printer opaque 政策、正式 runtime CPU/記憶體及最大檔、owner 授權/備份），再 C2 專用隔離 origin、真機/保真、PDF 備援，最後 D 桌面完整編輯器。手機僅閱讀/投影/下載，平板暫唯讀。不得使用真實私人教材作公開 CI fixture。

## 2026-12-08｜PR #67 已合併；下一批 C1c.3
main 108a5f216fcec3e04f2bbaf78ebe297c633fbc03，PR 最終專用 48061658951、Verify 48061657774 皆成功。新分支 feat/pptx-private-attachments：C1c.3a PNG zlib 串流 scanline/filter/長度及 profile 驗證，保守 8-bit/non-interlaced，非完整圖像解碼；待 CI。JPEG/printer 安全、正式資源與完整 v4/API/UI 同步仍未完成。正式私人上傳/下載維持關閉，schema 7/ZIP v3 不變，詳 PPTX_ATTACHMENT_CONTRACT.md。

C1c.3b/c：C1c.3a 雙 CI 已綠。新增保守 JPEG framing 與原檔 admission、server-only PPTX_ORIGINALS off/read-only/enabled（預設 off，未接部署），authenticated capability/preflight，正式 API 可依 server policy；前端與 v4 未同步，不得啟用。新 CI 待確認。

C1c.3d/e：前端 server capability、PPTX 原檔上傳/下載、無預覽、v4 依內容匯出及 server preflight 還原接線；預設 off，Demo 無網路。JPEG template EXIF/ICC 受限 opaque。待 CI、正式 route/local bindings 實測、部署安全批准；勿手動啟用 env。

C1c.3f：3d/e workspace 單元通過但 TS2345，已補 JSDoc；JPEG 3b/c 負向初敗已修正常 EXIF/ICC profile。新增真實 router/local bindings QA 及 staging 人工模式 default off；正式仍 off，未部署，待 final CI 與實際 staging/安全驗收。

PR #68 checkpoint：新增 Chromium mock API 的原檔選擇/上傳/下載-only/v4 read-only 匯出、拒絕還原、enabled 還原流程驗收，staging mode 測試。正式 production 不啟用；合併後先人工確認 staging check/deploy 與實際資源、安全及相容性，才另 PR 啟用 production。CI 待確認，無自動部署。

## 2026-12-08｜PR #68 已合併；C1c.4a staging 驗收準備
main ed1b4a59cf978a84e2520ba4de4032c3c4bcfea5，48065882799/48065882811 雙綠。新分支 feat/pptx-staging-acceptance，staging-only 預檢量測、五合成樣本 SHA256 artifact、匿名 endpoints 驗證、操作手冊 PPTX_STAGING_ACCEPTANCE.md。待 CI；無實際 staging JWT/CPU/記憶體/部署、production 仍 off。管理者需核准 staging check/deploy 與實測，正式啟用另 PR。

C1c.4b：PR #69 合併前加入 Chromium mock API 量測/取消/報告與四尺寸、匿名 POST denial、off 部署人工零 PPTX 確認。C1c.4a 專項 48069318298 成功，合成包 artifact 16170748428。實際 Staging 未驗收，待 final CI、人工 merge/check/deploy；production off。

C1c.4b.1：48069318372 Demo linked-create 舊逾時；Planner retained list loading 時 shortcut disabled，舊測試只等 visible。改等 active/enabled/non-inert 並驗證第二次 linked lesson；未改產品/門檻，待 final CI 證實。擴充專用 CI paths，PR #69 仍待人工合併。

C1c.4b.2：5613da7 Verify 48070599142 失敗原因為測試 helper clickCourseCreate 未被插入，非產品或 PPTX 錯誤。按實際行補定義、保留兩呼叫點與驗收門檻；最新雙 CI 待確認。3f16624 完整 Verify 48070199558 已通過 146/146 及 staging probe。PR #69 不可在紅燈時 Merge。

## 2026-12-08｜PR #69 已合併，C2a.1 專用 renderer origin
main 42701b53f75fec682bf68d4c06493145ccc7fd58，48071992879/48071992911 雙綠。新分支 feat/pptx-renderer-origin 建立 exact origin、合成 SHA、CSP header 與兩本地 origin 播放回歸。待 CI；仍只合成檔，production off、無正式網域/部署。C1c.4 實際 Staging 登入/資源/相容性尚待人工，不視為完成。詳 PPTX_RENDERER_ORIGIN.md。

C2a.2：新增 v1 exact message schema、seq/ack、錯誤關閉、錯誤 SHA 負向與重開；待 CI。C2a 仍合成、無正式部署。

C2a.3：C2a.1 48074566800/48074566798 雙綠；第三 origin CSP、protocol wrong version/replay 與 synthetic renderer contract artifact 待最終 CI。PR #70 merge checkpoint 僅合成隔離契約，無正式網域、私人播放或部署；C1c 真實 staging 仍待人工，後續 C2b reader 另 PR。

C2a.3a：48075443001 實際跨 origin 負向/正向成功，最後零網路斷言捕捉第三 origin QA top-level favicon。加入內嵌 favicon，不豁免網路檢查。artifact 尚未產生；待 final CI。PR #70 不可紅燈合併。

## 2026-12-09｜PR #70 已合併；C2b.1 React reader
main ac16243004c132f2aaed33f1ff1d665367e92678，48075791278/48075791427 雙綠。新分支 feat/pptx-reader-ui，React native dialog UI 與 bounded fixture lifecycle、獨立 QA entry、四尺寸/全螢幕/重試；未掛 production route、未取私人檔、production off，待 CI。實際 staging 與獨立網域仍需人工，詳 PPTX_RENDERER_ORIGIN.md。

C2b.2：React 介面 touch/keyboard/geometry/fullscreen、abort/retry，加 build manifest/JS 禁止 synthetic reader 進正式/Demo/Staging。PR #71 合併範圍 synthetic UI/QA，待最新 CI，未啟用私人播放。

C2b.3：專項 48185461706/48185720901 通過，檢視真實 mobile screenshot 後精修 dialog 比例與 iframe 居中；新增中心與高度測試。最新 CI 待確認，仍 synthetic QA、不部署。

## 2026-12-09｜PR #71 已合併；C2c.1 教材庫 PDF 備援
main 70ec2d4b501f68703688846e74d146ae299e970d，48186052891/48186052884 雙綠。新分支 feat/pptx-pdf-fallback，唯一同教材同名 ready PDF 下載提示、不自動轉檔/渲染；原檔及備份有界讀取、混合 v4 mock Chromium，待 CI。正式私人播放網域、雲端驗收及批准仍缺，不改 production 開關、schema、部署。

C2c.2：依 server capability gate 原檔下載，PDF 獨立；新增傳輸錯誤、off fallback、還原副本配對 Chromium 回歸。PR #72 合併範圍為真實教材庫 PDF 下載備援（非線上 PDF viewer），正式私人播放、雲端驗收與獨立網域仍缺；待最終 CI。

C2c.2a：前兩版 154/154 通過，build lazy CSS 12115 >12000。精簡本批 CSS，不提高預算。PR #72 仍須最新雙 CI 通過才 merge。

C2c.2b：cdcbd7d 正式 build/154 tests、PDF fallback/mixed v4 Chromium 通過；Demo lazy JS gzip 超過既有 110000 門檻 705 bytes。改 compile-time guard 排除私人功能，增加 Demo bundle marker，未放寬預算。待雙 CI。

C2c.2c：aa16407 的 Staging lazy JS gzip 110766 >110000，其他專項/正式/Demo/UI 皆通過。共用 bounded stream、取消訊號及 Staging diagnostics lifecycle，精簡文案；保留原門檻、Issue #66 已更新（7535099871）。PR #72 仍 Draft，待雙綠。

C2c.2d：37356a3 專項綠，正式 build/PDF UI 綠，Demo lazy gzip 110078 >110000。排除 Demo cloud resource/backup 死分支，精簡診斷文案、修正 v4 分類摘要；待最終 CI。Issue #66 清單已更新，保持 open。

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


## 2026-12-09｜使用者核准產品方向調整（優先於歷史 C2e 計畫）
停止自製 PowerPoint 編輯器、自由物件、拖曳、動畫、文字槽與 Undo/Redo 路線；教師繼續使用原生 PowerPoint、Google 簡報、Canva 或其他工具，網站集中教學知識、原檔/外部連結、版本備註、搜尋、分類、標籤、關聯與重用。PR #88 已合併 main 41ebb63，原試作在 Git 歷史保留。PR #89 最終 f180ba5 同SHA Verify 48331763783/PPTX 48331763723 雙綠；lazy gzip104941/108898/108082，total203557/207302/206805，Demo餘1102B。因方向變更不合併#89；只保留已驗證的公開 Demo 私有API read coordinator 裁除及隔離測試，不帶入文字槽或清單重構。新分支 feat/presentation-asset-library 直接基於 main：移除 DemoPresentation/demoDeck 及專用測試，改為各環境簡報資產庫（原 /presentations 路由沿用）。以 material 的精確「簡報」標籤建立檢視，不增加資料表/重複紀錄或統計；新增自動填標籤，儲存時保留標籤，教材庫可管理同一筆；沿用原 HTTPS 連結、分類、關聯教案、收藏、附件與安全授權。示範素材僅標記現有虛構投影教材，非真正PPTX。版本備註為文字欄位，尚無自動版本控制、OneDrive OAuth/同步、內嵌編輯/原檔預覽或歷年整合。原檔上傳下載繼續遵循現有 capability，真實Staging與安全授權未完成不得開啟。下一批：強化簡報資產的版本與來源管理、從教案直接查看已關聯簡報、再評估外部連結工作流程；不重做Office。以資產回歸代替退役編輯器專用驗收，其他回歸及原容量門檻不變，待同SHA雙CI。不自行Merge/deploy。


## 2026-12-10｜PR #90 合併與工程治理
#90 main 0f150e7；Pages 48431234159 deploy job148759305497 成功，main Verify 48431234157 首輪合成 editor maxMs367 超標（Pages maxMs300通過），已觸發同SHA重跑，不放寬門檻。使用者要求所有自有程式繁中註解、大項 Issue、小項留言及版本歷史。新增 AGENTS.md、CHANGELOG.md、#91 工程治理與 #92 資產管理；首批18個核心前端模組加註解（非全站），package/lock 同步 0.10.22 候選，無刻意產品行為修改；其他 React/CSS、Workers/SQL、CI/測試逐批補齊。每批同SHA雙CI、容量與人工Merge；重要版本才由使用者決定tag/release。#92 下一功能批處理教案關聯資產，停止自製Office。


## 2026-12-10｜v0.10.22 合併與 v0.10.23 教案反查資產
#93 main af3d007be477689179343e0244d26473aa60881f；PR b42d20f Verify 48527342430/PPTX 48527342565 雙綠（180/180、23/23、5/5、4/4+4/4），main Verify 48532260171/Pages 48532260255 deploy job149103684266 成功。#90 main Verify 重跑成功（233ms，首輪367ms，根因未證實）。基線 lazy gzip105735/104460/108851，total204548/202863/207713，Staging餘1149B。新分支 feat/lesson-linked-assets：教案閱讀頁預設收合關聯資產，展開才按教案ID查material摘要、30筆分頁，簡報精確標籤分類、點選原資產閱讀（不重複紀錄）；Worker驗證教案及教材owner、SQL綁定、拒絕錯誤ID/他人教案，開啟再次核對關聯；沿用既有跨頁捷徑及草稿阻擋，無schema/依賴/備份或PPTX授權變更。新增Worker隔離/分頁及瀏覽器四寬度驗收；補教案、資產關聯、API、Worker、閱讀導覽及測試繁中註解。package/lock 0.10.23候選，CHANGELOG 更新合併與重跑。尚無版本自動控制、OneDrive OAuth、教案內直接播放PPTX或關聯影片反查；待雙CI與容量，不自行Merge/deploy。Issue #92 功能、#91 註解、#66索引。


## 2026-12-10｜v0.10.23 合併與 v0.10.24 容量精簡
#94 main c25bd23497b26c73a771a05b412d394f41f849a6；PR ea4191e Verify 48536851960/job149118347168、PPTX 48536851904/job149118347142 雙綠（181/181、23/23、5/5、4/4+4/4），main Verify 48539249269/job149126718637、Pages 48539249458 deploy149128061703 成功。LESSON_LINKED_DRAFT_QA 與資產反查通過。基線 lazy gzip106614/105277/109713、total205467/203721/208609，Staging餘287B，lazy CSS3885（餘115B）。新分支 perf/shared-reader-capacity：四庫共用離頁閱讀清理 hook（保留原依賴與各庫清理函式）、清單載入/錯誤回饋（不新增DOM）、三庫共用閱讀/編輯器骨架及取消、Staging診斷取消/匯出/狀態共用，原文字、DOM、權限、資料、依賴、功能、預算、測試與載入邊界不變。18個自有模組新增或翻譯繁中註解；package/lock 0.10.24候選、CHANGELOG更新。#95容量大項，#96重複已關閉，#91註解、#92資產、#66索引。待同SHA雙CI及實測Staging lazy/total同時下降（不搬到eager或素材）；若未達標繼續精簡。不自行Merge/deploy，真實Staging與私人渲染未授權。


## 2026-12-10｜v0.10.24 合併與 v0.10.25 第二輪容量精簡
#97 main 5ec342f4f73e3dc3098e420c835ffa841fe799c8；PR 786c73c Verify 48540969758/job149132716069、PPTX 48540969996/job149132717832 雙綠（181/181、23/23、5/5、4/4+4/4），main Verify 48542669812/job149138553315、Pages 48542669770 deploy149139760293 成功。基線 lazy gzip106169/104829/109348、total205127/203380/208355、initial98958/98551/99007，Staging餘652B，lazy CSS3885（餘115B）。新分支 perf/shared-document-fields：固定 TEXT/RESOURCE/PLANNER 欄位白名單與投影由純資料模組共用，Worker/離線ZIP驗證原契約不變，API不帶額外欄位，備份保留ID/revision、逐筆順序收集/版本與容量檢查；三編輯器共用標題與正文欄位，不變DOM/標籤/Markdown/草稿ID及延遲載入，新增邊界與契約測試。20個程式/測試檔繁中註解新增或翻譯；0.10.25候選、CHANGELOG/README更新。待同SHA雙CI及Staging lazy與total同時下降，不修改預算、依賴、資料表或授權，不自行Merge/deploy。#95/#91/#92留言、#66索引；真實Staging及私人PPTX渲染仍未授權。


## 2026-12-10｜v0.10.25 合併、main 重跑與 v0.10.26 打包依賴量測
#98 main f64d1a0bcfec6a937d69b2ed88c2ceb82bff81fa；PR 418fb93 Verify 48544588231/job149145232965、PPTX 48544588273/job149145232664 雙綠（182/182、23/23、5/5、4/4+4/4）。Pages 48547931775 deploy149158163286 成功；main Verify 48547931822 首輪 job149156951325 在 browser-smoke.mjs:469 theme/collapse frame budget 失敗，未輸出樣本；同SHA重跑 job149160505545 完整成功（三輪median17/p95 50/max250ms），原門檻不變，根因未證實。基線 lazy gzip106171/104970/109336、total205125/203526/208344、initial98954/98556/99008，Staging餘664B，CSS餘115B。Staging 最大chunk MarkdownPreview 45087B（41.2%）、ResourceLibrary7294、BackupPanel7239、Planner5575、AnalyticsHome4719；鎖定檔未發現Markdown相關套件重複安裝版本，不更換解析器或刪減GFM。新分支 perf/bundle-dependency-diagnostics：四庫共用CollectionRow，保留原DOM/焦點/操作鎖/紀錄ID/收藏/摘要；Markdown固定Demo圖資建置條件與私人bundle邊界；Rollup實際模組群組長度估計及靜態/動態chunk邊，完整chunk gzip由原measure-build實測，中繼資料不發布，新增圖測試；主題側欄失敗前輸出三輪/各階段樣本，原門檻及三輪不變。繁中註解整理，0.10.26候選與CHANGELOG。待同SHA雙CI、Staging lazy/total下降並評估追回Demo+146B；未取得新數據不宣稱節省，不自行Merge/deploy。#95/#91/#92留言與#66索引。真實Staging及私人PPTX渲染仍未授權。


## v0.10.26 首輪模組圖與追加優化
`d2a37e1` 同SHA Verify48551560113/job149169639329、PPTX48551560187/job149169641161成功，183/183、23/23、5/5、8/8；lazy gzip105953/104955/109174、total204908/203500/208180，Staging餘826B，Demo只追回26/146B，仍差120B。BUNDLE_MODULE_GRAPH確認Markdown parser群聚單一lazy chunk（Staging44940B），非各功能重複；lucide跨chunk不代表重複模組。發現非Staging仍含StagingMetrics chunk（Production501B、Demo486B）及未使用的診斷hook，故追加App建置條件裁除、五診斷模組守衛及測試，Staging保持原懶載入與功能。動效日誌三輪median17/p95 33/max167/233/217ms，原門檻不變。待新SHA雙CI及容量，維持0.10.26候選。


## 2026-12-10｜#99 合併與 v1.0 交付收斂（使用者核准方向，不是部署批准）
main ef2ce35e6272743e5e5dc11987483336ecb5bc1b；#99 118b04c 同SHA Verify48552739050重跑job149176969826（首輪Chromium啟動逾時）、PPTX48552738741/job149173750353 成功（184/184、23/23、5/5、8/8，audit0）。main Verify48555037374/job149181882518 成功，Production/Demo/Staging lazy gzip105259/103947/109197、total204134/202402/208225、initial98875/98455/99028，餘4741/6053/803B；CSS lazy3885餘115B。Pages48555037415首輪job149181882586 max333/383/383ms；重跑job149211508720 max283/283/350ms，兩輪工作未通過原max<350，deploy跳過；同SHA main max200/250/250ms通過，第二次失敗最長落在darkSweep，根因未證實。保留原門檻；公開Demo發布仍是阻塞，不能把build或main通過當deploy。#100主要方向、#95必要效能維護、#91繁中註解、#92真實來源/版本需求，#66索引。新分支 docs/v1-delivery-readiness：0.10.27候選，V1_RELEASE_CHECKLIST 單一放行清單G0–G7及教師合成流程、USER_GUIDE、BACKUP_RECOVERY、STAGING_SETUP精確參數/獨立資源/secret名稱/確認條件（check-only非deploy，PPTX off必須確認零既有原檔），修訂README/AGENTS/歷史指南與CHANGELOG；登入、路由、備份、附件與部署腳本/workflow 11個自有程式與建置檔繁中註解，無刻意行為變更；實際遠端check、雲端資源建立與部署、私人PPTX未批准/未執行。待同SHA雙CI及容量，人工Merge；v1.0正式發布須真實驗收及明確批准。


## 2026-12-11｜#101 發布及 Aurora 診斷候選
2026-12-11：#101 cf273c6 雙 CI 通過並合併；main 923663d Verify 48673644982 成功；Pages 48673644993 首輪 max367/267/283ms（lightSweep 367ms）失敗，第二輪 build149643650995/deploy149644686562 成功，max217/233/200ms，原嚴格 <350ms 不變。#99 Pages 第三輪已成功。間歇性根因未證實。
新分支 fix/aurora-render-diagnostics：只在 Chromium 合成 smoke 量測 native transition callback、updateCallbackDone、ready、finished，保留六次原掃掠、三輪 rAF、原 gate、720ms 雙遮罩及產品 bundle。這些 Promise 時間不能單獨證實 GPU/paint 根因；待同 SHA 雙 CI 及必要 trace，再決定效能修正。G1–G7 未測/未授權；不自行 Merge 或部署。


## Aurora CDP 渲染追蹤候選
5a9da5a：Verify 48686872067/job149651830663、PPTX 48686872130/job149651830510 均成功，原容量 gate 通過；Aurora max283/283/283ms，六次 callback 等待5–18ms、update 2ms、ready 46–83ms、動畫732–749ms。不能據此確定 GPU/paint 根因。
追加獨立追蹤輪（原三輪 gate 不變）：console.timeStamp 對齊 CDP 微秒時間與頁面 rAF，最長八個間隔統計 Paint/RasterTask/CompositeLayers/DrawFrame/Commit/Layout 等重疊事件；跨執行緒累計非 wall time，缺少事件不代表無成本，dataLoss/marker 缺失明示。僅合成測試、無產品資料及 raw trace 發布；待新 SHA CI 與 trace 證據才決定渲染修正。


### Aurora 追蹤失敗路徑修正
5d33cd6：PPTX 48688771919 成功；Verify 48688771916/job149658417953 失敗，原三輪 max417/300/400ms，ready 25–140ms、update 2–3ms；Production/Demo 容量通過，Staging 尚未執行。原斷言先於獨立 trace，故失敗時無 AURORA_RENDER_TRACE。修正順序，保留原樣本及原斷言；追蹤錯誤也須輸出狀態且不可掩蓋原 gate 失敗。獨立追蹤仍非同一失敗影格，產品渲染根因未證實。
待新 SHA 雙 CI、原容量及有效追蹤；不自行 Merge 或部署。


### Aurora 點陣化改善候選
48d2a33 雙綠：Verify48694176673/job149676944504、PPTX48694176707/job149676945309，184/23/5/8；原三輪 max183/233/200ms；Production/Demo/Staging lazy105259/103947/109133、total204134/202402/208154 B。Trace aligned=true（單一 marker，非獨立時鐘驗證）、dataLoss=false、70 frames、RasterTask3473/Paint217/Layout13；200/183ms gap 分別有70/73 raster tasks、累計398/364ms，Paint各1ms。跨執行緒重疊非 wall time；非原失敗輪，根因未證實。候選將300%遮罩換成100%遮罩並以註冊百分比移動等價漸層停止點；保留原色帶、方向、720ms easing、雙遮罩及舊實作 fallback。待新 SHA CI、容量、trace 與視覺驗證，不宣稱已改善。


### Aurora 遮罩實驗結果與撤回
716d3db 雙綠：Verify48695642708/job149681943854、PPTX48695642693/job149681943655，184/23/5/8、audit0；三環境 lazy105180/103960/109211、total204046/202416/208233 B，原 gate 通過。Trace marker存在、dataLoss=false，62 frames、RasterTask2994/Paint187，較48d2a33 3473/217少約13.8%，但原三輪max283/283/283、p95 83/83/67ms，基準max183/233/200、p95皆33ms；追蹤最大gap283ms raster重疊561ms（基準200ms/398ms）。不同runner，不證實因果或改善；每取樣影格raster約48.3對49.6。撤回100%遮罩實驗，產品CSS逐字恢復基準（未宣稱候選像素等價）；保留診斷、原720ms雙遮罩及門檻，追加原動畫時長/關鍵影格及遮罩能力缺失的fallback測試。間歇性效能風險仍開放，後續需同runner對照與真機驗收；不以無證據重構阻塞交付，不宣稱根因修復。
待新 SHA 雙 CI 及原容量確認；不自行 Merge/deploy。


### Aurora 關鍵影格回歸斷言修正
8519a31：PPTX48696523551/job149685002033 成功；Verify48696523462/job149685001821 在 browser-smoke.mjs:442 新增關鍵影格斷言失敗，getKeyframes() 未回傳 maskPosition shorthand（序列化為 [null,null]）。Production/Demo 容量通過，Staging/原動效三輪/fallback 尚未執行。main、48d2a33、8519a31 的 src/style.css blob 均為 3883344e708e38c9bc11644627f5af7cfcc96a02，產品CSS逐位元一致。改以 CSSOM 讀取原 @keyframes 的 mask-position，並保留兩組實際動畫720ms、實際 effect 關鍵影格 offset 0/1、原三輪與 fallback 斷言；不放寬原門檻。#95 間歇性效能風險仍開放，不宣稱永久修復。
待新 SHA 同一版本雙 CI 及容量；不自行 Merge/deploy。


## #102 最終發布及 v1.0 教師驗收接續
2026-12-11｜#102 6689120 同 SHA Verify48700406638/job149698267196、PPTX48700406609/job149698266686 全綠，184/23/5/8、audit0；CSSOM 關鍵影格、720ms 雙遮罩、fallback 通過。max267/283/283ms，p95 83/67/67ms；trace marker存在、dataLoss=false、62 frames、RasterTask2868/Paint178。人工合併 main fc5ac1d；Verify48704542207/job149712262307 成功，Pages48704542164/build149712262900/deploy149713077819 成功，main max183/200/200ms、Pages max167/167/200ms，p95皆33ms。Production/Demo/Staging lazy105259/103947/109133、total204134/202402/208154 B；原 gate 不變。產品 CSS 恢復原版，#95 未證實根因、保留間歇性風險；不再非必要最佳化。
本批 docs/v1-teacher-acceptance：新增 TEACHER_ACCEPTANCE.md 合成操作劇本，更新 G0 基線與 Staging 人工核對；G1–G7 均未測/未授權，無遠端操作。待本批雙 CI、人工 Merge 與新版 main/Pages，再執行教師測試及經批准的獨立 Staging check。

## #104 以 PPT 為核心的 P1 課程工作空間
2026-12-13｜#104 P1：教師以自製 PPT 為主，新增快速建立課程（只必填標題，分類/標籤可選，正文空白），與原教案共用 ID、revision、備份及搜尋。教案閱讀器的課程工作空間按需切換關聯簡報/教材、學習單、排課；原紀錄可直接開啟，亦可建立已關聯草稿。Planner 新增 owner-scoped lessonId 精確分頁查詢，沒有新資料表、遷移、PPTX 功能或部署。維持原始容量/動效、安全及草稿閘門。候選 v0.10.28，待同 SHA 雙 CI、人工 Merge。真實教師與 Staging 驗收仍未完成。
P2–P5 仍依 #104 分批；現有工作空間只顯示已關聯內容，非跨課程知識圖譜或站內 PPTX 播放。#103 main b30870d CI/Pages 已完成 G0；新版重新驗收 G0。#95 仍 open，G1–G7 未測/未授權。

## #104 P1 最終發布與 P2a 接續
2026-12-13｜#105 51478a9 雙綠 Verify49060277448/job150909969008、PPTX49060277400/job150909968755，187/23/5/4/4、audit0；PPT_COURSE_WORKSPACE 等通過。人工 Merge main 1301fb1，Verify49063915645/job150921677282、Pages49063915721/build150921677516/deploy150922220887 成功。main max283/267/283ms、p95 50/50/50；Pages max283/250/250ms、p95 50/50/100，原 gate 不變。三環境 lazy105915/104644/109812、total204780/203098/208833 B，Staging JS 餘188 B、CSS 餘115 B。P1 已發布 Demo，真實教師/雲端仍未測，#95 風險保持 open。
2026-12-13｜#104 P2a：課程工作空間新增影片、靈感／提示詞類型及已關聯／全部素材查閱切換、關鍵字搜尋；按需分頁、開啟原紀錄，既有關聯不變，不複製或自動改綁其他課程的教材。從工作空間新增關聯靈感與影片草稿；靈感文件使用可選 Markdown 備課清單，沿用原提示詞複製與 MD 匯出。沒有多對多資料表、AI API、PPTX 編輯、部署或新依賴。此批不提供永久多課程同一資產關聯；若教師實測需要，再設計安全與 ZIP 契約。候選 v0.10.29，待同 SHA 雙 CI、原容量及人工 Merge。
P2a 預計先驗收搜尋與原始資產查閱、提示詞、備課清單；P2 是否需要永久跨課程關聯由 P5 教師實測判斷，不暗中複製或移動既有資產。

### P2a 原容量修正
6adeb1e：PPTX49064514144/job150923563395 成功；Verify49064514164/job150923563674 的 187/187、audit0、PPT_PREPARATION_REUSE、PPT_COURSE_WORKSPACE 與原 Aurora max333/283/250ms、p95皆50ms 通過；Production/Demo/Staging lazy106218/104916/110170、total205157/203445/209268 B，Staging 超原110000 B gate 170 B，後續 Staging smoke 未執行。修正採用既有 CollectionRow 與 collectionFeedback、整合搜尋表單、精簡重複清單分支/待處理捷徑；保留所有功能、驗收及安全 gate，不搬移至入口規避容量。待修正 SHA 雙 CI。

## #104 P2a 最終發布與 P2b 接續
2026-12-13｜#106 bdf823a 同 SHA Verify49066546875/job150930103405、PPTX49066546889/job150930103523 全綠，187/23/5/4/4、audit0，PPT_PREPARATION_REUSE 與原回歸通過。人工合併 main 53c6a2e，Verify49068954207/job150937787150、Pages49068954186/build150937787232/deploy150938387804 成功；main max167/167/167、Pages max200/200/183ms、p95皆33ms。Production/Demo/Staging lazy106051/104780/109948、total204996/203304/209047 B；Staging JS 餘52 B、CSS餘115 B；原 gate 不變。P2a 已發布 Demo；#95 風險仍開放，真實教師及雲端未測。
2026-12-13｜#104 P2b：從課程工作空間開啟既有素材或關聯草稿後，在目標頁提供「返回原課程」。只在本次記憶體導覽有效，保留原教案閱讀及素材類型、範圍、搜尋、頁碼，隱藏期間停止素材查詢，返回重新查詢摘要；一般側欄／其他頁面不保留此捷徑，登入狀態不允許時清除。返回保留已讀教案快照（非強制重新讀取正文），原頁重新讀取操作仍可用。沿用既有草稿、權限與關聯契約，不新增儲存、路由參數或資料表。合併教案/Planner 重複錯誤訊息及素材類型映射，避免因新增功能超容量；不移動 lazy 功能至入口。候選 v0.10.30，待同 SHA 雙 CI、容量及人工 Merge。
P2 仍不提供永久多課程共用資產，待教師實測需求；P3 上課模式與 P4 課後反思未實作。

### P2b 返回過渡期修正
f5e5af0：PPTX49070248088/job150941911591 成功；Verify49070248093/job150941911499 的187/187、Production/Demo lazy105914/104619 B、Aurora max250/233/250ms、P1與既有草稿保護通過；P2b 首次 returnCourse 在 browser-smoke.mjs:936 等待可見原課程逾時，Staging 未執行。程式盤點發現 Router 延後切頁可能先更新返回目的地、使隱藏教案被提前清理；尚無中間狀態 trace 證明此為唯一根因。修正返回過渡期保留教案、捷徑顯示仍精確目標頁，測試以可見教案標題核對、追加從素材頁一般切回教案庫不保留閱讀器。原 gate 未改，待新 SHA 雙 CI。

## #104 P2 最終發布與 P3a 接續
2026-12-13｜#107 3f027a1 同 SHA Verify49070681672/job150943282226、PPTX49070681711/job150943282075 全綠，187/23/5/4/4、audit0，PPT_PREPARATION_RETURN/REUSE 通過；f5e5af0 逾時本輪未再現，唯一根因未證實。人工合併 main e240d40，Verify49085445005/job150989707639、Pages49085445036/build150989707593/deploy150990333250 成功；main max183/183/183、p95皆33；Pages max284/267/283、p95皆67ms。三環境 lazy105952/104626/109869、total205011/203291/209072 B，Staging JS餘131 B、CSS餘115 B。P2 已發布 Demo，永久多課程共用待教師需求，#95 仍 open，真實教師/雲端未測。
2026-12-13｜#104 P3a：既有課程工作空間新增上課模式，進入即以本教案精確簡報標籤查詢，按種類切換簡報、教材、學習單、影片、授課安排；保留正文及原投影大字，收起備課搜尋/新增/全部素材/提示詞。選用 sources=1 僅可與同帳號 lessonId 一起取得既有資產 HTTPS 來源摘要；一般 API 不回傳 URL，無新 schema/寫入，外部來源由使用者主動開新分頁且不傳 referrer。無來源或需查附件、版本及全文時開啟原紀錄，沿用返回原課程與草稿保護；不是站內 PPTX 播放。單類型按需分頁，不預載所有教材；退出上課模式回備課預設素材。候選 v0.10.31，待雙 CI、原容量及人工 Merge。
P3a 不新增資料表、播放器、外部平台 OAuth 或自動播放；P4 尚未開發。真實教師需確認上課入口是否足夠，若有必要再評估同頁全文閱讀。

### P3a 原容量修正
02bc104：PPTX49086237499/job150992205627 成功；Verify49086237478/job150992205517 的187/187、audit0、PPT_CLASSROOM_MODE、P1/P2、草稿、四尺寸及 Aurora max217/200/200ms、p95皆33ms通過。Production/Demo/Staging lazy106196/104907/110112、total205248/203575/209316 B；Staging 超原110000 B gate112 B，後續 Staging smoke 未執行。共用既有 lazy 閱讀器的安全來源連結及三庫分類範圍重置，保留原摘要限制、草稿與所有驗收門檻；追加無網址教材、影片原紀錄回退測試。待修正 SHA 雙 CI，不移動至入口規避容量。

### P3a 第二次容量修正
794ff9a：PPTX49088501057/job150999415659 成功；Verify49088501049/job150999415356 的187/187、audit0、PPT_CLASSROOM_MODE（含無網址教材/影片）、P1/P2、草稿及 Aurora max317/283/317ms、p95皆50ms 通過。Production/Demo/Staging lazy106199/104881/110141、total205247/203552/209354 B，Staging gzip 較02bc104增加29 B，超原 gate141 B；Staging smoke 未執行，不能宣稱前次共用化有效。第二次必要整合三庫重複閱讀框架、工具列、錯誤狀態與背後閱讀器，保留原 DOM、操作順序、附件、投影、草稿與各庫專屬功能；原門檻不變，待新 SHA 驗收。

### P3a 第三次必要容量修正
09f9788：PPTX49089013015/job151001028813 成功；Verify49089013013/job151001028999 的187/187、audit0、PPT_CLASSROOM_MODE、P1/P2、PROJECTION_READER、DEMO_ATTACHMENT、READER_DENSITY（六尺寸）、草稿及 Aurora max250/233/233ms、p95皆50ms 通過。Production/Demo/Staging lazy106119/104798/110075、total205178/203466/209276 B；較794ff9a lazy減80/83/66 B，Staging仍超原110000 B 75 B，後續 Staging smoke 未執行。保留已驗 ReaderFrame/ReaderStatus，第三次必要整合三庫編輯外框及既有版本操作，維持原欄位、浮窗、附件、日期、確認、狀態、DOM與操作順序；不改安全、容量或原測試。待最新 SHA 雙 CI。

## #104 P3 最終發布與 P4 接續
2026-12-13｜#108 3ff87a7 Verify49089467676/job151002449416、PPTX49089467689/job151002449419 雙綠，187/23/5/4/4、audit0；PPT_CLASSROOM_MODE、PROJECTION_READER、DEMO_ATTACHMENT、READER_DENSITY、EditorFrame 回歸通過。人工合併 main 45d209f，Verify49094673313/job151018828258、Pages49094673314/build151018828559/deploy151019504278 成功；main max267/267/283、p95 83/67/67，Pages max283/283/283、p95 67/83/67ms。三環境 lazy105958/104666/109896、total205008/203338/209102 B，Staging JS餘104 B、CSS餘115 B，原 gate 不變。P3 已發布 Demo，#95 保持 open，真實教師/雲端/外部平台未測。
2026-12-13｜#104 P4：課程工作空間備課模式增加教學反思類型，沿用 Planner reflection 的原 ID、lesson_id、revision、欄位及下次調整正文模板；可建立、查閱、搜尋跨課歷史反思或教材，原紀錄不複製/改綁。授課安排列顯示原 calendar.status（待處理／已完成），開啟原排課編輯狀態並儲存，返回原課程更新摘要；不新增教案全域完成狀態或反思到單一排課的關聯，避免將一次排課完成誤認為全部課程完成。上課模式不顯示反思，返回備課後可使用。重用 ReaderFrame、EditorFrame、既有草稿/版本/權限；無新 schema、API、依賴或遠端部署。候選 v0.10.32，待雙 CI、原容量及人工 Merge。
P4 完成後優先收斂至 P5 教師試走及 #100 G1–G7；不再增加非必要功能。

### P4 必要容量修正
324a9a4：PPTX49096518453/job151024679049 成功；Verify49096518468/job151024679492 的188/188、audit0、PPT_COURSE_REFLECTION、P1–P3、草稿、四尺寸與 Aurora max183/183/183ms、p95皆33ms 通過。Production/Demo/Staging lazy106040/104748/110003、total205093/203417/209214 B，Staging 超原110000 B 3 B，後續 Staging smoke 未執行。必要容量修正限定 LessonAssets：合併相同素材標籤、備課/上課選項一次產生，保留選項順序、顯示名稱、關聯與原功能，不改 Worker、CSS、安全或容量門檻，待同 SHA 雙 CI。

### P4 返回回歸及必要容量修正
2b9ec63：PPTX49097402514/job151027472092 成功；Verify49097402565/job151027471812 的188/188、audit0、Production/Demo lazy106081/104751、total205143/203422 B，Aurora max267/250/250ms、p95皆50ms、P1/P2與原閱讀回歸通過。P4 在 browser-smoke.mjs:1017 取消反思後分兩次 CDP 讀取列表（先看到原 ID，隨後 count=0）失敗，符合返回後重新載入骨架的競態可能，未取得中間 trace，不能宣稱唯一根因；Staging 未執行。修正測試先確認浮窗關閉，以同次 DOM 快照確認可見、非載入且含原 ID，再嚴格比對唯一 ID；追加跨課既有反思 ID305 原文開啟、返回及不改綁確認。容量僅在 LessonLibrary 共用搜尋重置與快速建立空正文初始化，簡化精確簡報判定（依資產 kind 及原精確標籤），不改資料/安全/容量門檻。待新 SHA 雙 CI。

## #104 P4 最終發布及 P5 交付接續
2026-12-13｜#109 P4 bc72984 同 SHA Verify49099699128、PPTX49099699080 全綠；合併 main ebfa870 Verify49100877574 通過，但 Pages49100877580 首輪 Aurora p95 167/max400ms 超標，第二輪提前字型請求1≠0，均未部署。#110 7263c18 僅修正 browser-smoke.mjs 舊頁字型穩定與 CDP loader/零請求診斷，Verify49103584428/job151047009416、PPTX49103584394/job151047009421 雙綠。人工合併 main e43e466，Verify49104125346/job151048718980、Pages49104125297/build151048719253/deploy151049469204 成功；188/188、audit0、三情境 server/CDP 零字型請求且 loader 不同，FONT_PRIORITY/STARTUP/DEADLINE 通過。main Aurora max183/183/183ms、p95皆33ms，Pages max183/200/183ms、p95 33/34/33ms，median皆17ms、nonIncreasing0；兩邊 editor max183ms、longTasks0，trace 對齊且無資料遺失。P1–P4、草稿/原關聯/閱讀/投影/附件/DEMO/STAGING smoke 及 dry-run 通過。Production/Demo/Staging lazy106052/104762/109980、total205108/203430/209177 B，Staging JS餘20B、CSS餘115B。原 gate 不變，#95 保持 open；兩類歷史失敗根因未證實，不宣稱永久修復。P1–P4 已發布公開 Demo，非真實教師或雲端驗收。
只整理交付文件，保持 v0.10.32 產品版本；後續功能修正才另行版本化。P5 由教師操作並回報，G2–G7 依獨立資源與授權執行；不可視為 v1.0 已上線。
