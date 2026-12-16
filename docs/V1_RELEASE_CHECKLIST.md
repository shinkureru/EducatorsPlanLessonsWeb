# Lesson Studio｜v1.0 正式交付清單

> 目前：v0.10.46 已發布公開 Demo，main f1bc1ef Verify/Pages 全綠；#127 四核心導覽已發布，P5 真實教師及 G1–G7 尚待驗；v1.0 尚未發布。以 [Issue #100](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/100) 為追蹤主項。此文件是現行交付入口，不取代歷史測試證據與操作細節。使用者已同意產品收斂，未批准遠端部署。

## 現行交付重點（優先於下列歷史紀錄）
2026-12-16｜#129 7bddad3 同SHA Verify49787777586/job153387216493、PPTX49787777676/job153387216760 全綠；205/205、30/5/4/4、BACKUP_FINAL_SNAPSHOT 及原ZIP v5、登入/草稿回歸通過。人工合併 main f1bc1ef，Verify49799508274/job153427677857、Pages49799508470/build153427678049/deploy153429423488 均成功，v0.10.46 已發布。

使用者已回報建立獨立Worker、D1、R2、指定Worker token、GitHub Environment main-only、2 secrets/4 variables；G2建立及唯讀檢查已授權，實際資源與權限尚待preflight。首次 Run workflow 畫面將未引用的 YAML off 選項顯示為 false；修正為明確字串，加入工作流程選項及 bootstrap 拒絕 false/read-only/enabled 的回歸，不將 false 轉換成 off，保留 off 部署確認及所有原門檻。尚未執行遠端 check/deploy。

2026-12-16｜#128 d54e6c8 同SHA雙CI全綠；人工合併 main 7132854，Pages49786777275/build153383759703/deploy153385620982 成功，v0.10.45 已發布公開Demo。main Verify49786777412/job153383759970 在 browser-smoke:1525 設定頁舊素材入口點擊失敗，205/205、前段核心功能、Production容量及Demo發布通過；完整main驗收未完成，根因候選為新文件/路由未就緒，待重測，不放寬門檻。

- G0：v0.10.46 已發布，v0.10.47 候選待同SHA雙CI、人工Merge及main/Pages全綠。
- G1：四核心試用（課程、行事曆、筆記、分析）；舊素材管理僅於設定按需使用，保留資料及PPTX能力。
- G2：已取得建立獨立資源與唯讀 check 授權；使用者回報前置設定完成，待修正選項後首次 check，尚未驗證。
- G3–G7：獨立Staging登入、兩帳號、真實資料持久化與ZIP復原、真機、正式部署批准；均未測或未授權。

## #119 歷史候選
2026-12-14｜#124 f6e3751 雙CI Verify49314257118/job151739819853 17/17、203/203、audit0；PPTX49314257202/job151739820454 30/30。人工合併 main 7d46fd3，Verify49316137099/job151746538043 17/17、203/203；三環境 initial99425/98982/99543、lazy104275/104197/107987、total203700/203179/207530 B；CSS56607/3885 B。main Aurora max183/200/217ms，但 Pages49316136970/build151746537359 的 Aurora max333/350/350ms 未達 max<350ms；同SHA重跑job151751726191 max383/283/283ms再次失敗。兩次 deploy 均跳過；v0.10.42 已合併但未發布，公開Demo維持前一成功版本v0.10.41。不放寬門檻，候選縮小雙快照mask-size 300%→250%，保留兩組原mask-position端點及720ms，待CI實測。

#119 v0.10.43 候選：v5教師確認備份 manifest 獨立決策（不含owner、索引或全文），先驗原v4全部原檔及關聯，再於新素材ID/owner回復決策、禁止覆寫、重建分析後才計入確認；歷史來源雜湊保留，正式ZIP仍v1–v4，未授權v5正式還原。v8候選SQL置於docs/spikes，實際本地D1演練，正式migrations維持v7。真實Worker認證路由新增分析摘要、素材/附件狀態、重試、分段證據與確認；必須同源、正確固定帳號header、owner、v8及明確候選授權，production handler硬性false，即使環境變數誤開也拒絕。首頁/素材庫private UI僅伺服器明確回傳pptxAnalysis才lazy載入，顯示狀態、失敗重試、原檔頁欄來源、確認/取消；公開Demo仍獨立合成、無私人API。新增SQLite/v8、local D1/R2 v5及真實認證API、browser mock驗收。待同SHA雙CI、三環境容量、Aurora及原功能回歸；正式備份UI與一致快照、正式migration/API授權、遠端/真人及A5仍未完成。

