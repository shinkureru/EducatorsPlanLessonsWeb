// Shared owner-scoped relation query for aggregate and explicitly requested course lists.
export const coverageCTE=`WITH upcoming AS (
 SELECT p.id AS course_id,l.id AS linked FROM planner_entries p
 LEFT JOIN lessons l ON l.id=p.lesson_id AND l.owner_id=p.owner_id
 WHERE p.owner_id=? AND p.kind='calendar' AND p.status='planned' AND p.scheduled_date BETWEEN ? AND ?
 ), materials AS (
 SELECT DISTINCT lesson_id FROM resources WHERE owner_id=? AND kind='material' AND lesson_id IS NOT NULL
 ), worksheets AS (
 SELECT DISTINCT lesson_id FROM planner_entries WHERE owner_id=? AND kind='worksheet' AND lesson_id IS NOT NULL
 ), course_links AS (
 SELECT course_id,linked,
 CASE WHEN linked IS NOT NULL AND materials.lesson_id IS NULL THEN 1 ELSE 0 END AS missingMaterial,
 CASE WHEN linked IS NOT NULL AND worksheets.lesson_id IS NULL THEN 1 ELSE 0 END AS missingWorksheet
 FROM upcoming LEFT JOIN materials ON materials.lesson_id=upcoming.linked
 LEFT JOIN worksheets ON worksheets.lesson_id=upcoming.linked
 )`;
export const coursePredicate={total:'1=1',unlinked:'linked IS NULL',material:'missingMaterial=1',worksheet:'missingWorksheet=1'};
