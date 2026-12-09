// Native demo slide data only. No OOXML, HTML, persistence or network.
export const MAX_SLIDES=12,TITLE_LIMIT=24,POINT_LIMIT=28;
export const TEXT_STYLES=Object.freeze({titleSize:Object.freeze([36,42,46,48]),pointSize:Object.freeze([28,32,36,38]),bold:Object.freeze([false,true]),color:Object.freeze(['default','#203641','#285b61','#62477b','#9a432e']),align:Object.freeze(['auto','left','center','right'])});
/** @typedef {{titleSize:number,pointSize:number,bold:boolean,color:string,align:string}} TextStyle */
/** @type {TextStyle} */
export const DEFAULT_TEXT_STYLE=Object.freeze({titleSize:46,pointSize:36,bold:false,color:'default',align:'auto'});
/** @typedef {{id:number,title:string,points:string[],layout:'points'|'center',style:TextStyle}} Slide */
/** @typedef {{version:1,aspect:'16:9',slides:Slide[],selected:number,nextId:number}} Deck */
/** @typedef {{type:'select'|'remove',id:number}|{type:'move',id:number,direction:-1|1}|{type:'add'}|{type:'layout',id:number,value:'points'|'center'}|{type:'text',id:number,field:number,value:string}|{type:'style',id:number,key:keyof TextStyle,value:number|string|boolean}|{type:'reset-style',id:number}} Command */
/** @returns {Deck} */
export function createDemoDeck(){
 return {version:1,aspect:'16:9',selected:1,nextId:4,slides:[
 {id:1,layout:'points',style:DEFAULT_TEXT_STYLE,title:'校園公共空間',points:['觀察日常生活中的公共空間','理解不同使用者的需求','提出一個具體改善方案']},
 {id:2,layout:'points',style:DEFAULT_TEXT_STYLE,title:'閱讀與討論',points:['找出文章中的核心觀點','比較兩種不同的立場','用文本證據說明理由']},
 {id:3,layout:'points',style:DEFAULT_TEXT_STYLE,title:'課堂小結',points:['整理今天的三項發現','說明自己的觀點與依據','思考下一次的研究方向']}
 ]};
}
/** @param {Deck} deck @param {Command} command @param {boolean} editable @returns {Deck} */
export function changeDemoDeck(deck,command,editable){
 if(command.type==='select')return deck.selected!==command.id&&deck.slides.some(s=>s.id===command.id)?{...deck,selected:command.id}:deck;
 if(!editable)return deck;
 if(command.type==='add'){
  if(deck.slides.length>=MAX_SLIDES)return deck;
  const id=deck.nextId,slides=[...deck.slides],at=slides.findIndex(s=>s.id===deck.selected);
  slides.splice(at+1,0,{id,layout:'points',style:DEFAULT_TEXT_STYLE,title:'新投影片',points:['','','']});return {...deck,slides,selected:id,nextId:id+1};
 }
 const at=deck.slides.findIndex(s=>s.id===command.id);if(at<0)return deck;
 const slides=[...deck.slides],s=slides[at];
 if(command.type==='remove'){
  if(slides.length===1)return deck;slides.splice(at,1);
  return {...deck,slides,selected:deck.selected===s.id?slides[Math.min(at,slides.length-1)].id:deck.selected};
 }
 if(command.type==='move'){
  if(command.direction!==-1&&command.direction!==1)return deck;
  const to=at+command.direction;if(to<0||to>=slides.length)return deck;
  [slides[at],slides[to]]=[slides[to],slides[at]];return {...deck,slides};
 }
 if(command.type==='layout'){
  if(!['points','center'].includes(command.value)||s.layout===command.value)return deck;
  slides[at]={...s,layout:command.value};return {...deck,slides};
 }
 if(command.type==='reset-style'){
  if(Object.keys(DEFAULT_TEXT_STYLE).every(k=>s.style[k]===DEFAULT_TEXT_STYLE[k]))return deck;
  slides[at]={...s,style:DEFAULT_TEXT_STYLE};return {...deck,slides};
 }
 if(command.type==='style'){
  const key=command.key;
  if(!Object.hasOwn(TEXT_STYLES,key)||!TEXT_STYLES[key].includes(command.value)||s.style[key]===command.value)return deck;
  slides[at]={...s,style:{...s.style,[key]:command.value}};return {...deck,slides};
 }
 if(command.type!=='text'||!Number.isInteger(command.field)||command.field<0||command.field>3||typeof command.value!=='string'||/[\u0000-\u001f\u007f]/.test(command.value)||command.value.length>(command.field===0?TITLE_LIMIT:POINT_LIMIT))return deck;
 if((command.field===0?s.title:s.points[command.field-1])===command.value)return deck;
 if(command.field===0)slides[at]={...s,title:command.value};else{const points=[...s.points];points[command.field-1]=command.value;slides[at]={...s,points};}
 return {...deck,slides};
}

export const HISTORY_LIMIT=30;
/** @typedef {{deck:Deck,past:Deck[],future:Deck[]}} History */
/** @returns {History} */
export function createDemoHistory(){return {deck:createDemoDeck(),past:[],future:[]};}
/** @param {History} h @param {Command|{type:'undo'|'redo'}} command @param {boolean} editable @returns {History} */
export function changeDemoHistory(h,command,editable){
 const {deck,past,future}=h;
 if(command.type==='undo'||command.type==='redo'){
  const undo=command.type==='undo',source=undo?past:future;
  if(!editable||!source.length)return h;
  const target=source[source.length-1],rest=source.slice(0,-1);
  return {deck:{...target,nextId:Math.max(deck.nextId,target.nextId)},past:undo?rest:[...past,deck],future:undo?[...future,deck]:rest};
 }
 const next=changeDemoDeck(deck,command,editable);
 if(next===deck)return h;
 return command.type==='select'?{...h,deck:next}:{deck:next,past:[...past,deck].slice(-HISTORY_LIMIT),future:[]};
}

/** Fixed text slots are a derived view, not persisted objects. Slot identity survives edits and layout changes.
 * @param {Slide} slide
 * @returns {{anchor:'start'|'middle'|'end',accentX:number,items:{field:number,text:string,x:number,y:number,size:number,weight:number,color:string,bullet:boolean}[]}} */
export function slideTextSlots(slide){
 const center=slide.layout==='center',s=slide.style,align=s.align==='auto'?(center?'center':'left'):s.align,bullet=!center&&align==='left',anchor=align==='center'?'middle':align==='right'?'end':'start',x=align==='center'?640:align==='right'?1216:64;
 return {anchor,accentX:center?585:64,items:[slide.title||'未命名投影片',...slide.points].map((text,field)=>({field,text,x:field&&bullet?108:x,y:field?161+field*105:157,size:field?s.pointSize:s.titleSize,weight:field?(s.bold?700:400):600,color:s.color==='default'?(field?'#364957':'#203641'):s.color,bullet:!!field&&bullet}))};
}