2026-12-14｜#123 c6c8cf7 雙CI全綠（Verify49306963424/job151713891371 17/17、201/201；PPTX49306963074/job151720944908 30/30，同SHA重跑成功）；人工合併 main 7327342；Verify49309755127/job151723791964 17/17、201/201、audit0；Pages49309754804/build151723789676/deploy151725555319 成功。v0.10.41公開Demo已發布；#123 三環境initial99415/98972/99532、lazy104220/102274/107933、total203635/201246/207465 B，CSS56607/3885 B；Aurora max283/283/300ms。500份10萬頁首/末頁87/191ms、稀有詞87ms、無結果87ms、跨帳號1ms且0筆，非遠端效能保證。

#119 A4 v0.10.42 候選：本地 D1 逐批最多10份附件保存有界詞頻及頁欄來源，讀取每20筆metadata分段聚合（最多500附件）；不重新掃描正文，證據不齊時明示未完成；同素材同SHA與全庫唯一原檔去重。教師確認獨立於原分類/標籤/正文，以owner、素材ID、來源SHA集合、詞庫版本、revision原子防護；同SHA重複附件刪除不失效、新來源需重新確認，已確認統計另列。首頁公開Demo使用合成流程示範，可調整、取消、確認及精確導流既有素材；不是真實PPTX擷取、不接私人API、重整重置，五寬度測試與隔離構建待雙CI。尚未加入正式migration/router、遠端排程與正式備份（教師確認屬不可重建資料，須另納入版本化備份還原設計）、正式UI與真人驗收；不擅自部署或放寬門檻。

2026-12-14｜#122 6633a2d 同SHA雙CI全綠（Verify49296754123/job151678074625 17/17、198/198；PPTX49296754218/job151678073905 30/30），人工合併 main adea11b；Verify49298190245/job151683128510 17/17、198/198、audit0；Pages49298190374/build151683128020/deploy151684937078 成功。三環境 initial99415/98972/99530、lazy104220/102274/107948、total203635/201246/207478 B；main/Pages Aurora max250/250/233及200/183/217ms。main合成9954923B/190000字元分別 wall532/33ms、CPU590550/32986µs、RSS delta25677824/3538944B。#122 本地500份10萬頁首/末頁104/231ms、稀有詞111ms、無結果106ms、跨帳號1ms且0筆；FTS5 trigram兩字0、四字1。ZIP還原重建、有限重試、刪除及隔離通過。v0.10.40公開Demo已發布，非遠端Workers或真人驗收。

#119 A3 本地候選：120秒資料庫時鐘租約、逾期重領、最多3次總嘗試，token/期限/live ready雙重保護，舊工作不得提交或覆寫新工作狀態；狀態GET不寫入，重試請求回收耗盡工作。新增本地合成中斷、逾期競爭、上限、原檔及owner隔離驗收。A4 固定國文六類詞庫、NFKC字面命中、頁/欄證據、字典限制版TF-IDF，依素材ID計數與唯一原檔SHA-256分開、同素材同雜湊去重、同雜湊語料只算一次；保留未分析/執行/失敗/成功及無命中狀態、教師確認旗標。不改教師正文、分類、標籤或既有首頁統計。只在本地D1 QA提供聚合，不接正式migration/router/UI；候選最多500附件/每份200頁/全庫200萬字元，超限拒絕而非假稱完整，不宣稱全庫正式效能；仍須正式分段持久化、來源導流、教師確認、排程、授權及A5。

2026-12-14｜#121 a916509 同SHA雙CI全綠（Verify49289757631/job151653805625 17/17、198/198；PPTX49289757574/job151653803501 30/30），人工合併 main 8f17240；Verify49294506918/job151670227928 17/17、198/198、audit0；Pages49294506923/build151670228000/deploy151671774659 成功。三環境 initial99415/98972/99530、lazy104220/102274/107953、total203635/201246/207483 B；main/Pages Aurora max200/183/183及250/200/200ms。main合成9954923B/190000字元兩樣本分別 wall438/44ms、CPU527388/33713µs、RSS delta13570048/4050944B；非遠端Workers或真人驗收。v0.10.39公開Demo已發布，正式PPTX仍預設off。

