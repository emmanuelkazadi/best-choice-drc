// Access codes are random high-entropy secrets (not short human passwords).
// D1 stores only SHA-256 digests of seller codes and session tokens.
import {readStore,json} from './store.js';
import {access} from './business.js';
const COOKIE="bc_session";
const TTL=12*60*60*1000;
const LIMIT_WINDOW=15*60*1000;
const LIMIT_ATTEMPTS=8;
const normalize=s=>typeof s==="string"?s.trim().toLowerCase():"";
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
export const digest=async s=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
export const makeKey=()=>hex(crypto.getRandomValues(new Uint8Array(24)));
function eq(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
function config(env){const email=normalize(env.ADMIN_EMAIL),key=typeof env.ADMIN_ACCESS_KEY==="string"?env.ADMIN_ACCESS_KEY.trim():"";return {email,key,ready:!!email&&/^[0-9a-f]{48}$/i.test(key)}}
function cookie(req){return (req.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1)||""}
function sessionCookie(token,maxAge){return COOKIE+"="+token+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+maxAge}
export async function identity(req,env){
  const token=cookie(req);
  if(!/^[0-9a-f]{48}$/.test(token))return null;
  const row=await env.DB.prepare("SELECT user_id,email,is_admin,expires_at,key_fingerprint FROM sessions WHERE token_hash=?").bind(await digest(token)).first();
  if(!row||row.expires_at<=Date.now())return null;
  const owner=config(env);
  if(row.is_admin===1){
    if(!owner.ready||row.email!==owner.email||row.key_fingerprint!==await digest(owner.key.toLowerCase()))return null;
    return {id:row.user_id,email:row.email,isAdmin:true};
  }
  const u={id:row.user_id,email:row.email,isAdmin:false};
  try{const state=(await readStore(u,env)).state;access(state,u);return u}catch{return null;}
}
async function rateLimit(email,req,env){
  const now=Date.now(),ip=req.headers.get("CF-Connecting-IP")||"local";
  const k=await digest("login:"+ip+":"+email);
  const row=await env.DB.prepare("INSERT INTO login_limits(key,window_start,attempts) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET window_start=CASE WHEN window_start<=? THEN excluded.window_start ELSE window_start END, attempts=CASE WHEN window_start<=? THEN 1 ELSE attempts+1 END RETURNING attempts").bind(k,now,now-LIMIT_WINDOW,now-LIMIT_WINDOW).first();
  if((row?.attempts||0)>LIMIT_ATTEMPTS)return false;
  // Occasional bounded cleanup, old counters are not business records.
  if(Math.random()<0.04)await env.DB.prepare("DELETE FROM login_limits WHERE window_start<?").bind(now-LIMIT_WINDOW*2).run();
  return true;
}
export async function login(body,req,env){
  const owner=config(env);
  if(!owner.ready)return json({error:"Configuration administrateur incomplète. Suivez le guide de déploiement."},503);
  const email=normalize(body?.email),key=typeof body?.key==="string"?body.key.trim().toLowerCase():"";
  if(!email||email.length>160||!/^[0-9a-f]{48}$/.test(key))return json({error:"Identifiants incorrects."},401);
  if(!await rateLimit(email,req,env))return json({error:"Trop de tentatives. Réessayez dans 15 minutes."},429);
  const hash=await digest(key);
  let u=null;
  if(email===owner.email&&eq(hash,await digest(owner.key.toLowerCase())))u={id:"admin-portable",email,isAdmin:true};
  else{
    try{
      const row=await env.DB.prepare("SELECT data FROM shop_state WHERE id=1").first();
      if(row){
        const raw=JSON.parse(row.data);
        const seller=(raw.cashiers||[]).find(c=>c.active&&normalize(c.email)===email);
        if(seller&&Array.isArray(raw.shops)&&raw.shops.some(sh=>sh.active&&seller.shopIds.includes(sh.id))){
          const saved=await env.DB.prepare("SELECT key_hash FROM seller_keys WHERE seller_id=?").bind(seller.id).first();
          if(saved&&eq(hash,saved.key_hash))u={id:seller.id,email,isAdmin:false};
        }
      }
    }catch{/* same generic response for invalid credentials */}
  }
  if(!u)return json({error:"Identifiants incorrects."},401);
  const token=makeKey(),now=Date.now();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at<=?").bind(now).run();
  await env.DB.prepare("INSERT INTO sessions(token_hash,user_id,email,is_admin,expires_at,key_fingerprint) VALUES(?,?,?,?,?,?)").bind(await digest(token),u.id,u.email,u.isAdmin?1:0,now+TTL,u.isAdmin?hash:"").run();
  return json({ok:true,role:u.isAdmin?"admin":"cashier"},200,{"Set-Cookie":sessionCookie(token,TTL/1000)});
}
export async function logout(req,env){
  const token=cookie(req);
  if(/^[0-9a-f]{48}$/.test(token))await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
  return json({ok:true},200,{"Set-Cookie":sessionCookie("",0)});
}
export async function sellerCode(body,user,env){
  if(!user?.isAdmin)return json({error:"Action réservée à l’administrateur."},403);
  const state=(await readStore(user,env)).state;
  const seller=state.cashiers.find(c=>c.id===body?.sellerId);
  if(!seller||!seller.active||!seller.email)return json({error:"Ajoutez une adresse e-mail et activez d’abord ce vendeur."},400);
  if(!state.shops.some(sh=>sh.active&&seller.shopIds.includes(sh.id)))return json({error:"Attribuez une boutique active à ce vendeur."},400);
  const code=makeKey();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO seller_keys(seller_id,key_hash,created_at) VALUES(?,?,?) ON CONFLICT(seller_id) DO UPDATE SET key_hash=excluded.key_hash,created_at=excluded.created_at").bind(seller.id,await digest(code),Date.now()),
    env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND is_admin=0").bind(seller.id)
  ]);
  return json({code,email:seller.email});
}
export async function revokeSeller(sellerId,env,removeCode){
  const statements=[env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND is_admin=0").bind(sellerId)];
  if(removeCode)statements.push(env.DB.prepare("DELETE FROM seller_keys WHERE seller_id=?").bind(sellerId));
  await env.DB.batch(statements);
}
