import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../backend/worker.js';
import {demoRequest} from '../docs/demo.js';
const origin='https://app.example.test';
function d1(){
 const db=new DatabaseSync(':memory:');
 for(const name of ['0001_shop_state','0002_auth','0003_admin_password'])db.exec(readFileSync(new URL('../backend/migrations/'+name+'.sql',import.meta.url),'utf8'));
 const prepare=(sql,args=[])=>({bind:(...a)=>prepare(sql,a),first:async()=>db.prepare(sql).get(...args)??null,run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})});
 return {prepare,batch:async(stmts)=>{db.exec('BEGIN');try{const r=[];for(const stmt of stmts)r.push(await stmt.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
}
const product={action:'product',name:'Écouteurs test',category:'Accessoires',sku:'TEST',currency:'CDF',price:5000,cost:2000,stock:10,alert:2,track:true};
test('production : administrateur, boutiques, vendeur, vente, stock, sécurité et révocation',async()=>{
 const env={DB:d1(),ADMIN_EMAIL:'owner@example.test',ADMIN_ACCESS_KEY:'a'.repeat(48),ASSETS:{fetch:async()=>new Response('static')}};
 const call=async(path,body,cookie='',headers={})=>{
  const req=new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie,...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const r=await worker.fetch(req,env);
  return {status:r.status,cookie:r.headers.get('Set-Cookie')?.split(';')[0],data:await r.json()};
 };
 const mutate=(body,cookie)=>call('/api/store',body,cookie);
 assert.equal((await call('/api/store')).status,401);
 assert.equal((await call('/api/store',undefined,'',{'X-User-Id':'admin-portable','X-User-Email':env.ADMIN_EMAIL})).status,401);
 assert.equal((await call('/api/auth/login',{email:env.ADMIN_EMAIL,key:'b'.repeat(48)})).status,401);
 assert.equal((await call('/api/auth/login',{email:env.ADMIN_EMAIL,key:env.ADMIN_ACCESS_KEY},'',{Origin:'https://evil.example.test'})).status,403);
 const login=await call('/api/auth/login',{email:env.ADMIN_EMAIL,key:env.ADMIN_ACCESS_KEY});assert.equal(login.status,200);assert.ok(login.cookie);
 const admin=login.cookie;
 let r=await call('/api/store',undefined,admin);assert.equal(r.data.role,'admin');const main=r.data.shopId;
 r=await mutate({action:'category',shopId:main,name:'Batteries test'},admin);assert.equal(r.status,200);assert.ok(r.data.categories.includes('Batteries test'));
 assert.ok((await call('/api/store',undefined,admin)).data.categories.includes('Batteries test'));
 assert.equal((await mutate({action:'category',shopId:main,name:' batteries  TEST '},admin)).status,400);
 assert.equal((await mutate({action:'category',shopId:main,name:'  '},admin)).status,400);
 r=await mutate({...product,shopId:main},admin);assert.equal(r.status,200);const p=r.data.products[0];assert.equal(p.stock,10);
 r=await mutate({action:'shop',shopId:main,name:'Kipushi Test',code:'KPTEST',location:'Test'},admin);assert.equal(r.status,200);const second=r.data.shopId;assert.ok(r.data.categories.includes('Batteries test'));
 r=await mutate({action:'cashier',shopId:main,name:'Vendeur fictif',email:'seller@example.test',shopIds:[main]},admin);assert.equal(r.status,200);const seller=r.data.team[0].id;
 r=await call('/api/auth/seller-code',{sellerId:seller},admin);assert.equal(r.status,200);assert.match(r.data.code,/^[0-9a-f]{48}$/);const sellerKey=r.data.code;
 r=await call('/api/auth/login',{email:'seller@example.test',key:sellerKey});assert.equal(r.status,200);const sellerCookie=r.cookie;
 r=await call('/api/store',undefined,sellerCookie);assert.equal(r.data.role,'cashier');assert.equal(r.data.shops.length,1);assert.equal(r.data.products[0].cost,null);
 assert.notEqual((await call('/api/store?shopId='+second,undefined,sellerCookie)).status,200);
 assert.notEqual((await mutate({...product,shopId:main},sellerCookie)).status,200);
 assert.equal((await mutate({action:'category',shopId:main,name:'Interdite'},sellerCookie)).status,400);
 assert.equal((await call('/api/auth/seller-code',{sellerId:seller},sellerCookie)).status,403);
 r=await mutate({action:'sale',shopId:main,cashierId:'admin',items:[{id:p.id,quantity:2}],expectedTotal:10000,payment:'Espèces',received:12000,note:'Test'},sellerCookie);
 assert.equal(r.status,200);assert.equal(r.data.products[0].stock,8);assert.equal(r.data.sales[0].cashierId,seller);assert.equal(r.data.sales[0].total,10000);assert.equal(r.data.sales[0].items[0].cost,null);const sale=r.data.saleId;
 assert.notEqual((await mutate({action:'void',shopId:main,id:sale},sellerCookie)).status,200);
 r=await mutate({action:'void',shopId:main,id:sale},admin);assert.equal(r.status,200);assert.equal(r.data.products[0].stock,10);assert.equal(r.data.sales[0].status,'void');
 r=await mutate({action:'cashierStatus',shopId:main,id:seller,active:false},admin);assert.equal(r.status,200);
 assert.equal((await call('/api/store',undefined,sellerCookie)).status,401);
 assert.equal((await call('/api/auth/login',{email:'seller@example.test',key:sellerKey})).status,401);
 r=await call('/api/auth/logout',{},admin);assert.equal(r.status,200);assert.equal((await call('/api/store',undefined,admin)).status,401);
 const newLogin=await call('/api/auth/login',{email:env.ADMIN_EMAIL,key:env.ADMIN_ACCESS_KEY});assert.equal(newLogin.status,200);
 env.ADMIN_ACCESS_KEY='c'.repeat(48);assert.equal((await call('/api/store',undefined,newLogin.cookie)).status,401);
});
test('GitHub Pages : simulation autonome sans connexion ni données persistantes',async()=>{
 let response=await demoRequest('/api/store');assert.equal(response.status,200);let data=await response.json();assert.equal(data.role,'admin');assert.equal(data.products.length,3);
 const p=data.products[0];
 response=await demoRequest('/api/store',{method:'POST',body:JSON.stringify({action:'sale',shopId:data.shopId,cashierId:'admin',items:[{id:p.id,quantity:1}],expectedTotal:p.price,payment:'Espèces',received:p.price})});
 assert.equal(response.status,200);data=await response.json();assert.equal(data.products[0].stock,p.stock-1);assert.equal(data.sales.length,1);
 assert.equal((await demoRequest('/api/auth/login',{method:'POST',body:'{}'})).status,403);
});

test('administrateur : changement, récupération Gmail simulée, expiration et usage unique',async(t)=>{
 const env={DB:d1(),ADMIN_EMAIL:'owner@example.test',ADMIN_ACCESS_KEY:'a'.repeat(48),
 RESET_MAIL_SECRET:'f'.repeat(64),RESET_MAIL_URL:'https://script.google.com/macros/s/TEST/exec',ASSETS:{fetch:async()=>new Response('static')}};
 let sent=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
   assert.equal(url,env.RESET_MAIL_URL);
   const data=JSON.parse(options.body);
   assert.equal(data.secret,env.RESET_MAIL_SECRET);
   assert.match(data.token,/^[0-9a-f]{64}$/);
   assert.deepEqual(Object.keys(data).sort(),['secret','token']);
   sent.push(data.token);return Response.json({ok:true});
 });
 const call=async(path,body,cookie='',ip='127.0.0.1')=>{
  const r=await worker.fetch(new Request(origin+path,{method:body===undefined?'GET':'POST',
    headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie,'CF-Connecting-IP':ip},
    ...(body===undefined?{}:{body:JSON.stringify(body)})}),env);
  return {status:r.status,cookie:r.headers.get('Set-Cookie')?.split(';')[0],data:await r.json()};
 };
 const login=key=>call('/api/auth/login',{email:env.ADMIN_EMAIL,key});
 const original=await login(env.ADMIN_ACCESS_KEY);assert.equal(original.status,200);
 const initial='Un mot de passe fictif 2026!';
 const next='Une autre phrase secrète 2026!';
 assert.equal((await call('/api/auth/change-password',{currentPassword:'incorrect',password:initial},original.cookie)).status,401);
 assert.equal((await call('/api/auth/change-password',{currentPassword:env.ADMIN_ACCESS_KEY,password:'court'},original.cookie)).status,400);
 assert.equal((await call('/api/auth/change-password',{currentPassword:env.ADMIN_ACCESS_KEY,password:initial},original.cookie)).status,200);
 assert.equal((await call('/api/store',undefined,original.cookie)).status,401);
 assert.equal((await login(env.ADMIN_ACCESS_KEY)).status,401);
 const active=await login(initial);assert.equal(active.status,200);
 const row=await env.DB.prepare('SELECT * FROM admin_credentials').first();
 assert.notEqual(row.password_hash,initial);
 assert.match(row.salt,/^[a-f0-9]{64}$/);
 const unknown=await call('/api/auth/forgot-password',{email:'other@example.test'});assert.equal(sent.length,0);
 const known=await call('/api/auth/forgot-password',{email:env.ADMIN_EMAIL});assert.deepEqual(known.data,unknown.data);assert.equal(sent.length,1);
 assert.equal((await call('/api/auth/forgot-password',{email:env.ADMIN_EMAIL},'','127.0.0.2')).status,200);assert.equal(sent.length,1);
 const token=sent[0];
 const stored=await env.DB.prepare('SELECT reset_hash FROM admin_credentials').first();assert.notEqual(stored.reset_hash,token);
 assert.equal((await call('/api/auth/reset-password',{token:'0'.repeat(64),password:next})).status,400);
 assert.equal((await call('/api/auth/reset-password',{token,password:next})).status,200);
 assert.equal((await call('/api/auth/reset-password',{token,password:initial})).status,400);
 assert.equal((await call('/api/store',undefined,active.cookie)).status,401);
 assert.equal((await login(initial)).status,401);
 assert.equal((await login(next)).status,200);
 await env.DB.prepare('UPDATE admin_credentials SET reset_requested_at=0').run();
 await call('/api/auth/forgot-password',{email:env.ADMIN_EMAIL});assert.equal(sent.length,2);
 await env.DB.prepare('UPDATE admin_credentials SET reset_expires_at=0').run();
 assert.equal((await call('/api/auth/reset-password',{token:sent[1],password:initial})).status,400);
 delete env.RESET_MAIL_URL;
 assert.equal((await call('/api/auth/forgot-password',{email:env.ADMIN_EMAIL})).status,503);
});