#119 A3 本地候選：沿用原安全准入、R2原檔及owner/resource/attachment/ready綁定；離線分析job狀態、最多3次失敗重試、單次並行claim、D1 batch提交、刪除後級聯清除及deleting排除。ZIP v4格式不變，備份只含既有原檔；本地還原演練依新帳號/附件ID重算SHA-256及文字，不信任舊衍生索引。新增500份×200頁（100000頁）合成索引壓測、末頁/稀有詞/無結果/跨帳號及FTS5 trigram可用性探針；實測數據待同SHA CI。候選schema僅本地QA套用，不進正式migrations/router/UI，無自動排程或崩潰租約回收；真實PowerPoint、遠端Workers/D1資源與索引策略、正式備份還原與A4/A5仍待驗。原門檻及私人檔案off不變。

2026-12-14｜#120 821a885 雙CI全綠，人工合併 main ef0d61e；Verify49287821348/job151647073910 17/17、193/193；Pages49287821431/build151647074248/deploy151648598835 成功。main/Pages 五核心各一次點擊，320/390/600px六控制項最小49.656/61.328/96.328×50px；Aurora max183/183/183與267/267/267ms；三環境 initial99415/98972/99533、lazy104220/102274/107966、total203635/201246/207499 B，原門檻不變。公開Demo v0.10.38 已發布，非真人/實機或遠端驗收。

#119 A2 共用原准入的 CRC/ZIP解壓及有界SAX，完整OPC/媒體/工作簿/印表機政策成功後才回傳；保留原安全上限。新增單次解壓/後段CRC破壞/近20萬字元CPU及記憶體報告測試。A3 離線候選 schema、SHA-256、原文字與NFKC小寫搜尋副本、owner/附件/素材/ready綁定、逐頁字面查詢分頁；本地SQLite測試，不是D1 migration/API/ZIP接線。正式 D1 相容性、全庫效能、最大合法實檔、失敗/重試、備份還原及 A4/A5 待驗。原檔capability off，不部署、不放寬門檻。

## #112 首次使用阻礙
#111 962bd23 同 SHA Verify49112671350/job151075831813、PPTX49112671347/job151075831724 全綠，188/188、23/5/4/4，P2 ID d8f07b21-4741-47f5-bb05-8877c4bdd0a4 前後一致；人工合併 main 0ee26d9，Verify49115416659/job151084477003 成功（P2 ID 2bc2629a-d76e-4d72-bf5d-c5c5758d7e4d、Aurora max300/300/300ms、p95 67/67/50ms）。Pages49115416546 首輪 build151084477367 因 max350/283/250ms 未達嚴格<350ms，deploy skipped；僅原 SHA 失敗工作重跑一次，第二輪 build151089956025/deploy151090664825 成功，max217/167/167ms、p95皆33ms，三情境字型零請求與 loader、P2 ID afcee3e8-a911-4987-8693-2cd76b003df8 前後一致、完整 Demo 回歸通過。三環境 lazy106052/104762/109980、total205108/203430/209177 B 為舊產品基線，原門檻不變；#95 間歇性根因未證實。v0.10.32 已發布，文件已合併。

2026-12-14｜#115 83442a9 雙 CI 全綠（Verify49207791997、PPTX49207792012），190/190、36/36；人工合併 main f313afe，Verify49208884657/job151383641229 17步全綠、Pages49208884692/build151383641222/deploy151384562745 成功。main/Pages P2 ID 分別8989c578-a57c-4592-98a3-3fbc6c5a6255、a06e6920-9657-499e-8819-a886421e2987前後一致；IA_LIBRARY_ACTIONS_DEMO 八類取消、收藏編輯同ID、刪除後0筆（main 70361b62-5e19-4365-9007-bd93485a398c、Pages 08130090-89f4-45d1-8dd4-e61c2be0f09b）；PPTX client 動態埠及附件/ZIP v4、Staging無寫入/dry-run通過。Aurora max283/283/267及200/200/200ms；三環境lazy104116/102140/107798、total203448/201059/207262 B，Staging JS餘2202B、CSS餘115B。IA-3 v0.10.35 已發布公開Demo，非真人/實機或遠端驗收。

