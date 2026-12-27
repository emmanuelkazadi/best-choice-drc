import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../backend/worker.js';
import {demoRequest} from '../docs/demo.js';
import {initial,mutate as businessMutate,view as businessView} from '../backend/business.js';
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
 r=await mutate({...product,shopId:main},admin);assert.equal(r.status,200);const p=r.data.products[0];assert.equal(p.stock,10);assert.equal(p.brand,'');
 r=await mutate({...product,shopId:main,id:p.id,brand:'Oraimo'},admin);assert.equal(r.status,200);assert.equal(r.data.products[0].brand,'Oraimo');
 r=await mutate({...product,shopId:main,id:p.id},admin);assert.equal(r.status,200);assert.equal(r.data.products[0].brand,'Oraimo');
 r=await mutate({...product,shopId:main,id:p.id,brand:''},admin);assert.equal(r.status,200);assert.equal(r.data.products[0].brand,'');
 r=await mutate({action:'shop',shopId:main,name:'Kipushi Test',code:'KPTEST',location:'Test'},admin);assert.equal(r.status,200);const second=r.data.shopId;assert.ok(r.data.categories.includes('Batteries test'));
 r=await mutate({action:'cashier',shopId:main,name:'Vendeur fictif',email:'seller@example.test',shopIds:[main]},admin);assert.equal(r.status,200);const seller=r.data.team[0].id;
 r=await call('/api/auth/seller-code',{sellerId:seller},admin);assert.equal(r.status,200);assert.match(r.data.code,/^[0-9a-f]{48}$/);const sellerKey=r.data.code;
 r=await call('/api/auth/login',{email:'seller@example.test',key:sellerKey});assert.equal(r.status,200);const sellerCookie=r.cookie;
 r=await call('/api/store',undefined,sellerCookie);assert.equal(r.data.role,'cashier');assert.equal(r.data.shops.length,1);assert.equal(r.data.products[0].cost,null);assert.equal(r.data.stockNetwork,undefined);assert.equal(r.data.transfers,undefined);assert.equal(r.data.reportSales,undefined);assert.equal(r.data.productRegister,undefined);assert.equal(r.data.productModels,undefined);assert.equal(r.data.stockJournal,undefined);
 assert.notEqual((await mutate({action:'stockTransfer',shopId:main,fromShopId:main,productId:p.id,operationId:'cashier-denied',allocations:[{shopId:second,quantity:1}]},sellerCookie)).status,200);
 assert.notEqual((await call('/api/store?shopId='+second,undefined,sellerCookie)).status,200);
 assert.notEqual((await mutate({...product,shopId:main},sellerCookie)).status,200);
 assert.equal((await mutate({action:'category',shopId:main,name:'Interdite'},sellerCookie)).status,400);
 assert.equal((await call('/api/auth/seller-code',{sellerId:seller},sellerCookie)).status,403);
 r=await mutate({action:'sale',shopId:main,cashierId:'admin',items:[{id:p.id,quantity:2}],expectedTotal:10000,payment:'Espèces',received:12000,note:'Test'},sellerCookie);
 assert.equal(r.status,200);assert.equal(r.data.products[0].stock,8);assert.equal(r.data.sales[0].cashierId,seller);assert.equal(r.data.sales[0].total,10000);assert.equal(r.data.sales[0].items[0].cost,null);const sale=r.data.saleId;
 const priceChange={action:'productPrices',shopId:main,id:p.id,currency:'CDF',originalPrice:5000,originalCost:2000,price:6500,cost:2500};
 assert.equal((await mutate(priceChange,sellerCookie)).status,400);
 r=await mutate(priceChange,admin);assert.equal(r.status,200);assert.equal(r.data.products[0].price,6500);assert.equal(r.data.products[0].cost,2500);assert.equal(r.data.products[0].stock,8);
 assert.equal((await mutate(priceChange,admin)).status,400);
 r=await call('/api/store?shopId='+main,undefined,sellerCookie);assert.equal(r.data.products[0].price,6500);assert.equal(r.data.products[0].cost,null);assert.equal(r.data.sales[0].total,10000);assert.equal(r.data.sales[0].items[0].price,5000);
 assert.equal((await mutate({action:'sale',shopId:main,items:[{id:p.id,quantity:1,expectedPrice:5000,currency:'CDF'}],expectedTotal:5000,payment:'Espèces',received:5000},sellerCookie)).status,400);
 assert.equal((await call('/api/store?shopId='+main,undefined,sellerCookie)).data.products[0].stock,8);

 assert.notEqual((await mutate({action:'void',shopId:main,id:sale},sellerCookie)).status,200);
 assert.equal((await mutate({action:'requestCreate',kind:'void',shopId:main,saleId:'missing',reason:'Erreur'},sellerCookie)).status,400);
 r=await mutate({action:'requestCreate',kind:'void',shopId:main,saleId:sale,reason:'Retour du client'},sellerCookie);
 assert.equal(r.status,200);assert.equal(r.data.products[0].stock,8);assert.equal(r.data.sales[0].status,'paid');
 const cancellation=r.data.requests.find(x=>x.kind==='void');assert.equal(cancellation.status,'pending');assert.equal(cancellation.amount,10000);
 assert.equal((await mutate({action:'requestCreate',kind:'void',shopId:main,saleId:sale,reason:'Doublon'},sellerCookie)).status,400);
 const decision={action:'requestReview',shopId:second,requestShopId:main,id:cancellation.id,decision:'approved'};
 assert.notEqual((await mutate({...decision,shopId:main},sellerCookie)).status,200);
 r=await mutate({action:'requestCreate',kind:'expense',shopId:main,reason:'Transport',currency:'USD',amount:450},sellerCookie);
 assert.equal(r.status,200);const expense=r.data.requests.find(x=>x.kind==='expense');assert.equal(expense.status,'pending');
 assert.equal((await mutate({action:'requestCreate',kind:'expense',shopId:main,reason:'Invalide',currency:'USD',amount:0},sellerCookie)).status,400);
 assert.equal((await mutate({action:'requestReview',shopId:second,requestShopId:main,id:expense.id,decision:'rejected'},admin)).status,400);
 r=await mutate({action:'requestReview',shopId:second,requestShopId:main,id:expense.id,decision:'rejected',note:'Justificatif nécessaire'},admin);
 assert.equal(r.status,200);assert.equal(r.data.requests.find(x=>x.id===expense.id).status,'rejected');
 r=await mutate({action:'requestCreate',kind:'expense',shopId:main,reason:'Fournitures',currency:'CDF',amount:2500},sellerCookie);
 const approvedExpense=r.data.requests.find(x=>x.kind==='expense'&&x.status==='pending');
 r=await mutate({action:'requestReview',shopId:second,requestShopId:main,id:approvedExpense.id,decision:'approved'},admin);
 assert.equal(r.status,200);assert.equal(r.data.requests.find(x=>x.id===approvedExpense.id).status,'approved');
 r=await mutate(decision,admin);assert.equal(r.status,200);assert.equal(r.data.requests.find(x=>x.id===cancellation.id).status,'approved');
 assert.equal((await mutate(decision,admin)).status,400);
 r=await call('/api/store?shopId='+main,undefined,admin);assert.equal(r.data.products[0].stock,10);assert.equal(r.data.sales[0].status,'void');
 const own=await call('/api/store?shopId='+main,undefined,sellerCookie);assert.equal(own.data.requests.length,3);assert.equal(own.data.requests.find(x=>x.id===expense.id).reviewNote,'Justificatif nécessaire');
 r=await mutate({...product,shopId:second,currency:'USD',price:900,cost:450,stock:3},admin);
 const p2=r.data.products[0];assert.equal(r.status,200);
 r=await mutate({action:'sale',shopId:second,cashierId:'admin',items:[{id:p2.id,quantity:1}],expectedTotal:900,payment:'Espèces',received:900},admin);
 assert.equal(r.status,200);
 r=await call('/api/store?shopId='+main,undefined,admin);
 assert.equal(r.data.sales.length,1);
 assert.equal(r.data.reportSales.length,2);
 assert.ok(r.data.reportSales.some(x=>x.shopId===second&&x.currency==='USD'&&x.status==='paid'&&x.total===900));
 assert.ok(r.data.reportSales.some(x=>x.shopId===main&&x.currency==='CDF'&&x.status==='void'&&x.total===10000));
 assert.ok(r.data.requests.some(x=>x.shopId===main&&x.kind==='expense'&&x.status==='approved'));

 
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

