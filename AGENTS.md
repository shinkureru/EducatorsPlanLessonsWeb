# 開發與 Code Review 規範

適用整個 repository；後續工作開始前須閱讀本檔、CHANGELOG.md 與 docs/PROJECT_HANDOFF.md。

## 繁體中文程式註解
- 自有程式碼使用繁體中文（臺灣用語）註解，說明模組責任、公開函式、參數/回傳值、狀態與資料流、重要條件、錯誤、權限、副作用、取消與清理。複雜 JSX/CSS、SQL migration、CI 與測試也要說明意圖及驗收原因。
- 新增或修改程式同批補註解；既有模組分批補齊，依 #91 記錄覆蓋範圍。不必逐行複述語法，不能宣稱未檢查的檔案已完成。
- 保留識別字、API 契約、JSDoc 型別、授權標頭、工具指令與第三方程式原樣。JSON/lockfile 不可加入非法註解，改以相鄰文件說明。不得為了註解改變執行邏輯或洩漏私人資料。
- 中文註解與功能修改盡量分開 commit，方便 Code Review；核對 diff 與 CI，必要時以中文解釋設計取捨。

## Issue / PR / 版本
- 每個大項目建立一個 Issue，列目標、子項與驗收條件；小項、修正、CI 結果放在該 Issue 留言，不另開零碎 Issue。#66 保留歷史計畫與索引。#91 工程治理；#92 資產管理；#95 容量及必要效能維護；#100 v1.0 交付與真實驗收（主要方向）。不以微幅容量節省為每批必要目標，但不得放寬原 gate。
- 每批 PR 連結所屬 Issue，描述新增、修改、移除、修正、限制、測試、容量及 SHA；提交訊息說明變更。已合併 PR 的 Conversation、Commits、Files changed 是歷史審查證據。
- 以 CHANGELOG.md 集中查閱版本。每批先寫 Unreleased 或候選版本，記錄 PR 與 Issue；合併後下一批確認 main SHA/CI/Pages 並整理版本項目。patch = 小功能/修正/文件整理；minor = 重要相容功能；major = 不相容變更。本專案仍為 0.x，版本決策寫入紀錄。
- package.json 與 package-lock.json 根套件版本同步。每次可交付批次遞增版本；不為單一 CI 修正重複加版。重要里程碑才建立 Git tag / GitHub Release，由使用者決定，不自動發布。
- 不得宣稱未合併或 CI 未驗收的候選版本已發布。

## 合併與安全
- 獨立分支與 Draft PR；同一最新 SHA 雙 CI 全綠、原容量門檻通過、無衝突才解除 Draft。人工 Merge，禁止自行合併或部署正式站。
- 真實 Staging、私人 PPTX 能力及獨立渲染授權不得跳過。公開 Demo 不存私人資料或發送私人 API。
- 網站負責教學資產管理，不重新開發 PowerPoint。保留既有安全機制、文件格式與行動版體驗。
