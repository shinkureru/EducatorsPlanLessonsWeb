import {Star} from 'lucide-react';
/** Reader persists on click; editor updates its draft until the user saves. */
export default function FavoriteToggle({pressed,disabled=false,onToggle}:{pressed:boolean;disabled?:boolean;onToggle:()=>void}){
 return <button type="button" className="secondary resource-favorite" aria-label="收藏此文件" aria-pressed={pressed} title={pressed?'取消收藏':'加入收藏'} disabled={disabled} onClick={onToggle}><Star size={16} fill={pressed?'currentColor':'none'} aria-hidden="true"/>{pressed?'已收藏':'加入收藏'}</button>;
}
