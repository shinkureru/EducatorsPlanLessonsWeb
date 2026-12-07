import {demoLessonAnalytics} from '../../lessonApi';
import {demoResourceAnalytics} from '../../resourceApi';
import {demoPlannerAnalytics} from '../../plannerApi';
import {demoNoteAnalytics} from '../../workspaceApi';
import {getCategories} from '../settings/categoryCatalog';
import {aggregateDemo} from './model.mjs';
export async function demoAnalytics(signal:AbortSignal){
 const catalog=await getCategories(signal);signal.throwIfAborted();
 return aggregateDemo([...demoLessonAnalytics(),...demoResourceAnalytics(),...demoPlannerAnalytics(),...demoNoteAnalytics()],catalog.names,new Date().toISOString().slice(0,10));
}
