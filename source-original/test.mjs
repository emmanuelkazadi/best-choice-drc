import assert from 'node:assert/strict';
import {test} from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './dist/server/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_shop_state.sql','utf8'));
const env={ADMIN_EMAIL:"owner@example.test",DB:{prepare(sql){const stmt=db.prepare(sql);return {first:async()=>stmt.get()??null,bind(...args){return {run:async()=>({meta:{changes:stmt.run(...args).changes}})}}}}}};
async function call(action,user='owner',email='owner@example.test'){const req=new Request('https://shop.example.test/api/store',{method:action?'POST':'GET',headers:{'oai-authenticated-user-id':user,'oai-authenticated-user-email':email,'content-type':'application/json'},...(action?{body:JSON.stringify(action)}:{})});const res=await worker.fetch(req,env);return {status:res.status,data:await res.json()};}
test('Authentication and complete shop transaction',async()=>{
 let r=await worker.fetch(new Request('https://shop.example.test/api/store'),env);assert.equal(r.status,401);
 let a=await call();assert.equal(a.data.role,'admin');assert.equal(a.data.sales.length,0);
 assert.equal((await call(null,'unauthorized','random@example.test')).status,403);
 a=await call({action:'product',name:'Câble USB',category:'Accessoires',sku:'CB1',currency:'CDF',price:2500,cost:1000,stock:5,alert:2,track:true});assert.equal(a.status,200);
 const product=a.data.products[0]; assert.equal(product.stock,5);
 a=await call({action:'cashier',name:'Test Caissier',email:'cashier@example.test'});assert.equal(a.status,200);const c=a.data.cashiers[0];
 a=await call(null,'cashier','cashier@example.test');assert.equal(a.data.role,'cashier');assert.equal(a.data.products[0].cost,null);
 a=await call({action:'product',name:'Interdit'},'cashier','cashier@example.test');assert.equal(a.status,400);
 a=await call({action:'sale',items:[{id:product.id,quantity:6}],cashierId:'admin',expectedTotal:15000,received:15000,payment:'Espèces'},'cashier','cashier@example.test');assert.equal(a.status,400);
 a=await call({action:'sale',items:[{id:product.id,quantity:2}],cashierId:'admin',expectedTotal:5000,received:6000,payment:'Espèces'},'cashier','cashier@example.test');assert.equal(a.status,200);assert.equal(a.data.products[0].stock,3);assert.equal(a.data.sales[0].cashierId,c.id);assert.equal(a.data.sales[0].total,5000);assert.equal(a.data.sales[0].items[0].cost,null);
 const sale=a.data.sales[0];a=await call({action:'void',id:sale.id});assert.equal(a.status,200);assert.equal(a.data.products[0].stock,5);assert.equal(a.data.sales[0].status,'void');
 a=await call({action:'void',id:sale.id});assert.equal(a.status,400);
 a=await call({action:'cashierStatus',id:c.id,active:false});assert.equal(a.status,200);assert.equal((await call(null,'cashier','cashier@example.test')).status,403);
});
test('Assets are served',async()=>{for(const p of ['/','/app.css','/app.js','/favicon.svg']){const res=await worker.fetch(new Request('https://shop.example.test'+p),env);assert.equal(res.status,200);assert.ok((await res.text()).length>20);}});