test('stock : répartition atomique, transferts, conservation et protection des boutiques',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=(body)=>businessMutate(s,owner,{shopId:main,...body});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 const third=change({action:'shop',name:'Kolwezi',code:'KOL'}).shopId;
 change({...product,brand:'Oraimo',stock:100});
 const p=s.shops[0].products[0],id=p.id;
 const create=(operationId,allocations,fromShopId=main,productId=id)=>({action:'stockTransfer',fromShopId,productId,operationId,allocations,note:'Répartition initiale'});
 const stock=(shopId)=>s.shops.find(sh=>sh.id===shopId).products.reduce((n,p)=>n+p.stock,0);
 const total=()=>s.shops.reduce((n,sh)=>n+stock(sh.id),0);
 const bad=create('insufficient',[{shopId:second,quantity:40},{shopId:third,quantity:61}]);
 const before=JSON.stringify(s);assert.throws(()=>change(bad),/Stock insuffisant/);assert.equal(JSON.stringify(s),before);
 assert.throws(()=>change(create('same',[{shopId:main,quantity:1}])),/Destination invalide/);
 assert.throws(()=>change(create('duplicate',[{shopId:second,quantity:1},{shopId:second,quantity:1}])),/Destination invalide/);
 assert.throws(()=>change(create('negative',[{shopId:second,quantity:-1}])),/Valeur numérique/);
 const plan=create('split',[{shopId:second,quantity:30},{shopId:third,quantity:20}]);change(plan);
 assert.equal(stock(main),50);assert.equal(stock(second),30);assert.equal(stock(third),20);assert.equal(total(),100);
 assert.equal(s.shops[1].products[0].brand,'Oraimo');assert.equal(s.shops[1].products[0].price,p.price);
 assert.throws(()=>change(plan),/déjà été enregistré/);
 const copied=s.shops[1].products[0];
 change(create('return',[{shopId:main,quantity:10}],second,copied.id));
 assert.equal(stock(main),60);assert.equal(stock(second),20);assert.equal(s.shops[0].products.length,1);
 change(create('repeat',[{shopId:second,quantity:5}]));
 assert.equal(stock(main),55);assert.equal(stock(second),25);assert.equal(s.shops[1].products.length,1);assert.equal(total(),100);
 change({action:'shopStatus',id:third,active:false});
 const previous=JSON.stringify(s);assert.throws(()=>change(create('archived',[{shopId:second,quantity:1},{shopId:third,quantity:1}])),/Destination invalide/);assert.equal(JSON.stringify(s),previous);
 assert.equal(businessView(s,owner,main).transfers.length,4);assert.equal(businessView(s,owner,main).stockNetwork.length,3);assert.equal(businessView(s,owner,main).stockNetwork[0].products[0].alert,2);
 change({...product,sku:'NOREF',name:'Autre produit',stock:2,track:false});
 const service=s.shops[0].products[1];assert.throws(()=>change(create('service',[{shopId:second,quantity:1}],main,service.id)),/suivi de stock/);
});
test('stock : rapprochement par référence, prix locaux conservés, sans référence par lien interne',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=(body)=>businessMutate(s,owner,{shopId:main,...body});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 change({...product,brand:'Oraimo',stock:10});change({...product,brand:'Oraimo',shopId:second,price:6500,stock:4});
 const source=s.shops[0].products[0],dest=s.shops[1].products[0];
 change({action:'stockTransfer',fromShopId:main,productId:source.id,operationId:'sku',allocations:[{shopId:second,quantity:3}]});
 assert.equal(dest.stock,7);assert.equal(dest.price,6500);assert.equal(s.shops[1].products.length,1);
 change({...product,sku:'',name:'Sans référence',stock:8});
 const p=s.shops[0].products[1];
 for(const operationId of ['blank1','blank2'])change({action:'stockTransfer',fromShopId:main,productId:p.id,operationId,allocations:[{shopId:second,quantity:2}]});
 assert.equal(s.shops[1].products.length,2);assert.equal(s.shops[1].products[1].stock,4);assert.equal(p.stock,4);
 change({...product,sku:'OTHER',name:'Article A',stock:8});change({...product,sku:'OTHER',name:'Article B',stock:3,shopId:second});
 const before=JSON.stringify(s);assert.throws(()=>change({action:'stockTransfer',fromShopId:main,productId:s.shops[0].products[2].id,operationId:'collision',allocations:[{shopId:second,quantity:1}]}),/autre fiche/);assert.equal(JSON.stringify(s),before);
});

