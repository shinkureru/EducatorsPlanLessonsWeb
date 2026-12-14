// 離線 PPTX 文字擷取候選，不接 HTTP、D1/R2 或瀏覽器入口，不授權上傳或渲染。
import {validateOriginalPptx} from './pptx-admission.mjs';
import {verifyPptxEnvelope} from '../src/lib/pptxEnvelope.mjs';
import {resolveTarget} from '../src/lib/pptxOpcPolicy.mjs';
import {makeServerXmlParser} from './pptx-xml.mjs';

const P='http://schemas.openxmlformats.org/presentationml/2006/main';
const A='http://schemas.openxmlformats.org/drawingml/2006/main';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const REL='http://schemas.openxmlformats.org/package/2006/relationships';
export const PPTX_TEXT_LIMITS=Object.freeze({slides:200,characters:200000,paragraphs:10000});
const slidePart=/^ppt\/slides\/slide[1-9][0-9]*\.xml$/;
const notePart=/^ppt\/notesSlides\/notesSlide[1-9][0-9]*\.xml$/;
const slideRels=/^ppt\/slides\/_rels\/slide[1-9][0-9]*\.xml\.rels$/;
const fail=code=>{throw Error('pptx_text_'+code);};
const attr=(tag,uri,local)=>Object.values(tag.attributes).find(a=>a.uri===uri&&a.local===local)?.value;
const is=(tag,uri,local)=>tag?.uri===uri&&tag.local===local;

// 依 presentation.xml 的 sldIdLst 關聯排序，而非 ZIP 順序或檔名數字。
// 只擷取 DrawingML 段落中的文字；備忘稿僅擷取 body placeholder，忽略頁碼/日期/頁尾。
// 完整原檔預檢先通過，解析失敗不回傳部分成功，不修改原檔。
export async function extractPptxText(input){
 await validateOriginalPptx(input);
 const order=[],slides=new Map(),notes=new Map(),rels=new Map();
 let current='',stack=[],paragraph=null,shape=null,lines=[],characters=0,paragraphs=0;
 const append=value=>{
  characters+=value.length;if(characters>PPTX_TEXT_LIMITS.characters)fail('budget');
  paragraph+=value;
 };
 const emit=value=>{
  const clean=value.trim();if(!clean||notePart.test(current)&&!shape)return;
  if(++paragraphs>PPTX_TEXT_LIMITS.paragraphs)fail('budget');
  (shape?shape.lines:lines).push(clean);
 };
 const parser=makeServerXmlParser({
  onElement(tag){
   const parent=stack.at(-1);stack.push(tag);
   if(current==='ppt/presentation.xml'&&is(tag,P,'sldId')&&is(parent,P,'sldIdLst')){
    const id=attr(tag,R,'id');if(!id||order.includes(id)||order.length>=PPTX_TEXT_LIMITS.slides)fail('order');order.push(id);
   }
   if((current==='ppt/_rels/presentation.xml.rels'||slideRels.test(current))&&is(tag,REL,'Relationship')&&is(parent,REL,'Relationships')){
    const type=attr(tag,'','Type'),id=attr(tag,'','Id'),target=attr(tag,'','Target');
    if(type===R+'/slide'||type===R+'/notesSlide'){
     const source=current==='ppt/_rels/presentation.xml.rels'?'ppt/presentation.xml':current.replace('/_rels/','/').slice(0,-5);
     const dest=resolveTarget(source,target);
     if(!id||!target||type===R+'/slide'&&!slidePart.test(dest)||type===R+'/notesSlide'&&!notePart.test(dest))fail('relationship');
     const map=rels.get(source)||new Map();if(map.has(id))fail('relationship');map.set(id,{type,dest});rels.set(source,map);
    }
   }
   if(!slidePart.test(current)&&!notePart.test(current))return;
   if(notePart.test(current)&&is(tag,P,'sp')){if(shape)fail('shape');shape={body:false,lines:[]};}
   if(shape&&is(tag,P,'ph')&&attr(tag,'','type')==='body'&&is(parent,P,'nvPr'))shape.body=true;
   if(is(tag,A,'p')){if(paragraph!==null)fail('paragraph');paragraph='';}
   if(paragraph!==null&&is(tag,A,'br'))append('\n');
  },
  onText(value){if(paragraph!==null&&is(stack.at(-1),A,'t'))append(value);},
  onClose(tag){
   if(is(tag,A,'p')&&paragraph!==null){emit(paragraph);paragraph=null;}
   if(notePart.test(current)&&is(tag,P,'sp')&&shape){if(shape.body)lines.push(...shape.lines);shape=null;}
   stack.pop();
  }
 });
 // 此候選為離線雙遍驗證，後續接線前須量測最大檔案的CPU/記憶體並避免重複解壓。
 await verifyPptxEnvelope(input,{onPart(name,bytes){
  if(!bytes||!(name==='ppt/presentation.xml'||name==='ppt/_rels/presentation.xml.rels'||slidePart.test(name)||notePart.test(name)||slideRels.test(name)))return;
  current=name;stack=[];paragraph=null;shape=null;lines=[];parser(bytes);
  if(slidePart.test(name))slides.set(name,lines.join('\n'));
  if(notePart.test(name))notes.set(name,lines.join('\n'));
 }});
 const map=rels.get('ppt/presentation.xml')||new Map(),seen=new Set();
 if(!order.length||order.length!==slides.size||order.length!==map.size)fail('order');
 const pages=order.map((id,i)=>{
  const path=map.get(id)?.dest;if(!slides.has(path)||seen.has(path))fail('order');seen.add(path);
  const linked=[...(rels.get(path)?.values()||[])].filter(r=>r.type===R+'/notesSlide');
  if(linked.length>1||linked.length&&!notes.has(linked[0].dest))fail('relationship');
  return {number:i+1,text:slides.get(path),notes:linked.length?notes.get(linked[0].dest):''};
 });
 return {profile:'pptx-text-v1',slideCount:pages.length,slides:pages,limitations:['text-only','no-ocr','no-rendering'],externalApi:false};
}
