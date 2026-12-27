                                                                                                                                                                            
                                                                                    
                                                                                                                    
                                                                                                                                                                                                                                                            
                                                                                                                               
                                                                          
                                                     
const json=(data        ,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const firstShopId="shop-main";
function fail(message       )       {throw new Error(message)}
function str(v        ,max=100){return typeof v==="string"?v.trim().slice(0,max):""}
// Categories belong to the company and remain available even without products.
const defaultCategories=["Accessoires","Divers","Téléphones","Services"];
const categoryKey=(name)=>String(name).normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("fr");
function categories(s){
  const all=[...defaultCategories,...(Array.isArray(s.categories)?s.categories:[]),...s.shops.flatMap(sh=>sh.products.map(p=>p.category))];
  const unique=new Map();
  for(const name of all){if(typeof name==="string"&&name.trim()&&!unique.has(categoryKey(name)))unique.set(categoryKey(name),name);}
  return [...unique.values()].sort((a,b)=>a.localeCompare(b,"fr"));
}
function categoryName(value){
  if(typeof value!=="string")fail("Nom de catégorie obligatoire.");
  const name=value.normalize("NFKC").trim().replace(/\s+/g," ");
  if(!name||name.length>50)fail("Le nom de catégorie doit contenir entre 1 et 50 caractères.");
  return name;
}
function registerCategory(s,name,{strict=false}={}){
  const existing=categories(s).find(c=>categoryKey(c)===categoryKey(name));
  if(existing){if(strict)fail("Cette catégorie existe déjà.");return existing;}
  if(!Array.isArray(s.categories))s.categories=[];
  s.categories.push(name);return name;
}
function integer(v        ,min=0,max=1000000000){const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)fail("Valeur numérique invalide.");return n}

function initial(ownerId       )      {return {ownerId,name:"BEST CHOICE DRC",categories:[],shops:[{id:firstShopId,name:"Boutique principale",code:"BC01",location:"",active:true,products:[],sales:[],nextSale:1}],cashiers:[]}}
function unpack(raw    )       {
  if(Array.isArray(raw.shops))return raw;
  // Preserve all records from the original one-boutique application.
  const state=initial(raw.ownerId);
  const sh=state.shops[0];
  if(raw.name&&!/^best choice(?: drc)?$/i.test(raw.name.trim()))sh.name=raw.name;
  sh.products=raw.products||[];sh.sales=raw.sales||[];sh.nextSale=raw.nextSale||1;
  state.cashiers=(raw.cashiers||[]).map(c=>({...c,shopIds:[firstShopId]}));
  return state;
}

