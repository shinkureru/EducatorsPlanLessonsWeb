# Lesson Studio 獨立受保護 staging 規劃
狀態：v0.7.2 已實作部署程式與測試；未建立資源、未部署、未調整正式設定。實際操作見 STAGING_SETUP.md。需使用者確認後才執行。公開 GitHub Pages Demo 仍只含虛構資料。
## 隔離架構
| 環境 | Worker | D1 | R2 | Access |
| --- | --- | --- | --- | --- |
| Demo | 無（Pages 靜態） | 無 | 無 | 無，虛構資料 |
| Staging（規劃名稱） | lesson-studio-staging | lesson-studio-staging-db | lesson-studio-staging-files | 獨立 app AUD、Google 測試帳號 allowlist |
| Production（現有） | lesson-studio | lesson-studio-db | lesson-studio-files | 現有 app AUD、正式 allowlist |
Staging URL 預計使用同 Workers 子網域下獨立 worker name，是否可用待實際建立後確認。不保護整個 Workers 子網域，不影響 Warframe。
## 未來實作與操作順序
1. 新增專用 staging config/preflight/workflow；固定 staging 名稱，拒絕 production D1 ID、bucket、AUD（需由獨立非秘密識別值比對），禁止任意目標名稱、禁止共用 Production Secret。CI 測試錯誤資源拒絕，先本機模擬及 dry run。
2. 新建 D1/R2 private（禁止公開網址及自訂網域），新建 Worker 鎖定 bootstrap，獨立 Access application All traffic、Google allowlist、Worker ALLOWED_EMAILS secret。獨立 AUD；不得使用正式資料或憑證。測試用第二帳號需使用者同意。不要把 token/email 寫進 repo 或紀錄。
3. GitHub Environment lesson-studio-staging，main only、獨立最小權限 token/期限、獨立 variables/secrets。Staging 手動部署，不能觸發 Production workflow；deploy 前核對資源 ID/name 及 Access，匿名 smoke 401/403 或預期 Access redirect；bootstrap 503 仍鎖定。
4. 準備虛構資料，執行真實登入、兩帳號隔離、session 到期、網路故障、D1 migration 5→6、R2 upload/download/preview、ZIP v1/v2、資料一致性；比較冷暖各至少三次，紀錄裝置、地區、網路、樣本數、median/range，不把三次當可靠 p95。清理測試資料，禁止紀錄教材內容或憑證。
5. 驗收真實 Safari/Android，確認鍵盤、中文輸入法、響應式與列印；正式上線仍需使用者明確批准。正式 schema migration 前備份，復原方案須另確認，staging 不等於 production 完成。
## 邊界與成本
D1/R2 額度及 Cloudflare 帳單按帳號/方案可能共用；實際費率與權限須在建立前核對官方文件及帳號設定。不同資源避免資料互通但不保證帳號配額隔離。模型在聊天內不保證能登入 Access；應使用使用者操作或受控自動化（不得分享登入 cookie/Google 密碼）。目前 production deploy-config 仍固定既有資源，另有獨立 staging workflow，請勿以改變 production secrets 的方式充當 staging。

- v0.7.6：Staging workflow 增加預設 check（僅 GET 及本地驗證），明確選 deploy 才遷移、部署及 anonymous smoke。真實操作驗收見 STAGING_ACCEPTANCE.md；尚未確認雲端環境或執行真實測試。