2026-12-14｜#116 b77b213 雙 CI 全綠（Verify49215966512、PPTX49215966485），190/190、36/36；人工合併 main 878ac00，Verify49218091891/job151413113002 17步全綠、Pages49218092002/build151413113258/deploy151414092734 成功。main/Pages P2 ID 分別5d96425e-8afa-43ae-8b3d-2bd3a88f8ff6、123fbabd-93d1-422e-a156-9651a2a4a5b9前後一致；冷載入原管理入口、四核心各1次點擊、搜尋已套用/待送出、IA-3/P1–P4通過。四尺寸320/390/768/1440管理區435/383/340/337px、最小控制項44/44/44/38px、檢查範圍內層捲動0。Aurora max183/183/200及283/250/233ms；三環境lazy104233/102268/107938、total203618/201226/207454 B，Staging JS餘2062B、CSS餘115B，無寫入/dry-run通過。IA-4a v0.10.36 已發布公開Demo，非真人驗收。

2026-12-14｜#117 72fc3a4 雙 CI 全綠（Verify49220916169/job151422107957、PPTX49220916189/job151422108261，17/17及30/30，190/190、36/36）；人工合併 main 95b8612，Verify49226029290/job151438546511 17步全綠，Pages49226029303/build151438546874/deploy151439538493 成功。main/Pages P2 前後 ID 分別 d89e886b-1de6-41ae-9ac0-d7e50fdf8dc3、668a3472-1e81-4e2f-af29-bdc0a983146a 一致；八類取消/收藏/編輯同ID/刪除0筆（main f1368a03-afbe-4f7b-85d6-fc4754803203、Pages a761a124-bc55-41c2-a36a-ce8e104bca18）。兩組 IA4_LIBRARY_GEOMETRY 320/390/768/1440px 管理區312/312/314/337px（原435/383/340/337），縮減123/71/26/0px、最小控制項44/44/44/38px、管理區在結果前、內層捲動0；教學素材兩欄、備課筆記三入口同行。IA4_LIBRARY_FAILURE_RECOVERY 一次HTTP503、八入口、原簡報閱讀、取消重整及恢復原ID 00000000-0000-4000-8000-000000000201；冷載入及四核心各1次點擊通過。main/Pages Aurora max283/267/267及217/250/250ms，190/190、audit0；三環境 initial99385/98961/99517、lazy104255/102272/107927、total203640/201233/207444 B，initial CSS raw56607（餘393B）、lazy CSS gzip3885（餘115B），Staging lazy餘2073B，原門檻不變，Staging metrics/PPTX probe 零寫入、dry-run通過。v0.10.37 已發布公開Demo，G0完成；非真人、實機或遠端驗收。

IA-1～IA-4a 及 v0.10.37 交付收斂已發布。G1/P5：先獨立教師任務卡、無提示觀察，再操作指南與P5連續劇本；僅依實際回饋修正阻塞，不以非必要功能擴張或容量重構延後交付。G2–G7須各自驗收/授權。

## #119 新核心需求（使用者已同意開發，非部署授權）

#119 使用者批准 PPTX 原檔與無 AI 內容分析進入 v1.0 核心需求，筆記庫提升為第五核心入口。首批 N1：沿用 /notes 路由、資料、草稿及延遲載入；桌機側欄和手機五核心＋更多，保留素材搜尋、舊管理連結及返回/頂部快捷，新增320/390/600px至少44×44觸控及十次直接路由驗收。A2 離線候選：沿用原PPTX admission/ZIP/OPC/SAX限制，依sldIdLst及關聯擷取 DrawingML 文字、備忘稿 body、空頁；200頁/20萬字元/1萬段落上限，無外部AI/OCR/渲染，不改原檔，失敗不回傳部分結果。測試實際順序/中文字與XML實體/換行/頁碼排除/原位元、錯誤關聯/DTD/active part/資源限制；未接API、D1/R2、搜尋或首頁，離線雙遍驗證接線前須量測資源並避免重複解壓。A1 原檔功能仍預設off，需授權Staging實測；A3持久化與全文搜尋、A4規則/TF-IDF/分類/相似及統計去重、A5真人驗收後續。#118六文件發布紀錄已承接，原門檻不放寬，候選v0.10.38待雙CI、人工Merge，不擅自部署。

## 1. 已完成與尚待驗收

