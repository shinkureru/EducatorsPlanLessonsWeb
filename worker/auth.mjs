import {createRemoteJWKSet,jwtVerify} from 'jose';
// 驗證 Cloudflare Access 發行者、應用 AUD、來源與允許帳號；缺任一設定即拒絕服務。
const teamPattern=/^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.cloudflareaccess\.com$/;
const keysets=new Map();
export function config(env){
 const issuer=env.ACCESS_ISSUER, audience=env.ACCESS_AUD, origin=env.APP_ORIGIN;
 if(typeof issuer!=='string'||!teamPattern.test(issuer)||typeof audience!=='string'||!/^[a-f0-9]{64}$/i.test(audience))return null;
 try{const url=new URL(origin);if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password)return null;}catch{return null;}
 const allowed=typeof env.ALLOWED_EMAILS==='string'?env.ALLOWED_EMAILS.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean):[];
 if(!allowed.length||allowed.some(x=>! /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(x)))return null;
 return {issuer,audience,origin,allowed};
}
// 每個發行者使用固定 JWKS 來源與有限快取；不接受請求提供任意金鑰網址。
function keys(issuer){
 if(!keysets.has(issuer)){
  if(keysets.size>=4)keysets.clear();
  keysets.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000,cooldownDuration:30000}));
 }
 return keysets.get(issuer);
}
// JWT 簽章、必要 claims、應用類型及 email 白名單皆須通過；以 sub 作為資料 owner。
export async function authenticate(request,cfg,resolveKeys=keys){
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16384)return null;
 try{
  const {payload}=await jwtVerify(token,resolveKeys(cfg.issuer),{issuer:cfg.issuer,audience:cfg.audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email','type'],clockTolerance:5});
  if(payload.type!=='app'||typeof payload.sub!=='string'||!payload.sub||payload.sub.length>256||typeof payload.email!=='string'||!cfg.allowed.includes(payload.email.toLowerCase()))return null;
  return {owner:payload.sub};
 }catch{return null;}
}
// 非唯讀方法必須符合原始來源且非跨站，阻止跨站寫入。
export function sameOriginMutation(request,origin){
 if(['GET','HEAD','OPTIONS'].includes(request.method))return true;
 return request.headers.get('Origin')===origin&&request.headers.get('Sec-Fetch-Site')!=='cross-site';
}