test('prix : propagation du prix de vente aux articles liés et conservation des coûts locaux',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=(body)=>businessMutate(s,owner,{shopId:main,...body});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 change({...product,stock:10});change({...product,shopId:second,stock:4,price:5500,cost:3000});
 const source=s.shops[0].products[0],dest=s.shops[1].products[0];
 change({action:'stockTransfer',fromShopId:main,productId:source.id,operationId:'price-link',allocations:[{shopId:second,quantity:2}]});
 change({action:'productPrices',id:source.id,currency:'CDF',originalPrice:5000,originalCost:2000,price:6000,cost:2100});
 assert.equal(source.price,6000);assert.equal(dest.price,5500);assert.equal(dest.cost,3000);
 change({action:'productPrices',id:source.id,currency:'CDF',originalPrice:6000,originalCost:2100,price:7000,cost:2300,applyNetwork:true});
 assert.equal(source.price,7000);assert.equal(dest.price,7000);assert.equal(dest.cost,3000);assert.equal(source.cost,2300);
 assert.equal(source.stock,8);assert.equal(dest.stock,6);
});

test('registre : référence unique, ajustements et mouvements traçables par boutique',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=(body)=>businessMutate(s,owner,{shopId:main,...body});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 change({...product,sku:'REF-1',stock:10});
 change({...product,sku:'REF-2',name:'Autre article',stock:0});
 const p=s.shops[0].products[0];
 assert.throws(()=>change({action:'productReference',id:p.id,targetShopId:main,originalSku:'REF-1',sku:'ref-2'}),/déjà utilisée/);
 change({action:'productReference',id:p.id,targetShopId:main,originalSku:'REF-1',sku:'REF-3'});assert.equal(p.sku,'REF-3');
 const entry={action:'stockAdjustment',id:p.id,targetShopId:main,originalStock:10,direction:'in',quantity:5,reason:'Achat',reference:'FACT-001'};
 change(entry);assert.equal(p.stock,15);assert.throws(()=>change(entry),/stock a changé/);
 assert.throws(()=>change({...entry,originalStock:15,direction:'out',quantity:16}),/insuffisant/);
 change({...entry,originalStock:15,direction:'out',quantity:2,reason:'Inventaire'});assert.equal(p.stock,13);
 change({action:'stockTransfer',fromShopId:main,productId:p.id,operationId:'register-transfer',allocations:[{shopId:second,quantity:3}]});assert.equal(p.stock,10);
 const v=change({action:'sale',cashierId:'admin',items:[{id:p.id,quantity:2}],expectedTotal:p.price*2,payment:'Espèces',received:p.price*2});assert.equal(p.stock,8);
 change({action:'void',id:v.saleId});assert.equal(p.stock,10);
 const data=businessView(s,owner,main);
 assert.equal(data.productRegister.length,3);assert.ok(data.productRegister.some(x=>x.shopId===second&&x.sku==='REF-3'));
 const j=data.stockJournal;
 assert.equal(j.filter(x=>x.kind==='manualIn')[0].quantity,5);assert.equal(j.filter(x=>x.kind==='manualOut')[0].quantity,-2);
 assert.equal(j.filter(x=>x.kind==='sale')[0].quantity,-2);assert.equal(j.filter(x=>x.kind==='return')[0].quantity,2);
 assert.equal(j.filter(x=>x.kind==='transferOut')[0].quantity,-3);assert.equal(j.filter(x=>x.kind==='transferIn')[0].quantity,3);
});

