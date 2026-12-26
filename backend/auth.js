// Access codes are random high-entropy secrets (not short human passwords).
// D1 stores salted PBKDF2 password hashes, legacy code digests and session token digests.
import {readStore,json} from './store.js';
import {access} from './business.js';
const COOKIE="bc_session";
const TTL=12*60*60*1000;
const LIMIT_WINDOW=15*60*1000;
const LIMIT_ATTEMPTS=8;
const normalize=s=>typeof s==="string"?s.trim().toLowerCase():"";
const encoder=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
export const digest=async s=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
export const makeKey=()=>hex(crypto.getRandomValues(new Uint8Array(24)));
function eq(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
function config(env){const email=normalize(env.ADMIN_EMAIL),key=typeof env.ADMIN_ACCESS_KEY==="string"?env.ADMIN_ACCESS_KEY.trim():"";return {email,key,ready:!!email&&/^[0-9a-f]{48}$/i.test(key)}}
const passwordOK=p=>typeof p==="string"&&p.length>=15&&p.length<=128;
const bootstrapFingerprint=owner=>digest(owner.key.toLowerCase());
const randomHex=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
async function sellerPasswordHash(password,salt){
  const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),iterations:100000,hash:"SHA-256"},key,256));
}
async function verifySeller(input,stored){
  if(typeof stored!=="string")return false;
  const match=/^pbkdf2\$([a-f0-9]{64})\$([a-f0-9]{64})$/.exec(stored);
  if(match)return passwordOK(input)&&eq(await sellerPasswordHash(input,match[1]),match[2]);
  return /^[0-9a-f]{48}$/i.test(input.trim())&&eq(await digest(input.trim().toLowerCase()),stored);
}
async function credentials(owner,env,create=false){
  const fp=await bootstrapFingerprint(owner);
  if(create)await env.DB.prepare("INSERT OR IGNORE INTO admin_credentials(email,bootstrap_fingerprint) VALUES(?,?)").bind(owner.email,fp).run();
  return await env.DB.prepare("SELECT * FROM admin_credentials WHERE email=? AND bootstrap_fingerprint=?").bind(owner.email,fp).first();
}
async function passwordHash(password,salt,owner){
  // PBKDF2 plus a high-entropy server-side pepper; no password is stored in plaintext.
  const key=await crypto.subtle.importKey("raw",encoder.encode(password+"\0"+owner.key.toLowerCase()),"PBKDF2",false,["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),iterations:100000,hash:"SHA-256"},key,256));
}
async function adminFingerprint(owner,row){
  return row?.password_hash?digest((await bootstrapFingerprint(owner))+":"+row.password_hash):bootstrapFingerprint(owner);
}
async function verifyAdminPassword(input,owner,row){
  if(typeof input!=="string"||input.length>128)return false;
  if(row?.password_hash)return passwordOK(input)&&eq(await passwordHash(input,row.salt,owner),row.password_hash);
  return /^[0-9a-f]{48}$/i.test(input.trim())&&eq(await digest(input.trim().toLowerCase()),await bootstrapFingerprint(owner));
}
function mailConfigured(env){
  return typeof env.RESET_MAIL_SECRET==="string"&&/^[0-9a-f]{64}$/.test(env.RESET_MAIL_SECRET)&&typeof env.RESET_MAIL_URL==="string"&&/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(env.RESET_MAIL_URL);
}
function cookie(req){return (req.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1)||""}
function sessionCookie(token,maxAge){return COOKIE+"="+token+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+maxAge}
export async function identity(req,env){
  const token=cookie(req);
  if(!/^[0-9a-f]{48}$/.test(token))return null;
  const row=await env.DB.prepare("SELECT user_id,email,is_admin,expires_at,key_fingerprint FROM sessions WHERE token_hash=?").bind(await digest(token)).first();
  if(!row||row.expires_at<=Date.now())return null;
  const owner=config(env);
  if(row.is_admin===1){
    if(!owner.ready||row.email!==owner.email||row.key_fingerprint!==await adminFingerprint(owner,await credentials(owner,env)))return null;
    return {id:row.user_id,email:row.email,isAdmin:true};
  }
  const u={id:row.user_id,email:row.email,isAdmin:false};
  if(row.key_fingerprint){const saved=await env.DB.prepare("SELECT key_hash FROM seller_keys WHERE seller_id=?").bind(u.id).first();if(!saved||row.key_fingerprint!==await digest(saved.key_hash))return null;}
  try{const state=(await readStore(u,env)).state;access(state,u);return u}catch{return null;}
}
async function rateLimit(email,req,env,purpose="login"){
  const now=Date.now(),ip=req.headers.get("CF-Connecting-IP")||"local";
  const k=await digest(purpose+":"+ip+":"+email);
  const row=await env.DB.prepare("INSERT INTO login_limits(key,window_start,attempts) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET window_start=CASE WHEN window_start<=? THEN excluded.window_start ELSE window_start END, attempts=CASE WHEN window_start<=? THEN 1 ELSE attempts+1 END RETURNING attempts").bind(k,now,now-LIMIT_WINDOW,now-LIMIT_WINDOW).first();
  if((row?.attempts||0)>LIMIT_ATTEMPTS)return false;
  // Occasional bounded cleanup, old counters are not business records.
  if(Math.random()<0.04)await env.DB.prepare("DELETE FROM login_limits WHERE window_start<?").bind(now-LIMIT_WINDOW*2).run();
  return true;
}
export async function login(body,req,env){
  const owner=config(env);
  if(!owner.ready)return json({error:"Configuration administrateur incomplète. Suivez le guide de déploiement."},503);
  const email=normalize(body?.email),input=typeof body?.key==="string"?body.key:"";
  if(!email||email.length>160||!input||input.length>128)return json({error:"Identifiants incorrects."},401);
  if(!await rateLimit(email,req,env))return json({error:"Trop de tentatives. Réessayez dans 15 minutes."},429);
  let u=null,adminFp="",sellerFp="";
  if(email===owner.email){
    const row=await credentials(owner,env);
    if(await verifyAdminPassword(input,owner,row)){u={id:"admin-portable",email,isAdmin:true};adminFp=await adminFingerprint(owner,row);}
  }else{
    try{
      const row=await env.DB.prepare("SELECT data FROM shop_state WHERE id=1").first();
      if(row){
        const raw=JSON.parse(row.data);
        const seller=(raw.cashiers||[]).find(c=>c.active&&normalize(c.email)===email);
        if(seller&&Array.isArray(raw.shops)&&raw.shops.some(sh=>sh.active&&seller.shopIds.includes(sh.id))){
          const saved=await env.DB.prepare("SELECT key_hash FROM seller_keys WHERE seller_id=?").bind(seller.id).first();
          if(saved&&await verifySeller(input,saved.key_hash)){u={id:seller.id,email,isAdmin:false};sellerFp=await digest(saved.key_hash);}
        }
      }
    }catch{/* same generic response for invalid credentials */}
  }
  if(!u)return json({error:"Identifiants incorrects."},401);
  const token=makeKey(),now=Date.now();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at<=?").bind(now).run();
  await env.DB.prepare("INSERT INTO sessions(token_hash,user_id,email,is_admin,expires_at,key_fingerprint) VALUES(?,?,?,?,?,?)").bind(await digest(token),u.id,u.email,u.isAdmin?1:0,now+TTL,u.isAdmin?adminFp:sellerFp).run();
  return json({ok:true,role:u.isAdmin?"admin":"cashier"},200,{"Set-Cookie":sessionCookie(token,TTL/1000)});
}
export async function forgotPassword(body,req,env){
  const owner=config(env),email=normalize(body?.email);
  const result=()=>json({ok:true,message:"Si cette adresse correspond à l’administrateur, un lien de récupération sera envoyé."});
  if(!owner.ready||!mailConfigured(env))return json({error:"La récupération par e-mail n’est pas encore disponible."},503);
  if(!email||email.length>160||!await rateLimit("admin",req,env,"forgot")||email!==owner.email)return result();
  const row=await credentials(owner,env,true),now=Date.now();
  const token=randomHex(32),hash=await digest(token),fp=row.bootstrap_fingerprint;
  // Atomically limit e-mails to one per two minutes per account, even across IPs.
  const changed=await env.DB.prepare("UPDATE admin_credentials SET reset_hash=?,reset_expires_at=?,reset_requested_at=? WHERE email=? AND bootstrap_fingerprint=? AND reset_requested_at<=?").bind(hash,now+15*60*1000,now,owner.email,fp,now-120000).run();
  if(!changed.meta.changes)return result();
  try{
    const response=await fetch(env.RESET_MAIL_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret:env.RESET_MAIL_SECRET,token}),redirect:"follow"});
    if(!response.ok||!(await response.json()).ok)throw Error("mail");
  }catch{
    // Never return or log the token; invalidate a failed send.
    await env.DB.prepare("UPDATE admin_credentials SET reset_hash=NULL,reset_expires_at=NULL WHERE email=? AND bootstrap_fingerprint=? AND reset_hash=?").bind(owner.email,fp,hash).run();
  }
  return result();
}
async function setNewPassword(owner,env,row,password,resetHash=null){
  const salt=randomHex(32),hash=await passwordHash(password,salt,owner);
  const base="UPDATE admin_credentials SET salt=?,password_hash=?,reset_hash=NULL,reset_expires_at=NULL WHERE email=? AND bootstrap_fingerprint=?";
  const query=resetHash
    ?env.DB.prepare(base+" AND reset_hash=? AND reset_expires_at>?").bind(salt,hash,owner.email,row.bootstrap_fingerprint,resetHash,Date.now())
    :env.DB.prepare(base+" AND password_hash IS ?").bind(salt,hash,owner.email,row.bootstrap_fingerprint,row.password_hash);
  const result=await query.run();
  return !!result.meta.changes;
}
export async function resetPassword(body,req,env){
  const owner=config(env),token=body?.token,password=body?.password;
  if(!owner.ready||!mailConfigured(env))return json({error:"Récupération indisponible."},503);
  if(!passwordOK(password))return json({error:"Choisissez un mot de passe de 15 à 128 caractères."},400);
  if(typeof token!=="string"||!/^[0-9a-f]{64}$/.test(token)||!await rateLimit("admin",req,env,"reset"))return json({error:"Lien de récupération invalide ou expiré."},400);
  const row=await credentials(owner,env),hash=await digest(token);
  if(!row||!eq(row.reset_hash,hash)||row.reset_expires_at<=Date.now()||!await setNewPassword(owner,env,row,password,hash))return json({error:"Lien de récupération invalide ou expiré."},400);
  return json({ok:true},200,{"Set-Cookie":sessionCookie("",0)});
}
export async function changePassword(body,user,req,env){
  if(!user?.isAdmin)return json({error:"Action réservée à l’administrateur."},403);
  const owner=config(env),password=body?.password;
  if(!passwordOK(password))return json({error:"Choisissez un mot de passe de 15 à 128 caractères."},400);
  if(!await rateLimit(owner.email,req,env,"change"))return json({error:"Trop de tentatives. Réessayez dans 15 minutes."},429);
  const row=await credentials(owner,env,true);
  if(!await verifyAdminPassword(body?.currentPassword,owner,row))return json({error:"Mot de passe actuel incorrect."},401);
  if(!await setNewPassword(owner,env,row,password))return json({error:"Mot de passe déjà modifié. Reconnectez-vous."},409);
  return json({ok:true},200,{"Set-Cookie":sessionCookie("",0)});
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
  if(!seller||!seller.active||!seller.email)return json({error:"Ajoutez une adresse e-mail et activez d’abord ce compte de caisse."},400);
  if(!state.shops.some(sh=>sh.active&&seller.shopIds.includes(sh.id)))return json({error:"Attribuez une boutique active à ce compte de caisse."},400);
  const code=makeKey();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO seller_keys(seller_id,key_hash,created_at) VALUES(?,?,?) ON CONFLICT(seller_id) DO UPDATE SET key_hash=excluded.key_hash,created_at=excluded.created_at").bind(seller.id,await digest(code),Date.now()),
    env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND is_admin=0").bind(seller.id)
  ]);
  return json({code,email:seller.email});
}
// An administrator can set or reset a seller password; no plaintext is persisted or returned.
export async function sellerPassword(body,user,env){
  if(!user?.isAdmin)return json({error:"Action réservée à l’administrateur."},403);
  if(!passwordOK(body?.password))return json({error:"Choisissez un mot de passe de 15 à 128 caractères."},400);
  const state=(await readStore(user,env)).state;
  const seller=state.cashiers.find(c=>c.id===body?.sellerId);
  if(!seller||!seller.active||!seller.email)return json({error:"Ajoutez une adresse e-mail et activez d’abord ce compte de caisse."},400);
  if(!state.shops.some(sh=>sh.active&&seller.shopIds.includes(sh.id)))return json({error:"Attribuez une boutique active à ce compte de caisse."},400);
  const salt=randomHex(32),hash=await sellerPasswordHash(body.password,salt);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO seller_keys(seller_id,key_hash,created_at) VALUES(?,?,?) ON CONFLICT(seller_id) DO UPDATE SET key_hash=excluded.key_hash,created_at=excluded.created_at").bind(seller.id,"pbkdf2$"+salt+"$"+hash,Date.now()),
    env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND is_admin=0").bind(seller.id)
  ]);
  return json({ok:true,email:seller.email});
}
export async function revokeSeller(sellerId,env,removeCode){
  const statements=[env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND is_admin=0").bind(sellerId)];
  if(removeCode)statements.push(env.DB.prepare("DELETE FROM seller_keys WHERE seller_id=?").bind(sellerId));
  await env.DB.batch(statements);
}
