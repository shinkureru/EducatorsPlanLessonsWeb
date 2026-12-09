import {useRef,useState} from 'react';

// Shared local draft state only. Each collection still owns confirmation,
// persistence, attachment state and the route-departure policy.
export function useDocumentState<T extends object>(){
 const [draft,setDraft]=useState<T|null>(null),[dirty,setDirty]=useState(false),[editing,setEditing]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[opening,setOpening]=useState(false);
 const original=useRef<T|null>(null),lock=useRef(false);
 const accept=(value:T|null)=>{setDraft(value);setDirty(false);original.current=null;setEditing(false);};
 const beginEdit=()=>{if(!draft||lock.current)return false;original.current={...draft};setEditing(true);setError('');return true;};
 const restore=()=>{accept(original.current);setError('');};
 const clearReader=()=>{setDraft(null);original.current=null;setError('');};
 return {draft,setDraft,dirty,setDirty,editing,setEditing,busy,setBusy,error,setError,opening,setOpening,original,lock,accept,beginEdit,restore,clearReader};
}