test('référentiel : modèles uniques, tarifs réutilisables sans modifier les stocks existants',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=(body)=>businessMutate(s,owner,{shopId:main,...body});
 change({...product,name:'Chargeur 25 W',sku:'M-01',model:'EP-TA800',stock:4});
 const p=s.shops[0].products[0];
 const template={action:'productModel',name:'Chargeur 25 W',model:'EP-TA800',sku:'M-01',brand:'Samsung',category:'Accessoires',currency:'CDF',price:12000,cost:7000};
 change(template);
 const m=businessView(s,owner,main).productModels[0];assert.equal(m.model,'EP-TA800');assert.equal(m.price,12000);assert.equal(m.cost,7000);assert.equal(p.stock,4);assert.equal(p.price,5000);
 assert.throws(()=>change({...template,sku:'m-01'}),/déjà enregistrée/);
 change({...template,id:m.id,price:13000,cost:7500});
 assert.equal(s.productModels[0].price,13000);assert.equal(p.price,5000);
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 change({...template,action:'product',shopId:second,stock:2,alert:1,track:true});
 assert.equal(s.shops[1].products[0].model,'EP-TA800');assert.equal(s.shops[1].products[0].price,12000);
});

test('achats : réception, historique, modèle, devise et protection contre le double enregistrement',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=b=>businessMutate(s,owner,{shopId:main,...b});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 change({...product,stock:4});const p=s.shops[0].products[0];
 const purchase={action:'stockPurchase',targetShopId:main,productId:p.id,operationId:'purchase1',quantity:5,unitCost:2500,currency:'CDF',supplier:'Fournisseur',invoice:'F1'};
 change(purchase);assert.equal(p.stock,9);assert.equal(p.cost,2000);assert.equal(p.price,5000);
 const before=JSON.stringify(s);assert.throws(()=>change(purchase),/déjà enregistré/);assert.equal(JSON.stringify(s),before);
 assert.throws(()=>change({...purchase,operationId:'wrong',targetShopId:second}),/article actif/);
 assert.throws(()=>change({...purchase,operationId:'currency',currency:'USD'}),/devise/);
 change({...purchase,operationId:'purchase2',quantity:1,updateCost:true});assert.equal(p.cost,2500);assert.equal(p.stock,10);
 change({action:'productModel',name:'Chargeur',model:'25W',sku:'M-02',category:'Accessoires',currency:'CDF',price:11000,cost:6000});
 const m=s.productModels[0];change({...purchase,productId:'',modelId:m.id,operationId:'purchase3',targetShopId:second,unitCost:6500});
 assert.equal(s.shops[1].products[0].stock,5);assert.equal(s.shops[1].products[0].cost,6500);assert.equal(s.shops[1].products[0].price,11000);
 const v=businessView(s,owner,main);assert.equal(v.purchases.length,3);assert.equal(v.purchases[0].total,32500);
 assert.equal(v.stockJournal.filter(x=>x.kind==='purchase').length,3);
 change({action:'cashier',name:'Caissier',email:'cashier@test.example',shopIds:[main]});const c=s.cashiers[0],user={id:c.id,email:c.email,isAdmin:false};
 assert.equal(businessView(s,user,main).purchases,undefined);assert.throws(()=>businessMutate(s,user,{...purchase,shopId:main}),/administrateur/);
});

