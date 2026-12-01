import {createRemoteJWKSet,jwtVerify} from 'jose';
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
function keys(issuer){
 if(!keysets.has(issuer)){
  if(keysets.size>=4)keysets.clear();
  keysets.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000,cooldownDuration:30000}));
 }
 return keysets.get(issuer);
}
export async function authenticate(request,cfg,resolveKeys=keys){
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16384)return null;
 try{
  const {payload}=await jwtVerify(token,resolveKeys(cfg.issuer),{issuer:cfg.issuer,audience:cfg.audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email','type'],clockTolerance:5});
  if(payload.type!=='app'||typeof payload.sub!=='string'||!payload.sub||payload.sub.length>256||typeof payload.email!=='string'||!cfg.allowed.includes(payload.email.toLowerCase()))return null;
  return {owner:payload.sub};
 }catch{return null;}
}
export function sameOriginMutation(request,origin){
 if(['GET','HEAD','OPTIONS'].includes(request.method))return true;
 return request.headers.get('Origin')===origin&&request.headers.get('Sec-Fetch-Site')!=='cross-site';
}
