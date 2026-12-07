import test from 'node:test';import assert from 'node:assert/strict';import {courseRange,demoCoverage,demoCourseLinks,validCoverage} from '../src/lib/courseCoverage.mjs';
import {aggregateDemo as aggregate,summarize,validAnalytics} from '../src/features/analytics/model.mjs';
const aggregateDemo=(rows,catalog,day)=>aggregate(rows,catalog,day,demoCoverage(rows,courseRange(new Date(day+'T00:00:00Z'))));
test('Taiwan dates, month boundaries and unknown creation dates',()=>{const d=aggregateDemo([{kind:'lesson',category:'閱讀',created_at:'2026-01-01T00:00:00Z'},{kind:'material',category:'閱讀',created_at:'2026-01-25T08:00:00+08:00'},{kind:'calendar',category:'閱讀',created_at:'2026-01-31T00:00:00Z'},{kind:'note',category:null,created_at:null}],['閱讀','口語'],'2026-01-31');assert.equal(validAnalytics(d),true);const s=summarize(d);assert.deepEqual([s.total,s.documentTotal,s.last7,s.last30,s.month,s.unknown],[4,2,2,2,3,1]);assert.equal(s.days.length,30);assert.equal(s.days[0].day,'2026-01-02');assert.equal(s.categories.find(c=>c.name==='口語').total,0);assert.equal(s.categories.find(c=>c.name==='閱讀').total,2);});
test('legacy, unclassified and catalog missing are distinguished; empty is real zero',()=>{const rows=[{kind:'lesson',category:'舊分類',created_at:null},{kind:'film',category:'',created_at:null}];const d=aggregateDemo(rows,[],'2026-12-07');assert.deepEqual(summarize(d).categories.map(c=>c.state).sort(),['legacy','unclassified']);d.registeredCategories=null;assert.equal(summarize(d).categories.find(c=>c.name==='舊分類').state,'unregistered');assert.equal(summarize(aggregateDemo([],[],'2026-12-07')).total,0);assert.equal(validAnalytics({...d,groups:[{...d.groups[0],total:-1}]}),false);assert.equal(validAnalytics({...d,asOf:'2026-02-30'}),false);});

test('course demo counts repeated occurrences, ignores completed and out-of-range, never leaks IDs',()=>{
 const range=courseRange(new Date('2026-12-07T16:30:00Z'));assert.deepEqual(range,{from:'2026-12-08',to:'2026-12-14'});
 const course=(date,lesson_id,status='planned')=>({kind:'calendar',scheduled_date:date,lesson_id,status});
 const rows=[{kind:'lesson',id:'a'},{kind:'lesson',id:'b'},{kind:'material',lesson_id:'a'},{kind:'film',lesson_id:'b'},{kind:'worksheet',lesson_id:'b'},course(range.from,'a'),course(range.to,'a'),course(range.from,'b'),course(range.from,'deleted'),course(range.from,null),course('2026-12-07','a'),course('2026-12-15','b'),course(range.from,'a','done')];
 const expected={...range,total:5,linked:3,missingMaterial:1,missingWorksheet:2};assert.deepEqual(demoCoverage(rows,range),expected);assert.equal(validCoverage(expected),true);assert.equal(validCoverage({...expected,missingMaterial:4}),false);assert.equal(validCoverage({...expected,to:'2026-12-15'}),false);
 assert.deepEqual(demoCoverage(rows.filter(r=>r.kind!=='material'),range),{...expected,missingMaterial:3});
 assert.deepEqual(demoCoverage(rows.filter(r=>r.id!=='a'),range),{...expected,linked:1,missingMaterial:1,missingWorksheet:0});
});