test('achats : modification et annulation atomiques, historique et permissions',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=b=>businessMutate(s,owner,{shopId:main,...b});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 change({...product,shopId:second,stock:2});const p=s.shops[1].products[0];
 change({action:'stockPurchase',targetShopId:second,productId:p.id,operationId:'new-correction',quantity:5,unitCost:2500,currency:'CDF',supplier:'A'});
 const r=s.purchases[0],id=r.id;
 const edit={action:'stockPurchaseEdit',id,originalRevision:0,reason:'Erreur de quantité',quantity:8,unitCost:3000,supplier:'B',invoice:'F2',note:'Corrigé'};
 change(edit);assert.equal(p.stock,10);assert.equal(p.cost,2000);assert.equal(p.price,5000);
 assert.equal(r.quantity,8);assert.equal(r.total,24000);assert.equal(r.supplier,'B');assert.equal(r.history[0].previous.total,12500);assert.equal(r.revision,1);
 let snapshot=JSON.stringify(s);assert.throws(()=>change(edit),/Actualisez/);assert.equal(JSON.stringify(s),snapshot);
 assert.throws(()=>change({...edit,originalRevision:1,reason:''}),/motif/);assert.equal(JSON.stringify(s),snapshot);
 change({...edit,originalRevision:1,quantity:6,updateCost:true});assert.equal(p.stock,8);assert.equal(p.cost,3000);
 change({action:'sale',shopId:second,cashierId:'admin',items:[{id:p.id,quantity:4}],expectedTotal:20000,payment:'Espèces',received:20000});
 const cancel={action:'stockPurchaseCancel',id,originalRevision:2,reason:'Facture annulée'};
 snapshot=JSON.stringify(s);assert.throws(()=>change(cancel),/Stock insuffisant/);assert.equal(JSON.stringify(s),snapshot);
 assert.throws(()=>change({...edit,originalRevision:2,quantity:1}),/Stock insuffisant/);assert.equal(JSON.stringify(s),snapshot);
 change({action:'stockAdjustment',targetShopId:second,id:p.id,originalStock:4,direction:'in',quantity:2,reason:'Restock indépendant'});
 change(cancel);assert.equal(p.stock,0);assert.equal(p.cost,3000);assert.equal(p.price,5000);assert.equal(r.status,'cancelled');assert.equal(r.quantity,6);assert.equal(r.total,18000);assert.equal(r.history.length,3);
 snapshot=JSON.stringify(s);assert.throws(()=>change(cancel),/déjà annulé/);assert.equal(JSON.stringify(s),snapshot);
 assert.throws(()=>change({...edit,originalRevision:3}),/déjà annulé/);
 const v=businessView(s,owner,main);assert.equal(v.purchases[0].status,'cancelled');
 assert.deepEqual(v.stockJournal.filter(m=>m.reference===id).map(m=>m.quantity).sort((a,b)=>a-b),[-6,-2,3,5]);
 change({action:'cashier',name:'Caissier',email:'caissier@exemple.test',shopIds:[second]});const c=s.cashiers[0],user={id:c.id,email:c.email,isAdmin:false};
 for(const action of ['stockPurchaseEdit','stockPurchaseCancel'])assert.throws(()=>businessMutate(s,user,{...edit,action,shopId:second}),/administrateur/);
});

