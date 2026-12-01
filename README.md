# Lesson Studio · 教師備課工作台
v0.5.0 · Aurora Glass / 教案庫。完成 Cloudflare 設定及 migrations 後，教案與教材可儲存至 D1，附件儲存至私人 R2；課程行事曆與教學文件亦可儲存；首頁與右側快速筆記仍為工作階段草稿。Vite dev 提供獨立記憶體展示，重整清除，不連接正式資料。
Node.js 22 LTS：
```sh
npm ci
npm test
npm run build
npm run dev
```
正式部署至 Cloudflare Workers（不是 GitHub Pages）。[架設指南](docs/CLOUDFLARE_SETUP.md) · [永久交接檔](docs/PROJECT_HANDOFF.md)
