import {useSyncExternalStore} from 'react';
import {AlertCircle,RefreshCw} from 'lucide-react';
import {getConnection,subscribeConnection,checkConnection} from './connection';
export default function ConnectionBanner({compact=false}:{compact?:boolean}){
 const state=useSyncExternalStore(subscribeConnection,getConnection);
 if(!['offline','expired','denied','unavailable','changed'].includes(state.kind))return null;
 return <section className={'connection-banner '+(compact?'connection-compact':'')} role="status"><AlertCircle size={19}/><div><span>{state.label}</span><p>{state.detail}</p></div>{state.kind!=='changed'&&<button className="secondary" type="button" onClick={()=>void checkConnection()}><RefreshCw size={15}/>重新確認</button>}</section>;
}
