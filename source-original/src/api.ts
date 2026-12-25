type Product = {id:string;name:string;category:string;sku:string;currency:"CDF"|"USD";price:number;cost:number|null;stock:number;alert:number;active:boolean;track:boolean};
type Cashier = {id:string;name:string;email:string;active:boolean;shopIds:string[]};
type SaleLine = {id:string;name:string;category:string;quantity:number;price:number;cost:number|null;track:boolean};
type Sale = {id:string;number:string;date:string;cashierId:string;cashierName:string;items:SaleLine[];currency:"CDF"|"USD";total:number;payment:string;received:number;note:string;status:"paid"|"void";voidDate?:string;shopName?:string;shopCode?:string};
type Shop = {id:string;name:string;code:string;location:string;active:boolean;products:Product[];sales:Sale[];nextSale:number};
type Store = {ownerId:string;name:string;shops:Shop[];cashiers:Cashier[]};
type User = {id:string;email:string;isAdmin:boolean};
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const firstShopId="shop-main";
function fail(message:string):never {throw new Error(message)}
function str(v:unknown,max=100){return typeof v==="string"?v.trim().slice(0,max):""}
function integer(v:unknown,min=0,max=1000000000){const n=Number(v);if(!Number.isInteger(n)||n<min||n>max)fail("Valeur numérique invalide.");return n}
function getUser(req:Request,env:any):User|null {
  const id=req.headers.get("oai-authenticated-user-id"),email=req.headers.get("oai-authenticated-user-email")?.trim().toLowerCase();
  const adminEmail=typeof env.ADMIN_EMAIL==="string"?env.ADMIN_EMAIL.trim().toLowerCase():"";
  // Identity is provided by the Sites authentication gateway. The verified
  // proprietor address is a server-side secret, never a client-supplied role.
  return id&&email?{id,email,isAdmin:!!adminEmail&&email===adminEmail}:null;
}
function initial(ownerId:string):Store{return {ownerId,name:"BEST CHOICE DRC",shops:[{id:firstShopId,name:"Boutique principale",code:"BC01",location:"",active:true,products:[],sales:[],nextSale:1}],cashiers:[]}}
function unpack(raw:any):Store {
  if(Array.isArray(raw.shops))return raw;
  // Preserve all records from the original one-boutique application.
  const state=initial(raw.ownerId);
  const sh=state.shops[0];
  if(raw.name&&!/^best choice(?: drc)?$/i.test(raw.name.trim()))sh.name=raw.name;
  sh.products=raw.products||[];sh.sales=raw.sales||[];sh.nextSale=raw.nextSale||1;
  state.cashiers=(raw.cashiers||[]).map(c=>({...c,shopIds:[firstShopId]}));
  return state;
}
async function getRow(user:User,env:any){
  const db=env.DB;if(!db)fail("Base de données indisponible.");
  let row=await db.prepare("SELECT revision, data FROM shop_state WHERE id = 1").first();
  if(!row){
    if(!user.isAdmin)fail("La boutique doit d’abord être configurée par son administrateur.");
    await db.prepare("INSERT OR IGNORE INTO shop_state (id, revision, data) VALUES (1, 0, ?)").bind(JSON.stringify(initial(user.id))).run();
    row=await db.prepare("SELECT revision, data FROM shop_state WHERE id = 1").first();
  }
  if(!row)fail("Impossible de charger les données.");
  return row;
}
function access(s:Store,u:User){
  if(u.isAdmin)return {role:"admin" as const,cashier:null,shops:s.shops};
  const c=s.cashiers.find(x=>x.active&&x.email&&x.email.toLowerCase()===u.email);
  if(!c)fail("Votre accès vendeur n’est pas configuré. Contactez l’administrateur.");
  const shops=s.shops.filter(x=>x.active&&c.shopIds.includes(x.id));
  if(!shops.length)fail("Aucune boutique active ne vous est attribuée. Contactez l’administrateur.");
  return {role:"cashier" as const,cashier:c,shops};
}
function chooseShop(s:Store,u:User,shopId:unknown){
  const a=access(s,u);
  const sh=shopId?a.shops.find(x=>x.id===shopId):a.shops.find(x=>x.active)||a.shops[0];
  if(!sh)fail("Votre accès à cette boutique n’est pas autorisé.");
  return sh;
}
function localDay(date:Date|string){return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lubumbashi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(date))}
function summary(s:Store,sh:Shop){
  const sales=sh.sales.filter(v=>v.status==="paid"&&localDay(v.date)===localDay(new Date()));
  return {salesCount:sales.length,cdf:sales.filter(x=>x.currency==="CDF").reduce((n,v)=>n+v.total,0),usd:sales.filter(x=>x.currency==="USD").reduce((n,v)=>n+v.total,0),productCount:sh.products.filter(x=>x.active).length,lowStock:sh.products.filter(x=>x.active&&x.track&&x.stock<=x.alert).length,sellerCount:s.cashiers.filter(c=>c.active&&c.shopIds.includes(sh.id)).length};
}
function view(s:Store,u:User,shopId?:unknown){
  const a=access(s,u),sh=chooseShop(s,u,shopId),isAdmin=a.role==="admin";
  const shops=a.shops.map(x=>({id:x.id,name:x.name,code:x.code,location:x.location,active:x.active,...(isAdmin?summary(s,x):{})}));
  const team=isAdmin?s.cashiers:a.cashier?[a.cashier]:[];
  return {role:a.role,currentCashier:a.cashier,companyName:s.name,shopId:sh.id,shopName:sh.name,shopCode:sh.code,shopLocation:sh.location,shopActive:sh.active,shops,team,products:isAdmin?sh.products:sh.products.filter(x=>x.active).map(x=>({...x,cost:null})),cashiers:isAdmin?s.cashiers.filter(c=>c.shopIds.includes(sh.id)):team,sales:isAdmin?sh.sales:sh.sales.filter(x=>x.cashierId===a.cashier?.id).map(x=>({...x,items:x.items.map(i=>({...i,cost:null}))}))};
}
export async function GET(req:Request,env:any){
  const u=getUser(req,env);if(!u)return json({error:"Connexion requise."},401);
  try{const r=await getRow(u,env);return json(view(unpack(JSON.parse(r.data)),u,new URL(req.url).searchParams.get("shopId")))}catch(e){return json({error:e instanceof Error?e.message:"Erreur de chargement."},403)}
}
function mutate(s:Store,u:User,b:Record<string,unknown>){
  const a=access(s,u),action=b.action;
  if(action!=="sale"&&a.role!=="admin")fail("Action réservée à l’administrateur.");
  const sh=chooseShop(s,u,b.shopId);
  if(action==="shop"){
    const old=s.shops.find(x=>x.id===b.id);
    if(b.id&&!old)fail("Boutique introuvable.");
    const name=str(b.name),code=str(b.code,16).toUpperCase(),location=str(b.location,120);
    if(!name||!code)fail("Le nom et le code de la boutique sont obligatoires.");
    if(!/^[A-Z0-9_-]+$/.test(code))fail("Code : lettres, chiffres, tiret ou underscore uniquement.");
    if(s.shops.some(x=>x.code===code&&x.id!==old?.id))fail("Ce code boutique est déjà utilisé.");
    if(old&&old.sales.length&&old.code!==code)fail("Le code d’une boutique ayant des ventes ne peut plus être modifié.");
    if(old){Object.assign(old,{name,code,location});return {shopId:sh.id};}
    const newShop:Shop={id:crypto.randomUUID(),name,code,location,active:true,products:[],sales:[],nextSale:1};
    s.shops.push(newShop);return {shopId:newShop.id};
  }else if(action==="shopStatus"){
    const x=s.shops.find(p=>p.id===b.id);if(!x)fail("Boutique introuvable.");
    if(!b.active&&x.active&&s.shops.filter(p=>p.active).length<=1)fail("Conservez au moins une boutique active.");
    x.active=b.active===true;return {shopId:sh.id};
  }else if(action==="cashier"){
    const old=s.cashiers.find(x=>x.id===b.id),name=str(b.name),email=str(b.email,160).toLowerCase();
    if(b.id&&!old)fail("Vendeur introuvable.");
    if(!name)fail("Le nom est obligatoire.");
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail("Adresse e-mail non valide.");
    if(email&&s.cashiers.some(c=>c.email===email&&c.id!==old?.id))fail("Cette adresse e-mail est déjà utilisée.");
    if(email===u.email)fail("Utilisez une autre adresse que celle de l’administrateur.");
    const shopIds=Array.isArray(b.shopIds)?[...new Set(b.shopIds.map(id=>str(id,100)))]:old?.shopIds||[sh.id];
    if(!shopIds.length||shopIds.some(id=>!s.shops.some(x=>x.id===id)))fail("Attribuez au moins une boutique valide.");
    const c:Cashier={id:old?.id||crypto.randomUUID(),name,email,active:old?.active??true,shopIds};
    if(old)Object.assign(old,c);else s.cashiers.push(c);
  }else if(action==="cashierStatus"){
    const c=s.cashiers.find(x=>x.id===b.id);if(!c)fail("Vendeur introuvable.");c.active=b.active===true;
  }else if(action==="settings"){
    const n=str(b.name);if(!n)fail("Nom de l’entreprise obligatoire.");s.name=n;
  }else if(action==="product"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const old=sh.products.find(x=>x.id===b.id);const name=str(b.name),category=str(b.category,50),sku=str(b.sku,45),currency=b.currency;
    if(b.id&&!old)fail("Article introuvable dans cette boutique.");
    if(!name||!category||!(currency==="USD"||currency==="CDF"))fail("Nom, catégorie et devise requis.");
    if(sku&&sh.products.some(x=>x.sku.toLowerCase()===sku.toLowerCase()&&x.id!==old?.id))fail("Cette référence est déjà utilisée dans cette boutique.");
    if(old&&b.originalStock!==undefined&&Number(b.originalStock)!==old.stock)fail("Le stock a changé. Actualisez avant de modifier cet article.");
    const track=b.track!==false;
    const product:Product={id:old?.id||crypto.randomUUID(),name,category,sku,currency,price:integer(b.price,1),cost:b.cost===null||b.cost===""?null:integer(b.cost),stock:track?integer(b.stock,0,1000000):0,alert:integer(b.alert,0,1000000),active:old?.active??true,track};
    if(old)Object.assign(old,product);else sh.products.push(product);
  }else if(action==="productStatus"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const p=sh.products.find(x=>x.id===b.id);if(!p)fail("Article introuvable dans cette boutique.");p.active=b.active===true;
  }else if(action==="sale"){
    if(!sh.active)fail("Cette boutique est archivée.");
    const c=a.role==="cashier"?a.cashier:s.cashiers.find(x=>x.id===b.cashierId&&x.active&&x.shopIds.includes(sh.id));
    const cashierId=c?.id||(a.role==="admin"&&b.cashierId==="admin"?"admin":null);
    if(!cashierId)fail("Sélectionnez un vendeur actif affecté à cette boutique.");
    if(!Array.isArray(b.items)||!b.items.length||b.items.length>100)fail("Panier vide ou trop volumineux.");
    const quantities=new Map<string,number>();
    for(const l of b.items){if(!l||typeof l!=="object")fail("Article invalide.");const id=str(l.id);const q=integer(l.quantity,1,100000);quantities.set(id,(quantities.get(id)||0)+q);}
    let currency:"CDF"|"USD"|undefined;let total=0;const items:SaleLine[]=[];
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
    const sale:Sale={id:crypto.randomUUID(),number:sh.code+"-V-"+String(sh.nextSale++).padStart(5,"0"),date:new Date().toISOString(),cashierId,cashierName:c?.name||"Administrateur",items,currency,total,payment,received,note:str(b.note,300),status:"paid",shopName:sh.name,shopCode:sh.code};
    sh.sales.unshift(sale);return {saleId:sale.id,shopId:sh.id};
  }else if(action==="void"){
    const v=sh.sales.find(x=>x.id===b.id);if(!v||v.status!=="paid")fail("Vente non disponible dans cette boutique.");
    for(const i of v.items){const p=sh.products.find(x=>x.id===i.id);if(i.track&&p?.track)p.stock+=i.quantity;}
    v.status="void";v.voidDate=new Date().toISOString();
  }else fail("Action inconnue.");
  return {shopId:sh.id};
}
export async function POST(req:Request,env:any){
  const u=getUser(req,env);if(!u)return json({error:"Connexion requise."},401);
  if(!req.headers.get("content-type")?.includes("application/json"))return json({error:"Format non accepté."},415);
  if(req.headers.get("sec-fetch-site")==="cross-site")return json({error:"Origine non autorisée."},403);
  try{
    const b=await req.json() as Record<string,unknown>;
    if(!b||typeof b!=="object")return json({error:"Requête invalide."},400);
    for(let i=0;i<5;i++){
      const r=await getRow(u,env);const s:Store=unpack(JSON.parse(r.data));const result=mutate(s,u,b);if(u.isAdmin)s.ownerId=u.id;
      const write=await env.DB!.prepare("UPDATE shop_state SET data = ?, revision = revision + 1 WHERE id = 1 AND revision = ?").bind(JSON.stringify(s),r.revision).run();
      if(write.meta.changes===1)return json({...view(s,u,result.shopId),saleId:result.saleId});
    }
    return json({error:"Une autre opération est en cours. Veuillez réessayer."},409);
  }catch(e){return json({error:e instanceof Error?e.message:"Enregistrement impossible."},400)}
}