async function scoped(action,shopId,user='owner',email='owner@example.test'){
 const req=new Request('https://shop.example.test/api/store'+(action?'':'?shopId='+encodeURIComponent(shopId)),{method:action?'POST':'GET',headers:{'oai-authenticated-user-id':user,'oai-authenticated-user-email':email,'content-type':'application/json'},...(action?{body:JSON.stringify({...action,shopId})}:{})});
 const res=await worker.fetch(req,env);return {status:res.status,data:await res.json()};
}
test('Separate stores, vendor assignments and server-side authorization',async()=>{
 const first=(await call()).data;
 assert.equal(first.companyName,'BEST CHOICE DRC');
 const main=first.shopId;
 const secondResult=await scoped({action:'shop',name:'Kipushi',code:'KIP',location:'Kipushi'},main);
 assert.equal(secondResult.status,200);const second=secondResult.data.shopId;assert.notEqual(main,second);assert.equal(secondResult.data.products.length,0);
 let a=await scoped({action:'product',name:'Chargeur',category:'Accessoires',sku:'CB1',currency:'CDF',price:3000,cost:1500,stock:4,alert:1,track:true},second);
 const newProduct=a.data.products[0];assert.equal(newProduct.stock,4);assert.equal((await scoped(null,main)).data.products[0].stock,5);
 assert.equal((await scoped({action:'shop',name:'Doublon',code:'KIP'},main)).status,400);
 a=await scoped({action:'cashier',name:'Vendeur Kipushi',email:'kip@example.test',shopIds:[second]},main);
 assert.equal(a.status,200);const seller=a.data.team.find(x=>x.email==='kip@example.test');assert.deepEqual(seller.shopIds,[second]);assert.equal(a.data.cashiers.some(x=>x.id===seller.id),false);
 const unauthorized=await scoped(null,main,'kip-user','kip@example.test');assert.equal(unauthorized.status,403);
 const restricted=await scoped(null,second,'kip-user','kip@example.test');assert.equal(restricted.status,200);assert.equal(restricted.data.shops.length,1);assert.equal(restricted.data.products[0].cost,null);assert.equal(restricted.data.team.length,1);assert.equal(restricted.data.shops[0].salesCount,undefined);
 assert.equal((await scoped({action:'sale',cashierId:seller.id,items:[{id:newProduct.id,quantity:1}],expectedTotal:3000,payment:'Espèces',received:3000},main,'kip-user','kip@example.test')).status,400);
 const oldProduct=first.products[0];assert.equal((await scoped({action:'sale',cashierId:seller.id,items:[{id:oldProduct.id,quantity:1}],expectedTotal:2500,payment:'Espèces',received:2500},second,'kip-user','kip@example.test')).status,400);
 assert.equal((await scoped({action:'cashier',name:'Intrus',email:'hacker@example.test',shopIds:[main]},second,'kip-user','kip@example.test')).status,400);
 a=await scoped({action:'sale',cashierId:'admin',items:[{id:newProduct.id,quantity:2}],expectedTotal:6000,payment:'Espèces',received:6000},second,'kip-user','kip@example.test');
 assert.equal(a.status,200);assert.equal(a.data.sales[0].cashierId,seller.id);assert.equal(a.data.sales[0].number,'KIP-V-00001');assert.equal(a.data.products[0].stock,2);
 assert.equal((await scoped(null,main)).data.products[0].stock,5);
 const summary=(await call()).data.shops.find(sh=>sh.id===second);assert.equal(summary.cdf,6000);assert.equal(summary.sellerCount,1);
 assert.equal((await scoped(null,main,'kip-user','kip@example.test')).status,403);
 assert.equal((await scoped({action:'cashier',id:seller.id,name:seller.name,email:seller.email,shopIds:[main,second]},main)).status,200);
 assert.equal((await scoped(null,main,'kip-user','kip@example.test')).status,200);
 assert.equal((await scoped({action:'shopStatus',id:second,active:false},main)).status,200);
 assert.equal((await scoped(null,second,'kip-user','kip@example.test')).status,403);
 assert.equal((await scoped(null,second)).data.sales.length,1);
 assert.equal((await scoped({action:'shopStatus',id:main,active:false},main)).status,400);
 assert.equal((await scoped({action:'cashierStatus',id:seller.id,active:false},main)).status,200);
 assert.equal((await scoped(null,main,'kip-user','kip@example.test')).status,403);
});
test('Legacy records remain intact on upgrade',async()=>{
 const legacy={ownerId:'owner',name:'Shop Petit Jardin',products:[{id:'legacy-product',name:'Verre',category:'Accessoires',sku:'LEGACY',currency:'CDF',price:1000,cost:500,stock:7,alert:1,active:true,track:true}],cashiers:[{id:'legacy-seller',name:'Ancien vendeur',email:'legacy@example.test',active:true}],sales:[{id:'old-sale',number:'V-00042',date:new Date().toISOString(),cashierId:'legacy-seller',cashierName:'Ancien vendeur',items:[],currency:'CDF',total:1000,payment:'Espèces',received:1000,note:'',status:'paid'}],nextSale:43};
 db.prepare('UPDATE shop_state SET data=?, revision=revision+1 WHERE id=1').run(JSON.stringify(legacy));
 let a=await call();assert.equal(a.data.companyName,'BEST CHOICE DRC');assert.equal(a.data.shopName,'Shop Petit Jardin');assert.equal(a.data.products[0].stock,7);assert.equal(a.data.sales[0].number,'V-00042');
 assert.equal((await scoped(null,'shop-main','legacy-user','legacy@example.test')).data.sales[0].id,'old-sale');
 a=await scoped({action:'sale',cashierId:'admin',items:[{id:'legacy-product',quantity:1}],expectedTotal:1000,payment:'Espèces',received:1000},'shop-main');assert.equal(a.status,200);
 assert.equal(a.data.sales[0].number,'BC01-V-00043');assert.equal(a.data.sales[1].number,'V-00042');assert.equal(a.data.products[0].stock,6);
});
test('Multi-boutique client renders administrator and restricted seller views',async()=>{
 const {createContext,runInContext}=await import('node:vm');
 const src=readFileSync('src/app.js','utf8').replace(/\nload\(\);\s*$/,'');
 const nodes={};
 const context=createContext({Intl,Date,Map,Set,Number,Math,String,Object,Array,JSON,console,setTimeout:()=>0,clearTimeout:()=>{},document:{querySelector:sel=>nodes[sel]||(nodes[sel]={innerHTML:'',textContent:'',className:''}),addEventListener:()=>{}},window:{scrollTo:()=>{}},confirm:()=>true});
 runInContext(src,context);
 const data=(await call()).data;context.testState=data;
 runInContext('state=testState; page="shops"; render();',context);
 assert.match(nodes['#app'].innerHTML,/BEST CHOICE DRC/);assert.match(nodes['#app'].innerHTML,/Créer une boutique/);
 assert.match(nodes['#app'].innerHTML,/Shop Petit Jardin/);
 runInContext('page="cashiers"; render(); cashierForm(state.team[0]);',context);
 assert.match(nodes['#app'].innerHTML,/Vendeurs & accès/);assert.match(nodes['#modal-root'].innerHTML,/Boutiques autorisées/);
 runInContext('page="pos"; render();',context);assert.match(nodes['#app'].innerHTML,/Point de vente/);
 const seller=(await scoped(null,'shop-main','legacy-user','legacy@example.test')).data;context.testState=seller;
 runInContext('state=testState; page="cashiers"; render();',context);
 assert.match(nodes['#app'].innerHTML,/Accès vendeur/);
 assert.doesNotMatch(nodes['#app'].innerHTML,/data-page="shops"/);
 assert.doesNotMatch(nodes['#app'].innerHTML,/data-page="cashiers"/);
});

