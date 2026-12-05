# Lesson Studio · 教師備課工作台
v0.6.2 · Aurora Glass / 教案庫。完成 Cloudflare 設定及 migrations 後，教案與教材可儲存至 D1，附件儲存至私人 R2；課程行事曆與教學文件亦可儲存；首頁與右側快速筆記亦可雲端儲存。Vite dev 提供獨立記憶體展示，重整清除，不連接正式資料。
Node.js 22 LTS：
```sh
npm ci
npm test
npm run build
npm run dev
```
正式部署至 Cloudflare Workers（不是 GitHub Pages）。[架設指南](docs/CLOUDFLARE_SETUP.md) · [永久交接檔](docs/PROJECT_HANDOFF.md)

完整備份及還原需正式部署；ZIP 與列印限制詳見永久交接檔。

正式部署採 GitHub Actions 手動觸發，無須本機 CLI；先 bootstrap 鎖定部署，再設定 Google Access，最後 production。詳見 [全雲端架設指南](docs/CLOUDFLARE_SETUP.md)。

效能與響應式：功能、Markdown 預覽及字型按需載入，手機可開啟快速筆記；CI 驗證入口 bundle 與 Chromium 模擬 API。正式環境仍須驗收。
