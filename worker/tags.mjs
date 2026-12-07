import {topicLimit} from '../src/lib/tags.mjs';
// Only static SQL fragments. Values (including a selected tag) are bound parameters.
const normalize=column=>"replace(replace(replace(replace("+column+",char(13),char(10)),',',char(10)),'，',char(10)),'、',char(10))||char(10)";
const head="trim(substr(rest,1,instr(rest,char(10))-1),' '||char(9)||char(12288))";
const tail="substr(rest,instr(rest,char(10))+1)";
export const exactTagSQL="(? IS NULL OR EXISTS(WITH RECURSIVE parts(tag,rest) AS (SELECT '',"+normalize('tags_md')+" UNION ALL SELECT "+head+","+tail+" FROM parts WHERE rest<>'') SELECT 1 FROM parts WHERE tag=?))";
export const topicsSQL="WITH RECURSIVE clock(day) AS (SELECT ?), docs(kind,id,tags,recent) AS ("+
 "SELECT 'lesson',id,tags_md,CASE WHEN date(created_at,'+8 hours') BETWEEN date((SELECT day FROM clock),'-29 days') AND (SELECT day FROM clock) THEN 1 ELSE 0 END FROM lessons WHERE owner_id=? UNION ALL "+
 "SELECT kind,id,tags_md,CASE WHEN date(created_at,'+8 hours') BETWEEN date((SELECT day FROM clock),'-29 days') AND (SELECT day FROM clock) THEN 1 ELSE 0 END FROM resources WHERE owner_id=? UNION ALL "+
 "SELECT kind,id,tags_md,CASE WHEN date(created_at,'+8 hours') BETWEEN date((SELECT day FROM clock),'-29 days') AND (SELECT day FROM clock) THEN 1 ELSE 0 END FROM planner_entries WHERE owner_id=? AND kind<>'calendar'), "+
 "parts(kind,id,recent,tag,rest) AS (SELECT kind,id,recent,'',"+normalize('tags')+" FROM docs WHERE tags<>'' UNION ALL SELECT kind,id,recent,"+head+","+tail+" FROM parts WHERE rest<>''), "+
 "unique_tags AS (SELECT DISTINCT kind,id,recent,tag FROM parts WHERE tag<>''), "+
 "grouped AS (SELECT tag,kind,count(*) AS total,sum(recent) AS last30 FROM unique_tags GROUP BY tag,kind), "+
 "top AS (SELECT tag,sum(total) AS n FROM grouped GROUP BY tag ORDER BY n DESC,tag COLLATE BINARY LIMIT "+topicLimit+") "+
 "SELECT grouped.tag,grouped.kind,grouped.total,grouped.last30 FROM grouped JOIN top ON grouped.tag=top.tag ORDER BY top.n DESC,top.tag COLLATE BINARY,grouped.kind";
