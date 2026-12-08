# C2a.1 專用 renderer origin 合成驗證
PR #69 已合併 main 42701b5，專用 48071992879、Verify 48071992911 成功。Staging 真實登入及 CPU/記憶體驗收未完成，C2 平行推進。
本批重用鎖定 PPTXjs 合成 spike，建立獨立 renderer HTML 契約；父頁必須是 build-time exact origin，另有兩份合成檔 SHA-256 白名單（1 MiB、3 slides 的既有 spike）。固定 CSP script hash、header frame-ancestors exact parent、sandbox allow-scripts（另 iframe sandbox）、connect/object/frame/worker none、referrer no-referrer、nosniff、no-store；只允許 blob/data 圖片字型，父頁只送 ArrayBuffer/MessagePort，不送帳號/憑證。全螢幕只在父頁，不授權子頁。CI 使用兩個 127.0.0.1 不同 port，真實不同 origin（不是跨 site/正式網域）與乾淨 browser profile 驗收；不代表已證明登入 cookie 不會送到其他正式網域。
正式部署要求獨立無帳號/無 cookie 的不同 registrable domain、固定 allowlist、無 R2/D1/Access token、無 log body、無第三方資產、HTTP response headers、精確 parent frame-src、拒絕其他 parent、版本與 integrity 驗收、私有檔 admission 專用規則、安全評估。不可只靠 query 指定父頁或把 renderer 放到 production assets；不使用 wildcard CSP frame-ancestors。未生成或部署正式網域；目前合成 SHA 白名單與 1 MiB 限制不允許私人簡報。
下一批：負向 parent/hash 驗收、明確 versioned protocol、逾時/生命週期及專用發佈包；再依真實 Staging 安全驗收接 gated reader（下載/PDF fallback；手機唯讀）。完整 PPT 編輯另階段。

C2a.2：共用 version 1 protocol，exact keys、1 MiB、3 slides、絕對目標頁及單調 seq/ack 綁定，錯誤關閉 MessagePort/iframe、逾時仍保留。新增 Node schema 負向與真實跨 origin 合成檔 SHA 改變拒絕、關閉後重開驗收；尚待 CI。仍未證實其他父頁實際 frame-ancestors 拒絕，下一批補驗收；不可視為私人渲染授權。