test('prix des modèles : diffusion explicite aux caisses de même référence et devise seulement',()=>{
 const owner={id:'owner',email:'owner@example.test',isAdmin:true},s=initial(owner.id),main=s.shops[0].id;
 const change=b=>businessMutate(s,owner,{shopId:main,...b});
 const second=change({action:'shop',name:'Kipushi',code:'KP'}).shopId;
 const third=change({action:'shop',name:'Malambwe',code:'ML'}).shopId;
 change({...product,sku:'REF-1'});change({...product,shopId:second,sku:'ref-1',cost:3000});change({...product,shopId:third,sku:'REF-1',currency:'USD',price:500});
 change({action:'productModel',name:'Écouteurs test',model:'Test',sku:'REF-1',category:'Accessoires',currency:'CDF',price:5000,cost:2000});
 const m=s.productModels[0],p=s.shops[0].products[0],q=s.shops[1].products[0],r=s.shops[2].products[0];
 change({action:'cashier',name:'Caissière',email:'vendeur@example.test',shopIds:[main,second]});const c=s.cashiers[0],user={id:c.id,email:c.email,isAdmin:false};
 change({action:'productModel',...m,price:6500,applyCatalog:true});
 assert.equal(p.price,6500);assert.equal(q.price,6500);assert.equal(r.price,500);assert.equal(q.cost,3000);assert.equal(p.stock,10);
 assert.equal(businessView(s,user,main).products[0].price,6500);assert.equal(businessView(s,user,second).products[0].price,6500);assert.equal(businessView(s,user,second).products[0].cost,null);
 assert.throws(()=>change({action:'productModel',...m,sku:'OTHER',price:9000,applyCatalog:true}),/Conservez la référence/);
});

