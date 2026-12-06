import {demoFigure} from './demoFigures';
// Rasterize only our own fixed illustrations, without remote requests.
export async function makeDemoAttachment(kind:'material'|'film'){
 const image=new Image();image.src=demoFigure(kind==='material'?'demo-figure:space':'demo-figure:story');await image.decode();
 const canvas=document.createElement('canvas');canvas.width=800;canvas.height=450;const ctx=canvas.getContext('2d');if(!ctx)throw Error('demo_canvas');
 ctx.drawImage(image,0,0,800,450);
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob||blob.type!=='image/png')throw Error('demo_image');
 return new File([blob],kind==='material'?'閱讀角空間與動線.png':'影像敘事三格分鏡.png',{type:'image/png'});
}