test('Only the verified configured owner can access admin, including existing misbound data',async()=>{
 const saved=db.prepare('SELECT revision,data FROM shop_state WHERE id=1').get();
 try{
   db.prepare('DELETE FROM shop_state WHERE id=1').run();
   const attacker=await call(null,'untrusted-first-visitor','random@example.test');
   assert.equal(attacker.status,403);
   assert.equal(db.prepare('SELECT count(*) AS n FROM shop_state').get().n,0);
   const owner=await call(null,'verified-owner-site-id','OWNER@EXAMPLE.TEST');
   assert.equal(owner.status,200);assert.equal(owner.data.role,'admin');
   const current=db.prepare('SELECT data FROM shop_state WHERE id=1').get();
   const misbound=JSON.parse(current.data);misbound.ownerId='untrusted-first-visitor';
   db.prepare('UPDATE shop_state SET data=? WHERE id=1').run(JSON.stringify(misbound));
   assert.equal((await call(null,'untrusted-first-visitor','random@example.test')).status,403);
   assert.equal((await call({action:'shop',name:'Inconnue',code:'BAD'},'untrusted-first-visitor','random@example.test')).status,400);
   assert.equal((await call(null,'verified-owner-site-id','owner@example.test')).data.role,'admin');
   const update=await call({action:'shop',name:'Boutique test',code:'TEST'},'verified-owner-site-id','owner@example.test');
   assert.equal(update.status,200);
   assert.equal(JSON.parse(db.prepare('SELECT data FROM shop_state WHERE id=1').get().data).ownerId,'verified-owner-site-id');
   const req=new Request('https://shop.example.test/api/store',{headers:{'oai-authenticated-user-id':'verified-owner-site-id','oai-authenticated-user-email':'owner@example.test'}});
   assert.equal((await worker.fetch(req,{DB:env.DB})).status,403);
 }finally{db.prepare('INSERT OR REPLACE INTO shop_state(id,revision,data) VALUES(1,?,?)').run(saved.revision,saved.data);}
});
test('Sign-in screen links to the platform authentication, not a local password',async()=>{
 const {createContext,runInContext}=await import('node:vm');
 const src=readFileSync('src/app.js','utf8').replace(/\nload\(\);\s*$/,'');
 const nodes={};
 const ctx=createContext({Intl,Date,Map,Set,Number,Math,String,Object,Array,JSON,console,setTimeout:()=>0,clearTimeout:()=>{},document:{querySelector:sel=>nodes[sel]||(nodes[sel]={innerHTML:'',textContent:'',className:''}),addEventListener:()=>{}},window:{scrollTo:()=>{}},confirm:()=>true});
 runInContext(src,ctx);
 runInContext('showLogin("Connexion requise.",401)',ctx);
 assert.match(nodes['#app'].innerHTML,/signin-with-chatgpt\?return_to=%2F/);
 assert.match(nodes['#app'].innerHTML,/target="_top"/);
 assert.match(nodes['#app'].innerHTML,/Se connecter avec ChatGPT/);
 assert.doesNotMatch(nodes['#app'].innerHTML,/type="password"/);
 runInContext('showLogin("Accès refusé",403)',ctx);
 assert.match(nodes['#app'].innerHTML,/Changer de compte/);
});
