import {useEffect,useState} from 'react';
import {lessonApi} from '../lessonApi';
import type {Summary} from '../lessonApi';
export function useLinkedLessons(active:boolean,page:number,refresh:number){
 const [lessons,setLessons]=useState<Summary[]>([]),[more,setMore]=useState(false),[optionsBusy,setOptionsBusy]=useState(false),[lessonError,setLessonError]=useState('');
 useEffect(()=>{if(!active)return;const ac=new AbortController();setOptionsBusy(true);setLessonError('');void lessonApi.list({q:'',category:'',tag:'',page},ac.signal).then(r=>{if(!ac.signal.aborted){setLessons(r.items);setMore(r.hasMore);}}).catch(()=>{if(!ac.signal.aborted){setLessons([]);setMore(false);setLessonError('無法載入教案選項');}}).finally(()=>{if(!ac.signal.aborted)setOptionsBusy(false);});return()=>ac.abort();},[active,page,refresh]);
 return {lessons,more,optionsBusy,lessonError};
}
