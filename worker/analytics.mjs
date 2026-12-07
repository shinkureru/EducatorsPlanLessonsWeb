// Owner-scoped aggregate only: no titles, document bodies, attachment names, or IDs.
const content=`WITH content(kind,category,created_at) AS (
 SELECT 'lesson',category_md,created_at FROM lessons WHERE owner_id=?
 UNION ALL SELECT kind,category_md,created_at FROM resources WHERE owner_id=?
 UNION ALL SELECT kind,category_md,created_at FROM planner_entries WHERE owner_id=?
 UNION ALL SELECT 'note',NULL,created_at FROM note_history WHERE owner_id=?
)`;
export async function handleAnalytics(req,db,owner){
 if(req.method!=='GET')return Response.json({error:'method_not_allowed'},{status:405});
 // UTC calendar days are explicitly labeled in the response. Unknown legacy creation dates remain unknown.
 const counts=content+` SELECT kind,category,count(*) AS total,
 SUM(CASE WHEN date(created_at) BETWEEN date('now','-6 days') AND date('now') THEN 1 ELSE 0 END) AS last7,
 SUM(CASE WHEN date(created_at) BETWEEN date('now','-29 days') AND date('now') THEN 1 ELSE 0 END) AS last30,
 SUM(CASE WHEN date(created_at) IS NULL THEN 1 ELSE 0 END) AS unknown FROM content GROUP BY kind,category ORDER BY kind,category`;
 const daily=content+` SELECT kind,date(created_at) AS day,count(*) AS total FROM content WHERE date(created_at) BETWEEN date('now','-29 days') AND date('now') GROUP BY kind,day ORDER BY day,kind`;
 const catalog='SELECT names_json FROM workspace_categories WHERE owner_id=?';
 const [groups,days,categories]=await db.batch([db.prepare(counts).bind(owner,owner,owner,owner),db.prepare(daily).bind(owner,owner,owner,owner),db.prepare(catalog).bind(owner)]);
 const registered=categories.results[0]?JSON.parse(categories.results[0].names_json):null;
 return Response.json({dayBasis:'UTC',groups:groups.results,days:days.results,registeredCategories:registered});
}