| 範圍 | 實作與自動化狀態 | 正式交付證據 |
| --- | --- | --- |
| 教案、教材、影片、簡報資產、課程、學習單、靈感、範本、反思、筆記 | 已實作；#99 main Verify 通過 | 真實帳號與裝置待驗 |
| 備課分析、分類、標籤、搜尋、關聯、Markdown、響應式 | 已實作；#99 自動回歸通過 | 實際教師流程待驗 |
| HTTPS 原始連結、簡報文字版本備註 | 基礎已實作；同一教材 ID，無自動版本歷史 | 驗證原平台連結與日常重用是否足夠 |
| 登入、帳號隔離、D1/R2、版本衝突與備份 | 本地/合成測試通過 | 獨立遠端環境及真實往返待驗 |
| 私人 PPTX 原檔保存及無 AI 內容分析 | #119 列入 v1.0 核心需求；正式預設off，離線擷取候選 | A1–A5、真實 Staging／授權與教師試用待驗；不含私人渲染/OCR |
| PWA、離線、OAuth 自動同步 | 尚未實作 | 不列入 v1.0 必要條件 |

## 2. 放行閘門（依序執行）

- [x] G0｜已發布產品基線 v0.10.37（main 95b8612）：2026-12-14｜#117 72fc3a4 雙 CI 全綠（Verify49220916169/job151422107957、PPTX49220916189/job151422108261，17/17及30/30，190/190、36/36）；人工合併 main 95b8612，Verify49226029290/job151438546511 17步全綠，Pages49226029303/build151438546874/deploy151439538493 成功。main/Pages P2 前後 ID 分別 d89e886b-1de6-41ae-9ac0-d7e50fdf8dc3、668a3472-1e81-4e2f-af29-bdc0a983146a 一致；八類取消/收藏/編輯同ID/刪除0筆（main f1368a03-afbe-4f7b-85d6-fc4754803203、Pages a761a124-bc55-41c2-a36a-ce8e104bca18）。兩組 IA4_LIBRARY_GEOMETRY 320/390/768/1440px 管理區312/312/314/337px（原435/383/340/337），縮減123/71/26/0px、最小控制項44/44/44/38px、管理區在結果前、內層捲動0；教學素材兩欄、備課筆記三入口同行。IA4_LIBRARY_FAILURE_RECOVERY 一次HTTP503、八入口、原簡報閱讀、取消重整及恢復原ID 00000000-0000-4000-8000-000000000201；冷載入及四核心各1次點擊通過。main/Pages Aurora max283/267/267及217/250/250ms，190/190、audit0；三環境 initial99385/98961/99517、lazy104255/102272/107927、total203640/201233/207444 B，initial CSS raw56607（餘393B）、lazy CSS gzip3885（餘115B），Staging lazy餘2073B，原門檻不變，Staging metrics/PPTX probe 零寫入、dry-run通過。v0.10.37 已發布公開Demo，G0完成；非真人、實機或遠端驗收。 歷史版本詳見 [CHANGELOG](../CHANGELOG.md)。
- [ ] G1｜先完成 [P5 赤壁賦連續試走](TEACHER_ACCEPTANCE.md)（P5-1～P5-8），記錄教師原流程與本系統操作步驟、耗時及使用意願；在公開 Demo 以虛構教材走完下方教師流程與真機表；不輸入私人或學生資料、Demo 重整重置，不用於日常資料保存。記錄裝置與實際可用性。
- [ ] G2｜經使用者批准後，按 [Staging 前置準備](STAGING_SETUP.md) 完成獨立 Worker、D1、R2、專用 token、GitHub Environment；先執行 operation=check、mode=bootstrap、pptx_originals=off。保存 read-only readiness run，不視為部署。
- [ ] G3｜另經批准才執行鎖定 bootstrap deploy；核對專用 Access、測試 allowlist、Secret、私有 R2、獨立 DB/AUD；再做 staging check 與經批准的 staging deploy。不得動正式 Worker/DB/R2 或其他網站。PPTX 預設 off；deploy off 必須確認零既有 PPTX，不可假勾。
- [ ] G4｜獨立 Staging 真實驗收：[STAGING_ACCEPTANCE.md](STAGING_ACCEPTANCE.md) 的 A–E；匿名首頁/API/資產拒絕、未允許帳號、兩帳號隔離、資料 CRUD、版本衝突、登入到期、附件與備份往返、遷移與復原。只使用合成內容。
- [ ] G5｜真機：iPhone Safari、Android Chrome、桌機 Chrome/Edge/Safari（依可用設備），有平板再驗；未測的必要場景標成未測並由使用者決定放行，不能冒稱通過。
- [ ] G6｜確認 [操作指南](USER_GUIDE.md) 及 [備份與復原](BACKUP_RECOVERY.md)，保留私人 ZIP；確認正式部署資源、Access policy、資料備份與 schema 相容、回退方案、成本提醒。任何真實資料庫操作另須批准。
- [ ] G7｜使用者明確批准 Production，才執行既有手動 workflow。部署後核對 session 版本（不得記錄 accountKey）、實際登入、資料/附件與備份，最後確認正式交付及版本標記。未核准不得建 tag / Release / 部署。

