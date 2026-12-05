# PWA 安裝與離線策略（v0.6.7 規劃）
目前不註冊 service worker、不提供離線教材或背景同步，也不加入自動安裝提示。使用者可以依瀏覽器支援將網站加入主畫面，但未驗證 PWA 可安裝性或獨立視窗登入。
## 正式交付前
1. 為 Demo 與 Production 分別產生 manifest（scope/start_url 必須限定各自站點），正式入口維持 Cloudflare Access。
2. 準備 192/512 px 及 maskable icon、Apple touch icon，確認明暗及安全區域。
3. 真實 iPhone Safari「加入主畫面」及 Android Chrome 安裝測試，確認 OAuth redirect、Access cookie、登入到期與關閉重開。
4. 如果需要 service worker，先只允許 build fingerprinted 靜態資源，禁止 cache HTML、/api/*、R2/附件、登入 response、教材與筆記。不能用離線頁冒充已登入；登入失效須明確處理；測試 cache eviction、舊版更新和登出清理。
5. 不將私人資料寫入 CacheStorage/IndexedDB/localStorage；不離線排隊寫入；保持 CAS、no-store。若未來確需離線，先重新設計帳號隔離、加密、同步衝突及撤銷。
6. 安裝後真實裝置量測、鍵盤、旋轉、safe area、VoiceOver/TalkBack 與網路恢復；Demo 不得有 Cloudflare credentials 或正式 API。
