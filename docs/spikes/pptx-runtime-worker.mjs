// Local CI-only worker. No D1/R2 bindings and never deploy.
import {preflightPptxOpc} from '../../worker/pptx-opc.mjs';
export default {async fetch(req){
 if(req.method==='GET')return new Response('local-pptx-probe');
 if(req.method!=='POST'||new URL(req.url).pathname!=='/probe')return new Response(null,{status:404});
 try{
  const bytes=new Uint8Array(await req.arrayBuffer());
  if(bytes.length>1024*1024)return new Response(null,{status:413});
  const report=await preflightPptxOpc(bytes);
  return Response.json(report);
 }catch(e){return Response.json({error:e.message},{status:422});}
}};