test('demo drilldown and aggregate share the same flags and use saved course IDs',()=>{
 const range={from:'2026-12-08',to:'2026-12-14'};
 const course=(id,lesson_id,scheduled_date=range.from,status='planned')=>({kind:'calendar',id,lesson_id,scheduled_date,status});
 const rows=[{kind:'lesson',id:'a'},{kind:'lesson',id:'b'},{kind:'material',lesson_id:'a'},{kind:'worksheet',lesson_id:'b'},course('c1','a'),course('c2','b'),course('c3',null),course('c4','deleted'),course('c5','a',range.to),course('past','a','2026-12-07'),course('done','b',range.from,'done')];
 const links=demoCourseLinks(rows,range),pick=filter=>links.filter(x=>x[filter]).map(x=>x.id);
 assert.deepEqual(pick('total'),['c1','c2','c3','c4','c5']);assert.deepEqual(pick('unlinked'),['c3','c4']);assert.deepEqual(pick('material'),['c2']);assert.deepEqual(pick('worksheet'),['c1','c5']);assert.deepEqual(demoCoverage(rows,range),{...range,total:5,linked:3,missingMaterial:1,missingWorksheet:2});
});

const boundaryDates=['2026-11-01T16:00:00Z','2026-11-24T15:59:59.999Z','2026-11-24T16:00:00Z','2026-11-30T15:59:59.999Z','2026-11-30T16:00:00Z','2026-12-01T00:30:00+08:00','2026-12-01T16:00:00Z',null];
test('Taiwan midnight, month and seven/thirty-day boundaries are independent of host timezone',()=>{
 const rows=boundaryDates.map(created_at=>({kind:'lesson',category:'閱讀',created_at}));
 const d=aggregateDemo(rows,[],'2026-12-01'),s=summarize(d);
 assert.equal(d.dayBasis,'Asia/Taipei');assert.equal(validAnalytics(d),true);
 assert.deepEqual([s.total,s.last7,s.last30,s.month,s.unknown],[8,4,6,2,1]);
 assert.deepEqual(s.days.filter(x=>x.total),[{day:'2026-11-02',total:1},{day:'2026-11-24',total:1},{day:'2026-11-25',total:1},{day:'2026-11-30',total:1},{day:'2026-12-01',total:2}]);
 assert.equal(validAnalytics({...d,dayBasis:'UTC'}),false);
 assert.equal(validAnalytics({...d,coverage:{...d.coverage,from:'2026-12-02',to:'2026-12-08'}}),false);
 assert.equal(courseRange(new Date('2026-12-31T15:59:59.999Z')).from,'2026-12-31');
 assert.equal(courseRange(new Date('2026-12-31T16:00:00Z')).from,'2027-01-01');
 assert.equal(courseRange(new Date('2028-02-28T16:00:00Z')).from,'2028-02-29');
});

test('topics deduplicate labels per document, exclude schedule and notes, preserve case, and cap ranked results',async()=>{
 const {splitTags,validExactTag}=await import('../src/lib/tags.mjs');const {summarizeTopics}=await import('../src/features/analytics/model.mjs');
 assert.deepEqual(splitTags(' 閱讀 ,閱讀、\t研究　\r\n閱讀，AI,ai'),['閱讀','研究','AI','ai']);assert.equal(validExactTag('閱讀、研究'),false);
 const rows=[{kind:'lesson',category:'',tags:'閱讀,閱讀',created_at:'2026-11-01T15:59:59Z'},{kind:'material',category:'',tags:'閱讀、研究',created_at:'2026-11-30T16:00:00Z'},{kind:'calendar',category:'',tags:'排課',created_at:null},{kind:'note',category:null,tags:'筆記',created_at:null}];
 const data=aggregateDemo(rows,[],'2026-12-01'),topics=summarizeTopics(data.topics);assert.equal(validAnalytics(data),true);assert.deepEqual(topics.map(t=>[t.tag,t.total,t.last30]),[['閱讀',2,1],['研究',1,1]]);
 const many=aggregateDemo([{kind:'lesson',category:'',tags:Array.from({length:40},(_,i)=>'標籤'+i).join(','),created_at:null}],[],'2026-12-01');assert.equal(many.topics.length,30);
 assert.equal(validAnalytics({...data,topics:[{tag:'x',kind:'calendar',total:1,last30:0}]}),false);
});