test('caisse : synchro en arrière-plan non bloquante et contrôle prioritaire avant paiement',async()=>{
 const {runInNewContext}=await import('node:vm');
 const source=readFileSync(new URL('../docs/app.js',import.meta.url),'utf8');
 const part=source.slice(source.indexOf('let posSyncPending='),source.indexOf('// All refresh buttons'));
 const original={shopId:'shop',role:'cashier',currentCashier:{id:'cashier'},products:[{id:'p',active:true,track:true,stock:5,price:5000,currency:'CDF'}],categories:[],shopActive:true};
 const requests=[],notices=[],labels=[],updates=[];
 const ctx={state:original,page:'pos',busy:false,cart:{p:2},received:'10000',note:'',cashier:'cashier',freshStore:()=>new Promise(resolve=>requests.push(resolve)),
  $:s=>s==='#pos-sync-status'?{set textContent(x){labels.push(x)}}:null,time:()=> '12:00',toast:x=>notices.push(x),updateCart:()=>updates.push(1),refreshError:e=>e.message,console,Date};
 const run=code=>runInNewContext(code,ctx);
 run(part);
 const background=run('syncPOS()');
 assert.equal(ctx.busy,false);
 const priority=run('syncPOS({required:true})');assert.equal(ctx.busy,true);
 const newer={...original,products:[{...original.products[0],price:6500}]};
 requests[0]({ok:true,json:async()=>original});assert.equal((await background).ok,false);
 requests[1]({ok:true,json:async()=>newer});const result=await priority;
 assert.equal(result.changed,true);assert.equal(ctx.busy,false);assert.equal(ctx.state.products[0].price,6500);assert.equal(ctx.received,'');assert.equal(ctx.cart.p,2);assert.equal(updates.length,1);
 assert.match(notices[0],/prix ou le stock/);assert.match(labels.at(-1),/synchronisés/);
});


