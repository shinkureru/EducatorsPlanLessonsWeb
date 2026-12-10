// 附件中繼資料契約；候選格式不等於已啟用上傳格式。
// ZIP v1–v3 維持既有格式集合，PPTX 另依 v4 與環境授權。
export const PPTX_MEDIA_TYPE='application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const ATTACHMENT_LIMITS=Object.freeze({fileBytes:10*1024*1024,ownerBytes:250*1024*1024,ownerFiles:500,filenameBytes:200});
const legacy=Object.freeze({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','application/pdf':'pdf'});
export const ACTIVE_ATTACHMENT_TYPES=Object.freeze(Object.keys(legacy));
export function activeAttachmentExtension(type){return typeof type==='string'&&Object.hasOwn(legacy,type)?legacy[type]:null;}
export function attachmentCandidateExtension(type){return type===PPTX_MEDIA_TYPE?'pptx':activeAttachmentExtension(type);}
export function isActiveAttachmentType(type){return activeAttachmentExtension(type)!==null;}
// 以 UTF-8 位元組限制檔名，拒絕控制字元、路徑分隔及雙向控制字元。
export function validAttachmentName(name){return typeof name==='string'&&name.length>0&&new TextEncoder().encode(name).length<=ATTACHMENT_LIMITS.filenameBytes&&!/[\x00-\x1f\x7f/\\\u202a-\u202e\u2066-\u2069]/u.test(name);}