// Only the configured primary administrator may assign roles or manage credentials.
const permissions={
  sales:"Consulter les ventes",pos:"Encaisser",stock:"Gérer le stock et archiver les articles",
  prices:"Modifier les prix de vente",cost:"Voir les coûts et bénéfices",
  purchases:"Enregistrer et corriger les achats",transfer:"Transférer le stock",
  reports:"Consulter les rapports",expenseApproval:"Approuver les dépenses",
  voidApproval:"Approuver les annulations"
};
const roles={
  cashier:{label:"Caissier(ère)",permissions:[]},
  manager:{label:"Administrateur de boutique",permissions:Object.keys(permissions)},
  inventory:{label:"Gestionnaire de stock",permissions:["stock","cost","purchases","transfer"]},
  finance:{label:"Responsable financier",permissions:["sales","cost","reports","expenseApproval"]},
  supervisor:{label:"Superviseur",permissions:["sales","reports","expenseApproval","voidApproval"]}
};
const accountRole=c=>Object.hasOwn(roles,c?.accountRole)?c.accountRole:"cashier";
const accountPermissions=c=>{
  if(accountRole(c)==="cashier")return [];
  return Array.isArray(c.permissions)?c.permissions.filter(p=>Object.hasOwn(permissions,p)):[];
};
const can=(a,p)=>a.owner===true||a.permissions.includes(p);
function access(s,u){
  if(u.isAdmin)return {role:"admin",owner:true,cashier:null,actor:null,shops:s.shops,permissions:Object.keys(permissions)};
  const c=s.cashiers.find(x=>x.id===u.id&&x.active&&x.email&&x.email.toLowerCase()===u.email);
  if(!c)fail("Votre accès n’est pas configuré. Contactez le super administrateur.");
  const shops=s.shops.filter(x=>x.active&&c.shopIds.includes(x.id));
  if(!shops.length)fail("Aucune boutique active ne vous est attribuée. Contactez le super administrateur.");
  const role=accountRole(c),delegated=role!=="cashier";
  return {role:delegated?"admin":"cashier",owner:false,actor:c,cashier:delegated?null:c,shops,permissions:accountPermissions(c)};
}
function guardDelegated(s,a,b){
  if(a.owner||a.role==="cashier")return;
  const inside=id=>a.shops.some(sh=>sh.id===id);
  const need=(...rights)=>{if(!rights.every(p=>can(a,p)))fail("Permission insuffisante pour cette action.");};
  const requireShop=id=>{if(!inside(id))fail("Votre accès à cette boutique n’est pas autorisé.");};
  switch(b.action){
    case "sale":need("pos");if(b.cashierId!==a.actor.id)fail("Utilisez votre propre compte pour encaisser.");break;
    case "product":need("stock","prices","cost");if(!categories(s).some(c=>categoryKey(c)===categoryKey(b.category)))fail("La création de catégories est réservée au super administrateur.");if(typeof b.modelChoice==="string"&&b.modelChoice.startsWith("article:")&&!a.shops.some(sh=>sh.products.some(p=>p.id===b.modelChoice.slice(8))))fail("Référence hors de vos boutiques.");break;
    case "productStatus":need("stock");break;
    case "productReference":case "stockAdjustment":need("stock");requireShop(b.targetShopId);break;
    case "productSalePrice":need("prices");requireShop(b.targetShopId);if(b.applyNetwork===true)fail("La diffusion générale est réservée au super administrateur.");break;
    case "productPrices":need("prices","cost");if(b.applyNetwork===true)fail("La diffusion générale est réservée au super administrateur.");break;
    case "stockPurchase":need("purchases","cost");requireShop(b.targetShopId);if(b.modelId)need("stock");break;
    case "stockPurchaseEdit":case "stockPurchaseCancel":need("purchases","cost");requireShop(purchaseRows(s).find(p=>p.id===b.id)?.shopId);break;
    case "stockTransfer":need("transfer");requireShop(b.fromShopId);if(!Array.isArray(b.allocations))fail("Destinations invalides.");for(const x of b.allocations)requireShop(x?.shopId);break;
    case "requestReview":{
      requireShop(b.requestShopId);
      const r=requestRows(s.shops.find(sh=>sh.id===b.requestShopId)).find(x=>x.id===b.id);
      if(!r||!["void","expense"].includes(r.kind))fail("Demande introuvable.");
      need(r.kind==="void"?"voidApproval":"expenseApproval");break;
    }
    case "void":need("voidApproval");break;
    default:fail("Action réservée au super administrateur.");
  }
}
function chooseShop(s      ,u     ,shopId        ){
  const a=access(s,u);
  const sh=shopId?a.shops.find(x=>x.id===shopId):a.shops.find(x=>x.active)||a.shops[0];
  if(!sh)fail("Votre accès à cette boutique n’est pas autorisé.");
  return sh;
}
function localDay(date            ){return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lubumbashi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(date))}
function summary(s      ,sh     ){
  const sales=sh.sales.filter(v=>v.status==="paid"&&localDay(v.date)===localDay(new Date()));
  return {salesCount:sales.length,cdf:sales.filter(x=>x.currency==="CDF").reduce((n,v)=>n+v.total,0),usd:sales.filter(x=>x.currency==="USD").reduce((n,v)=>n+v.total,0),productCount:sh.products.filter(x=>x.active).length,lowStock:sh.products.filter(x=>x.active&&x.track&&x.stock<=x.alert).length,sellerCount:s.cashiers.filter(c=>c.active&&c.shopIds.includes(sh.id)).length};
}
// Requests are stored with the shop and the authenticated requester.
const requestRows=sh=>Array.isArray(sh.requests)?sh.requests:[];
function requestView(s,a,sh){
 const shops=a.role==="admin"?s.shops:[sh];
 return shops.flatMap(shop=>requestRows(shop).filter(r=>a.role==="admin"||r.cashierId===a.cashier.id).map(r=>({...r,shopId:shop.id,shopName:shop.name}))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
}
function review(r,status,user,note=""){
 r.status=status;r.reviewedAt=new Date().toISOString();r.reviewedBy=user.id;r.reviewNote=note;
}
function cancelSale(sh,v){
 if(!v||v.status!=="paid")fail("Vente non disponible dans cette boutique.");
 const returns=[];for(const i of v.items){const p=sh.products.find(x=>x.id===i.id);if(i.track&&p?.track){p.stock+=i.quantity;returns.push({id:p.id,name:p.name,quantity:i.quantity});}}
 v.stockReturns=returns;
 v.status="void";v.voidDate=new Date().toISOString();
}
// Transfer plans are validated in full before changing either inventory.
const transferRows=s=>Array.isArray(s.transfers)?s.transfers:[];
const stockNetwork=s=>s.shops.map(sh=>({id:sh.id,name:sh.name,code:sh.code,active:sh.active,products:sh.products.filter(p=>p.track).map(p=>({id:p.id,name:p.name,brand:p.brand||"",model:p.model||"",category:p.category,sku:p.sku||"",stock:p.stock,alert:p.alert??0,active:p.active}))}));
function transferStock(s,u,b){
  const from=s.shops.find(x=>x.id===b.fromShopId&&x.active);
  if(!from)fail("Sélectionnez une boutique de départ active.");
  const p=from.products.find(x=>x.id===b.productId&&x.active&&x.track);
  if(!p)fail("Article actif avec suivi de stock requis.");
  if(!Array.isArray(b.allocations)||!b.allocations.length||b.allocations.length>s.shops.length-1)fail("Sélectionnez au moins une destination.");
  const operationId=str(b.operationId,100);
  if(!operationId)fail("Identifiant de transfert manquant.");
  if(transferRows(s).some(r=>r.operationId===operationId)||historyArchives(s).some(a=>a.transfers.some(r=>r.operationId===operationId)))fail("Ce transfert a déjà été enregistré. Actualisez l’historique.");
  const group=p.stockGroupId||p.id,seen=new Set(),plan=[];
  let total=0;
  for(const a of b.allocations){
    if(!a||typeof a!=="object")fail("Destination invalide.");
    const to=s.shops.find(x=>x.id===a.shopId&&x.active&&x.id!==from.id);
    if(!to||seen.has(to.id))fail("Destination invalide ou en double.");
    seen.add(to.id);
    const quantity=integer(a.quantity,1,1000000);
    total+=quantity;
    const linked=to.products.filter(x=>(x.stockGroupId||x.id)===group);
    if(linked.length>1)fail("Plusieurs fiches liées dans "+to.name+".");
    const sameSku=p.sku?to.products.find(x=>x.sku&&categoryKey(x.sku)===categoryKey(p.sku)):null;
    if(linked[0]&&sameSku&&sameSku.id!==linked[0].id)fail("Référence en conflit dans "+to.name+".");
    let dest=linked[0]||sameSku;
    if(dest&&!linked.length){
      const sameIdentity=categoryKey(dest.name)===categoryKey(p.name)&&categoryKey(dest.brand||"")===categoryKey(p.brand||"")&&categoryKey(dest.category)===categoryKey(p.category)&&(!dest.model||!p.model||categoryKey(dest.model)===categoryKey(p.model));
      if(dest.stockGroupId||!sameIdentity)fail("La référence "+p.sku+" correspond à une autre fiche dans "+to.name+". Vérifiez le catalogue.");
    }
    if(dest&&(!dest.active||!dest.track))fail("L’article de destination est archivé ou sans suivi dans "+to.name+".");
    if(dest&&dest.stock+quantity>1000000)fail("Stock maximal dépassé dans "+to.name+".");
    plan.push({to,dest,quantity});
  }
  if(total>p.stock)fail("Stock insuffisant : "+p.stock+" unité(s) disponible(s).");
  p.stockGroupId=group;p.stock-=total;
  const createdAt=new Date().toISOString(),note=str(b.note,300);
  if(!Array.isArray(s.transfers))s.transfers=[];
  for(const {to,dest,quantity} of plan){
    const target=dest||{...p,id:crypto.randomUUID(),stock:0,stockGroupId:group,createdAt};
    if(!dest)to.products.push(target);
    target.stockGroupId=group;target.stock+=quantity;
    s.transfers.unshift({id:crypto.randomUUID(),operationId,createdAt,fromShopId:from.id,fromName:from.name,toShopId:to.id,toName:to.name,productId:p.id,destinationProductId:target.id,productName:p.name,brand:p.brand||"",sku:p.sku||"",quantity,note,by:u.id});
  }
}
const manualStockRows=s=>Array.isArray(s.stockMovements)?s.stockMovements:[];
function logStock(s,u,sh,p,delta,kind,reason,reference="",before=null){
 if(!delta)return;
 if(!Array.isArray(s.stockMovements))s.stockMovements=[];
 s.stockMovements.unshift({id:crypto.randomUUID(),date:new Date().toISOString(),shopId:sh.id,shopName:sh.name,productId:p.id,productName:p.name,sku:p.sku||"",kind,quantity:delta,reason,reference,before,after:p.stock,by:u.id});
}
function productRegister(s){
 return s.shops.flatMap(sh=>sh.products.map(p=>({...p,shopId:sh.id,shopName:sh.name,shopCode:sh.code,shopActive:sh.active})));
}
function stockJournal(s){
 const rows=[...manualStockRows(s)];
 for(const sh of s.shops)for(const v of sh.sales){
   for(const [i,l] of v.items.entries())if(l.track===true)rows.push({id:v.id+":sale:"+i,date:v.date,shopId:sh.id,shopName:v.shopName||sh.name,productId:l.id,productName:l.name,kind:"sale",quantity:-l.quantity,reason:"Vente enregistrée",reference:v.number,by:v.cashierName});
   if(v.status==="void"&&v.voidDate){
     if(Array.isArray(v.stockReturns)){
       for(const [i,l] of v.stockReturns.entries())rows.push({id:v.id+":return:"+i,date:v.voidDate,shopId:sh.id,shopName:v.shopName||sh.name,productId:l.id,productName:l.name,kind:"return",quantity:l.quantity,reason:"Annulation de vente",reference:v.number});
     }else{
       for(const [i,l] of v.items.entries())if(l.track===true)rows.push({id:v.id+":legacy-return:"+i,date:v.voidDate,shopId:sh.id,shopName:v.shopName||sh.name,productId:l.id,productName:l.name,kind:"legacyReturn",quantity:null,reason:"Annulation ancienne — remise en stock non documentée",reference:v.number});
     }
   }
 }
 for(const t of transferRows(s)){
   rows.push({id:t.id+":out",date:t.createdAt,shopId:t.fromShopId,shopName:t.fromName,productId:t.productId,productName:t.productName,sku:t.sku,kind:"transferOut",quantity:-t.quantity,reason:"Vers "+t.toName+(t.note?" · "+t.note:""),reference:t.operationId});
   rows.push({id:t.id+":in",date:t.createdAt,shopId:t.toShopId,shopName:t.toName,productId:t.destinationProductId,productName:t.productName,sku:t.sku,kind:"transferIn",quantity:t.quantity,reason:"De "+t.fromName+(t.note?" · "+t.note:""),reference:t.operationId});
 }
 return rows.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
const purchaseRows=s=>Array.isArray(s.purchases)?s.purchases:[];
function receivePurchase(s,u,b,sh){
 const target=s.shops.find(x=>x.id===b.targetShopId&&x.active);
 if(!target)fail("Sélectionnez une boutique active pour la réception.");
 const operationId=str(b.operationId,100);
 if(!operationId)fail("Identifiant d’achat manquant.");
 const previous=purchaseRows(s).find(x=>x.operationId===operationId)||historyArchives(s).flatMap(a=>a.purchases).find(x=>x.operationId===operationId);
 if(previous)fail("Cet achat est déjà enregistré. Actualisez l’historique.");
 const quantity=integer(b.quantity,1,1000000),unitCost=integer(b.unitCost,1),total=quantity*unitCost;
 if(!Number.isSafeInteger(total))fail("Montant total invalide.");
 const currency=b.currency;
 if(!["CDF","USD"].includes(currency))fail("Devise invalide.");
 let product=target.products.find(p=>p.id===b.productId),newProduct=false;
 if(b.modelId){
   const model=(s.productModels||[]).find(m=>m.id===b.modelId);
   if(!model||model.active===false||b.productId)fail("Sélectionnez un modèle actif. Ce modèle est peut-être annulé.");
   if(target.products.some(p=>p.sku&&categoryKey(p.sku)===categoryKey(model.sku)))fail("Cette référence existe déjà dans la boutique. Sélectionnez son article.");
   product={id:crypto.randomUUID(),name:model.name,model:model.model,brand:model.brand||"",category:model.category,sku:model.sku,currency:model.currency,price:model.price,cost:unitCost,stock:0,alert:1,active:true,track:true,createdAt:new Date().toISOString()};
   newProduct=true;
 }
 if(!product||!product.active||!product.track)fail("Sélectionnez un article actif avec suivi de stock.");
 if(product.currency!==currency)fail("La devise de l’achat doit correspondre à celle de l’article.");
 const before=product.stock;
 if(before+quantity>1000000)fail("Stock maximal dépassé.");
 const record={id:crypto.randomUUID(),operationId,date:new Date().toISOString(),shopId:target.id,shopName:target.name,productId:product.id,productName:product.name,sku:product.sku||"",model:product.model||"",quantity,currency,unitCost,total,supplier:str(b.supplier,120),invoice:str(b.invoice,100),note:str(b.note,300),by:u.id};
 if(newProduct)target.products.push(product);
 product.stock=before+quantity;
 if(b.updateCost===true||newProduct)product.cost=unitCost;
 if(!Array.isArray(s.purchases))s.purchases=[];
 s.purchases.unshift(record);
 logStock(s,u,target,product,quantity,"purchase","Achat de stock",record.id,before);
 return {shopId:sh.id};
}
// Keep the original receipt and all subsequent corrections for audit.
function revisePurchase(s,u,b,sh,cancel=false){
 const record=purchaseRows(s).find(p=>p.id===b.id);
 if(!record)fail("Achat introuvable.");
 if(record.status==="cancelled")fail("Cet achat est déjà annulé.");
 const revision=record.revision||0;
 if(b.originalRevision!==revision)fail("Cet achat a été modifié. Actualisez l’historique.");
 const reason=str(b.reason,300);
 if(!reason)fail("Indiquez le motif de la correction.");
 const target=s.shops.find(x=>x.id===record.shopId&&x.active);
 const product=target?.products.find(p=>p.id===record.productId&&p.track);
 if(!product)fail("La boutique doit être active et l’article doit conserver son suivi de stock.");
 const quantity=cancel?0:integer(b.quantity,1,1000000);
 const unitCost=cancel?record.unitCost:integer(b.unitCost,1);
 const total=quantity*unitCost;
 if(!Number.isSafeInteger(total))fail("Montant total invalide.");
 const delta=quantity-record.quantity,before=product.stock,next=before+delta;
 if(next<0)fail("Stock insuffisant pour cette correction : "+before+" unité(s) disponible(s), "+(-delta)+" à retirer.");
 if(next>1000000)fail("Stock maximal dépassé.");
 if(!cancel&&b.updateCost===true&&product.currency!==record.currency)fail("La devise de la fiche article a changé. Corrigez l’achat sans modifier le prix de la fiche.");
 const at=new Date().toISOString();
 const history={date:at,by:u.id,reason,action:cancel?"cancel":"edit",previous:{quantity:record.quantity,unitCost:record.unitCost,total:record.total,supplier:record.supplier||"",invoice:record.invoice||"",note:record.note||""},stockBefore:before,stockAfter:next};
 if(!Array.isArray(record.history))record.history=[];
 record.history.push(history);
 record.revision=revision+1;
 if(cancel){
   record.status="cancelled";record.cancelledAt=at;record.cancelReason=reason;record.cancelledBy=u.id;
 }else{
   Object.assign(record,{quantity,unitCost,total,supplier:str(b.supplier,120),invoice:str(b.invoice,100),note:str(b.note,300),status:"active",updatedAt:at,updatedBy:u.id});
   if(b.updateCost===true)product.cost=unitCost;
 }
 product.stock=next;
 logStock(s,u,target,product,delta,cancel?"purchaseCancel":"purchaseEdit",reason,record.id,before);
 return {shopId:sh.id};
}
// Archive closed periods without changing inventory, accounts or receipt numbering.
const historyArchives=s=>Array.isArray(s.historyArchives)?s.historyArchives:[];
function historyCounts(s){
 return {sales:s.shops.reduce((n,sh)=>n+sh.sales.length,0),requests:s.shops.reduce((n,sh)=>n+requestRows(sh).length,0),purchases:purchaseRows(s).length,transfers:transferRows(s).length,movements:manualStockRows(s).length};
}
function archiveHistory(s,u,b){
 const counts=historyCounts(s),archives=historyArchives(s);
 if(b.confirmation!=="ARCHIVER"||b.originalArchiveCount!==archives.length||!b.expectedCounts||Object.keys(counts).some(k=>b.expectedCounts[k]!==counts[k]))fail("Les historiques ont changé. Actualisez et confirmez de nouveau.");
 if(s.shops.some(sh=>sh.products.some(p=>p.track&&p.stock!==0)))fail("Le stock doit être nul dans toutes les boutiques avant de clôturer les historiques.");
 if(!Object.values(counts).some(Boolean))fail("Aucune opération à archiver.");
 const at=new Date().toISOString();
 const archive={id:crypto.randomUUID(),archivedAt:at,archivedBy:u.id,companyName:s.name,counts,shops:s.shops.map(sh=>({id:sh.id,name:sh.name,code:sh.code,location:sh.location,active:sh.active,nextSale:sh.nextSale,sales:sh.sales,requests:requestRows(sh)})),purchases:purchaseRows(s),transfers:transferRows(s),stockMovements:manualStockRows(s),productRegister:productRegister(s)};
 s.historyArchives=[archive,...archives];
 for(const sh of s.shops){sh.sales=[];sh.requests=[];}
 s.purchases=[];s.transfers=[];s.stockMovements=[];s.historyStartedAt=at;
}
function delegatedView(s,a,sh){
  const ids=new Set(a.shops.map(x=>x.id));
  const has=p=>can(a,p),financial=has("cost");
  const salesAllowed=has("sales")||has("reports")||has("voidApproval");
  const stockAllowed=has("stock")||has("prices")||has("purchases")||has("transfer")||has("pos");
  const purchasesAllowed=has("purchases")&&financial;
  const cleanProduct=p=>({...p,cost:financial?p.cost:null});
  const cleanSale=v=>({...v,items:v.items.map(i=>({...i,cost:financial?i.cost:null}))});
  const scope={...s,shops:a.shops,transfers:transferRows(s).filter(t=>ids.has(t.fromShopId)&&ids.has(t.toShopId)),stockMovements:manualStockRows(s).filter(m=>ids.has(m.shopId))};
  const staff=s.cashiers.filter(c=>(c.shopIds||[]).some(id=>ids.has(id))).map(c=>({id:c.id,name:c.name,active:c.active,shopIds:c.shopIds.filter(id=>ids.has(id))}));
  const allSales=a.shops.flatMap(shop=>shop.sales.map(v=>cleanSale({...v,shopId:shop.id,shopName:v.shopName||shop.name,shopCode:v.shopCode||shop.code})));
  const ownSales=sh.sales.filter(v=>v.cashierId===a.actor.id).map(cleanSale);
  const requests=a.shops.flatMap(shop=>requestRows(shop).filter(r=>(r.kind==="void"&&has("voidApproval"))||(r.kind==="expense"&&has("expenseApproval"))).map(r=>({...r,shopId:shop.id,shopName:shop.name}))).sort((x,y)=>y.createdAt.localeCompare(x.createdAt));
  return {role:"admin",accountRole:accountRole(a.actor),isOwner:false,permissions:a.permissions,currentCashier:null,
    currentAccount:{id:a.actor.id,name:a.actor.name},companyName:s.name,shopId:sh.id,shopName:sh.name,shopCode:sh.code,shopLocation:sh.location,shopActive:sh.active,
    shops:a.shops.map(x=>({id:x.id,name:x.name,code:x.code,location:x.location,active:x.active,...(salesAllowed?summary(s,x):{})})),
    team:[],cashiers:staff.filter(c=>c.shopIds.includes(sh.id)),categories:categories(scope),products:stockAllowed?sh.products.map(cleanProduct):[],
    sales:salesAllowed?sh.sales.map(cleanSale):has("pos")?ownSales:[],reportSales:salesAllowed?allSales:[],
    requests,historyArchives:[],historyStartedAt:s.historyStartedAt||null,
    stockNetwork:stockAllowed?stockNetwork(scope):[],productRegister:stockAllowed?productRegister(scope).map(cleanProduct):[],
    productModels:stockAllowed?(s.productModels||[]).map(cleanProduct):[],purchases:purchasesAllowed?purchaseRows(s).filter(p=>ids.has(p.shopId)):[],
    transfers:has("transfer")?transferRows(scope):[],stockJournal:has("stock")?stockJournal(scope):[]};
}
function view(s      ,u     ,shopId         ){
  const a=access(s,u),sh=chooseShop(s,u,shopId),isAdmin=a.role==="admin";
  if(isAdmin&&!a.owner)return delegatedView(s,a,sh);
  const shops=a.shops.map(x=>({id:x.id,name:x.name,code:x.code,location:x.location,active:x.active,...(isAdmin?summary(s,x):{})}));
  const team=isAdmin?s.cashiers:a.cashier?[a.cashier]:[];
  return {role:a.role,accountRole:a.owner?"owner":"cashier",isOwner:a.owner,...(a.owner?{roleCatalog:roles,permissionCatalog:permissions,accessAudit:s.accessAudit||[]}:{}),currentCashier:a.cashier,companyName:s.name,shopId:sh.id,shopName:sh.name,shopCode:sh.code,shopLocation:sh.location,shopActive:sh.active,shops,team,...(isAdmin?{historyArchives:historyArchives(s),historyCounts:historyCounts(s),historyStartedAt:s.historyStartedAt||null,stockNetwork:stockNetwork(s),transfers:transferRows(s),purchases:purchaseRows(s),productRegister:productRegister(s),productModels:Array.isArray(s.productModels)?s.productModels:[],stockJournal:stockJournal(s),reportSales:s.shops.flatMap(shop=>shop.sales.map(v=>({...v,shopId:shop.id,shopName:v.shopName||shop.name,shopCode:v.shopCode||shop.code})))}:{}),requests:requestView(s,a,sh),categories:categories(s),products:isAdmin?sh.products:sh.products.filter(x=>x.active).map(x=>({...x,cost:null})),cashiers:isAdmin?s.cashiers.filter(c=>c.shopIds.includes(sh.id)):team,sales:isAdmin?sh.sales:sh.sales.filter(x=>x.cashierId===a.cashier?.id).map(x=>({...x,items:x.items.map(i=>({...i,cost:null}))}))};
}

function mutateInner(s      ,u     ,b                       ){
  const a=access(s,u),action=b.action;
  if(!["sale","requestCreate"].includes(action)&&a.role!=="admin")fail("Action réservée à l’administrateur.");
  const sh=chooseShop(s,u,b.shopId);
  guardDelegated(s,a,b);
  if(action==="historyArchive"){
    archiveHistory(s,u,b);
  }else if(action==="requestCreate"){
    if(a.role!=="cashier")fail("Seul un compte de caisse peut soumettre une demande.");
    if(!sh.active)fail("Cette boutique est archivée.");
    const kind=b.kind,reason=str(b.reason,300);
    if(!reason)fail("Le motif est obligatoire.");
    const r={id:crypto.randomUUID(),kind,reason,cashierId:a.cashier.id,cashierName:a.cashier.name,createdAt:new Date().toISOString(),status:"pending"};
    if(kind==="void"){
      const v=sh.sales.find(v=>v.id===b.saleId&&v.cashierId===a.cashier.id&&v.status==="paid");
      if(!v)fail("Vous ne pouvez demander que l’annulation de vos propres ventes encaissées.");
      if(requestRows(sh).some(x=>x.kind==="void"&&x.saleId===v.id&&x.status==="pending"))fail("Une demande d’annulation est déjà en attente pour cette vente.");
      Object.assign(r,{saleId:v.id,saleNumber:v.number,amount:v.total,currency:v.currency});
    }else if(kind==="expense"){
      if(!["CDF","USD"].includes(b.currency))fail("Devise invalide.");
      Object.assign(r,{amount:integer(b.amount,1,1000000000),currency:b.currency});
    }else fail("Type de demande invalide.");
    if(!Array.isArray(sh.requests))sh.requests=[];
    sh.requests.unshift(r);
  }else if(action==="requestReview"){
    const target=s.shops.find(x=>x.id===b.requestShopId);
    const r=target&&requestRows(target).find(x=>x.id===b.id);
    if(!r||r.status!=="pending")fail("Cette demande a déjà été traitée ou est introuvable.");
    const decision=b.decision,note=str(b.note,300);
    if(!["approved","rejected"].includes(decision))fail("Décision invalide.");
    if(decision==="rejected"&&!note)fail("Indiquez le motif du refus.");
    if(decision==="approved"&&r.kind==="void"){
      const v=target.sales.find(v=>v.id===r.saleId&&v.cashierId===r.cashierId);
      cancelSale(target,v);
    }
    // Approved expenses are recorded separately; approval is not a payment.
    review(r,decision,u,note);
  }else if(action==="shop"){
    const old=s.shops.find(x=>x.id===b.id);
    if(b.id&&!old)fail("Boutique introuvable.");
    const name=str(b.name),code=str(b.code,16).toUpperCase(),location=str(b.location,120);
    if(!name||!code)fail("Le nom et le code de la boutique sont obligatoires.");
    if(!/^[A-Z0-9_-]+$/.test(code))fail("Code : lettres, chiffres, tiret ou underscore uniquement.");
    if(s.shops.some(x=>x.code===code&&x.id!==old?.id))fail("Ce code boutique est déjà utilisé.");
    if(old&&(old.sales.length||historyArchives(s).some(a=>a.shops.some(sh=>sh.id===old.id&&sh.sales.length)))&&old.code!==code)fail("Le code d’une boutique ayant des ventes ne peut plus être modifié.");
    if(old){Object.assign(old,{name,code,location});return {shopId:sh.id};}
    const newShop     ={id:crypto.randomUUID(),name,code,location,active:true,products:[],sales:[],nextSale:1};
    s.shops.push(newShop);return {shopId:newShop.id};
  }else if(action==="shopStatus"){
    const x=s.shops.find(p=>p.id===b.id);if(!x)fail("Boutique introuvable.");
    if(!b.active&&x.active&&s.shops.filter(p=>p.active).length<=1)fail("Conservez au moins une boutique active.");
    x.active=b.active===true;return {shopId:sh.id};
  }else if(action==="cashier"){
    const old=s.cashiers.find(x=>x.id===b.id),name=str(b.name),email=str(b.email,160).toLowerCase();
    if(b.id&&!old)fail("Compte de caisse introuvable.");
    if(!name)fail("Le nom est obligatoire.");
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail("Adresse e-mail non valide.");
    if(email&&s.cashiers.some(c=>c.email===email&&c.id!==old?.id))fail("Cette adresse e-mail est déjà utilisée.");
    if(email===u.email)fail("Utilisez une autre adresse que celle de l’administrateur.");
    const shopIds=Array.isArray(b.shopIds)?[...new Set(b.shopIds.map(id=>str(id,100)))]:old?.shopIds||[sh.id];
    if(!shopIds.length||shopIds.some(id=>!s.shops.some(x=>x.id===id)))fail("Attribuez au moins une boutique valide.");
    const role=b.accountRole===undefined?accountRole(old):b.accountRole;
    if(!Object.hasOwn(roles,role))fail("Rôle invalide.");
    const rights=b.permissions===undefined?(old&&role===accountRole(old)?accountPermissions(old):roles[role].permissions):b.permissions;
    if(!Array.isArray(rights)||rights.some(p=>!Object.hasOwn(permissions,p)))fail("Permissions invalides.");
    if(role!=="cashier"&&!email)fail("Un administrateur doit avoir une adresse de connexion.");
    const c={id:old?.id||crypto.randomUUID(),name,email,active:old?.active??true,shopIds,accountRole:role,permissions:role==="cashier"?[]:[...new Set(rights)]};
    if(old)Object.assign(old,c);else s.cashiers.push(c);
  }else if(action==="cashierStatus"){
    const c=s.cashiers.find(x=>x.id===b.id);if(!c)fail("Compte de caisse introuvable.");c.active=b.active===true;
  }else if(action==="settings"){
    const n=str(b.name);if(!n)fail("Nom de l’entreprise obligatoire.");s.name=n;
  }else if(action==="category"){
    registerCategory(s,categoryName(b.name),{strict:true});
  }else if(action==="productModel"){
    if(!Array.isArray(s.productModels))s.productModels=[];
    const old=s.productModels.find(x=>x.id===b.id);
    if(b.id&&!old)fail("Modèle introuvable.");
    if(old?.active===false)fail("Réactivez le modèle annulé avant de le modifier.");
    const name=str(b.name),model=str(b.model,100),brand=str(b.brand,60),sku=str(b.sku,45),category=categoryName(b.category),currency=b.currency;
    if(!name||!model||!sku||!["CDF","USD"].includes(currency))fail("Désignation, modèle, référence et devise sont obligatoires.");
    const duplicate=s.productModels.find(x=>x.id!==old?.id&&categoryKey(x.sku)===categoryKey(sku));
    if(duplicate)fail(duplicate.active===false?"Cette référence est annulée. Réactivez le modèle existant.":"Cette référence est déjà enregistrée dans le référentiel des modèles.");
    const price=integer(b.price,1),cost=b.cost===null||b.cost===""?null:integer(b.cost);
    if(b.applyCatalog===true&&(!old||categoryKey(old.sku)!==categoryKey(sku)||old.currency!==currency))fail("Conservez la référence et la devise du modèle pour synchroniser les articles, ou décochez la diffusion.");
    const entry={id:old?.id||crypto.randomUUID(),active:true,name,model,brand,sku,category:registerCategory(s,category),currency,price,cost,updatedAt:new Date().toISOString()};
    if(b.applyCatalog===true){
      // A reference identifies the same item in the catalogue, regardless of local inventory.
      // Keep quantities, acquisition costs, stock links and historical records untouched.
      for(const shop of s.shops.filter(x=>x.active))for(const p of shop.products){
        if(p.active&&p.sku&&categoryKey(p.sku)===categoryKey(sku)){
          Object.assign(p,{name:entry.name,model:entry.model,brand:entry.brand,category:entry.category});
          if(p.currency===currency)p.price=price;
        }
      }
    }
    if(old)Object.assign(old,entry);else s.productModels.push(entry);
  }else if(action==="productModelStatus"){
    const model=(s.productModels||[]).find(x=>x.id===b.id);
    if(!model)fail("Modèle introuvable.");
    if(typeof b.active!=="boolean"||typeof b.originalActive!=="boolean")fail("Statut invalide.");
    if(b.originalActive!==(model.active!==false)||b.active===b.originalActive)fail("Le statut du modèle a changé. Actualisez avant de poursuivre.");
    model.active=b.active;
    model.updatedAt=new Date().toISOString();
    if(b.active){model.reactivatedAt=model.updatedAt;model.reactivatedBy=u.id;}
    else{model.archivedAt=model.updatedAt;model.archivedBy=u.id;}
  }else if(action==="productSalePrice"){
    // A price-only edit on an existing inventory article, regardless of sales or stock.
    const target=s.shops.find(x=>x.id===b.targetShopId&&x.active);
    const p=target?.products.find(x=>x.id===b.id&&x.active);
    if(!p)fail("Article actif ou boutique active introuvable.");
    if(b.currency!==p.currency||b.originalPrice!==p.price)fail("Le prix a changé. Actualisez avant de le modifier.");
    const price=integer(b.price,1);
    p.price=price;
    if(b.applyNetwork===true){
      const group=p.stockGroupId||p.id,sku=p.sku?categoryKey(p.sku):"";
      for(const shop of s.shops.filter(x=>x.active))for(const other of shop.products){
        if(other.active&&other.currency===p.currency&&((other.stockGroupId||other.id)===group||(sku&&other.sku&&categoryKey(other.sku)===sku)))other.price=price;
      }
    }
  }else if(action==="productPrices"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const p=sh.products.find(x=>x.id===b.id);
    if(!p)fail("Article introuvable dans cette boutique.");
    if(b.currency!==p.currency||b.originalPrice!==p.price||b.originalCost!==(p.cost??null))fail("Les prix ont changé. Actualisez avant de les modifier.");
    const price=integer(b.price,1),cost=b.cost===null||b.cost===""?null:integer(b.cost);
    p.price=price;p.cost=cost;
    // Only propagate selling prices to the same linked item (same currency).
    if(b.applyNetwork===true){
      const group=p.stockGroupId||p.id;
      for(const shop of s.shops.filter(x=>x.active))for(const other of shop.products){
        if(other.active&&other.currency===p.currency&&(other.stockGroupId||other.id)===group)other.price=price;
      }
    }
  }else if(action==="product"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const old=sh.products.find(x=>x.id===b.id);const name=str(b.name),category=categoryName(b.category),sku=str(b.sku,45),currency=b.currency;
    if(b.id&&!old)fail("Article introuvable dans cette boutique.");
    if(!old&&b.modelChoice){
      const choice=str(b.modelChoice,150);
      if(choice.startsWith("model:")){
        const model=(s.productModels||[]).find(x=>x.id===choice.slice(6));
        if(!model||model.active===false)fail("Ce modèle est annulé ou indisponible. Actualisez la liste.");
      }else if(choice.startsWith("article:")){
        const article=s.shops.flatMap(x=>x.products).find(x=>x.id===choice.slice(8));
        if(!article||!article.active||(s.productModels||[]).some(m=>m.active===false&&categoryKey(m.sku)===categoryKey(article.sku)))fail("Cette référence n’est plus disponible comme modèle. Actualisez la liste.");
      }else fail("Modèle invalide.");
    }
    if(!name||!category||!(currency==="USD"||currency==="CDF"))fail("Nom, catégorie et devise requis.");
    if(sku&&sh.products.some(x=>x.sku.toLowerCase()===sku.toLowerCase()&&x.id!==old?.id))fail("Cette référence est déjà utilisée dans cette boutique.");
    if(old&&b.originalStock!==undefined&&Number(b.originalStock)!==old.stock)fail("Le stock a changé. Actualisez avant de modifier cet article.");
    if(old&&b.originalPrice!==undefined&&(b.originalPrice!==old.price||b.originalCost!==(old.cost??null)))fail("Les prix ont changé. Actualisez avant de modifier cet article.");
    const track=b.track!==false;
    const product        ={id:old?.id||crypto.randomUUID(),...(old?{}:{createdAt:new Date().toISOString()}),name,category:registerCategory(s,category),brand:str(b.brand===undefined?old?.brand:b.brand,60),model:str(b.model===undefined?old?.model:b.model,100),sku,currency,price:integer(b.price,1),cost:b.cost===null||b.cost===""?null:integer(b.cost),stock:track?integer(b.stock,0,1000000):0,alert:integer(b.alert,0,1000000),active:old?.active??true,track};
    const before=old?.stock||0;
    if(old)Object.assign(old,product);else sh.products.push(product);
    logStock(s,u,sh,product,product.stock-before,old?"adjustment":"initial",old?"Modification de la quantité sur la fiche":"Stock initial à la création",sku,before);
  }else if(action==="productReference"){
    const target=s.shops.find(x=>x.id===b.targetShopId&&x.active),p=target?.products.find(x=>x.id===b.id);
    if(!p)fail("Article ou boutique introuvable.");
    if((p.sku||"")!==b.originalSku)fail("La référence a changé. Actualisez avant de poursuivre.");
    const sku=str(b.sku,45);
    if(sku&&target.products.some(x=>x.id!==p.id&&x.sku&&categoryKey(x.sku)===categoryKey(sku)))fail("Cette référence est déjà utilisée dans cette boutique.");
    p.sku=sku;
  }else if(action==="stockAdjustment"){
    const target=s.shops.find(x=>x.id===b.targetShopId&&x.active);
    const p=target?.products.find(x=>x.id===b.id&&x.active&&x.track);
    if(!p)fail("Article actif avec suivi de stock requis.");
    if(b.originalStock!==p.stock)fail("Le stock a changé. Actualisez avant de poursuivre.");
    if(!["in","out"].includes(b.direction))fail("Type de mouvement invalide.");
    const q=integer(b.quantity,1,1000000),reason=str(b.reason,300),reference=str(b.reference,100);
    if(!reason)fail("Indiquez le motif du mouvement.");
    const delta=b.direction==="in"?q:-q,before=p.stock,next=before+delta;
    if(next<0)fail("Stock insuffisant.");
    if(next>1000000)fail("Stock maximal dépassé.");
    p.stock=next;logStock(s,u,target,p,delta,b.direction==="in"?"manualIn":"manualOut",reason,reference,before);
  }else if(action==="stockPurchase"){
    return receivePurchase(s,u,b,sh);
  }else if(action==="stockPurchaseEdit"){
    return revisePurchase(s,u,b,sh);
  }else if(action==="stockPurchaseCancel"){
    return revisePurchase(s,u,b,sh,true);
  }else if(action==="stockTransfer"){
    transferStock(s,u,b);
  }else if(action==="productStatus"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const p=sh.products.find(x=>x.id===b.id);if(!p)fail("Article introuvable dans cette boutique.");p.active=b.active===true;
  }else if(action==="sale"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const c=a.actor?a.actor:s.cashiers.find(x=>x.id===b.cashierId&&x.active&&x.shopIds.includes(sh.id));
    const cashierId=c?.id||(a.role==="admin"&&b.cashierId==="admin"?"admin":null);
    if(!cashierId)fail("Sélectionnez un compte de caisse actif affecté à cette boutique.");
    if(!Array.isArray(b.items)||!b.items.length||b.items.length>100)fail("Panier vide ou trop volumineux.");
    const quantities=new Map               ();
    for(const l of b.items){if(!l||typeof l!=="object")fail("Article invalide.");const id=str(l.id);const q=integer(l.quantity,1,100000);const p=sh.products.find(x=>x.id===id&&x.active);if(l.expectedPrice!==undefined&&(!p||l.expectedPrice!==p.price||l.currency!==p.currency))fail("Le prix a changé. Vérifiez le panier actualisé.");quantities.set(id,(quantities.get(id)||0)+q);}
    let currency                      ;let total=0;const items           =[];
    for(const [id,q] of quantities){
      const p=sh.products.find(x=>x.id===id&&x.active);if(!p)fail("Un article n’est pas disponible dans cette boutique.");
      if(p.track&&p.stock<q)fail("Stock insuffisant : "+p.name);
      if(currency&&p.currency!==currency)fail("Les devises doivent être séparées.");currency=p.currency;
      total+=p.price*q;items.push({id:p.id,name:p.name,category:p.category,quantity:q,price:p.price,cost:p.cost,track:p.track});if(p.track)p.stock-=q;
    }
    if(!currency||!Number.isSafeInteger(total)||total<=0)fail("Montant invalide.");
    if(Number(b.expectedTotal)!==total)fail("Le prix a changé. Vérifiez le panier actualisé.");
    const payment=str(b.payment);
    if(!["Espèces","Mobile Money","Carte / Banque"].includes(payment))fail("Mode de paiement invalide.");
    const received=payment==="Espèces"?integer(b.received,total,Number.MAX_SAFE_INTEGER):total;
    const sale     ={id:crypto.randomUUID(),number:sh.code+"-V-"+String(sh.nextSale++).padStart(5,"0"),date:new Date().toISOString(),cashierId,cashierName:c?.name||"Administrateur",items,currency,total,payment,received,note:str(b.note,300),status:"paid",shopName:sh.name,shopCode:sh.code};
    sh.sales.unshift(sale);return {saleId:sale.id,shopId:sh.id};
  }else if(action==="void"){
    const v=sh.sales.find(x=>x.id===b.id);
    cancelSale(sh,v);
    for(const r of requestRows(sh))if(r.kind==="void"&&r.saleId===v.id&&r.status==="pending")review(r,"approved",u,"Annulation effectuée par l’administrateur.");
  }else fail("Action inconnue.");
  return {shopId:sh.id};
}

function mutate(s,u,b){
  const a=access(s,u),result=mutateInner(s,u,b);
  if((a.role==="admin"&&!a.owner)||(a.owner&&["cashier","cashierStatus"].includes(b.action))){
    if(!Array.isArray(s.accessAudit))s.accessAudit=[];
    s.accessAudit.unshift({id:crypto.randomUUID(),date:new Date().toISOString(),userId:u.id,userName:a.actor?.name||"Super administrateur",action:b.action,shopId:b.targetShopId||b.requestShopId||b.fromShopId||result.shopId||null,targetId:typeof b.id==="string"?b.id:null});
    s.accessAudit=s.accessAudit.slice(0,1000);
  }
  return result;
}
export {initial,unpack,access,chooseShop,view,mutate};

