import {useEffect,useRef,useState} from 'react';
import MarkdownEditor from './MarkdownEditor';
import {workspaceApi} from './workspaceApi';
import type {Slot,Note} from './workspaceApi';
import {demo} from './lessonApi';
export default function CloudNote({slot,label,active,notify}:{slot:Slot;label:string;active:boolean;notify:(s:string)=>void}){
 const [note,setNote]=useState<Note|null>(null),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');const lock=useRef(false);
 useEffect(()=>{if(!active||note||lock.current)return;let live=true;void workspaceApi.note(slot).then(n=>{if(live){setNote(n);setError('');}}).catch(()=>{if(live)setError('無法讀取筆記，請重試。');});return()=>{live=false;};},[active,note,slot]);
 useEffect(()=>{if(!dirty)return;const f=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f);},[dirty]);
 async function run(save:boolean){if(lock.current||save&&!note||!save&&dirty&&!window.confirm('放棄未儲存的筆記？'))return;lock.current=true;setBusy(true);setError('');try{const n=save?await workspaceApi.save(slot,note!):await workspaceApi.note(slot);setNote(n);setDirty(false);if(save)notify('筆記已儲存');}catch{setError('讀寫失敗或版本衝突，原稿保留；可匯出後重試。');}finally{lock.current=false;setBusy(false);}}
 return <div className="cloud-note"><div className="lesson-actions"><button className="secondary" disabled={!note||!dirty||busy} onClick={()=>void run(true)}>儲存筆記</button><span className="note-save-state" role="status">{dirty?"尚未儲存":note?.revision?"目前筆記已儲存":"尚無筆記"}</span><button className="secondary" disabled={busy} onClick={()=>void run(false)}>重新讀取</button></div>{error&&<p role="alert" className="lesson-error">{error}</p>}{note?<fieldset className="lesson-fields" disabled={busy}><MarkdownEditor value={note.body_md} label={label} notify={notify} onChange={v=>{if(!lock.current){setNote(n=>n?{...n,body_md:v}:n);setDirty(true);}}} storageLabel={dirty?'尚未儲存':demo?'展示模式':'已儲存'}/></fieldset>:<p role="status">{error?'尚未載入':'讀取筆記中…'}</p>}</div>;
}
