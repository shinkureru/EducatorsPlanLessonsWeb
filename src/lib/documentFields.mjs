// 文件欄位與位元組上限的單一來源；純資料，不含網路、Worker 或儲存依賴。
export const TEXT_LIMITS=Object.freeze({title_md:512,body_md:262144,category_md:512,tags_md:2048});
export const TEXT_FIELDS=Object.freeze(/** @type {(keyof typeof TEXT_LIMITS)[]} */ (Object.keys(TEXT_LIMITS)));
export const RESOURCE_FIELDS=Object.freeze(/** @type {const} */ ([...TEXT_FIELDS,'kind','url','favorite','lesson_id']));
export const PLANNER_FIELDS=Object.freeze(/** @type {const} */ ([...TEXT_FIELDS,'kind','scheduled_date','start_time','end_time','status','lesson_id']));

// 僅投影指定白名單的欄位，不把 owner_id、時間戳、附件或任意額外資料傳入寫入或備份。
// 欄位名由上述固定清單提供；此函式不取代伺服器與備份的內容驗證。
/** @template T @template {keyof T} K
 * @param {T} value @param {readonly K[]} fields @returns {Pick<T,K>} */
export function pickFields(value,fields){return /** @type {Pick<T,K>} */ (Object.fromEntries(fields.map(k=>[k,value[k]])));}
