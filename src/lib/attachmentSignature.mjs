// Legacy raster/PDF signature check only; PPTX continues through its separate admission policy.
export function detectType(b){
 const starts=(a)=>a.every((x,i)=>b[i]===x);
 if(b.length>=8&&starts([137,80,78,71,13,10,26,10]))return 'image/png';
 if(b.length>=4&&starts([255,216,255])&&b[b.length-2]===255&&b[b.length-1]===217)return 'image/jpeg';
 if(b.length>=16&&starts([82,73,70,70])&&[87,69,66,80].every((x,i)=>b[i+8]===x))return 'image/webp';
 if(b.length>=8&&starts([37,80,68,70,45]))return 'application/pdf';
 return '';
}
