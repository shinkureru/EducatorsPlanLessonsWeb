# 版本變更紀錄

本檔以繁體中文記錄每批可交付版本。歷史功能細節見 [永久交接](docs/PROJECT_HANDOFF.md) 與 [Issue #66](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/66)。候選不代表已合併或發布。

## 0.10.23（候選，尚未合併）
### 新增
- 教案閱讀頁可展開關聯簡報與教材，按教案 ID 精確分頁查詢；點選開啟原有資產，保留既有草稿與授權（[#92](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/92)）。
- Worker 驗證教案及教材所有權，新增跨帳號、分頁與瀏覽器測試。
- 持續補充教案閱讀、關聯捷徑、教材 API、Worker 及測試繁中註解（[#91](https://github.com/shinkureru/EducatorsPlanLessonsWeb/issues/91)）。
### 驗收
- 原資料表、備份格式、容量門檻與 PPTX capability 不變；待同 SHA 雙 CI。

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
