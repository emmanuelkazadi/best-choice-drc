import {json,getStore,postStore,readStore} from './store.js';
import {identity,login,logout,sellerCode,sellerPassword,revokeSeller,forgotPassword,resetPassword,changePassword} from './auth.js';
const sameOrigin=(req)=>{const origin=req.headers.get("Origin");const site=req.headers.get("Sec-Fetch-Site");return (!origin||origin===new URL(req.url).origin)&&(!site||site==="same-origin"||site==="none")};
const secure=(response,extra={})=>{const h=new Headers(response.headers);h.set("X-Content-Type-Options","nosniff");h.set("Referrer-Policy","same-origin");h.set("X-Frame-Options","DENY");h.set("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");for(const [k,v] of Object.entries(extra))h.set(k,v);return new Response(response.body,{status:response.status,headers:h})};
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname;
 try{
  if(path==="/config.js")return secure(new Response('window.BC_CONFIG=Object.freeze({mode:"production",productionUrl:""});',{headers:{"Content-Type":"application/javascript; charset=utf-8","Cache-Control":"no-store"}}));
  if(!path.startsWith("/api/"))return secure(await env.ASSETS.fetch(req));
  if(req.method!=="GET"&&req.method!=="POST")return secure(json({error:"Méthode non autorisée."},405));
  if(req.method==="POST"&&(!sameOrigin(req)||!req.headers.get("Content-Type")?.includes("application/json")))return secure(json({error:"Requête non autorisée."},403));
  let b=null;
  if(req.method==="POST"){
   const raw=await req.text();
   if(raw.length>1000000)return secure(json({error:"Requête trop volumineuse."},413));
   try{b=JSON.parse(raw)}catch{return secure(json({error:"Format JSON invalide."},400))}
  }
  if(path==="/api/auth/login"&&req.method==="POST")return secure(await login(b,req,env));
  if(path==="/api/auth/logout"&&req.method==="POST")return secure(await logout(req,env));
  if(path==="/api/auth/forgot-password"&&req.method==="POST")return secure(await forgotPassword(b,req,env));
  if(path==="/api/auth/reset-password"&&req.method==="POST")return secure(await resetPassword(b,req,env));
  const user=await identity(req,env);
  if(!user)return secure(json({error:"Connexion requise."},401));
  if(path==="/api/auth/change-password"&&req.method==="POST")return secure(await changePassword(b,user,req,env));
  if(path==="/api/auth/seller-password"&&req.method==="POST")return secure(await sellerPassword(b,user,env));
  if(path==="/api/auth/seller-code"&&req.method==="POST")return secure(await sellerCode(b,user,env));
  if(path==="/api/store"&&req.method==="GET")return secure(await getStore(req,user,env));
  if(path==="/api/store"&&req.method==="POST"){
   const isSellerChange=user.isAdmin&&(b?.action==="cashier"||b?.action==="cashierStatus")&&b.id;
   // Reuse business-layer permission checks on every mutation.
   const response=await postStore(b,user,env);
   if(response.ok&&isSellerChange)await revokeSeller(b.id,env,b.action==="cashier");
   return secure(response);
  }
  return secure(json({error:"Route introuvable."},404));
 }catch(e){return secure(json({error:e instanceof Error?e.message:"Erreur serveur."},400));}
}};
