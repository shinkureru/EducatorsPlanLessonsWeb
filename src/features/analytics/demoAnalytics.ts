import {demoLessonAnalytics} from '../../lessonApi';
import {demoResourceAnalytics} from '../../resourceApi';
import {demoPlannerAnalytics} from '../../plannerApi';
import {demoNoteAnalytics} from '../../workspaceApi';
import {getCategories} from '../settings/categoryCatalog';
import {aggregateDemo} from './model.mjs';
import {courseRange,demoCoverage} from '../../lib/courseCoverage.mjs';
export async function demoAnalytics(signal:AbortSignal){
 const catalog=await getCategories(signal);signal.throwIfAborted();
 const rows=[...demoLessonAnalytics(),...demoResourceAnalytics(),...demoPlannerAnalytics(),...demoNoteAnalytics()],now=new Date();
 const range=courseRange(now);
 return aggregateDemo(rows,catalog.names,range.from,demoCoverage(rows,range));
}