test('rôles délégués : authentification réelle, droits par boutique, prix, approbations et révocation',async()=>{
 const env={DB:d1(),ADMIN_EMAIL:'owner@example.test',ADMIN_ACCESS_KEY:'a'.repeat(48),ASSETS:{fetch:async()=>new Response('static')}};
 const call=async(path,body,cookie='')=>{
  const req=new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const r=await worker.fetch(req,env);return {status:r.status,data:await r.json(),cookie:r.headers.get('Set-Cookie')?.split(';')[0]};
 };
 const owner=(await call('/api/auth/login',{email:env.ADMIN_EMAIL,key:env.ADMIN_ACCESS_KEY})).cookie;
 const get=c=>call('/api/store',undefined,c);
 const send=(body,c=owner)=>call('/api/store',body,c);
 let r=await get(owner);const main=r.data.shopId;
 assert.equal(r.data.isOwner,true);
 r=await send({action:'shop',shopId:main,name:'Autre boutique privée',code:'OTHER'});
 const other=r.data.shopId;
 r=await send({...product,shopId:main});const a=r.data.products[0];
 r=await send({...product,shopId:other,name:'Produit privé',sku:'PRIVATE'});const b=r.data.products[0];
 const email='delegate@example.test',password='Delegated-password-2026';
 r=await send({action:'cashier',shopId:main,name:'Superviseur test',email,shopIds:[main],accountRole:'supervisor',permissions:['sales','voidApproval']});
 assert.equal(r.status,200);const id=r.data.team.find(c=>c.email===email).id;
 assert.equal((await call('/api/auth/seller-password',{sellerId:id,password},owner)).status,200);
 const login=await call('/api/auth/login',{email,key:password});assert.equal(login.status,200);let cookie=login.cookie;
 r=await get(cookie);assert.equal(r.data.role,'admin');assert.equal(r.data.isOwner,false);assert.deepEqual(r.data.shops.map(sh=>sh.id),[main]);assert.equal(r.data.team.length,0);assert.equal(r.data.products.length,0);assert(!JSON.stringify(r.data).includes('Produit privé'));
 assert.notEqual((await call('/api/store?shopId='+other,undefined,cookie)).status,200);
 assert.notEqual((await send({action:'cashier',shopId:main,name:'Escalade',shopIds:[main],accountRole:'manager'},cookie)).status,200);
 assert.notEqual((await call('/api/auth/seller-password',{sellerId:id,password:'new-password-test-123'},cookie)).status,200);
 assert.notEqual((await send({action:'productSalePrice',shopId:main,targetShopId:main,id:a.id,price:8000,currency:'CDF',originalPrice:a.price},cookie)).status,200);
 assert.notEqual((await send({action:'productSalePrice',shopId:main,targetShopId:other,id:b.id,price:8000,currency:'CDF',originalPrice:b.price},cookie)).status,200);
 r=await send({action:'cashier',id,shopId:main,name:'Gestion test',email,shopIds:[main],accountRole:'manager',permissions:['stock','prices','pos','sales']});
 assert.equal(r.status,200);assert.equal((await get(cookie)).status,401);
 // Existing auth behavior revokes the password when the account is changed.
 assert.equal((await call('/api/auth/seller-password',{sellerId:id,password},owner)).status,200);
 cookie=(await call('/api/auth/login',{email,key:password})).cookie;
 r=await get(cookie);assert.equal(r.data.products[0].cost,null);assert.equal(r.data.productRegister[0].cost,null);
 const priceEdit={action:'productSalePrice',shopId:main,targetShopId:main,id:a.id,price:8000,currency:'CDF',originalPrice:a.price};
 assert.notEqual((await send({...priceEdit,applyNetwork:true},cookie)).status,200);
 assert.equal((await send(priceEdit,cookie)).status,200);
 assert.notEqual((await send({...priceEdit,targetShopId:other,id:b.id},cookie)).status,200);
 assert.notEqual((await send({action:'stockTransfer',shopId:main,fromShopId:main,productId:a.id,operationId:'bad',allocations:[{shopId:other,quantity:1}]},cookie)).status,200);
 const sale={action:'sale',shopId:main,cashierId:id,items:[{id:a.id,quantity:1,expectedPrice:8000,currency:'CDF'}],expectedTotal:8000,payment:'Espèces',received:8000};
 assert.notEqual((await send({...sale,cashierId:'admin'},cookie)).status,200);
 r=await send(sale,cookie);assert.equal(r.status,200);assert.equal(r.data.sales[0].cashierId,id);assert.equal(r.data.sales[0].items[0].cost,null);
 r=await get(owner);assert(r.data.accessAudit.some(x=>x.userId===id&&x.action==='sale'));
 assert.equal((await send({action:'cashierStatus',shopId:main,id,active:false})).status,200);assert.equal((await get(cookie)).status,401);
});
