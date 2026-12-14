// 僅允許原檔下載的准入驗證，不授權渲染，也不保證檔案無惡意內容。
import {preflightPptxOpc} from './pptx-opc.mjs';
export const PPTX_ORIGINAL_PROFILE='originals-v1';
// 預設關閉；read-only 僅下載，enabled 才可上傳。
export function pptxCapabilities(env){
 const mode=env?.PPTX_ORIGINALS;
 return {pptxUpload:mode==='enabled',pptxDownload:mode==='enabled'||mode==='read-only'};
}
export async function validateOriginalPptx(bytes,{xmlObserver}={}){
 const report=await preflightPptxOpc(bytes,{xmlObserver});
 // 印表機中繼資料有大小與關聯檢查，但仍視為不透明原檔部分，不獨立解析或提供。
 if(report.unparsedParts>1)throw Error('pptx_printer_budget');
 return true;
}