test('mot de passe vendeur choisi par administrateur : accès, rotation et confidentialité',async()=>{
 const env={DB:d1(),ADMIN_EMAIL:'owner@example.test',ADMIN_ACCESS_KEY:'a'.repeat(48),ASSETS:{fetch:async()=>new Response('static')}};
 const call=async(path,body,cookie='')=>{
   const response=await worker.fetch(new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);
   return {status:response.status,cookie:response.headers.get('Set-Cookie')?.split(';')[0],data:await response.json()};
 };
 const admin=(await call('/api/auth/login',{email:env.ADMIN_EMAIL,key:env.ADMIN_ACCESS_KEY})).cookie;
 const main=(await call('/api/store',undefined,admin)).data.shopId;
 const email='seller@example.test',password='Mot de passe test 123!',next='Autre phrase secrète 2026!';
 const r=await call('/api/store',{action:'cashier',shopId:main,name:'Vendeur fictif',email,shopIds:[main]},admin);
 const sellerId=r.data.team[0].id,route='/api/auth/seller-password';
 assert.equal((await call(route,{sellerId,password},'')).status,401);
 assert.equal((await call(route,{sellerId,password:'court'},admin)).status,400);
 const oldCode=(await call('/api/auth/seller-code',{sellerId},admin)).data.code;
 const old=(await call('/api/auth/login',{email,key:oldCode})).cookie;
 const set=await call(route,{sellerId,password},admin);
 assert.equal(set.status,200);assert.deepEqual(set.data,{ok:true,email});
 const stored=await env.DB.prepare('SELECT key_hash FROM seller_keys WHERE seller_id=?').bind(sellerId).first();
 assert.match(stored.key_hash,/^pbkdf2\$[a-f0-9]{64}\$[a-f0-9]{64}$/);assert.ok(!stored.key_hash.includes(password));
 assert.equal((await call('/api/store',undefined,old)).status,401);
 assert.equal((await call('/api/auth/login',{email,key:oldCode})).status,401);
 assert.equal((await call('/api/auth/login',{email,key:password.toLowerCase()})).status,401);
 const login=await call('/api/auth/login',{email,key:password});assert.equal(login.status,200);assert.equal(login.data.role,'cashier');
 assert.equal((await call(route,{sellerId,password:next},login.cookie)).status,403);
 assert.equal((await call(route,{sellerId,password:next},admin)).status,200);
 assert.equal((await call('/api/store',undefined,login.cookie)).status,401);
 assert.equal((await call('/api/auth/login',{email,key:password})).status,401);
 assert.equal((await call('/api/auth/login',{email,key:next})).status,200);
});
