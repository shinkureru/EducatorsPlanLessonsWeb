import {ChevronLeft,ChevronRight} from 'lucide-react';
export default function CollectionPagination({page,busy,more,previous,next,note=false,size=17}:{page:number;busy:boolean;more:boolean;previous:()=>void;next:()=>void;note?:boolean;size?:number}){
 return <div className="lesson-pagination"><button className="icon" aria-label={note?'筆記上一頁':'上一頁'} disabled={page<=1||busy} onClick={previous}><ChevronLeft size={size}/></button><span>第 {page} 頁</span><button className="icon" aria-label={note?'筆記下一頁':'下一頁'} disabled={!more||busy} onClick={next}><ChevronRight size={size}/></button></div>;
}