## 3. 一次完整教師流程（G1 / G4）

依 [教師實作驗收工作單](TEACHER_ACCEPTANCE.md) 操作。先走 #104 P5 的「高三國文・赤壁賦」連續情境（空正文、資產、排課、上課、課後反思及次年重用模擬），比較原流程；不要求重寫 PPT。下方 A1–A7 為補充的通用交付案例，不以 P5 取代。使用虛構主題「閱讀與研究：資料可信度」，各筆資料加同一驗收代號；先記錄原始數量，以便清理。

| 驗收案例 | 通過標準 | 證據／結果 |
| --- | --- | --- |
| A1 分類與教案 | 工作台設定新增分類；教案有標題、正文表格/清單、標籤；儲存後可搜尋、閱讀、修改 | 未測 |
| A2 教學資產 | 教材及簡報選關聯教案；簡報原始 HTTPS 連結在原平台開啟、版本備註保留，同一紀錄可在教材庫看到，不重複新增 | 未測 |
| A3 排課 | 建立未來七日未完成課程並關聯教案；首頁分析及關聯教材/學習單缺口按實際資料改變 | 未測 |
| A4 其他文件 | 新增學習單、短片與作文、靈感、範本、教學反思、隨手記與快速筆記；搜尋、閱讀、編輯及重用 | 未測 |
| A5 閱讀與草稿 | 長篇目錄、表格局部捲動、投影大字、列印；取消/跨頁不誤丟草稿、重新整理前先保存 | 未測 |
| A6 資料與網路（Staging） | 重整及另一裝置看到已存內容；離線/401/503 不冒充成功；另一分頁版本衝突保留草稿；切帳號禁止舊頁讀寫 | 未測 |
| A7 附件與備份（Staging） | 合成 PNG/PDF 上傳、下載與刪除；保留原檔的樣本核對 bytes；ZIP 檢查後新增副本、關聯/分類/歷史/附件一致；按指南清理 | 未測 |

## 4. 真機及證據表

| 裝置／瀏覽器 | 方向、鍵盤及觸控 | 主要驗收 | 結果 |
| --- | --- | --- | --- |
| iPhone Safari | 直橫向、中文輸入、鍵盤縮小、safe area | 登入、清單、編輯/取消、附件、回上一頁 | 未測 |
| Android Chrome | 同上 | 同上、下載 ZIP | 未測 |
| 桌機 | 鍵盤、125%/200% 縮放、窄窗、深淺色 | 完整 A1–A7、列印、備份 | 未測 |
| 平板（如有） | 直橫向、觸控、可用鍵盤 | 閱讀、日曆、編輯、投影大字 | 未測 |

每次記錄日期/時區、版本/SHA、瀏覽器及系統版本、網路、案例編號、通過/失敗/未測、重現步驟；只提供合成代號及去識別結果。不要貼帳號、token、cookie、JWT、原始教材或完整備份。效能以原 gate 與真機測量為準；三次樣本不聲稱 p95 或真實 FPS。

## 5. 上線界線

先完成最低可用備課流程，#92 依使用者回饋決定來源/版本歷史是否需擴充；不重做 PowerPoint。#95 保留容量、安全及實際效能退步修復，不要求每個文件批次縮小 JS。#91 繁中程式註解逐批完成，未稽核不得宣稱全站完成。歷史驗收細節見 [RELEASE_ACCEPTANCE.md](RELEASE_ACCEPTANCE.md)，變更與 CI 見 [CHANGELOG](../CHANGELOG.md)、[永久交接](PROJECT_HANDOFF.md)。

