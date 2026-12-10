// Build-time environment only; query parameters and localStorage cannot enable demo mode.
// DEV 為本機記憶體模式；公開 Pages 另以 demo 建置模式識別。
export const demo=import.meta.env.DEV||import.meta.env.MODE==='demo';
export const publicDemo=import.meta.env.MODE==='demo';

// Staging 獨立於公開 Demo，仍需正式登入與隔離的測試資源。
export const staging=import.meta.env.MODE==='staging';
