import {courseRange} from '../src/lib/courseCoverage.mjs';
// Owner-scoped aggregate only: no titles, document bodies, attachment names, or IDs.
const content=`WITH clock(day) AS (SELECT ?), content(kind,category,created_at) AS (
 SELECT 'lesson',category_md,created_at FROM lessons WHERE owner_id=?
 UNION ALL SELECT kind,category_md,created_at FROM resources WHERE owner_id=?
 UNION ALL SELECT kind,category_md,created_at FROM planner_entries WHERE owner_id=?
 UNION ALL SELECT 'note',NULL,created_at FROM note_history WHERE owner_id=?
)`;
export async function handleAnalytics(req,db,owner,now=new Date()){
 if(req.method!=='GET')return Response.json({error:'method_not_allowed'},{status:405});
 // UTC calendar days are explicitly labeled in the response. Unknown legacy creation dates remain unknown.
 const asOf=now.toISOString().slice(0,10),range=courseRange(now);
 const counts=content+` SELECT kind,category,count(*) AS total,
 SUM(CASE WHEN date(created_at) BETWEEN date((SELECT day FROM clock),'-6 days') AND (SELECT day FROM clock) THEN 1 ELSE 0 END) AS last7,
 SUM(CASE WHEN date(created_at) BETWEEN date((SELECT day FROM clock),'-29 days') AND (SELECT day FROM clock) THEN 1 ELSE 0 END) AS last30,
 SUM(CASE WHEN date(created_at) BETWEEN date((SELECT day FROM clock),'start of month') AND (SELECT day FROM clock) THEN 1 ELSE 0 END) AS month,
 SUM(CASE WHEN date(created_at) IS NULL THEN 1 ELSE 0 END) AS unknown FROM content GROUP BY kind,category ORDER BY kind,category`;
 const daily=content+` SELECT kind,date(created_at) AS day,count(*) AS total FROM content WHERE date(created_at) BETWEEN date((SELECT day FROM clock),'-29 days') AND (SELECT day FROM clock) GROUP BY kind,day ORDER BY day,kind`;
 const catalog='SELECT names_json FROM workspace_categories WHERE owner_id=?';
 // Count occurrences, not asset rows; every relation remains owner-scoped.
 const coverage=`WITH upcoming AS (
 SELECT l.id AS linked FROM planner_entries p
 LEFT JOIN lessons l ON l.id=p.lesson_id AND l.owner_id=p.owner_id
 WHERE p.owner_id=? AND p.kind='calendar' AND p.status='planned' AND p.scheduled_date BETWEEN ? AND ?
 ), materials AS (
 SELECT DISTINCT lesson_id FROM resources WHERE owner_id=? AND kind='material' AND lesson_id IS NOT NULL
 ), worksheets AS (
 SELECT DISTINCT lesson_id FROM planner_entries WHERE owner_id=? AND kind='worksheet' AND lesson_id IS NOT NULL
 )
 SELECT count(*) AS total,count(linked) AS linked,
 count(CASE WHEN linked IS NOT NULL AND materials.lesson_id IS NULL THEN 1 END) AS missingMaterial,
 count(CASE WHEN linked IS NOT NULL AND worksheets.lesson_id IS NULL THEN 1 END) AS missingWorksheet
 FROM upcoming LEFT JOIN materials ON materials.lesson_id=upcoming.linked
 LEFT JOIN worksheets ON worksheets.lesson_id=upcoming.linked`;
 const [groups,days,categories,courses]=await db.batch([db.prepare(counts).bind(asOf,owner,owner,owner,owner),db.prepare(daily).bind(asOf,owner,owner,owner,owner),db.prepare(catalog).bind(owner),db.prepare(coverage).bind(owner,range.from,range.to,owner,owner)]);
 const registered=categories.results[0]?JSON.parse(categories.results[0].names_json):null;
 return Response.json({dayBasis:'UTC',asOf,groups:groups.results,days:days.results,registeredCategories:registered,coverage:{...range,...courses.results[0]}});
}