### Aurora 診斷進度
5a9da5a：Verify 48686872067/job149651830663、PPTX 48686872130/job149651830510 均成功，原容量 gate 通過；Aurora max283/283/283ms，六次 callback 等待5–18ms、update 2ms、ready 46–83ms、動畫732–749ms。不能據此確定 GPU/paint 根因。
追加獨立 CDP 追蹤輪待 CI 驗證；原 gate、產品視覺與 G1–G7 不變。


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


## 歷史 G0 發布基線（保留追溯）
已發布基線：2026-12-11｜#102 6689120 同 SHA Verify48700406638/job149698267196、PPTX48700406609/job149698266686 全綠，184/23/5/8、audit0；CSSOM 關鍵影格、720ms 雙遮罩、fallback 通過。max267/283/283ms，p95 83/67/67ms；trace marker存在、dataLoss=false、62 frames、RasterTask2868/Paint178。人工合併 main fc5ac1d；Verify48704542207/job149712262307 成功，Pages48704542164/build149712262900/deploy149713077819 成功，main max183/200/200ms、Pages max167/167/200ms，p95皆33ms。Production/Demo/Staging lazy105259/103947/109133、total204134/202402/208154 B；原 gate 不變。產品 CSS 恢復原版，#95 未證實根因、保留間歇性風險；不再非必要最佳化。 後續 #103 main b30870d Verify48709361398、Pages48709361310/build149728464900/deploy149729372495 通過；G0 基線完成。2026-12-13｜#105 51478a9 雙綠 Verify49060277448/job150909969008、PPTX49060277400/job150909968755，187/23/5/4/4、audit0；PPT_COURSE_WORKSPACE 等通過。人工 Merge main 1301fb1，Verify49063915645/job150921677282、Pages49063915721/build150921677516/deploy150922220887 成功。main max283/267/283ms、p95 50/50/50；Pages max283/250/250ms、p95 50/50/100，原 gate 不變。三環境 lazy105915/104644/109812、total204780/203098/208833 B，Staging JS 餘188 B、CSS 餘115 B。P1 已發布 Demo，真實教師/雲端仍未測，#95 風險保持 open。 2026-12-13｜#106 bdf823a 同 SHA Verify49066546875/job150930103405、PPTX49066546889/job150930103523 全綠，187/23/5/4/4、audit0，PPT_PREPARATION_REUSE 與原回歸通過。人工合併 main 53c6a2e，Verify49068954207/job150937787150、Pages49068954186/build150937787232/deploy150938387804 成功；main max167/167/167、Pages max200/200/183ms、p95皆33ms。Production/Demo/Staging lazy106051/104780/109948、total204996/203304/209047 B；Staging JS 餘52 B、CSS餘115 B；原 gate 不變。P2a 已發布 Demo；#95 風險仍開放，真實教師及雲端未測。 2026-12-13｜#107 3f027a1 同 SHA Verify49070681672/job150943282226、PPTX49070681711/job150943282075 全綠，187/23/5/4/4、audit0，PPT_PREPARATION_RETURN/REUSE 通過；f5e5af0 逾時本輪未再現，唯一根因未證實。人工合併 main e240d40，Verify49085445005/job150989707639、Pages49085445036/build150989707593/deploy150990333250 成功；main max183/183/183、p95皆33；Pages max284/267/283、p95皆67ms。三環境 lazy105952/104626/109869、total205011/203291/209072 B，Staging JS餘131 B、CSS餘115 B。P2 已發布 Demo，永久多課程共用待教師需求，#95 仍 open，真實教師/雲端未測。 2026-12-13｜#108 3ff87a7 Verify49089467676/job151002449416、PPTX49089467689/job151002449419 雙綠，187/23/5/4/4、audit0；PPT_CLASSROOM_MODE、PROJECTION_READER、DEMO_ATTACHMENT、READER_DENSITY、EditorFrame 回歸通過。人工合併 main 45d209f，Verify49094673313/job151018828258、Pages49094673314/build151018828559/deploy151019504278 成功；main max267/267/283、p95 83/67/67，Pages max283/283/283、p95 67/83/67ms。三環境 lazy105958/104666/109896、total205008/203338/209102 B，Staging JS餘104 B、CSS餘115 B，原 gate 不變。P3 已發布 Demo，#95 保持 open，真實教師/雲端/外部平台未測。 P4 v0.10.32 候選尚須同 SHA 雙 CI、人工 Merge、main/Pages。 此為前一批文件記錄，現行狀態以上方 e43e466 為準。
